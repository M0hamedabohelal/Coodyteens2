'use client';

/**
 * Admin pricing editor: sets the subscription prices shown to students.
 * Changes persist server-side (SQLite settings: `pricing_overrides` per
 * grade and `programming_pricing_overrides` for tracks/bundle) and
 * immediately feed the public pricing page, checkout, and homepage
 * section through /api/pricing.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { Save, CheckCircle2, Wallet, Loader2 } from 'lucide-react';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { GRADE_PRICING, type GradePricing } from '@/features/billing/data/pricingPlans';
import { usePricing } from '@/features/billing/model/PricingContext';
import { apiFetch } from '@/lib/client/api';
import {
  ProgrammingPricingCard,
  type DraftProgramming,
} from '@/features/admin/components/ProgrammingPricingCard';
import {
  GradePricingCard,
  type DraftGrade,
} from '@/features/admin/components/GradePricingCard';

const toDraft = (pricing: GradePricing): DraftGrade => ({
  perUnitPrice: String(pricing.perUnitPrice),
  termPrice: String(pricing.fullTermPlan.price),
  term1Price: pricing.term1Plan ? String(pricing.term1Plan.price) : '',
  term2Price: pricing.term2Plan ? String(pricing.term2Plan.price) : '',
  itemPrices: Object.fromEntries(
    pricing.individualItems
      .filter((i) => i.category !== 'theoretical')
      .map((i) => [i.id, String(i.price)]),
  ),
});

export const AdminPricingPage: React.FC = () => {
  const { pricing, programming, refresh } = usePricing();
  const [drafts, setDrafts] = useState<Record<string, DraftGrade>>({});
  const [programmingDraft, setProgrammingDraft] = useState<DraftProgramming | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(Object.fromEntries(Object.entries(pricing).map(([id, p]) => [id, toDraft(p)])));
  }, [pricing]);

  useEffect(() => {
    setProgrammingDraft({
      bundlePrice: String(programming.bundlePlan.price),
      trackPrices: Object.fromEntries(programming.tracks.map((t) => [t.id, String(t.price)])),
    });
  }, [programming]);

  const gradeIds = useMemo(() => Object.keys(GRADE_PRICING), []);

  const updateField = (
    gradeId: string,
    field: 'perUnitPrice' | 'termPrice' | 'term1Price' | 'term2Price',
    value: string,
  ) => {
    setDrafts((prev) => ({ ...prev, [gradeId]: { ...prev[gradeId], [field]: value } }));
  };

  const updateItem = (gradeId: string, itemId: string, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [gradeId]: {
        ...prev[gradeId],
        itemPrices: { ...prev[gradeId]?.itemPrices, [itemId]: value },
      },
    }));
  };

  // Live preview of what students will see: original price = sum of items, discount derived from it
  const previewTerm = (gradeId: string) => {
    const draft = drafts[gradeId];
    const base = pricing[gradeId];
    if (!draft || !base) return null;
    const perUnit = Number(draft.perUnitPrice);
    const itemsSum = base.individualItems.reduce((sum, item) => {
      if (item.category === 'theoretical')
        return sum + (Number.isFinite(perUnit) ? perUnit : item.price);
      return sum + (Number(draft.itemPrices[item.id]) || 0);
    }, 0);
    const term = Number(draft.termPrice);
    const discount =
      itemsSum > 0 && Number.isFinite(term)
        ? Math.max(0, Math.round((1 - term / itemsSum) * 100))
        : 0;
    return { itemsSum, discount, term };
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const body: Record<
        string,
        {
          perUnitPrice: number;
          termPrice: number;
          term1Price?: number;
          term2Price?: number;
          itemPrices: Record<string, number>;
        }
      > & {
        programming?: { bundlePrice: number; trackPrices: Record<string, number> };
      } = {};
      for (const [gradeId, draft] of Object.entries(drafts)) {
        const perUnit = Number(draft.perUnitPrice);
        const term = Number(draft.termPrice);
        if (!Number.isFinite(perUnit) || perUnit < 0 || !Number.isFinite(term) || term < 0) {
          throw new Error('يرجى إدخال أسعار صحيحة (أرقام موجبة) لجميع الحقول.');
        }
        const itemPrices: Record<string, number> = {};
        for (const [itemId, raw] of Object.entries(draft.itemPrices)) {
          const price = Number(raw);
          if (!Number.isFinite(price) || price < 0) {
            throw new Error(`سعر غير صالح في أحد المسارات العملية (${itemId}).`);
          }
          itemPrices[itemId] = price;
        }
        const entry: {
          perUnitPrice: number;
          termPrice: number;
          term1Price?: number;
          term2Price?: number;
          itemPrices: Record<string, number>;
        } = { perUnitPrice: perUnit, termPrice: term, itemPrices };
        // Semester plans exist only for grade-1 (hasTerms).
        if (pricing[gradeId]?.term1Plan) {
          const term1 = Number(draft.term1Price);
          if (!Number.isFinite(term1) || term1 < 0) {
            throw new Error('يرجى إدخال سعر صحيح لباقة الترم الأول.');
          }
          entry.term1Price = term1;
        }
        if (pricing[gradeId]?.term2Plan) {
          const term2 = Number(draft.term2Price);
          if (!Number.isFinite(term2) || term2 < 0) {
            throw new Error('يرجى إدخال سعر صحيح لباقة الترم الثاني.');
          }
          entry.term2Price = term2;
        }
        body[gradeId] = entry;
      }

      if (programmingDraft) {
        const bundlePrice = Number(programmingDraft.bundlePrice);
        if (!Number.isFinite(bundlePrice) || bundlePrice < 0) {
          throw new Error('يرجى إدخال سعر صحيح للباقة البرمجية الشاملة.');
        }
        const trackPrices: Record<string, number> = {};
        for (const [trackId, raw] of Object.entries(programmingDraft.trackPrices)) {
          const price = Number(raw);
          if (!Number.isFinite(price) || price < 0) {
            throw new Error(`سعر غير صالح في أحد المسارات البرمجية (${trackId}).`);
          }
          trackPrices[trackId] = price;
        }
        body.programming = { bundlePrice, trackPrices };
      }

      const res = await apiFetch('/api/admin/pricing', {
        method: 'POST',
        body,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || 'تعذر حفظ الأسعار. حاول مرة أخرى.');
      }
      await refresh();
      setNotice('تم حفظ الأسعار بنجاح — ظهرت فوراً على صفحة الاشتراكات وصفحة الدفع.');
      setTimeout(() => setNotice(null), 5000);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'حدث خطأ غير متوقع.');
      setTimeout(() => setError(null), 6000);
    } finally {
      setSaving(false);
    }
  };

  const gradeLabel = (gradeId: string) =>
    gradeId === 'grade-1' ? 'الصف الأول الثانوي' : 'الصف الثاني الثانوي';

  return (
    <div className="space-y-6 animate-fade-in">
      {notice && (
        <div className="p-3.5 rounded-xl bg-success/10 dark:bg-success/15 border border-success/25 dark:border-success/30 text-success text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] text-xs font-semibold">
          {error}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">
            إدارة الاشتراكات
          </Badge>
          <h1 className="text-2xl font-extrabold text-ink dark:text-white flex items-center gap-2">
            <Wallet className="w-6 h-6 text-primary" />
            أسعار الاشتراكات
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted">
            حدد سعر الوحدة الدراسية والمسارات العملية وباقة الترم الكامل لكل صف — تُطبق فوراً على كل
            صفحات المنصة.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={handleSave}
          disabled={saving || Object.keys(drafts).length === 0}
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{saving ? 'جاري الحفظ...' : 'حفظ الأسعار'}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {gradeIds.map((gradeId) => {
          const draft = drafts[gradeId];
          const gradePricing = pricing[gradeId];
          if (!draft || !gradePricing) return null;
          return (
            <GradePricingCard
              key={gradeId}
              gradeId={gradeId}
              gradeLabel={gradeLabel(gradeId)}
              gradePricing={gradePricing}
              draft={draft}
              preview={previewTerm(gradeId)}
              onFieldChange={(field, value) => updateField(gradeId, field, value)}
              onItemChange={(itemId, value) => updateItem(gradeId, itemId, value)}
            />
          );
        })}
      </div>

      {/* Programming catalog (grade-independent): bundle + per-track prices (E8) */}
      {programmingDraft && (
        <ProgrammingPricingCard
          programming={programming}
          draft={programmingDraft}
          onBundlePriceChange={(value) =>
            setProgrammingDraft((prev) => (prev ? { ...prev, bundlePrice: value } : prev))
          }
          onTrackPriceChange={(trackId, value) =>
            setProgrammingDraft((prev) =>
              prev
                ? { ...prev, trackPrices: { ...prev.trackPrices, [trackId]: value } }
                : prev,
            )
          }
        />
      )}
    </div>
  );
};
