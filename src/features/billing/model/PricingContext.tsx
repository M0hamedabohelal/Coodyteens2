'use client';

/**
 * Live pricing: fetches the admin-managed catalog from /api/pricing and falls
 * back to the bundled defaults until (or if) the request fails, so every
 * storefront surface always renders valid prices.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  GRADE_PRICING,
  ALL_PRICING_ITEMS,
  PROGRAMMING_PRICING,
  type GradePricing,
  type PricingItem,
  type ProgrammingPricing,
} from '@/features/billing/data/pricingPlans';
import {
  type AcademicSemesterId,
  DEFAULT_ACTIVE_SEMESTER,
  normalizeSemester,
} from '@/lib/academicTermPolicy';
import {
  type AccessControlPolicy,
  DEFAULT_ACCESS_CONTROL_POLICY,
  sanitizeAccessControlPolicy,
} from '@/lib/accessControlPolicy';
import { apiFetch } from '@/lib/client/api';

type PricingMap = Record<string, GradePricing>;

interface PricingApi {
  pricing: PricingMap;
  /** Grade-independent programming catalog (tracks + bundle), admin-merged. */
  programming: ProgrammingPricing;
  programmingItems: PricingItem[];
  activeSemester: AcademicSemesterId;
  isTerm2Locked: boolean;
  accessPolicy: AccessControlPolicy;
  ready: boolean;
  gradePricingFor: (gradeId?: string) => GradePricing;
  itemById: (id?: string, gradeId?: string) => PricingItem | undefined;
  refresh: () => Promise<void>;
}

const PricingContext = createContext<PricingApi | null>(null);

export const PricingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pricing, setPricing] = useState<PricingMap>(GRADE_PRICING);
  const [programming, setProgramming] = useState<ProgrammingPricing>(PROGRAMMING_PRICING);
  const [activeSemester, setActiveSemester] = useState<AcademicSemesterId>(DEFAULT_ACTIVE_SEMESTER);
  const [accessPolicy, setAccessPolicy] = useState<AccessControlPolicy>(
    DEFAULT_ACCESS_CONTROL_POLICY,
  );
  const [ready, setReady] = useState(false);

  const programmingItems = useMemo(
    () =>
      programming.tracks.map((t) => ({
        id: t.id,
        category: 'practical' as const,
        name: t.name,
        shortName: t.shortName,
        description: t.description,
        price: t.price,
        badge: t.badge,
        lessonsCount: t.topicsCount,
      })),
    [programming],
  );

  const refresh = useCallback(async () => {
    try {
      const res = await apiFetch('/api/pricing', { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        pricing?: PricingMap;
        programming?: ProgrammingPricing;
        activeSemester?: AcademicSemesterId;
        accessPolicy?: AccessControlPolicy;
      };
      if (data.pricing && Object.keys(data.pricing).length > 0) {
        setPricing(data.pricing);
      }
      if (data.programming && data.programming.tracks?.length > 0) {
        setProgramming(data.programming);
      }
      if (data.activeSemester) {
        setActiveSemester(normalizeSemester(data.activeSemester));
      }
      if (data.accessPolicy) {
        setAccessPolicy(sanitizeAccessControlPolicy(data.accessPolicy));
      }
    } catch {
      // Keep bundled defaults offline.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const gradePricingFor = useCallback(
    (gradeId?: string) =>
      pricing[gradeId || 'grade-2'] || pricing['grade-2'] || GRADE_PRICING['grade-2'],
    [pricing],
  );

  const itemById = useCallback(
    (id?: string, gradeId?: string): PricingItem | undefined => {
      if (gradeId && pricing[gradeId]) {
        const match = pricing[gradeId].individualItems.find((i) => i.id === id);
        if (match) return match;
      }
      for (const grade of Object.values(pricing)) {
        const match = grade.individualItems.find((i) => i.id === id);
        if (match) return match;
      }
      return (
        programmingItems.find((i) => i.id === id) || ALL_PRICING_ITEMS.find((i) => i.id === id)
      );
    },
    [pricing, programmingItems],
  );

  // Memoized like ProgressContext: without this, every provider render handed
  // every consumer a new value object and re-rendered the whole app.
  const value = useMemo<PricingApi>(
    () => ({
      pricing,
      programming,
      programmingItems,
      activeSemester,
      isTerm2Locked: activeSemester === 'sem-1',
      accessPolicy,
      ready,
      gradePricingFor,
      itemById,
      refresh,
    }),
    [
      pricing,
      programming,
      programmingItems,
      activeSemester,
      accessPolicy,
      ready,
      gradePricingFor,
      itemById,
      refresh,
    ],
  );

  return <PricingContext.Provider value={value}>{children}</PricingContext.Provider>;
};

export function usePricing(): PricingApi {
  const ctx = useContext(PricingContext);
  if (!ctx) throw new Error('usePricing must be used within PricingProvider');
  return ctx;
}
