export interface ParentReportStudent {
  name: string;
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
  createdAt?: string | number;
}

const GRADE_LABELS: Record<string, string> = {
  'grade-1': 'الصف الأول الثانوي',
  'grade-2': 'الصف الثاني الثانوي',
};

/**
 * Normalizes an Egyptian mobile number (`010/011/012/015xxxxxxxx` or `+20...`)
 * into international WhatsApp digits (`201...`), returning null if invalid.
 */
export function normalizeEgyptWhatsAppPhone(phone?: string | null): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, '');
  if (/^01[0125][0-9]{8}$/.test(digits)) {
    return `2${digits}`;
  }
  if (/^201[0125][0-9]{8}$/.test(digits)) {
    return digits;
  }
  return null;
}

/** Builds a concise Arabic follow-up summary message ready for WhatsApp or SMS to a parent. */
export function buildParentFollowUpMessage(
  student: ParentReportStudent,
  itemNames: Record<string, string> = {},
): string {
  const gradeLabel = GRADE_LABELS[student.gradeId || ''] || 'المرحلة الثانوية';

  let subLabel = 'حساب مجاني (بدون اشتراك مدفوع بعد)';
  if (student.subscriptionType === 'term') {
    subLabel =
      student.gradeId === 'grade-2'
        ? 'اشتراك المنهج كاملاً (الصف الثاني الثانوي)'
        : 'اشتراك الترم الكامل';
  } else if (student.subscriptionType === 'unit') {
    const unitNames = (student.subscribedUnitIds || []).map((id) => itemNames[id] || id);
    subLabel =
      unitNames.length > 0 ? `اشتراك وحدات: ${unitNames.join('، ')}` : 'اشتراك وحدات مختارة';
  }

  let regDate = '';
  if (student.createdAt) {
    try {
      const parsed = new Date(student.createdAt);
      if (!Number.isNaN(parsed.getTime())) {
        regDate = parsed.toLocaleDateString('ar-EG', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
    } catch {
      regDate = '';
    }
  }

  const lines = [
    `السلام عليكم ولي أمر الطالب/ة ${student.name}،`,
    `تقرير متابعة سريع من منصة CodyTeens (${gradeLabel}):`,
    `• حالة الاشتراك: ${subLabel}`,
    ...(regDate ? [`• تاريخ الانضمام: ${regDate}`] : []),
    `نتمنى للطالب/ة دوام التفوق والنجاح.`,
  ];

  return lines.join('\n');
}

/** Builds a safe wa.me link when the student has a valid Egyptian parent mobile number. */
export function buildWhatsAppParentUrl(
  student: ParentReportStudent,
  itemNames: Record<string, string> = {},
): string | null {
  const waPhone = normalizeEgyptWhatsAppPhone(student.parentPhone);
  if (!waPhone) return null;
  const text = buildParentFollowUpMessage(student, itemNames);
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
}
