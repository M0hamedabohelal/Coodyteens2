'use client';

import React from 'react';
import { AlertCircle, Check, CheckCircle2, GraduationCap, Loader2 } from 'lucide-react';
import { Modal } from '@/shared/ui/feedback/Modal';
import { Button } from '@/shared/ui/forms/Button';
import { GRADE_PRICING, PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';
import { GRADE_NAMES, StudentUser } from '@/features/admin/lib/studentFormatters';

interface StudentAccessEditModalProps {
  student: StudentUser | null;
  editGradeId: 'grade-1' | 'grade-2';
  onChangeGradeId: (gradeId: 'grade-1' | 'grade-2') => void;
  editSubType: 'none' | 'unit' | 'term';
  onChangeSubType: (subType: 'none' | 'unit' | 'term') => void;
  editUnitIds: string[];
  onAddUnitIds: (updater: (prev: string[]) => string[]) => void;
  onToggleUnit: (itemId: string) => void;
  editSaving: boolean;
  editFeedback: { type: 'success' | 'error'; text: string } | null;
  onClose: () => void;
  onSave: () => void;
}

const PLAN_OPTIONS = [
  { id: 'none', label: 'بدون اشتراك (مجاني)', desc: 'الدروس المجانية فقط' },
  { id: 'unit', label: 'وحدات / مسارات محددة', desc: 'تخصيص الصلاحيات يدوياً' },
  { id: 'term', label: 'اشتراك كامل (الترم/العام)', desc: 'فتح كامل المنهج والاختبارات' },
] as const;

export const StudentAccessEditModal: React.FC<StudentAccessEditModalProps> = ({
  student,
  editGradeId,
  onChangeGradeId,
  editSubType,
  onChangeSubType,
  editUnitIds,
  onAddUnitIds,
  onToggleUnit,
  editSaving,
  editFeedback,
  onClose,
  onSave,
}) => {
  if (!student) return null;

  return (
    <Modal
      isOpen={!!student}
      onClose={() => {
        if (!editSaving) onClose();
      }}
      title={`تفعيل وتعديل صلاحيات: ${student.name}`}
      subtitle={student.email}
      maxWidth="lg"
    >
      <div className="space-y-5 text-xs sm:text-sm">
        {editFeedback && (
          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-[var(--danger)] text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{editFeedback.text}</span>
          </div>
        )}

        <div className="space-y-2">
          <label className="block text-xs font-bold text-[var(--ink)]">الصف الدراسي المسجل</label>
          <div className="grid grid-cols-2 gap-2.5">
            {(['grade-1', 'grade-2'] as const).map((gId) => {
              const active = editGradeId === gId;
              return (
                <button
                  key={gId}
                  type="button"
                  onClick={() => onChangeGradeId(gId)}
                  className={`p-3 rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    active
                      ? 'bg-[var(--primary-soft)] border-[var(--primary)] text-[var(--primary)]'
                      : 'bg-[var(--bg-alt)] border-[var(--line)] text-[var(--ink-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>{GRADE_NAMES[gId]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-[var(--ink)]">نوع الاشتراك</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {PLAN_OPTIONS.map((plan) => {
              const active = editSubType === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => onChangeSubType(plan.id)}
                  className={`p-3 rounded-xl border text-start transition-all cursor-pointer space-y-0.5 ${
                    active
                      ? 'bg-[var(--primary-soft)] border-[var(--primary)] ring-1 ring-[var(--primary)]/20'
                      : 'bg-[var(--bg-alt)] border-[var(--line)] hover:border-[var(--primary)]/40'
                  }`}
                >
                  <div
                    className={`text-xs font-bold ${active ? 'text-[var(--primary)]' : 'text-[var(--ink)]'}`}
                  >
                    {plan.label}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)]">{plan.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {editSubType === 'unit' && (
          <div className="space-y-3 p-4 rounded-2xl bg-[var(--bg-alt)]/70 border border-[var(--line)]">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-xs font-bold text-[var(--ink)]">
                تحديد الوحدات والمسارات المفعّلة يدوياً:
              </span>
              {editGradeId === 'grade-1' && (
                <button
                  type="button"
                  onClick={() =>
                    onAddUnitIds((prev) => Array.from(new Set([...prev, 'g1-unit-1', 'g1-unit-2'])))
                  }
                  className="text-xs font-bold text-[var(--primary)] hover:underline cursor-pointer"
                >
                  + تفعيل وحدتي الترم الأول
                </button>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-bold text-[var(--ink-muted)]">
                وحدات {GRADE_NAMES[editGradeId]}:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(GRADE_PRICING[editGradeId]?.individualItems || []).map((item) => {
                  const checked = editUnitIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onToggleUnit(item.id)}
                      className={`p-2.5 rounded-xl border text-start text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        checked
                          ? 'bg-[var(--surface)] border-[var(--primary)] text-[var(--ink)] font-bold'
                          : 'bg-[var(--surface)]/50 border-[var(--line)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <span className="truncate">{item.shortName}</span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                            : 'border-[var(--line)]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--line)]/70">
              <div className="text-xs font-bold text-[var(--ink-muted)]">
                المسارات العملية البرمجية:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {PROGRAMMING_PRICING.tracks.map((track) => {
                  const checked = editUnitIds.includes(track.id);
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onToggleUnit(track.id)}
                      className={`p-2.5 rounded-xl border text-start text-xs flex items-center justify-between gap-2 transition-all cursor-pointer ${
                        checked
                          ? 'bg-[var(--surface)] border-[var(--primary)] text-[var(--ink)] font-bold'
                          : 'bg-[var(--surface)]/50 border-[var(--line)] text-[var(--ink-muted)]'
                      }`}
                    >
                      <span className="truncate">{track.shortName}</span>
                      <span
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          checked
                            ? 'bg-[var(--primary)] border-[var(--primary)] text-white'
                            : 'border-[var(--line)]'
                        }`}
                      >
                        {checked && <Check className="w-3 h-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[var(--line)]">
          <Button variant="outline" size="sm" onClick={onClose} disabled={editSaving}>
            إلغاء
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onSave}
            disabled={editSaving}
            icon={
              editSaving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )
            }
          >
            {editSaving ? 'جاري التفعيل...' : 'حفظ التغييرات وتفعيل الطالب'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
