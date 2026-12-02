import { Badge } from '@/shared/ui/display/Badge';
import { GRADE_PRICING, PROGRAMMING_PRICING } from '@/features/billing/data/pricingPlans';

export interface StudentUser {
  id?: string;
  email: string;
  name: string;
  role: 'student' | 'admin';
  gradeId?: string;
  studentPhone?: string;
  parentPhone?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
  createdAt: string | number;
  lastLoginAt?: string | number;
}

export const GRADE_NAMES: Record<string, string> = {
  'grade-1': 'الصف الأول الثانوي',
  'grade-2': 'الصف الثاني الثانوي',
};

/** Item id → display name, across both grades and programming tracks. */
export const ITEM_NAMES: Record<string, string> = {
  ...Object.fromEntries(
    Object.values(GRADE_PRICING).flatMap((g) => g.individualItems.map((i) => [i.id, i.shortName])),
  ),
  ...Object.fromEntries(PROGRAMMING_PRICING.tracks.map((t) => [t.id, t.shortName])),
};

export const itemLabel = (id: string) => ITEM_NAMES[id] || id;

export const gradeName = (gradeId?: string) => GRADE_NAMES[gradeId || ''] || 'غير محدد';

export const formatDateTime = (iso?: string | number) => {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('ar-EG', {
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return String(iso);
  }
};

export const subscriptionBadge = (type?: StudentUser['subscriptionType'], gradeId?: string) => {
  if (type === 'term') {
    return (
      <Badge variant="success" size="sm">
        {gradeId === 'grade-2' ? 'المنهج كاملاً' : 'اشتراك كامل'}
      </Badge>
    );
  }
  if (type === 'unit')
    return (
      <Badge variant="purple" size="sm">
        وحدات مختارة
      </Badge>
    );
  return (
    <Badge variant="warning" size="sm">
      بدون اشتراك
    </Badge>
  );
};
