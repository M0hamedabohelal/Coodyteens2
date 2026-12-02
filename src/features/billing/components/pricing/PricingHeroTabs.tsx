'use client';

import React from 'react';
import { BookOpen, Calendar, Code2, GraduationCap, Layers, Sparkles } from 'lucide-react';
import { Grade } from '@/shared/types';

interface PricingHeroTabsProps {
  activeCategory: 'secondary' | 'programming';
  onSelectCategory: (cat: 'secondary' | 'programming') => void;
  grades: Grade[];
  selectedGradeId: string;
  onSelectGrade: (gradeId: string) => void;
  isGrade1: boolean;
  isTerm2Locked: boolean;
}

export const PricingHeroTabs: React.FC<PricingHeroTabsProps> = ({
  activeCategory,
  onSelectCategory,
  grades,
  selectedGradeId,
  onSelectGrade,
  isGrade1,
  isTerm2Locked,
}) => (
  <>
    <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
      <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold bg-[var(--accent-soft)] text-[var(--accent)] mb-4">
        <Sparkles className="w-3.5 h-3.5" />
        <span>خطط دراسية وبرمجية مفصولة ومرنة</span>
      </span>
      <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold font-heading text-[var(--ink)] leading-[1.3] mb-4">
        <span className="block">باقات واشتراكات منصة CodyTeens</span>
        <span className="block mt-1.5 text-[var(--primary)]">اختر ما يناسب مسارك وتطلعاتك</span>
      </h1>
      <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed">
        فصل كامل بين مقررات المناهج الثانوية (أولى وتانية ثانوي) وبين مسارات تعليم لغات البرمجة
        العملية — اشترك في المنهج الدراسي فقط، أو في لغات البرمجة فقط، أو كلاهما!
      </p>

      <div className="mt-8 flex items-center justify-center">
        <div className="p-1.5 rounded-2xl bg-[var(--surface)] border-2 border-[var(--primary)]/30 shadow-md flex flex-col sm:flex-row gap-1.5 sm:gap-2 max-w-full w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onSelectCategory('secondary')}
            className={`px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeCategory === 'secondary'
                ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>اشتراكات المنهج الثانوي (أولى وتانية ثانوي)</span>
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('programming')}
            className={`px-4 sm:px-6 py-3 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
              activeCategory === 'programming'
                ? 'bg-accent text-white shadow-xs'
                : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
            }`}
          >
            <Code2 className="w-4 h-4 shrink-0" />
            <span>اشتراكات تعليم لغات البرمجة (مستقلة)</span>
          </button>
        </div>
      </div>
    </div>

    {activeCategory === 'secondary' && (
      <div className="text-center space-y-4 mb-12">
        <span className="text-xs font-bold text-[var(--ink-muted)] block">
          اختر المرحلة الثانوية:
        </span>
        <div className="flex flex-wrap justify-center sm:inline-flex p-1.5 rounded-2xl bg-[var(--surface)] border border-[var(--line)] shadow-xs gap-1.5 sm:gap-2 max-w-full">
          {grades.map((grade) => {
            const isSelected = selectedGradeId === grade.id;
            const isG1 = grade.id === 'grade-1';

            return (
              <button
                key={grade.id}
                type="button"
                onClick={() => onSelectGrade(grade.id)}
                className={`px-3.5 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--primary)] text-white dark:text-[var(--bg)] shadow-xs'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--bg-alt)]'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                <span>{grade.name}</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-normal ${isSelected ? 'bg-white/20 text-white dark:bg-[var(--bg)]/15 dark:text-[var(--bg)]' : 'bg-[var(--bg-alt)] text-[var(--ink-2)]'}`}
                >
                  {isG1 ? 'ترمين' : 'بالوحدات'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="max-w-2xl mx-auto">
          {isGrade1 ? (
            <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-900 dark:text-blue-200 text-xs font-bold flex items-center justify-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
              <span>
                الصف الأول الثانوي مقسم إلى فصلين دراسيين مع اختبار تراكمي بعد كل وحدة
                {isTerm2Locked ? ' — الترم الثاني مقفول بالكامل حالياً أثناء الترم الأول.' : '.'}
              </span>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-accent-soft dark:bg-accent-soft border border-accent/25 dark:border-accent/30 text-accent dark:text-accent text-xs font-bold flex items-center justify-center gap-2">
              <Layers className="w-4 h-4 text-accent shrink-0" />
              <span>
                الصف الثاني الثانوي مقرر العام الدراسي كاملاً على بعضه (مقسم بالوحدات المباشرة فقط من
                الوحدة 1 إلى 4).
              </span>
            </div>
          )}
        </div>
      </div>
    )}
  </>
);
