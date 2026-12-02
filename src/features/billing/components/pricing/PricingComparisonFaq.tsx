'use client';

import React from 'react';
import { Check, ChevronDown, X } from 'lucide-react';

export interface ComparisonRow {
  feature: string;
  unit: boolean;
  term: boolean;
}

export interface FaqItem {
  q: string;
  a: string;
}

interface PricingComparisonFaqProps {
  comparisonRows: ComparisonRow[];
  faqs: FaqItem[];
  openFaq: number | null;
  onToggleFaq: (idx: number | null) => void;
}

export const PricingComparisonFaq: React.FC<PricingComparisonFaqProps> = ({
  comparisonRows,
  faqs,
  openFaq,
  onToggleFaq,
}) => (
  <>
    <div className="mt-20 max-w-4xl mx-auto mb-20">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
          مقارنة مزايا الاشتراكات
        </h2>
        <p className="text-sm text-[var(--ink-muted)]">
          جدول يوضح الفروق بين اشتراك الوحدة المنفردة واشتراك الباقات الكاملة
        </p>
      </div>

      <div className="rounded-panel bg-[var(--surface)] border border-[var(--line)] overflow-x-auto shadow-xs">
        <table className="w-full text-start text-xs sm:text-sm">
          <thead>
            <tr className="bg-[var(--bg-alt)] border-b border-[var(--line)]">
              <th className="py-3.5 sm:py-4 px-3.5 sm:px-6 font-semibold text-[var(--ink)]">
                الميزة التعليمية
              </th>
              <th className="py-3.5 sm:py-4 px-2.5 sm:px-6 font-semibold text-[var(--ink)] text-center w-20 sm:w-44">
                الوحدة
              </th>
              <th className="py-3.5 sm:py-4 px-2.5 sm:px-6 font-semibold text-[var(--primary)] text-center w-24 sm:w-52">
                الباقة الكاملة
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)]">
            {comparisonRows.map((row, idx) => (
              <tr key={idx} className="hover:bg-[var(--bg-alt)]/50 transition-colors">
                <td className="py-3.5 sm:py-4 px-3.5 sm:px-6 text-[var(--ink)] font-medium">
                  {row.feature}
                </td>
                <td className="py-3.5 sm:py-4 px-2.5 sm:px-6 text-center text-xs">
                  {row.unit ? (
                    <Check className="w-5 h-5 text-[var(--primary)] mx-auto" />
                  ) : (
                    <X className="w-5 h-5 text-[var(--ink-muted)]/50 mx-auto" />
                  )}
                </td>
                <td className="py-3.5 sm:py-4 px-2.5 sm:px-6 text-center text-xs">
                  {row.term ? (
                    <Check className="w-5 h-5 text-[var(--primary)] mx-auto" />
                  ) : (
                    <X className="w-5 h-5 text-[var(--ink-muted)]/50 mx-auto" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    <div className="max-w-3xl mx-auto mb-16">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold font-heading text-[var(--ink)] mb-2">
          الأسئلة الشائعة حول التسعير والاشتراك
        </h2>
      </div>
      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openFaq === idx;
          return (
            <div
              key={idx}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--line)] overflow-hidden transition-all"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => onToggleFaq(isOpen ? null : idx)}
                className="w-full py-4 px-6 text-start flex items-center justify-between gap-4 font-semibold text-[var(--ink)] text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)]/40 cursor-pointer"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--ink-muted)] transition-transform duration-200 shrink-0 ${
                    isOpen ? 'rotate-180 text-[var(--primary)]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-6 pb-4 pt-1 text-sm text-[var(--ink-muted)] leading-relaxed border-t border-[var(--line)]/50">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  </>
);
