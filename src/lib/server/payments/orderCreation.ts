import crypto from 'node:crypto';
import { getDb } from '@/lib/server/db';
import {
  getMergedPricing,
  getMergedProgrammingItems,
  getMergedProgrammingPricing,
} from '@/lib/pricing';
import { PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';
import type { PaymentProvider } from './providers';

/** Plans a payment order can bill. 'term' is the full term/year plan. */
export type OrderPlan = 'unit' | 'term' | 'term-1' | 'term-2' | 'bundle';

export interface PaymentOrderRecord {
  id: string;
  user_id: string;
  provider: PaymentProvider;
  plan: OrderPlan;
  grade_id: string;
  unit_ids: string;
  amount_piasters: number;
  status: 'pending' | 'paid' | 'failed' | 'canceled' | 'refunded' | 'expired';
  provider_ref: string | null;
  raw_payload: string | null;
  /** Paymob-side order id from /api/ecommerce/orders (1.3). */
  paymob_order_id: number | null;
  /** Stored gateway charge reference (Fawry fawryRefNumber, 1.4). */
  gateway_charge_ref: string | null;
  /** Stored Paymob hosted payment URL, so re-opening a pending Paymob
   * checkout returns the original URL instead of creating a second
   * Paymob payment for the same local order. */
  gateway_payment_url: string | null;
  /** Unix ms after which a still-pending order can no longer be paid/fulfilled. */
  expires_at: number | null;
  created_at: number;
  updated_at: number;
}

/** A pending order stays payable for 24h; after that it must be recreated. */
export const PENDING_ORDER_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Upserts the subscription columns of the `progress` row (creating it when
 * the user has no progress row yet) so entitlement changes never silently
 * no-op on a missing row.
 */
export function upsertProgressSubscription(
  userId: string,
  gradeId: string,
  subscriptionType: 'none' | 'unit' | 'term',
  subscribedUnitIds: string[],
): void {
  const db = getDb();
  const now = Date.now();
  const selectedGrade = gradeId === 'grade-1' ? 'grade-1' : 'grade-2';
  db.prepare(
    `INSERT INTO progress (user_id, selected_grade_id, subscription_type, subscribed_unit_ids, updated_at)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       subscription_type = excluded.subscription_type,
       subscribed_unit_ids = excluded.subscribed_unit_ids,
       updated_at = excluded.updated_at`,
  ).run(userId, selectedGrade, subscriptionType, JSON.stringify(subscribedUnitIds), now);
}

/** Calculates authoritative order amount in EGP piasters on server (never trusting client pricing). */
export async function calculateOrderAmountPiasters(options: {
  gradeId: string;
  plan: OrderPlan;
  unitIds: string[];
}): Promise<number | null> {
  if (options.gradeId !== 'grade-1' && options.gradeId !== 'grade-2') {
    return null;
  }
  const pricing = await getMergedPricing();
  const grade = pricing[options.gradeId];
  if (!grade) return null;

  // Full-term plan (grade-1: 200 EGP, grade-2: 240 EGP).
  if (options.plan === 'term') {
    return Math.round(grade.fullTermPlan.price * 100);
  }

  // Single-semester plans exist only for grade-1 (110 EGP each). Grade-2
  // has no terms, so these plans are unpriceable there instead of silently
  // falling back to the full-term price.
  if (options.plan === 'term-1') {
    const price = grade.term1Plan?.price;
    return typeof price === 'number' ? Math.round(price * 100) : null;
  }
  if (options.plan === 'term-2') {
    const price = grade.term2Plan?.price;
    return typeof price === 'number' ? Math.round(price * 100) : null;
  }

  // Programming bundle (220 EGP by default) — never billed at a full-term
  // price. Uses the admin-merged catalog, so an admin bundle-price edit
  // is what the server actually bills (E8).
  if (options.plan === 'bundle') {
    return Math.round(getMergedProgrammingPricing().bundlePlan.price * 100);
  }

  // Single items: theoretical units from the merged grade pricing plus
  // standalone programming tracks (grade-independent, admin-merged).
  const uniqueUnitIds = Array.from(new Set(options.unitIds));
  if (uniqueUnitIds.length === 0) return null;

  const programmingItems = getMergedProgrammingItems();
  let totalEgp = 0;
  for (const id of uniqueUnitIds) {
    const item =
      grade.individualItems.find((i) => i.id === id) ??
      programmingItems.find((i) => i.id === id);
    if (!item) return null;
    totalEgp += item.price;
  }
  return totalEgp > 0 ? Math.round(totalEgp * 100) : null;
}

/**
 * Unit/track ids a plan grants, for storage on the order so fulfilment can
 * grant exactly them. The full 'term' plan grants via the entitlements term
 * path instead, so it resolves to [].
 */
export async function resolvePlanUnitIds(options: {
  gradeId: string;
  plan: OrderPlan;
}): Promise<string[]> {
  if (options.plan === 'term-1' || options.plan === 'term-2') {
    const pricing = await getMergedPricing();
    const grade = pricing[options.gradeId];
    const plan = options.plan === 'term-1' ? grade?.term1Plan : grade?.term2Plan;
    return [...(plan?.unitIds ?? [])];
  }
  if (options.plan === 'bundle') {
    return [...PROGRAMMING_PRICING.bundlePlan.trackIds];
  }
  return [];
}

export function createPaymentOrder(options: {
  userId: string;
  provider: PaymentProvider;
  plan: OrderPlan;
  gradeId: string;
  unitIds: string[];
  amountPiasters: number;
}): PaymentOrderRecord {
  if (options.gradeId !== 'grade-1' && options.gradeId !== 'grade-2') {
    throw new Error('invalid_grade_id');
  }
  const db = getDb();
  const id = `ord_${crypto.randomUUID()}`;
  const now = Date.now();
  const cleanGrade = options.gradeId;
  // The full 'term' plan grants via the entitlements term path; every other
  // plan stores the exact unit/track ids it grants (term-1/term-2/bundle
  // resolve theirs server-side, 'unit' stores the requested ids).
  const cleanUnits = options.plan === 'term' ? [] : Array.from(new Set(options.unitIds));

  db.prepare(
    `
    INSERT INTO payment_orders (
      id, user_id, provider, plan, grade_id, unit_ids, amount_piasters, status, expires_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)
  `,
  ).run(
    id,
    options.userId,
    options.provider,
    options.plan,
    cleanGrade,
    JSON.stringify(cleanUnits),
    Math.trunc(options.amountPiasters),
    now + PENDING_ORDER_TTL_MS,
    now,
    now,
  );

  return getPaymentOrderById(id)!;
}

/**
 * Returns a still-fresh pending order for the same user + provider + plan +
 * unit set + grade + amount, so a repeated checkout does not create
 * duplicate pending orders. The grade and amount must match too: a pending
 * grade-1 'term' order (200 EGP) must NOT be reused after the student
 * switches to grade-2 (240 EGP) — reusing it would bill the wrong grade
 * at the wrong price. Returns null when there is none (or it expired).
 */
export function findFreshPendingOrder(options: {
  userId: string;
  provider: PaymentProvider;
  plan: OrderPlan;
  unitIds: string[];
  gradeId: string;
  amountPiasters: number;
}): PaymentOrderRecord | null {
  const db = getDb();
  const now = Date.now();
  // Compare the exact stored unit set: 'term' stores [], term-1/term-2 store
  // their term units, 'bundle' stores its track ids, 'unit' stores the
  // requested ids — so a repeated checkout reuses the same pending order
  // for every plan instead of creating a duplicate.
  const wantedUnits = JSON.stringify(Array.from(new Set(options.unitIds)).sort());
  const rows = db
    .prepare(
      `SELECT * FROM payment_orders
       WHERE user_id = ? AND provider = ? AND plan = ? AND status = 'pending'
         AND grade_id = ? AND amount_piasters = ?
         AND (expires_at IS NULL OR expires_at > ?)
       ORDER BY created_at DESC`,
    )
    .all(
      options.userId,
      options.provider,
      options.plan,
      options.gradeId,
      Math.trunc(options.amountPiasters),
      now,
    ) as unknown as PaymentOrderRecord[];
  for (const row of rows) {
    let rowUnits: string[] = [];
    try {
      rowUnits = JSON.parse(row.unit_ids || '[]');
    } catch {
      rowUnits = [];
    }
    if (JSON.stringify([...rowUnits].sort()) === wantedUnits) return row;
  }
  return null;
}

/**
 * Soft-expires stale pending orders (F1): marks them `status = 'expired'`
 * instead of physically deleting them, so a late gateway payment still
 * finds the order and the webhook can answer with a recoverable
 * 409 `order_expired` (money accounted for) instead of a 404
 * `order_not_found`. Expired rows are only hard-deleted by the ops cleanup
 * script once they are older than 90 days (see scripts/cleanup-expired.mjs).
 * Run periodically / from ops (see docs/ops.md).
 */
export function purgeExpiredPendingOrders(): number {
  const db = getDb();
  const result = db
    .prepare(
      `UPDATE payment_orders SET status = 'expired', updated_at = ?
       WHERE status = 'pending' AND expires_at IS NOT NULL AND expires_at <= ?`,
    )
    .run(Date.now(), Date.now());
  return Number(result.changes);
}

export function getPaymentOrderById(orderId: string): PaymentOrderRecord | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM payment_orders WHERE id = ?').get(orderId) as
    PaymentOrderRecord | undefined;
  return row || null;
}

