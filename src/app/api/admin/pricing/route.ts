import { NextResponse, type NextRequest } from 'next/server';
import { requireAdmin, adminDenied } from '@/lib/adminGuard';
import {
  setPricingOverrides,
  getPricingOverrides,
  getMergedPricing,
  getMergedProgrammingPricing,
  getProgrammingPricingOverrides,
  setProgrammingPricingOverrides,
  type GradePricingOverride,
  type ProgrammingPricingOverride,
} from '@/lib/pricing';
import {
  GRADE_PRICING,
  PROGRAMMING_PRICING,
} from '@/features/billing/data/pricingPlans';
import { validateOrigin } from '@/lib/server/security';

const VALID_GRADES = Object.keys(GRADE_PRICING);

/**
 * Prices must be whole EGP amounts >= 1. A negative/non-finite value used to be
 * silently clamped to 0, which turned a typo into a free plan; now it is a 400.
 */
const parsePrice = (n: unknown): number | null => {
  const num = typeof n === 'number' ? n : Number(n);
  if (!Number.isFinite(num) || num < 1 || num > 1000000) return null;
  return Math.round(num);
};

/**
 * Update subscription prices. Body: { [gradeId]: { perUnitPrice?,
 * termPrice?, term1Price?, term2Price?, itemPrices?: { [itemId]: number } },
 * programming?: { bundlePrice?, trackPrices?: { [trackId]: number } } }
 * — merges into the stored overrides and returns the newly merged public
 * pricing (grades + programming catalog).
 */
export async function POST(request: NextRequest) {
  if (!validateOrigin(request)) {
    return NextResponse.json({ error: 'forbidden' }, { status: 403 });
  }

  const admin = await requireAdmin(request);
  if (!admin) return adminDenied();

  let body: Record<
    string,
    {
      perUnitPrice?: number;
      termPrice?: number;
      term1Price?: number;
      term2Price?: number;
      itemPrices?: Record<string, number>;
      bundlePrice?: number;
      trackPrices?: Record<string, number>;
    }
  > = {};
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'invalid_body', message: 'صيغة البيانات غير صحيحة.' },
      { status: 400 },
    );
  }

  const current = await getPricingOverrides();
  const next: Record<string, GradePricingOverride> = { ...current };

  // (E8) Grade-independent programming catalog: bundle + per-track prices.
  const programmingUpdate = body.programming;
  if (programmingUpdate && typeof programmingUpdate === 'object') {
    const mergedProgramming: ProgrammingPricingOverride = {
      ...getProgrammingPricingOverrides(),
    };
    if (programmingUpdate.bundlePrice !== undefined) {
      const bundlePrice = parsePrice(programmingUpdate.bundlePrice);
      if (bundlePrice === null) {
        return NextResponse.json(
          {
            error: 'invalid_price',
            message: 'سعر الباقة البرمجية الشاملة غير صالح (يجب أن يكون رقماً بين 1 و1000000).',
          },
          { status: 400 },
        );
      }
      mergedProgramming.bundlePrice = bundlePrice;
    }
    if (programmingUpdate.trackPrices && typeof programmingUpdate.trackPrices === 'object') {
      const trackPrices: Record<string, number> = { ...mergedProgramming.trackPrices };
      const validTrackIds = PROGRAMMING_PRICING.tracks.map((t) => t.id);
      for (const [trackId, price] of Object.entries(programmingUpdate.trackPrices)) {
        if (!validTrackIds.includes(trackId)) continue;
        const clean = parsePrice(price);
        if (clean === null) {
          return NextResponse.json(
            {
              error: 'invalid_price',
              message: `سعر المسار ${trackId} غير صالح (يجب أن يكون رقماً بين 1 و1000000).`,
            },
            { status: 400 },
          );
        }
        trackPrices[trackId] = clean;
      }
      mergedProgramming.trackPrices = trackPrices;
    }
    setProgrammingPricingOverrides(mergedProgramming);
  }

  for (const [gradeId, update] of Object.entries(body)) {
    if (!VALID_GRADES.includes(gradeId) || !update || typeof update !== 'object') continue;
    const merged: GradePricingOverride = { ...next[gradeId] };

    if (update.perUnitPrice !== undefined) {
      const perUnitPrice = parsePrice(update.perUnitPrice);
      if (perUnitPrice === null) {
        return NextResponse.json(
          {
            error: 'invalid_price',
            message: `سعر الوحدة لـ${gradeId} غير صالح (يجب أن يكون رقماً بين 1 و1000000).`,
          },
          { status: 400 },
        );
      }
      merged.perUnitPrice = perUnitPrice;
    }

    if (update.termPrice !== undefined) {
      const termPrice = parsePrice(update.termPrice);
      if (termPrice === null) {
        return NextResponse.json(
          {
            error: 'invalid_price',
            message: `سعر الترم لـ${gradeId} غير صالح (يجب أن يكون رقماً بين 1 و1000000).`,
          },
          { status: 400 },
        );
      }
      merged.termPrice = termPrice;
    }

    // (E8) Semester-plan prices: without these the admin could re-price
    // the full-term plan while term-1/term-2 stayed at bundled prices.
    for (const field of ['term1Price', 'term2Price'] as const) {
      if (update[field] !== undefined) {
        const price = parsePrice(update[field]);
        if (price === null) {
          return NextResponse.json(
            {
              error: 'invalid_price',
              message: `سعر ${field === 'term1Price' ? 'الترم الأول' : 'الترم الثاني'} لـ${gradeId} غير صالح (يجب أن يكون رقماً بين 1 و1000000).`,
            },
            { status: 400 },
          );
        }
        merged[field] = price;
      }
    }

    if (update.itemPrices && typeof update.itemPrices === 'object') {
      const itemPrices: Record<string, number> = { ...merged.itemPrices };
      const validIds = GRADE_PRICING[gradeId].individualItems
        .filter((i) => i.category !== 'theoretical')
        .map((i) => i.id);
      for (const [itemId, price] of Object.entries(update.itemPrices)) {
        if (!validIds.includes(itemId)) continue;
        const clean = parsePrice(price);
        if (clean === null) {
          return NextResponse.json(
            {
              error: 'invalid_price',
              message: `سعر البند ${itemId} غير صالح (يجب أن يكون رقماً بين 1 و1000000).`,
            },
            { status: 400 },
          );
        }
        itemPrices[itemId] = clean;
      }
      merged.itemPrices = itemPrices;
    }

    next[gradeId] = merged;
  }

  setPricingOverrides(next);
  const pricing = await getMergedPricing();
  const programming = getMergedProgrammingPricing();
  return NextResponse.json({ success: true, pricing, programming });
}
