'use client';

/**
 * Real student registry — served by /api/admin/data from the server-side
 * store (accounts captured at login/signup).
 */
import React from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  GraduationCap,
  Loader2,
  MessageCircle,
  Phone,
  RefreshCw,
  Settings2,
  Users,
} from 'lucide-react';
import { AdminTable, Column } from '@/features/admin/components/AdminTable';
import { Button } from '@/shared/ui/forms/Button';
import { buildWhatsAppParentUrl } from '@/features/admin/lib/parentReport';
import {
  formatDateTime,
  gradeName,
  ITEM_NAMES,
  StudentUser,
  subscriptionBadge,
} from '@/features/admin/lib/studentFormatters';
import { useAdminStudents } from '@/features/admin/model/useAdminStudents';
import { StudentDetailsModal } from '@/features/admin/components/students/StudentDetailsModal';
import { StudentAccessEditModal } from '@/features/admin/components/students/StudentAccessEditModal';

export const AdminStudentsPage: React.FC = () => {
  const {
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
  } = useAdminStudents();

  const columns: Column<StudentUser>[] = [
    {
      header: 'اسم الطالب والبريد الإلكتروني',
      render: (s) => (
        <div>
          <span className="font-bold text-ink dark:text-white block">{s.name}</span>
          <span className="text-xs text-ink-muted font-mono block mt-0.5" dir="ltr">
            {s.email}
          </span>
        </div>
      ),
    },
    {
      header: 'الصف الدراسي',
      render: (s) => (
        <div className="flex items-center gap-1.5">
          <GraduationCap className="w-3.5 h-3.5 text-primary" />
          <span className="font-semibold text-ink dark:text-white">
            {gradeName(s.gradeId)}
          </span>
        </div>
      ),
    },
    {
      header: 'أرقام الهاتف',
      render: (s) => (
        <div className="space-y-0.5">
          <span className="text-xs text-ink-muted font-mono block" dir="ltr">
            <Phone className="w-3 h-3 inline me-1" aria-hidden="true" />
            {s.studentPhone || '—'}
          </span>
          <span className="text-xs text-ink-muted font-mono block" dir="ltr">
            ولي الأمر: {s.parentPhone || '—'}
          </span>
        </div>
      ),
    },
    {
      header: 'حالة الاشتراك',
      render: (s) => subscriptionBadge(s.subscriptionType, s.gradeId),
    },
    {
      header: 'تاريخ التسجيل',
      render: (s) => (
        <span className="text-xs text-ink-muted flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {formatDateTime(s.createdAt)}
        </span>
      ),
    },
    {
      header: 'آخر دخول',
      render: (s) => (
        <span className="text-xs text-ink-muted">{formatDateTime(s.lastLoginAt)}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {loadError && (
        <div className="p-3.5 rounded-xl bg-[var(--danger)]/10 border border-[var(--danger)]/25 text-[var(--danger)] text-xs font-semibold flex items-center justify-between gap-2">
          <span>{loadError}</span>
          <Button variant="outline" size="sm" onClick={loadStudents}>
            إعادة المحاولة
          </Button>
        </div>
      )}

      {editFeedback && !editingStudent && (
        <div
          className={`p-3.5 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 ${
            editFeedback.type === 'success'
              ? 'bg-success/10 border-success/30 text-[var(--success)]'
              : 'bg-red-500/10 border-red-500/30 text-[var(--danger)]'
          }`}
        >
          {editFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{editFeedback.text}</span>
        </div>
      )}

      <AdminTable<StudentUser>
        title="شؤون الطلاب — السجل الفعلي للمنصة"
        subtitle="الحسابات المسجلة على الخادم كما دخلتها الطلاب بأنفسهم (الاسم، الصف، الهواتف، الاشتراك)"
        data={students}
        columns={columns}
        keyExtractor={(s) => s.email}
        searchPlaceholder="بحث بالاسم أو البريد الإلكتروني..."
        searchFilter={(s, q) =>
          s.name.includes(q) || s.email.toLowerCase().includes(q.toLowerCase())
        }
        filterOptions={[
          { label: 'الكل', value: 'all' },
          { label: 'الصف الأول الثانوي', value: 'grade-1' },
          { label: 'الصف الثاني الثانوي', value: 'grade-2' },
        ]}
        activeFilter={gradeFilter}
        onFilterChange={setGradeFilter}
        actionsRender={(s) => {
          const waUrl = buildWhatsAppParentUrl(s, ITEM_NAMES);
          return (
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleCopyParentReport(s)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-primary hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                title="نسخ رسالة متابعة ولي الأمر"
              >
                {copiedEmail === s.email ? (
                  <Check className="w-4 h-4 text-success" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
              {waUrl && (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-success hover:bg-success/10 dark:hover:bg-success/15 transition-colors"
                  title="إرسال متابعة لولي الأمر عبر واتساب"
                >
                  <MessageCircle className="w-4 h-4" />
                </a>
              )}
              <button
                onClick={() => openAccessEditor(s)}
                className="p-1.5 rounded-lg text-[var(--primary)] hover:bg-[var(--primary-soft)] transition-colors cursor-pointer"
                title="تفعيل / تعديل الاشتراك والصف"
              >
                <Settings2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setSelectedStudent(s)}
                className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-primary hover:bg-[var(--bg-alt)] transition-colors cursor-pointer"
                title="عرض الملف الكامل"
              >
                <Eye className="w-4 h-4" />
              </button>
            </div>
          );
        }}
      />

      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-bold text-ink-muted flex items-center gap-1.5">
          <Users className="w-4 h-4 text-primary" />
          {loading ? 'جاري تحميل السجل...' : `${students.length} حساب طالب مسجل فعلياً على الخادم`}
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" />}
        </span>
        <Button
          variant="outline"
          size="sm"
          icon={
            loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )
          }
          onClick={loadStudents}
          disabled={loading}
        >
          تحديث السجل
        </Button>
      </div>

      <StudentDetailsModal
        student={selectedStudent}
        copiedEmail={copiedEmail}
        onClose={() => setSelectedStudent(null)}
        onCopyParentReport={handleCopyParentReport}
        onOpenAccessEditor={openAccessEditor}
      />

      <StudentAccessEditModal
        student={editingStudent}
        editGradeId={editGradeId}
        onChangeGradeId={setEditGradeId}
        editSubType={editSubType}
        onChangeSubType={setEditSubType}
        editUnitIds={editUnitIds}
        onAddUnitIds={setEditUnitIds}
        onToggleUnit={handleToggleEditUnit}
        editSaving={editSaving}
        editFeedback={editFeedback}
        onClose={() => setEditingStudent(null)}
        onSave={handleSaveStudentAccess}
      />
    </div>
  );
};
