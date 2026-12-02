import React, { useState } from 'react';
import { useCurriculum } from '@/features/curriculum';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { QuestionModal } from '@/features/admin/components/modals/QuestionModal';
import { Plus, HelpCircle, Clock, CheckCircle2, Trash2 } from 'lucide-react';

export const AdminExamsPage: React.FC = () => {
  const { cumulativeExams, addQuestionToCumulativeExam, deleteQuestionFromCumulativeExam } =
    useCurriculum();
  const [selectedExamId, setSelectedExamId] = useState<string>(cumulativeExams[0]?.id || '');
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  const activeExam = cumulativeExams.find((e) => e.id === selectedExamId) || cumulativeExams[0];

  const handleSaveQuestion = (qData: {
    text: string;
    options: string[];
    correctOptionIndex: number;
    explanation: string;
  }) => {
    if (!activeExam) return;
    addQuestionToCumulativeExam(activeExam.id, qData);
    setQuestionModalOpen(false);
    setSaveSuccessNotice('تم إضافة السؤال بنجاح إلى بنك أسئلة الامتحان وحفظه محلياً.');
    setTimeout(() => setSaveSuccessNotice(null), 4000);
  };

  const handleDeleteQuestion = (qId: string) => {
    if (!activeExam) return;
    deleteQuestionFromCumulativeExam(activeExam.id, qId);
    setSaveSuccessNotice('تم حذف السؤال من بنك أسئلة الامتحان.');
    setTimeout(() => setSaveSuccessNotice(null), 4000);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {saveSuccessNotice && (
        <div className="p-3.5 rounded-xl bg-success/10 dark:bg-success/15 border border-success/25 dark:border-success/30 text-success text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
          <span>{saveSuccessNotice}</span>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-soft">
        <div className="space-y-1">
          <Badge variant="cyan" size="sm">
            بنك الأسئلة والتقييمات التراكمية
          </Badge>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
            إدارة الامتحانات التراكمية والشاملة
          </h1>
          <p className="text-xs text-ink-muted">
            ضبط معايير الاختبارات التراكمية التي تجمع نواتج تعلم وحدات متعددة وأسئلة نهاية المنهج
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setQuestionModalOpen(true)}
        >
          إضافة سؤال جديد للاختبار
        </Button>
      </div>

      {/* Cumulative Exams Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {cumulativeExams.map((exam) => {
          const isSelected = selectedExamId === exam.id;

          return (
            <Card
              key={exam.id}
              padding="md"
              hoverable
              onClick={() => setSelectedExamId(exam.id)}
              className={`cursor-pointer transition-all border-2 ${
                isSelected
                  ? 'border-primary ring-2 ring-primary/10 shadow-soft-lg bg-[var(--surface)]'
                  : 'border-[var(--line)] hover:border-primary/30 bg-[var(--surface)]'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="purple" size="sm">
                  {exam.requiredUnitIds.length} وحدات مغطاة
                </Badge>
                {isSelected && (
                  <Badge variant="primary" size="sm">
                    محدد
                  </Badge>
                )}
              </div>

              <h3 className="text-sm font-bold text-ink line-clamp-1">{exam.title}</h3>
              <p className="text-xs text-ink-muted mt-1 line-clamp-2 leading-relaxed">
                {exam.description}
              </p>

              <div className="flex items-center justify-between text-xs text-ink-muted pt-3 mt-3 border-t border-line/60">
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-gold" />
                  {exam.questions.length} أسئلة
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                  {exam.timeLimitMinutes} دقيقة
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Active Exam Questions Review */}
      {activeExam && (
        <Card
          padding="lg"
          className="border border-[var(--line)] bg-[var(--surface)] space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <div>
              <h3 className="text-base font-bold text-ink">أسئلة: {activeExam.title}</h3>
              <p className="text-xs text-ink-muted">
                نسبة النجاح المشروطة: {activeExam.passingScorePercentage}%
              </p>
            </div>
            <span className="text-xs font-bold text-success bg-success/10 px-2.5 py-1 rounded-lg">
              {activeExam.questions.length} أسئلة معتمدة
            </span>
          </div>

          <div className="space-y-3">
            {activeExam.questions.map((q, idx) => (
              <div
                key={q.id || idx}
                className="p-4 rounded-xl border border-line bg-[var(--bg-alt)]/50 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-ink text-sm">
                  <span>
                    س {idx + 1}: {q.text}
                  </span>
                  <button
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="p-1.5 text-ink-muted hover:text-[var(--danger)] hover:bg-[var(--danger)]/10 rounded-lg transition-colors"
                    title="حذف هذا السؤال"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {q.options.map((opt, oIdx) => {
                    const isRight = oIdx === q.correctOptionIndex;
                    return (
                      <div
                        key={oIdx}
                        className={`p-2 rounded-lg border text-xs flex items-center justify-between ${
                          isRight
                            ? 'bg-success/10 border-success/30 text-success font-bold'
                            : 'bg-[var(--surface)] border-[var(--line)] text-ink-muted'
                        }`}
                      >
                        <span>{opt}</span>
                        {isRight && (
                          <span className="text-xs text-[var(--success)] font-bold">
                            ✓ الإجابة الصحيحة
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {q.explanation && (
                  <p className="text-xs text-[var(--ink-muted)] pt-1">
                    <strong>التفسير:</strong> {q.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Question Modal */}
      <QuestionModal
        isOpen={questionModalOpen}
        onClose={() => setQuestionModalOpen(false)}
        onSave={handleSaveQuestion}
        targetTitle={activeExam?.title}
      />
    </div>
  );
};
