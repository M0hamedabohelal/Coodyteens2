import React from 'react';
import { ExamResult } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';

export interface ProgressResultsTableProps {
  recentResults: ExamResult[];
}

const RESULT_TYPE_LABELS: Record<string, string> = {
  lesson: 'اختبار درس',
  unit_exam: 'اختبار وحدة',
  cumulative_exam: 'تراكمي متعدد الوحدات',
};

/**
 * Documented exam-results history for the progress report.
 * Extracted from ProgressReportPage to keep the page under the line cap.
 */
export const ProgressResultsTable: React.FC<ProgressResultsTableProps> = ({
  recentResults,
}) => (
  <div className="space-y-4">
    <h3 className="text-lg font-bold text-ink">سجل نتائج الاختبارات الموثقة</h3>

    {recentResults.length === 0 ? (
      <Card
        padding="md"
        className="border border-[var(--line)] text-center text-xs text-ink-muted py-8"
      >
        لم تسجل أي نتائج حتى الآن.
      </Card>
    ) : (
      <div className="bg-[var(--surface)] rounded-2xl border border-[var(--line)] overflow-hidden shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-[var(--bg-alt)]/60 text-ink-muted font-bold border-b border-[var(--line)]">
                <th className="p-4">اسم التقييم / الاختبار</th>
                <th className="p-4">النوع</th>
                <th className="p-4">الدرجة</th>
                <th className="p-4">النسبة</th>
                <th className="p-4">التاريخ والوقت</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line/60">
              {recentResults.map((r, idx) => (
                <tr key={idx} className="hover:bg-bg-alt/20">
                  <td className="p-4 font-bold text-ink">{r.title}</td>
                  <td className="p-4 text-ink-muted">
                    {RESULT_TYPE_LABELS[r.type] || 'تقييم برمجي'}
                  </td>
                  <td className="p-4 font-bold text-ink">
                    {r.score} / {r.totalQuestions}
                  </td>
                  <td className="p-4 font-bold">
                    <span className={r.passed ? 'text-success' : 'text-[var(--danger)]'}>
                      {r.percentage}%
                    </span>
                  </td>
                  <td className="p-4 text-ink-muted font-mono text-xs">{r.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}
  </div>
);
