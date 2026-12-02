import React, { useState, useEffect } from 'react';
import { Unit } from '@/shared/types';
import { Modal } from '@/shared/ui/feedback/Modal';
import { Button } from '@/shared/ui/forms/Button';

export interface UnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (unitData: {
    title: string;
    description: string;
    gradeId: string;
    semesterId: string;
    unitNumber: number;
  }) => void;
  initialUnit?: Unit | null;
  defaultGradeId?: string;
}

export const UnitModal: React.FC<UnitModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialUnit,
  defaultGradeId = 'grade-2',
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [unitNumber, setUnitNumber] = useState(1);
  const [gradeId, setGradeId] = useState(defaultGradeId);
  const [semesterId, setSemesterId] = useState(defaultGradeId === 'grade-1' ? 'sem-1' : 'all');

  useEffect(() => {
    if (initialUnit) {
      setTitle(initialUnit.title);
      setDescription(initialUnit.description);
      setUnitNumber(initialUnit.unitNumber);
      setGradeId(initialUnit.gradeId);
      setSemesterId(initialUnit.gradeId === 'grade-2' ? 'all' : initialUnit.semesterId || 'sem-1');
    } else {
      setTitle('');
      setDescription('');
      setUnitNumber(5);
      setGradeId(defaultGradeId);
      setSemesterId(defaultGradeId === 'grade-1' ? 'sem-1' : 'all');
    }
  }, [initialUnit, isOpen, defaultGradeId]);

  const handleGradeSelect = (nextGradeId: string) => {
    setGradeId(nextGradeId);
    if (nextGradeId === 'grade-2') {
      setSemesterId('all');
    } else if (semesterId !== 'sem-1' && semesterId !== 'sem-2') {
      setSemesterId('sem-1');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim(),
      gradeId,
      semesterId: gradeId === 'grade-2' ? 'all' : semesterId === 'sem-2' ? 'sem-2' : 'sem-1',
      unitNumber,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialUnit ? 'تعديل بيانات الوحدة الدراسية' : 'إضافة وحدة دراسية جديدة'}
      subtitle="تحديد عنوان الوحدة ووصفها ونطاقها الدراسي"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            عنوان الوحدة <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: الخوارزميات وتراكيب البيانات"
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-[var(--primary)] text-ink"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">رقم الوحدة</label>
            <input
              type="number"
              min="1"
              max="20"
              value={unitNumber}
              onChange={(e) => setUnitNumber(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">الصف الدراسي</label>
            <select
              value={gradeId}
              onChange={(e) => handleGradeSelect(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink bg-[var(--surface)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <option value="grade-1">الصف الأول الثانوي</option>
              <option value="grade-2">الصف الثاني الثانوي</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-ink mb-1.5">نظام التقسيم</label>
            {gradeId === 'grade-1' ? (
              <select
                value={semesterId}
                onChange={(e) => setSemesterId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-line text-xs sm:text-sm text-ink bg-[var(--surface)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
              >
                <option value="sem-1">الترم الأول</option>
                <option value="sem-2">الترم الثاني</option>
              </select>
            ) : (
              <div className="w-full px-3 py-2.5 rounded-xl border border-accent/25 bg-accent-soft text-xs font-bold text-accent">
                منهج متصل (كله على بعضه)
              </div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-ink mb-1.5">
            الوصف التعليمي والمخرجات المستهدفة
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="وصف مختصر لموضوعات الوحدة وأهدافها..."
            className="w-full px-4 py-2.5 rounded-xl border border-line text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus-visible:ring-2 focus-visible:ring-[var(--primary)] text-ink resize-none"
          />
        </div>

        <div className="flex items-center gap-3 pt-3 border-t border-line">
          <Button type="submit" variant="primary" fullWidth>
            {initialUnit ? 'حفظ التعديلات' : 'إضافة الوحدة'}
          </Button>
          <Button type="button" variant="outline" fullWidth onClick={onClose}>
            إلغاء
          </Button>
        </div>
      </form>
    </Modal>
  );
};
