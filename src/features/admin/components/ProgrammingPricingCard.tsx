'use client';

import React from 'react';
import { Tag } from 'lucide-react';
import { Card } from '@/shared/ui/layout/Card';
import { Badge } from '@/shared/ui/display/Badge';
import type { ProgrammingPricing } from '@/features/billing/data/pricingPlans';

export interface DraftProgramming {
  bundlePrice: string;
  trackPrices: Record<string, string>;
}

interface ProgrammingPricingCardProps {
  programming: ProgrammingPricing;
  draft: DraftProgramming;
  onBundlePriceChange: (value: string) => void;
  onTrackPriceChange: (trackId: string, value: string) => void;
}

/**
 * Programming catalog pricing (grade-independent): the bundle and the
 * per-track prices. Extracted from AdminPricingPage to keep that file
 * under the 300-line rule.
 */
export const ProgrammingPricingCard: React.FC<ProgrammingPricingCardProps> = ({
  programming,
  draft,
  onBundlePriceChange,
  onTrackPriceChange,
}) => (
  <Card padding="lg" className="border border-[var(--line)] bg-[var(--surface)] space-y-5">
    <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
      <h3 className="text-base font-bold text-ink dark:text-white">
        المسارات البرمجية والباقة الشاملة
      </h3>
      <Badge variant="purple" size="sm">
        مستقلة عن الصف الدراسي
      </Badge>
    </div>

    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-ink dark:text-white mb-1.5">
          سعر الباقة البرمجية الشاملة (ج.م)
        </label>
        <input
          type="number"
          min={0}
          value={draft.bundlePrice}
          onChange={(e) => onBundlePriceChange(e.target.value)}
          className="w-full px-4 py-2 rounded-xl border border-[var(--line)] text-sm text-ink dark:text-white bg-[var(--surface)] font-mono"
          dir="ltr"
        />
        <p className="text-xs text-ink-muted mt-1">كافة لغات ومسارات البرمجة معاً</p>
      </div>
    </div>

    <div className="space-y-3">
      <h4 className="text-xs font-bold text-ink dark:text-white flex items-center gap-1.5">
        <Tag className="w-3.5 h-3.5 text-accent" />
        المسارات البرمجية (لكل مسار سعر مستقل)
      </h4>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {programming.tracks.map((track) => (
          <div
            key={track.id}
            className="p-3 rounded-xl bg-[var(--bg-alt)] border border-[var(--line)]"
          >
            <span className="text-xs font-bold text-ink dark:text-white block mb-1.5">
              {track.shortName}
            </span>
            <input
              type="number"
              min={0}
              value={draft.trackPrices[track.id] ?? ''}
              onChange={(e) => onTrackPriceChange(track.id, e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-line dark:border-[var(--line)] text-xs text-ink dark:text-white bg-[var(--surface)] font-mono"
              dir="ltr"
            />
          </div>
        ))}
      </div>
    </div>
  </Card>
);