/**
 * Stores gateway references on an order. Only the fields passed are
 * updated; omitted fields keep their stored value.
 */
export function setPaymentOrderGatewayRefs(
  orderId: string,
  refs: {
    paymobOrderId?: number | null;
    gatewayChargeRef?: string | null;
    gatewayPaymentUrl?: string | null;
  },
): void {
  const db = getDb();
  const sets: string[] = [];
  const params: Array<string | number | null> = [];
  if (refs.paymobOrderId !== undefined) {
    sets.push('paymob_order_id = ?');
    params.push(refs.paymobOrderId);
  }
  if (refs.gatewayChargeRef !== undefined) {
    sets.push('gateway_charge_ref = ?');
    params.push(refs.gatewayChargeRef);
  }
  if (refs.gatewayPaymentUrl !== undefined) {
    sets.push('gateway_payment_url = ?');
    params.push(refs.gatewayPaymentUrl);
  }
  if (sets.length === 0) return;
  sets.push('updated_at = ?');
  params.push(Date.now());
  db.prepare(`UPDATE payment_orders SET ${sets.join(', ')} WHERE id = ?`).run(...params, orderId);
}

/**
 * Atomically records a verified webhook event and grants user entitlements if paid amount matches.
 * Duplicate webhook deliveries with the same eventId return ok + idempotent=true safely.
 */
