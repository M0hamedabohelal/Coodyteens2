import { getDb, getUserById } from '@/lib/server/db';
import type { PaymentProvider } from './providers';
import { getPaymentOrderById, upsertProgressSubscription } from './orderCreation';

/**
 * Revokes a previously paid order on a verified refund / void / chargeback:
 * marks the order `refunded`, removes the units it granted (downgrading the
 * entitlement), and records the webhook event instead of dropping it.
 */
export function revokePaymentOrder(options: {
  eventId: string;
  provider: PaymentProvider;
  orderId: string;
  providerRef: string;
  rawPayload: string;
}): { ok: boolean; idempotent?: boolean; status: number; error?: string } {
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
  if (order.status === 'refunded') {
    db.prepare(
      'INSERT OR IGNORE INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
    ).run(options.eventId, options.provider, order.id, now);
    return { ok: true, idempotent: true, status: 200 };
  }
  if (order.status === 'pending') {
    // Never granted: just close the order and record the event.
    db.exec('BEGIN IMMEDIATE TRANSACTION;');
    try {
      db.prepare(
        `UPDATE payment_orders SET status = 'refunded', provider_ref = ?, raw_payload = ?, updated_at = ?
         WHERE id = ? AND status = 'pending'`,
      ).run(options.providerRef, options.rawPayload.slice(0, 8000), now, order.id);
      db.prepare(
        'INSERT INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
      ).run(options.eventId, options.provider, order.id, now);
      db.exec('COMMIT;');
      return { ok: true, status: 200 };
    } catch {
      try {
        db.exec('ROLLBACK;');
      } catch {}
      return { ok: false, status: 500, error: 'revocation_failed' };
    }
  }
  if (order.status !== 'paid') {
    return { ok: false, status: 409, error: 'order_not_paid' };
  }

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const freshOrder = getPaymentOrderById(options.orderId);
    if (!freshOrder || freshOrder.status !== 'paid') {
      db.exec('ROLLBACK;');
      return { ok: false, status: 409, error: 'order_not_paid' };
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

    let nextType = user.subscription_type;
    let nextUnits = currentUnits;
    if (freshOrder.plan === 'term') {
      // A term grant covered everything: only downgrade when the user is
      // still on term (a later unit grant must not be wiped by this refund).
      if (user.subscription_type === 'term') {
        nextType = 'none';
        nextUnits = [];
      }
    } else {
      nextUnits = currentUnits.filter((unit) => !orderUnits.includes(unit));
      if (nextUnits.length === 0 && user.subscription_type === 'unit') {
        nextType = 'none';
      }
    }

    db.prepare(
      `UPDATE payment_orders SET status = 'refunded', provider_ref = ?, raw_payload = ?, updated_at = ?
       WHERE id = ? AND status = 'paid'`,
    ).run(options.providerRef, options.rawPayload.slice(0, 8000), now, freshOrder.id);

    db.prepare(
      'INSERT INTO payment_webhook_events (event_id, provider, order_id, received_at) VALUES (?, ?, ?, ?)',
    ).run(options.eventId, options.provider, freshOrder.id, now);

    db.prepare(
      `UPDATE users SET subscription_type = ?, subscribed_unit_ids = ?, updated_at = ? WHERE id = ?`,
    ).run(nextType, JSON.stringify(nextUnits), now, user.id);

    upsertProgressSubscription(
      user.id,
      freshOrder.grade_id || user.grade_id,
      nextType,
      nextUnits,
    );

    db.exec('COMMIT;');
    return { ok: true, status: 200 };
  } catch {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    return { ok: false, status: 500, error: 'revocation_failed' };
  }
}
