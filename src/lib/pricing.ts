/**
 * Pricing composition: bundled defaults + admin overrides → the exact shape
 * the storefront renders (per-unit price, term plan with computed original
 * price / discount, and individual items).
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  GRADE_PRICING,
  PROGRAMMING_PRICING,
  type GradePricing,
  type PricingItem,
  type ProgrammingPricing,
} from '@/features/billing/data/pricingPlans';
import { getSetting, setSetting } from '@/lib/server/db';

/**
 * Admin price overrides live in SQLite (`settings.pricing_overrides`).
 * They used to live in `.data/store.json`, which is lost on any host without a
 * persistent disk (Vercel/serverless containers) — pricing must survive redeploys.
 */
export interface GradePricingOverride {
  perUnitPrice?: number;
  termPrice?: number;
  /** Grade-1 semester-plan prices (term1Plan / term2Plan). */
  term1Price?: number;
  term2Price?: number;
  /** Practical-track item prices keyed by item id (e.g. python, javascript). */
  itemPrices?: Record<string, number>;
}

/**
 * Admin overrides for the grade-independent programming catalog
 * (tracks + bundle), stored separately from the per-grade overrides.
 */
export interface ProgrammingPricingOverride {
  bundlePrice?: number;
  /** Track prices keyed by track id (e.g. track-python). */
  trackPrices?: Record<string, number>;
}

const PRICING_SETTING_KEY = 'pricing_overrides';
const PROGRAMMING_PRICING_SETTING_KEY = 'programming_pricing_overrides';

/** One-time import of overrides written by the legacy `.data/store.json`. */
function readLegacyOverrides(): Record<string, GradePricingOverride> {
  if (process.env.VITEST) return {};
  try {
    const file = path.join(process.cwd(), '.data', 'store.json');
    if (!fs.existsSync(file)) return {};
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8')) as {
      pricing?: Record<string, GradePricingOverride>;
    };
    return parsed.pricing && typeof parsed.pricing === 'object' ? parsed.pricing : {};
  } catch {
    return {};
  }
}

export async function getPricingOverrides(): Promise<Record<string, GradePricingOverride>> {
  const raw = getSetting(PRICING_SETTING_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Record<string, GradePricingOverride>;
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }
  // First read after the migration: carry old JSON overrides into SQLite once.
  const legacy = readLegacyOverrides();
  if (Object.keys(legacy).length > 0) {
    setPricingOverrides(legacy);
    return legacy;
  }
  return {};
}

export function setPricingOverrides(overrides: Record<string, GradePricingOverride>): void {
  setSetting(PRICING_SETTING_KEY, JSON.stringify(overrides));
}

export function getProgrammingPricingOverrides(): ProgrammingPricingOverride {
  const raw = getSetting(PROGRAMMING_PRICING_SETTING_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as ProgrammingPricingOverride;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function setProgrammingPricingOverrides(override: ProgrammingPricingOverride): void {
  setSetting(PROGRAMMING_PRICING_SETTING_KEY, JSON.stringify(override));
}

/** Bundled programming catalog merged with admin overrides (E8). */
export function getMergedProgrammingPricing(): ProgrammingPricing {
  const override = getProgrammingPricingOverrides();
  const tracks = PROGRAMMING_PRICING.tracks.map((t) => ({
    ...t,
    price: override.trackPrices?.[t.id] ?? t.price,
  }));
  const tracksSum = tracks.reduce((s, t) => s + t.price, 0);
  const bundlePrice = override.bundlePrice ?? PROGRAMMING_PRICING.bundlePlan.price;
  const discount =
    tracksSum > 0 ? Math.max(0, Math.round((1 - bundlePrice / tracksSum) * 100)) : 0;
  return {
    bundlePlan: {
      ...PROGRAMMING_PRICING.bundlePlan,
      price: bundlePrice,
      originalPrice: tracksSum,
      discountPercentage: `${discount}%`,
      badge:
        discount > 0
          ? `الباقة البرمجية الشاملة • وفر ${discount}%`
          : 'الباقة البرمجية الشاملة',
    },
    tracks,
  };
}

/** Merged programming tracks in PricingItem shape (unified item catalog). */
export function getMergedProgrammingItems(): PricingItem[] {
  return getMergedProgrammingPricing().tracks.map((t) => ({
    id: t.id,
    category: 'practical' as const,
    name: t.name,
    shortName: t.shortName,
    description: t.description,
    price: t.price,
    badge: t.badge,
    lessonsCount: t.topicsCount,
  }));
}

const round = (n: number) => Math.round(n * 100) / 100;

export function mergeGradePricing(
  gradeId: string,
  override: GradePricingOverride | undefined,
): GradePricing {
  const base = GRADE_PRICING[gradeId];
  if (!base) return GRADE_PRICING['grade-2'];

  const perUnitPrice = override?.perUnitPrice ?? base.perUnitPrice;

  const individualItems: PricingItem[] = base.individualItems.map((item) => ({
    ...item,
    price:
      item.category === 'theoretical'
        ? perUnitPrice
        : (override?.itemPrices?.[item.id] ?? item.price),
  }));

  const termPrice = override?.termPrice ?? base.fullTermPlan.price;
  const originalPrice = round(individualItems.reduce((sum, i) => sum + i.price, 0));
  const discount =
    originalPrice > 0 ? Math.max(0, Math.round((1 - termPrice / originalPrice) * 100)) : 0;

  return {
    ...base,
    perUnitPrice,
    fullTermPlan: {
      ...base.fullTermPlan,
      price: termPrice,
      originalPrice,
      discountPercentage: `${discount}%`,
      badge: discount > 0 ? `الأكثر توفيراً • وفر ${discount}%` : 'الأكثر توفيراً',
    },
    term1Plan: base.term1Plan
      ? {
          ...base.term1Plan,
          // (E8) Admin term overrides re-price the semester plans too;
          // without this an admin could change the full-term price while
          // term-1/term-2 stayed stuck at their bundled prices.
          price: override?.term1Price ?? base.term1Plan.price,
          originalPrice: round(
            individualItems
              .filter((i) => i.semesterId === 'sem-1')
              .reduce((s, i) => s + i.price, 0),
          ),
        }
      : undefined,
    term2Plan: base.term2Plan
      ? {
          ...base.term2Plan,
          price: override?.term2Price ?? base.term2Plan.price,
          originalPrice: round(
            individualItems
              .filter((i) => i.semesterId === 'sem-2')
              .reduce((s, i) => s + i.price, 0),
          ),
        }
      : undefined,
    individualItems,
  };
}

export async function getMergedPricing(): Promise<Record<string, GradePricing>> {
  const overrides = await getPricingOverrides();
  const pricing: Record<string, GradePricing> = {};
  for (const gradeId of Object.keys(GRADE_PRICING)) {
    pricing[gradeId] = mergeGradePricing(gradeId, overrides[gradeId]);
  }
  return pricing;
}
