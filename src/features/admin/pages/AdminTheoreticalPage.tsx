import React, { useState } from 'react';
import { CalendarRange, Layers, Lock, Plus } from 'lucide-react';
import { useCurriculum } from '@/features/curriculum';
import { usePricing } from '@/features/billing/model/PricingContext';
import { Lesson, Unit } from '@/shared/types';
import { Card } from '@/shared/ui/layout/Card';
import { Button } from '@/shared/ui/forms/Button';
import { Badge } from '@/shared/ui/display/Badge';
import { UnitModal } from '@/features/admin/components/modals/UnitModal';
import { LessonModal } from '@/features/admin/components/modals/LessonModal';
import { ConfirmationDialog } from '@/shared/ui/feedback/ConfirmationDialog';
import { AdminUnitAccordionCard } from '@/features/admin/components/theoretical/AdminUnitAccordionCard';
import { AdminTermControlCard } from '@/features/admin/components/theoretical/AdminTermControlCard';
import { useAdminTheoreticalDialogs } from '@/features/admin/model/useAdminTheoreticalDialogs';
import { apiFetch } from '@/lib/client/api';

const TERM_SECTIONS: Array<{ id: string; label: string }> = [
  { id: 'sem-1', label: 'الترم الأول' },
  { id: 'sem-2', label: 'الترم الثاني' },
];

