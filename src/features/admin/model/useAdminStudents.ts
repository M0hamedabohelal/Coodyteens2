'use client';

import { useCallback, useEffect, useState } from 'react';
import { adminControlService } from '@/features/admin/lib/adminControlService';
import { apiFetch } from '@/lib/client/api';
import { buildParentFollowUpMessage } from '@/features/admin/lib/parentReport';
import { ITEM_NAMES, StudentUser } from '@/features/admin/lib/studentFormatters';

export function useAdminStudents() {
  const [students, setStudents] = useState<StudentUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [gradeFilter, setGradeFilter] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<StudentUser | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentUser | null>(null);
  const [editGradeId, setEditGradeId] = useState<'grade-1' | 'grade-2'>('grade-1');
  const [editSubType, setEditSubType] = useState<'none' | 'unit' | 'term'>('none');
  const [editUnitIds, setEditUnitIds] = useState<string[]>([]);
  const [editSaving, setEditSaving] = useState(false);
  const [editFeedback, setEditFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const openAccessEditor = (student: StudentUser) => {
    setEditFeedback(null);
    setEditingStudent(student);
    setEditGradeId(student.gradeId === 'grade-2' ? 'grade-2' : 'grade-1');
    setEditSubType(student.subscriptionType || 'none');
    setEditUnitIds(student.subscribedUnitIds || []);
  };

  const handleToggleEditUnit = (itemId: string) => {
    setEditUnitIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  };

  const handleSaveStudentAccess = async () => {
    if (!editingStudent?.id) {
      setEditFeedback({ type: 'error', text: 'معرف الطالب غير متوفر لإتمام الحفظ.' });
      return;
    }
    setEditSaving(true);
    setEditFeedback(null);
    try {
      const payloadUnits =
        editSubType === 'none'
          ? []
          : editSubType === 'term'
            ? editGradeId === 'grade-1'
              ? ['g1-unit-1', 'g1-unit-2', 'g1-unit-3', 'g1-unit-4']
              : ['unit-1', 'unit-2', 'unit-3', 'unit-4']
            : editUnitIds;

      const res = await adminControlService.updateStudentAccess({
        studentId: editingStudent.id,
        gradeId: editGradeId,
        subscriptionType: editSubType,
        subscribedUnitIds: payloadUnits,
      });

      const updated: StudentUser = {
        ...editingStudent,
        gradeId: res.student.gradeId,
        subscriptionType: res.student.subscriptionType,
        subscribedUnitIds: res.student.subscribedUnitIds,
      };

      setStudents((prev) =>
        prev.map((st) =>
          st.email === editingStudent.email || (st.id && st.id === editingStudent.id)
            ? updated
            : st,
        ),
      );
      if (selectedStudent && selectedStudent.email === editingStudent.email) {
        setSelectedStudent(updated);
      }
      setEditingStudent(null);
      setEditFeedback({
        type: 'success',
        text: `تم تحديث اشتراك وصف الطالب «${updated.name}» بنجاح.`,
      });
    } catch (err) {
      setEditFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'فشل تحديث بيانات الطالب.',
      });
    } finally {
      setEditSaving(false);
    }
  };

  const handleCopyParentReport = async (s: StudentUser) => {
    const msg = buildParentFollowUpMessage(s, ITEM_NAMES);
    await navigator.clipboard.writeText(msg);
    setCopiedEmail(s.email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const loadStudents = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await apiFetch('/api/admin/data', { cache: 'no-store' });
      if (res.status === 403) {
        setLoadError('هذه البيانات متاحة للمشرفين فقط.');
        return;
      }
      if (!res.ok) throw new Error(`failed: ${res.status}`);
      const data = await res.json();
      const users: StudentUser[] = (data.users || []).filter(
        (u: StudentUser) => u.role === 'student',
      );
      setStudents(users);
    } catch {
      setLoadError('تعذر تحميل سجل الطلاب. تأكد من اتصال الخادم ثم أعد المحاولة.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStudents();
  }, [loadStudents]);

  return {
    students,
    loading,
    loadError,
    gradeFilter,
    setGradeFilter,
    selectedStudent,
    setSelectedStudent,
    editingStudent,
    setEditingStudent,
    editGradeId,
    setEditGradeId,
    editSubType,
    setEditSubType,
    editUnitIds,
    setEditUnitIds,
    editSaving,
    editFeedback,
    copiedEmail,
    openAccessEditor,
    handleToggleEditUnit,
    handleSaveStudentAccess,
    handleCopyParentReport,
    loadStudents,
  };
}
