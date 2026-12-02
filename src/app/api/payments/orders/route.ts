export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { getSessionSecret } from '@/lib/session';
import { resolveAuthenticatedSession } from '@/lib/server/authSession';
import { validateOrigin } from '@/lib/server/security';
import { getPaymentGatewayReadiness, type PaymentProvider } from '@/lib/server/payments/providers';
import {
  calculateOrderAmountPiasters,
  createPaymentOrder,
  findFreshPendingOrder,
  purgeExpiredPendingOrders,
  resolvePlanUnitIds,
  type OrderPlan,
} from '@/lib/server/payments/orders';
import { handOffToGateway } from './gatewayHandoff';
import { getActiveSemester } from '@/lib/server/academicTermStore';
import { isTermLockedForGrade } from '@/lib/academicTermPolicy';

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  return NextResponse.json(getPaymentGatewayReadiness(), {
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const secret = getSessionSecret();
  if (!secret) {
    return NextResponse.json({ error: 'server_not_configured' }, { status: 500 });
  }

  const auth = await resolveAuthenticatedSession(request);
  if (!auth || auth.kind !== 'student') {
    return NextResponse.json(
      { error: 'unauthorized', message: 'يرجى تسجيل الدخول بحساب طالب لإنشاء طلب دفع.' },
      { status: 401 },
    );
  }

  const dbUser = auth.user;

  let body: {
    provider?: PaymentProvider;
    plan?: string;
    unitIds?: string[];
    merchant_order_id?: unknown;
    orderId?: unknown;
    userId?: unknown;
    amountPiasters?: unknown;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'invalid_body' }, { status: 400 });
  }

  if (
    body.merchant_order_id !== undefined ||
    body.orderId !== undefined ||
    body.userId !== undefined ||
    body.amountPiasters !== undefined
  ) {
    return NextResponse.json(
      {
        error: 'forbidden_order_override',
        message: 'لا يُسمح بتحديد معرف الطلب أو المستخدم أو السعر من العميل.',
      },
      { status: 400 },
    );
  }

  const provider =
    body.provider === 'paymob' ? 'paymob' : body.provider === 'fawry' ? 'fawry' : null;
  if (!provider) {
    return NextResponse.json(
      { error: 'invalid_provider', message: 'مزود الدفع غير صالح.' },
      { status: 400 },
    );
  }

  const readiness = getPaymentGatewayReadiness();
  const isProviderEnabled =
    (provider === 'paymob' && readiness.paymobEnabled) ||
    (provider === 'fawry' && readiness.fawryEnabled);

  if (!isProviderEnabled) {
    return NextResponse.json(
      {
        error: 'gateway_not_configured',
        message:
          'بوابة الدفع الإلكتروني غير مفعّلة حالياً. يمكنك استخدام كود الشحن أو التحويل اليدوي.',
      },
      { status: 501 },
    );
  }

  // The exact plan is server-priced: 'term-1'/'term-2' bill their semester
  // price (110 EGP for grade-1), 'bundle' bills the programming bundle
  // (220 EGP) — never the full-term price — and 'term' bills the full term.
  const plan: OrderPlan =
    body.plan === 'term' ||
    body.plan === 'term-1' ||
    body.plan === 'term-2' ||
    body.plan === 'bundle'
      ? body.plan
      : 'unit';
  if (dbUser.grade_id !== 'grade-1' && dbUser.grade_id !== 'grade-2') {
    return NextResponse.json(
      { error: 'invalid_grade_id', message: 'الصف الدراسي للحساب غير مدعوم.' },
      { status: 400 },
    );
  }
  const gradeId = dbUser.grade_id;
  const unitIds = Array.isArray(body.unitIds)
    ? body.unitIds.filter((id): id is string => typeof id === 'string')
    : [];

  // A term-2 order cannot be fulfilled while semester 2 is locked (the
  // entitlement resolver would reject its units after payment), so reject
  // it here instead of taking money for an unfulfillable order.
  if (plan === 'term-2' && isTermLockedForGrade(gradeId, 'sem-2', getActiveSemester())) {
    return NextResponse.json(
      {
        error: 'term_locked',
        message: 'الترم الثاني مغلق حالياً أثناء الفصل الدراسي الأول ولا يمكن الاشتراك فيه بعد.',
      },
      { status: 400 },
    );
  }

  const amountPiasters = await calculateOrderAmountPiasters({ gradeId, plan, unitIds });
  if (!amountPiasters || amountPiasters <= 0) {
    return NextResponse.json(
      { error: 'invalid_items', message: 'تعذر احتساب قيمة الاشتراك للبنود المحددة.' },
      { status: 400 },
    );
  }

  // The exact unit/track ids the plan grants, stored on the order so
  // fulfilment grants exactly them (full 'term' resolves to [] and grants
  // via the entitlements term path).
  const storedUnitIds = plan === 'unit' ? unitIds : await resolvePlanUnitIds({ gradeId, plan });

  // Expired pending orders never clean themselves up (4.2): soft-expire
  // them on every order creation so the table does not accumulate live
  // pending rows forever. Soft-expired rows stay queryable so a late
  // gateway payment gets a recoverable 409 order_expired, not a 404.
  purgeExpiredPendingOrders();

  const existingOrder = findFreshPendingOrder({
    userId: dbUser.id,
    provider,
    plan,
    unitIds: storedUnitIds,
    gradeId,
    amountPiasters,
  });
  const order =
    existingOrder ??
    createPaymentOrder({
      userId: dbUser.id,
      provider,
      plan,
      gradeId,
      unitIds: storedUnitIds,
      amountPiasters,
    });
  const reused = Boolean(existingOrder);

  // Gateway hand-off (server-side only). In unit tests (VITEST) the live
  // gateway is never contacted — the same carve-out the webhook route uses
  // for Paymob API verification — and the order is returned without a
  // payment URL. In every other environment a failed hand-off is a 502:
  // the order stays pending (and reusable until it expires) but order
  // creation is never presented as a successful payment.
  if (process.env.VITEST) {
    return NextResponse.json(
      {
        success: true,
        order: {
          id: order.id,
          provider: order.provider,
          plan: order.plan,
          amountPiasters: order.amount_piasters,
          status: order.status,
          expiresAt: order.expires_at ?? undefined,
        },
      },
      { status: 201 },
    );
  }

  return handOffToGateway({ provider, order, reused, customer: dbUser });
}
