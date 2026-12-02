export const runtime = 'nodejs';

import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import { validateOrigin } from '@/lib/server/security';
import {
  listVouchers,
  createVoucherBatch,
  setVoucherActive,
  updateVoucherMaxUses,
  type VoucherView,
} from '@/lib/server/db';

function escapeCsvCell(raw: string | number | boolean | null | undefined): string {
  const s = raw === null || raw === undefined ? '' : String(raw);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

function vouchersToCsv(rows: VoucherView[]): string {
  const header = [
    'الكود',
    'الخطة',
    'الصف',
    'الوحدات',
    'الاستخدام الحالي',
    'الحد الأقصى',
    'الحالة',
    'تاريخ الإنشاء',
  ]
    .map(escapeCsvCell)
    .join(',');

  const lines = rows.map((v) =>
    [
      v.code,
      v.plan === 'term' ? 'ترم كامل' : 'وحدات',
      v.gradeId === 'grade-1'
        ? 'أولى ثانوي'
        : v.gradeId === 'grade-2'
          ? 'ثانية ثانوي'
          : 'عام لكل الصفوف',
      v.unitIds.join(' | ') || 'الكل / عند اختيار الطالب',
      v.usedCount,
      v.maxUses,
      v.isActive ? 'نشط' : 'معطّل',
      new Date(v.createdAt).toISOString(),
    ]
      .map(escapeCsvCell)
      .join(','),
  );

  return `\uFEFF${[header, ...lines].join('\r\n')}`;
}

export async function GET(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  const vouchers = listVouchers();
  const format = request.nextUrl.searchParams.get('format');
  if (format === 'csv') {
    const csv = vouchersToCsv(vouchers);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': 'attachment; filename="codyteens-vouchers.csv"',
        'Cache-Control': 'no-store',
      },
    });
  }

  return NextResponse.json({ vouchers }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: {
    count?: number;
    prefix?: string;
    plan?: 'unit' | 'term';
    gradeId?: string | null;
    unitIds?: string[];
    maxUses?: number;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const count = Number(body.count ?? 1);
  const maxUses = Number(body.maxUses ?? 1);
  const plan = body.plan === 'term' ? 'term' : body.plan === 'unit' ? 'unit' : null;
  const gradeId =
    body.gradeId === 'grade-1' || body.gradeId === 'grade-2'
      ? body.gradeId
      : body.gradeId === null || body.gradeId === '' || body.gradeId === 'all'
        ? null
        : undefined;

  if (!plan) {
    return NextResponse.json(
      { error: 'invalid_plan', message: 'نوع الخطة غير صالح.' },
      { status: 400 },
    );
  }
  if (!Number.isInteger(count) || count < 1 || count > 100) {
    return NextResponse.json(
      { error: 'invalid_count', message: 'عدد الأكواد يجب أن يكون بين 1 و 100.' },
      { status: 400 },
    );
  }
  if (!Number.isInteger(maxUses) || maxUses < 1 || maxUses > 10000) {
    return NextResponse.json(
      { error: 'invalid_max_uses', message: 'الحد الأقصى للاستخدام يجب أن يكون بين 1 و 10000.' },
      { status: 400 },
    );
  }
  if (gradeId === undefined) {
    return NextResponse.json(
      { error: 'invalid_grade', message: 'الصف الدراسي غير صالح.' },
      { status: 400 },
    );
  }

  const unitIds = Array.isArray(body.unitIds)
    ? body.unitIds.filter((u): u is string => typeof u === 'string')
    : [];

  const created = createVoucherBatch({
    count,
    prefix: typeof body.prefix === 'string' ? body.prefix : 'CODY',
    plan,
    gradeId,
    unitIds,
    maxUses,
  });

  return NextResponse.json({ success: true, vouchers: created }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: {
    code?: string;
    isActive?: boolean;
    maxUses?: number;
  } = {};

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  if (!code) {
    return NextResponse.json(
      { error: 'missing_code', message: 'يرجى تحديد كود الشحن.' },
      { status: 400 },
    );
  }

  let updated: VoucherView | null = null;

  if (typeof body.maxUses === 'number') {
    if (!Number.isInteger(body.maxUses) || body.maxUses < 1 || body.maxUses > 10000) {
      return NextResponse.json(
        { error: 'invalid_max_uses', message: 'الحد الأقصى للاستخدام غير صالح.' },
        { status: 400 },
      );
    }
    updated = updateVoucherMaxUses(code, body.maxUses);
    if (!updated) {
      return NextResponse.json(
        { error: 'not_found', message: 'الكود غير موجود.' },
        { status: 404 },
      );
    }
  }

  if (typeof body.isActive === 'boolean') {
    updated = setVoucherActive(code, body.isActive);
    if (!updated) {
      return NextResponse.json(
        { error: 'not_found', message: 'الكود غير موجود.' },
        { status: 404 },
      );
    }
  }

  if (!updated) {
    return NextResponse.json(
      { error: 'no_changes', message: 'لم يتم إرسال حقول للتحديث.' },
      { status: 400 },
    );
  }

  return NextResponse.json({ success: true, voucher: updated });
}
