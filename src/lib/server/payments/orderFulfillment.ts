import { getDb, getUserById, resolveSubscriptionEntitlements } from '@/lib/server/db';
import type { PaymentProvider } from './providers';
import { getPaymentOrderById, upsertProgressSubscription } from './orderCreation';

export function fulfillPaymentWebhook(options: {
  eventId: string;
  provider: PaymentProvider;
  orderId: string;
  paidAmountPiasters: number;
  providerRef: string;
  rawPayload: string;
}): {
  ok: boolean;
  idempotent?: boolean;
  status: number;
  error?: string;
} {
  const db = getDb();
  const now = Date.now();

  const existingEvent = db
    .prepare('SELECT event_id FROM payment_webhook_events WHERE event_id = ?')
    .get(options.eventId);
  if (existingEvent) {
    return { ok: true, idempotent: true, status: 200 };
  }

  const order = getPaymentOrderById(options.orderId);
  if (!order) {
    return { ok: false, status: 404, error: 'order_not_found' };
  }

  if (order.provider !== options.provider) {
    return { ok: false, status: 400, error: 'provider_mismatch' };
  }

  if (order.status === 'paid') {
    // Idempotent re-delivery: record the event as an audit row so the
    // duplicate is visible, then report success without re-granting.
    db.prepare(
      'INSERT OR IGNORE INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
    ).run(options.eventId, options.provider, order.id, now);
    return { ok: true, idempotent: true, status: 200 };
  }

  // Soft-expired orders (F1) still exist as rows, so a late payment finds
  // them and gets a recoverable 409 order_expired instead of a 404
  // order_not_found with money unaccounted for.
  if (order.status === 'expired') {
    return { ok: false, status: 409, error: 'order_expired' };
  }

  if (order.status !== 'pending') {
    return { ok: false, status: 409, error: 'order_not_pending' };
  }

  if (order.expires_at !== null && order.expires_at !== undefined && order.expires_at <= now) {
    return { ok: false, status: 409, error: 'order_expired' };
  }

  if (options.paidAmountPiasters < order.amount_piasters) {
    return { ok: false, status: 400, error: 'amount_mismatch' };
  }

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const dupInsideTx = db
      .prepare('SELECT event_id FROM payment_webhook_events WHERE event_id = ?')
      .get(options.eventId);
    if (dupInsideTx) {
      db.exec('COMMIT;');
      return { ok: true, idempotent: true, status: 200 };
    }

    const freshOrder = getPaymentOrderById(options.orderId);
    if (!freshOrder) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 404, error: 'order_not_found' };
    }
    if (freshOrder.status === 'paid') {
      db.prepare(
        'INSERT OR IGNORE INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
      ).run(options.eventId, options.provider, freshOrder.id, now);
      db.exec('COMMIT;');
      return { ok: true, idempotent: true, status: 200 };
    }
    if (freshOrder.status === 'expired') {
      db.exec('ROLLBACK;');
      return { ok: false, status: 409, error: 'order_expired' };
    }
    if (freshOrder.status !== 'pending') {
      db.exec('ROLLBACK;');
      return { ok: false, status: 409, error: 'order_not_pending' };
    }
    if (
      freshOrder.expires_at !== null &&
      freshOrder.expires_at !== undefined &&
      freshOrder.expires_at <= now
    ) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 409, error: 'order_expired' };
    }

    const user = getUserById(freshOrder.user_id);
    if (!user) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 404, error: 'user_not_found' };
    }

    let currentUnits: string[] = [];
    try {
      currentUnits = JSON.parse(user.subscribed_unit_ids || '[]');
    } catch {
      currentUnits = [];
    }
    let orderUnits: string[] = [];
    try {
      orderUnits = JSON.parse(freshOrder.unit_ids || '[]');
    } catch {
      orderUnits = [];
    }

    const resolved = resolveSubscriptionEntitlements({
      gradeId: freshOrder.grade_id || user.grade_id,
      currentType: user.subscription_type,
      currentUnits,
      // Only the full 'term' plan grants via the term path; term-1,
      // term-2 and the programming bundle grant exactly the unit/track
      // ids stored on the order.
      grantedPlan: freshOrder.plan === 'term' ? 'term' : 'unit',
      grantedUnitIds: orderUnits,
    });

    if (!resolved.ok) {
      db.exec('ROLLBACK;');
      return { ok: false, status: 400, error: resolved.error };
    }

    const orderUpdate = db
      .prepare(
        `UPDATE payment_orders
       SET status = 'paid', provider_ref = ?, raw_payload = ?, updated_at = ?
       WHERE id = ? AND status = 'pending'`,
      )
      .run(options.providerRef, options.rawPayload.slice(0, 8000), now, freshOrder.id);

    if (orderUpdate.changes !== 1) {
      // Another delivery won the race and changed the order status: this is
      // a conflict, not a silent success.
      db.exec('ROLLBACK;');
      return { ok: false, status: 409, error: 'order_not_pending' };
    }

    db.prepare(
      'INSERT INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
    ).run(options.eventId, options.provider, freshOrder.id, now);

    const unitsJson = JSON.stringify(resolved.finalUnits);
    db.prepare(
      `UPDATE users
       SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ?
       WHERE id = ?`,
    ).run(resolved.newSubscriptionType, unitsJson, now, user.id);

    upsertProgressSubscription(
      user.id,
      freshOrder.grade_id || user.grade_id,
      resolved.newSubscriptionType,
      resolved.finalUnits,
    );

    db.exec('COMMIT;');
    return { ok: true, status: 200 };
  } catch {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    return { ok: false, status: 500, error: 'fulfillment_failed' };
  }
}
