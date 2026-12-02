import React, { useState } from 'react';
import { useAuth } from '@/features/auth';
import { useProgress } from '@/features/progress';
import { mockGrades } from '@/features/curriculum/data/mockCurriculum';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calendar,
  Layers,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';

export interface GradeSelectionPageProps {
  onNavigate: (path: string) => void;
}

export const GradeSelectionPage: React.FC<GradeSelectionPageProps> = ({ onNavigate }) => {
  const { setGrade, user } = useAuth();
  const { progress, setSelectedGradeId } = useProgress();
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [changingGrade, setChangingGrade] = useState(false);

  const handleSelectGrade = async (gradeId: string) => {
    if (changingGrade) return;
    // Already on this grade: just enter the curriculum.
    if (gradeId === (user?.gradeId || progress.selectedGradeId)) {
      setTimeout(() => {
        onNavigate('/dashboard');
      }, 100);
      return;
    }
    setGradeError(null);
    setChangingGrade(true);
    // The server updates users.grade_id and progress.selected_grade_id
    // together; the local switch happens only after it accepts the change.
    const ok = await setGrade(gradeId);
    setChangingGrade(false);
    if (!ok) {
      setGradeError(
        'تعذر تغيير الصف الدراسي. إذا كان لديك اشتراك مفعّل، لا يمكن تغيير الصف إلا عبر المشرف.',
      );
      return;
    }
    setSelectedGradeId(gradeId);
    if (user?.email) {
      const emailLower = user.email.toLowerCase().trim();
      localStorage.setItem(`egypt_edu_grade_selected_${emailLower}`, 'true');
      localStorage.setItem(`egypt_edu_grade_${emailLower}`, gradeId);
    }
    localStorage.setItem('egypt_edu_grade_selected', 'true');
    setTimeout(() => {
      onNavigate('/dashboard');
    }, 100);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 animate-fade-in text-center space-y-8">
      {/* Header */}
      <div className="space-y-3">
        <Badge variant="primary" size="md">
          تخصيص المنهج الدراسي
        </Badge>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--ink)]">اختار صفك الدراسي</h1>
        <p className="text-sm sm:text-base text-[var(--ink-muted)] max-w-xl mx-auto">
          اختر مرحلتك الدراسية للوصول الفوري إلى المنهج المخصص لك — الصف الأول بنظام الفصلين
          الدراسيين، أو الصف الثاني بمقرر العام الشامل بالوحدات.
        </p>
      </div>

      {/* Grade Cards Grid (2 Columns) */}
      {gradeError && (
        <div className="max-w-4xl mx-auto p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-medium flex items-start gap-2 text-start">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
          <span>{gradeError}</span>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-start max-w-4xl mx-auto">
        {mockGrades.map((grade) => {
          const isCurrentSelected = (user?.gradeId || progress.selectedGradeId) === grade.id;
          const isGrade1 = grade.id === 'grade-1';

          return (
            <Card
              key={grade.id}
              padding="lg"
              hoverable
              onClick={() => handleSelectGrade(grade.id)}
              className={`cursor-pointer transition-all duration-300 relative border-2 flex flex-col justify-between ${
                isCurrentSelected
                  ? 'border-[var(--primary)] ring-4 ring-[var(--primary)]/10 shadow-soft-lg bg-[var(--surface)]'
                  : 'border-[var(--line)] hover:border-[var(--primary)]/50 bg-[var(--surface)]'
              }`}
            >
              {isCurrentSelected && (
                <div className="absolute top-4 end-4">
                  <Badge variant="success" size="sm" icon={<CheckCircle2 className="w-3 h-3" />}>
                    الصف المحدد حالياً
                  </Badge>
                </div>
              )}

              <div className="space-y-5">
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl shrink-0 shadow-sm ${
                      isGrade1 ? 'bg-[var(--primary)] text-white' : 'bg-[var(--accent)] text-white'
                    }`}
                  >
                    {isGrade1 ? '1' : '2'}
                  </div>

                  <div>
                    <span className="text-xs font-bold text-[var(--ink-muted)] block">
                      المرحلة الثانوية العامة
                    </span>
                    <h2 className="text-xl font-extrabold text-[var(--ink)] mt-0.5">{grade.name}</h2>
                  </div>
                </div>

                {/* Structure badge */}
                <div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                      isGrade1
                        ? 'bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/20'
                        : 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/20'
                    }`}
                  >
                    {isGrade1 ? (
                      <>
                        <Calendar className="w-3.5 h-3.5" />
                        نظام الفصلين الدراسيين (ترمين: ترم أول + ترم ثانٍ)
                      </>
                    ) : (
                      <>
                        <Layers className="w-3.5 h-3.5" />
                        مقرر العام كاملاً (على بعضه بالوحدات فقط)
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                  {isGrade1
                    ? 'منهج مقسم على فصلين دراسيين: الترم الأول (الوحدتان 1 و 2) والترم الثاني (الوحدتان 3 و 4) مع اختبار تراكمي بعد كل وحدة.'
                    : 'منهج متكامل على بعضه بالوحدات المباشرة: 4 وحدات متسلسلة لقواعد البيانات والشبكات والذكاء الاصطناعي مع امتحانات تراكمية.'}
                </p>

                {/* Topics preview */}
                <div className="p-3.5 rounded-xl bg-[var(--bg-alt)]/70 border border-[var(--line)] space-y-2 text-xs">
                  {isGrade1 ? (
                    <>
                      <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
                        <BookOpen className="w-3.5 h-3.5 text-[var(--primary)]" />
                        <span>الترم الأول: الوحدة 1 (نظم التشغيل) + الوحدة 2 (الخوارزميات)</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
                        <BookOpen className="w-3.5 h-3.5 text-[var(--success)]" />
                        <span>الترم الثاني: الوحدة 3 (تصميم HTML) + الوحدة 4 (الأمن الرقمي)</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
                        <Layers className="w-3.5 h-3.5 text-[var(--accent)]" />
                        <span>مقسم بالوحدات فقط: 4 وحدات دراسية متصلة على مدار العام</span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold text-[var(--ink)]">
                        <Sparkles className="w-3.5 h-3.5 text-[var(--gold-ink)]" />
                        <span>الامتحانات التراكمية: تقييم شامل بعد الوحدات واختبارات نهائية</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="pt-4">
                <Button
                  variant={isCurrentSelected ? 'primary' : 'secondary'}
                  size="md"
                  fullWidth
                  icon={<ArrowLeft className="w-4 h-4 rtl:rotate-0" />}
                  iconPosition="end"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectGrade(grade.id);
                  }}
                >
                  {isCurrentSelected ? 'محدد حالياً (الدخول للمقرر)' : `الدخول لمقرر ${grade.name}`}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      <div className="text-xs text-[var(--ink-muted)] pt-4">
        <span>
          يمكنك التبديل بين الصفين الدراسيين في أي وقت من القائمة العلوية أو من داخل صفحة المنهج.
        </span>
      </div>
    </div>
  );
};
