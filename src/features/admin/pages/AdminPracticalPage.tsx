import React, { useState } from 'react';
import { CalendarRange, GraduationCap, Layers, Lock } from 'lucide-react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing/model/PricingContext';
import { Topic } from '@/shared/types';
import { GRADE_PRICING } from '@/features/billing/data/pricingPlans';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { TopicModal } from '@/features/admin/components/modals/TopicModal';
import { ConfirmationDialog } from '@/shared/ui/feedback/ConfirmationDialog';
import { AdminPracticalLanguageCard } from '@/features/admin/components/practical/AdminPracticalLanguageCard';

const TERM_LABELS: Record<string, string> = {
  'term-1': 'الترم الأول',
  'term-2': 'الترم الثاني',
};

const TERM_ORDER: Array<'term-1' | 'term-2'> = ['term-1', 'term-2'];

export const AdminPracticalPage: React.FC = () => {
  const { programmingLanguages, addTopic, updateTopic, deleteTopic, resetCurriculumToDefaults } =
    useCurriculum();

  const [selectedGrade, setSelectedGrade] = useState<string>('grade-1');
  const { isTerm2Locked } = usePricing();
  const [modalLangId, setModalLangId] = useState<string | null>(null);
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; title: string } | null>(null);

  const gradeLanguages = programmingLanguages.filter((l) => l.gradeId === selectedGrade);
  const modalLanguage = programmingLanguages.find((l) => l.id === modalLangId);

  const openAddTopic = (langId: string) => {
    setEditingTopic(null);
    setModalLangId(langId);
    setTopicModalOpen(true);
  };

  const openEditTopic = (langId: string, topic: Topic) => {
    setEditingTopic(topic);
    setModalLangId(langId);
    setTopicModalOpen(true);
  };

  const handleSaveTopic = (
    topicData: Omit<Topic, 'id' | 'languageId' | 'questions' | 'cumulativeQuestions' | 'order'>,
  ) => {
    if (!modalLangId) return;
    if (editingTopic) updateTopic(editingTopic.id, topicData);
    else addTopic(modalLangId, topicData);
    setEditingTopic(null);
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    deleteTopic(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-soft">
        <div className="space-y-1">
          <Badge variant="purple" size="sm">
            إدارة المسار العملي
          </Badge>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink dark:text-white">
            المسار العملي (اللغات والموضوعات)
          </h1>
          <p className="text-xs text-ink-muted">
            الهيكلية: الصف الدراسي ← الترم ← لغة البرمجة ← الموضوعات البرمجية ← أمثلة الكود ←
            الأسئلة التراكمية
          </p>
        </div>

        <Button variant="outline" size="sm" onClick={resetCurriculumToDefaults} className="text-xs">
          استعادة الافتراضي
        </Button>
      </div>

      <div className="flex items-center gap-1 p-1.5 bg-[var(--surface)] rounded-2xl border border-[var(--line)] w-fit text-xs font-bold">
        {Object.values(GRADE_PRICING).map((grade) => (
          <button
            key={grade.gradeId}
            onClick={() => setSelectedGrade(grade.gradeId)}
            className={`px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
              selectedGrade === grade.gradeId
                ? 'bg-accent text-white shadow-sm'
                : 'text-ink-muted hover:text-ink dark:hover:text-white'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{grade.gradeName}</span>
          </button>
        ))}
      </div>

      {selectedGrade === 'grade-1' ? (
        TERM_ORDER.map((termId) => {
          const termLanguages = gradeLanguages.filter((l) => l.termId === termId);
          const termTopics = termLanguages.reduce((acc, l) => acc + l.topics.length, 0);
          const termClosed = termId === 'term-2' && isTerm2Locked;

          return (
            <div key={termId} className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-base font-extrabold text-ink dark:text-white flex items-center gap-2">
                  <CalendarRange className="w-[18px] h-[18px] text-accent" />
                  <span>{TERM_LABELS[termId]}</span>
                  {termClosed && (
                    <Badge variant="warning" size="sm" icon={<Lock className="w-3 h-3" />}>
                      مقفول عن الطلاب حالياً
                    </Badge>
                  )}
                </h3>
                <span className="text-xs font-bold text-ink-muted">
                  {termLanguages.length > 0
                    ? `${termLanguages.map((l) => l.name).join(' + ')} — ${termTopics} موضوعات`
                    : 'لا توجد مسارات في هذا الترم'}
                </span>
              </div>

              {termLanguages.length > 0 ? (
                termLanguages.map((lang) => (
                  <AdminPracticalLanguageCard
                    key={lang.id}
                    language={lang}
                    onAddTopic={openAddTopic}
                    onEditTopic={openEditTopic}
                    onDeleteTopic={(t) => setDeleteConfirm({ id: t.id, title: t.titleAr })}
                  />
                ))
              ) : (
                <div className="p-6 rounded-xl border border-dashed border-[var(--line)] text-center">
                  <p className="text-xs text-ink-muted">لم يتم تعيين مسار برمجي لهذا الترم بعد</p>
                </div>
              )}
            </div>
          );
        })
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-accent-soft dark:bg-accent-soft border border-accent/25 dark:border-accent/30 text-xs text-accent dark:text-accent font-bold">
            <Layers className="w-4 h-4 text-accent dark:text-accent shrink-0" />
            <span>مسارات الصف الثاني الثانوي متصلة على بعضها طوال العام (بدون تقسيم ترمين).</span>
          </div>

          {gradeLanguages.length > 0 ? (
            gradeLanguages.map((lang) => (
              <AdminPracticalLanguageCard
                key={lang.id}
                language={lang}
                onAddTopic={openAddTopic}
                onEditTopic={openEditTopic}
                onDeleteTopic={(t) => setDeleteConfirm({ id: t.id, title: t.titleAr })}
              />
            ))
          ) : (
            <div className="p-6 rounded-xl border border-dashed border-[var(--line)] text-center">
              <p className="text-xs text-ink-muted">لا توجد مسارات برمجية مسجلة لهذا الصف</p>
            </div>
          )}
        </div>
      )}

      <TopicModal
        isOpen={topicModalOpen}
        onClose={() => {
          setTopicModalOpen(false);
          setEditingTopic(null);
        }}
        onSave={handleSaveTopic}
        initialTopic={editingTopic}
        languageName={modalLanguage?.nameAr || ''}
      />

      <ConfirmationDialog
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف الموضوع البرمجي"
        message={`هل أنت متأكد من حذف موضوع "${deleteConfirm?.title}"؟ سيتم حذف جميع أسئلته التراكمية المرتبطة.`}
        confirmLabel="نعم، حذف"
        isDestructive
      />
    </div>
  );
};
