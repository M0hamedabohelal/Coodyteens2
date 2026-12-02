'use client';

import React from 'react';
import {
  BadgeCheck,
  Calendar,
  Check,
  Copy,
  Mail,
  MessageCircle,
  Phone,
  Settings2,
} from 'lucide-react';
import { Modal } from '@/shared/ui/feedback/Modal';
import { Button } from '@/shared/ui/forms/Button';
import {
  buildParentFollowUpMessage,
  buildWhatsAppParentUrl,
} from '@/features/admin/lib/parentReport';
import {
  formatDateTime,
  gradeName,
  ITEM_NAMES,
  itemLabel,
  StudentUser,
  subscriptionBadge,
} from '@/features/admin/lib/studentFormatters';

interface StudentDetailsModalProps {
  student: StudentUser | null;
  copiedEmail: string | null;
  onClose: () => void;
  onCopyParentReport: (student: StudentUser) => void;
  onOpenAccessEditor: (student: StudentUser) => void;
}

export const StudentDetailsModal: React.FC<StudentDetailsModalProps> = ({
  student,
  copiedEmail,
  onClose,
  onCopyParentReport,
  onOpenAccessEditor,
}) => {
  if (!student) return null;
  const waUrl = buildWhatsAppParentUrl(student, ITEM_NAMES);

  return (
    <Modal
      isOpen={!!student}
      onClose={onClose}
      title={`ملف الطالب: ${student.name}`}
      subtitle={student.email}
      maxWidth="lg"
    >
      <div className="space-y-4 text-xs sm:text-sm">
        <div className="grid grid-cols-2 gap-3 p-4 bg-[var(--bg-alt)] rounded-2xl border border-[var(--line)]">
          <div>
            <span className="text-ink-muted block text-xs">الصف الدراسي</span>
            <span className="font-bold text-ink dark:text-white">
              {gradeName(student.gradeId)}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block text-xs">حالة الاشتراك</span>
            <span className="font-bold text-ink dark:text-white block mt-1">
              {subscriptionBadge(student.subscriptionType, student.gradeId)}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block text-xs flex items-center gap-1">
              <Mail className="w-3 h-3" /> البريد الإلكتروني
            </span>
            <span className="font-bold text-ink dark:text-white font-mono" dir="ltr">
              {student.email}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block text-xs flex items-center gap-1">
              <Phone className="w-3 h-3" /> هاتف الطالب
            </span>
            <span className="font-bold text-ink dark:text-white font-mono" dir="ltr">
              {student.studentPhone || '—'}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block text-xs">هاتف ولي الأمر</span>
            <span className="font-bold text-ink dark:text-white font-mono" dir="ltr">
              {student.parentPhone || '—'}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block text-xs">الوحدات المشترك بها</span>
            {student.subscribedUnitIds?.length ? (
              <div className="flex flex-wrap gap-1 mt-1">
                {student.subscribedUnitIds.map((id) => (
                  <span
                    key={id}
                    className="text-xs font-bold px-2 py-0.5 rounded bg-[var(--primary-soft)] text-[var(--primary)]"
                  >
                    {itemLabel(id)}
                  </span>
                ))}
              </div>
            ) : (
              <span className="font-bold text-ink dark:text-white">لا شيء بعد</span>
            )}
          </div>
          <div>
            <span className="text-ink-muted block text-xs flex items-center gap-1">
              <Calendar className="w-3 h-3" /> تاريخ التسجيل
            </span>
            <span className="font-bold text-ink dark:text-white">
              {formatDateTime(student.createdAt)}
            </span>
          </div>
          <div>
            <span className="text-ink-muted block text-xs">آخر دخول</span>
            <span className="font-bold text-ink dark:text-white">
              {formatDateTime(student.lastLoginAt)}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-success/10 dark:bg-success/15 border border-success/25 dark:border-success/30 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-success flex items-center gap-1.5">
              <MessageCircle className="w-4 h-4" />
              تقرير متابعة ولي الأمر
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onCopyParentReport(student)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-success/30 dark:border-success/30 text-success text-xs font-bold hover:bg-success/10 cursor-pointer"
              >
                {copiedEmail === student.email ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> تم النسخ
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> نسخ الرسالة
                  </>
                )}
              </button>
              {waUrl ? (
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-white text-xs font-bold"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> إرسال عبر واتساب
                </a>
              ) : (
                <span className="text-xs text-ink-muted font-semibold">
                  رقم ولي الأمر غير مسجل بعد
                </span>
              )}
            </div>
          </div>
          <pre className="whitespace-pre-wrap font-body text-xs text-[var(--ink-muted)] leading-relaxed bg-[var(--surface)]/80 p-2.5 rounded-lg border border-success/25 dark:border-success/30">
            {buildParentFollowUpMessage(student, ITEM_NAMES)}
          </pre>
        </div>

        <div className="p-3 rounded-xl bg-primary/10 dark:bg-primary/15 border border-primary/25 dark:border-primary/30 text-primary text-xs font-semibold flex items-start gap-2">
          <BadgeCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            يمكنك تفعيل اشتراك الطالب يدوياً (فودافون كاش / إنستاباي) أو تعديل صفه الدراسي مباشرة
            بالضغط على زر «تعديل الاشتراك والصف» أدناه، ويتم التحديث فوراً على حساب الطالب.
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
          <Button
            variant="primary"
            size="sm"
            icon={<Settings2 className="w-4 h-4" />}
            onClick={() => onOpenAccessEditor(student)}
          >
            تعديل الاشتراك والصف
          </Button>
          <Button variant="outline" size="sm" onClick={onClose}>
            إغلاق
          </Button>
        </div>
      </div>
    </Modal>
  );
};