export const AdminTheoreticalPage: React.FC = () => {
  const {
    units,
    addUnit,
    updateUnit,
    deleteUnit,
    addLesson,
    updateLesson,
    deleteLesson,
    resetCurriculumToDefaults,
  } = useCurriculum();

  const [selectedGradeId, setSelectedGradeId] = useState<string>('grade-2');
  const { activeSemester, isTerm2Locked, refresh: refreshPricing } = usePricing();
  const [termSaving, setTermSaving] = useState(false);

  const handleSwitchActiveSemester = async (nextSemester: 'sem-1' | 'sem-2') => {
    if (termSaving || nextSemester === activeSemester) return;
    setTermSaving(true);
    try {
      const res = await apiFetch('/api/admin/term', {
        method: 'POST',
        body: { activeSemester: nextSemester },
      });
      if (res.ok) await refreshPricing();
    } finally {
      setTermSaving(false);
    }
  };

  // Dialog state lives in one reducer (useAdminTheoreticalDialogs);
  // grade selection, term saving and the expanded unit stay separate —
  // they are independent concerns, not dialog state.
  const dialogs = useAdminTheoreticalDialogs();
  const {
    unitModalOpen,
    editingUnit,
    lessonModalOpen,
    editingLesson,
    targetUnitForLesson,
    deleteConfirm,
  } = dialogs;
  const [expandedUnitId, setExpandedUnitId] = useState<string>(units[0]?.id || '');

  const filteredUnits = units.filter((u) => u.gradeId === selectedGradeId);

  const handleSaveUnit = (unitData: {
    title: string;
    description: string;
    gradeId: string;
    semesterId: string;
    unitNumber: number;
  }) => {
    if (editingUnit) updateUnit(editingUnit.id, unitData);
    else addUnit(unitData);
    dialogs.dispatch({ type: 'unit-saved' });
  };

  const handleSaveLesson = (lessonData: Omit<Lesson, 'id' | 'unitId' | 'questions' | 'order'>) => {
    if (editingLesson) updateLesson(editingLesson.id, lessonData);
    else if (targetUnitForLesson) addLesson(targetUnitForLesson.id, lessonData);
    dialogs.dispatch({ type: 'lesson-saved' });
  };

  const handleConfirmDelete = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'unit') deleteUnit(deleteConfirm.id);
    else deleteLesson(deleteConfirm.id);
    dialogs.dispatch({ type: 'delete-confirmed' });
  };

  const renderCard = (unit: Unit) => (
    <AdminUnitAccordionCard
      key={unit.id}
      unit={unit}
      isExpanded={expandedUnitId === unit.id}
      onToggleExpand={setExpandedUnitId}
      onAddLesson={(u) => dialogs.dispatch({ type: 'open-add-lesson', unit: u })}
      onEditUnit={(u) => dialogs.dispatch({ type: 'open-edit-unit', unit: u })}
      onDeleteUnit={(u) =>
        dialogs.dispatch({
          type: 'ask-delete',
          target: { type: 'unit', id: u.id, title: u.title },
        })
      }
      onEditLesson={(u, l) =>
        dialogs.dispatch({ type: 'open-edit-lesson', unit: u, lesson: l })
      }
      onDeleteLesson={(l) =>
        dialogs.dispatch({
          type: 'ask-delete',
          target: { type: 'lesson', id: l.id, title: l.title },
        })
      }
    />
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-xl bg-[var(--surface)] border border-[var(--line)] shadow-soft">
        <div className="space-y-1">
          <Badge variant="primary" size="sm">
            إدارة المحتوى النظري
          </Badge>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
            المنهج النظري (الوحدات والدروس)
          </h1>
          <p className="text-xs text-ink-muted">
            هيكلية المنهج: الصف الدراسي ← الفصل ← الوحدات الأربعة ← الدروس ومواد الـ PDF والفيديو
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={resetCurriculumToDefaults}
            className="text-xs"
          >
            استعادة الافتراضي
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => dialogs.dispatch({ type: 'open-add-unit' })}
          >
            إضافة وحدة جديدة
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 p-1.5 bg-[var(--surface)] rounded-2xl border border-[var(--line)] w-fit text-xs font-bold">
        {(
          [
            ['grade-1', 'الصف الأول الثانوي'],
            ['grade-2', 'الصف الثاني الثانوي'],
          ] as const
        ).map(([gId, label]) => (
          <button
            key={gId}
            onClick={() => setSelectedGradeId(gId)}
            className={`px-4 py-2 rounded-xl transition-all ${
              selectedGradeId === gId
                ? 'bg-primary text-white shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {selectedGradeId === 'grade-1' ? (
        <div className="space-y-6">
          <AdminTermControlCard
            isTerm2Locked={isTerm2Locked}
            activeSemester={activeSemester}
            termSaving={termSaving}
            onSwitchSemester={handleSwitchActiveSemester}
          />

          {filteredUnits.length === 0 ? (
            <Card padding="lg" className="border border-line text-center py-10">
              <p className="text-sm text-ink-muted">لا توجد وحدات دراسية مسجلة لهذا الصف حالياً.</p>
            </Card>
          ) : (
            TERM_SECTIONS.map((term) => {
              const termUnits = filteredUnits.filter((u) => u.semesterId === term.id);
              const termClosed = term.id === 'sem-2' && isTerm2Locked;

              return (
                <div key={term.id} className="space-y-3">
                  <div className="flex items-center justify-between px-1">
                    <h3 className="text-base font-extrabold text-ink flex items-center gap-2">
                      <CalendarRange className="w-[18px] h-[18px] text-primary" />
                      <span>{term.label}</span>
                      {termClosed && (
                        <Badge variant="warning" size="sm" icon={<Lock className="w-3 h-3" />}>
                          مقفول عن الطلاب حالياً
                        </Badge>
                      )}
                    </h3>
                    <span className="text-[11px] font-bold text-ink-muted">
                      {termUnits.length > 0 ? `${termUnits.length} وحدات دراسية` : 'لا توجد وحدات'}
                    </span>
                  </div>

                  {termUnits.length > 0 ? (
                    termUnits.map(renderCard)
                  ) : (
                    <div className="p-6 rounded-xl border border-dashed border-line text-center">
                      <p className="text-xs text-ink-muted">
                        لا توجد وحدات في هذا الترم — أضف وحدة جديدة واختر الفصل الدراسي المناسب.
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-accent-soft dark:bg-accent-soft border border-accent/25 dark:border-accent/30 text-xs text-accent dark:text-accent font-bold">
            <Layers className="w-4 h-4 text-accent dark:text-accent shrink-0" />
            <span>
              منهج الصف الثاني الثانوي كاملاً (على بعضه بالوحدات المتصلة — بدون تقسيم فصول دراسية).
            </span>
          </div>

          {filteredUnits.length === 0 ? (
            <Card padding="lg" className="border border-line text-center py-10">
              <p className="text-sm text-ink-muted">لا توجد وحدات دراسية مسجلة لهذا الصف حالياً.</p>
            </Card>
          ) : (
            <div className="space-y-3">{filteredUnits.map(renderCard)}</div>
          )}
        </div>
      )}

      <UnitModal
        isOpen={unitModalOpen}
        onClose={() => dialogs.dispatch({ type: 'close-unit-modal' })}
        onSave={handleSaveUnit}
        initialUnit={editingUnit}
        defaultGradeId={selectedGradeId}
      />

      <LessonModal
        isOpen={lessonModalOpen}
        onClose={() => dialogs.dispatch({ type: 'close-lesson-modal' })}
        onSave={handleSaveLesson}
        initialLesson={editingLesson}
        unitTitle={targetUnitForLesson?.title}
      />

      <ConfirmationDialog
        isOpen={!!deleteConfirm}
        onClose={() => dialogs.dispatch({ type: 'close-delete' })}
        onConfirm={handleConfirmDelete}
        title={deleteConfirm?.type === 'unit' ? 'تأكيد حذف الوحدة' : 'تأكيد حذف الدرس'}
        message={`هل أنت متأكد من حذف "${deleteConfirm?.title}"؟ لن يتمكن الطلاب من الوصول إليها لاحقاً.`}
        confirmLabel="نعم، حذف"
        isDestructive
      />
    </div>
  );
};
