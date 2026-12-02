import React from 'react';
import { CheckCircle2 } from 'lucide-react';

const GRADES_OPTIONS = [
  { id: 'grade-1', name: 'الصف الأول الثانوي' },
  { id: 'grade-2', name: 'الصف الثاني الثانوي' },
];

export interface SignUpGradeSelectorProps {
  gradeId: string;
  onSelectGrade: (gradeId: string) => void;
}

/**
 * Grade picker for the sign-up form.
 * Extracted from SignUpPage to keep the page under the line cap.
 */
export const SignUpGradeSelector: React.FC<SignUpGradeSelectorProps> = ({
  gradeId,
  onSelectGrade,
}) => (
  <div>
    <label className="block text-xs font-semibold text-[var(--ink)] mb-1.5">
      الصف الدراسي <span className="text-red-500">*</span>
    </label>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
      {GRADES_OPTIONS.map((opt) => {
        const isSelected = gradeId === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelectGrade(opt.id)}
            className={`p-3 rounded-xl border-2 text-start transition-all flex items-center gap-2 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              isSelected
                ? 'border-[var(--primary)] bg-[var(--primary-soft)]/60 shadow-xs ring-1 ring-[var(--primary)]/30'
                : 'border-[var(--line)] bg-[var(--surface)] hover:border-[var(--ink-muted)]/50'
            }`}
          >
            <span
              className={`w-4 h-4 rounded-full border-2 shrink-0 flex items-center justify-center transition-colors ${
                isSelected
                  ? 'border-[var(--primary)] bg-[var(--primary)]'
                  : 'border-[var(--ink-muted)]/50'
              }`}
            >
              {isSelected && <CheckCircle2 className="w-3 h-3 text-white" />}
            </span>
            <span
              className={`text-xs font-bold ${isSelected ? 'text-[var(--primary)]' : 'text-[var(--ink)]'}`}
            >
              {opt.name}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
