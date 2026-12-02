import type { ExamResult, StudentProgress } from '@/shared/types';

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  password_hash: string;
  role: 'student' | 'admin';
  grade_id: string;
  student_phone: string;
  parent_phone: string;
  subscription_type: 'none' | 'unit' | 'term';
  subscribed_unit_ids: string;
  session_version: number;
  password_changed_at: number;
  created_at: number;
  updated_at: number;
}

export interface VoucherRecord {
  code: string;
  plan: 'unit' | 'term';
  grade_id: string | null;
  unit_ids: string;
  max_uses: number;
  used_count: number;
  is_active: number;
  created_at: number;
}

export interface VoucherView {
  code: string;
  plan: 'unit' | 'term';
  gradeId: string | null;
  unitIds: string[];
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: number;
}

export interface ProgressRow {
  user_id: string;
  selected_grade_id: string;
  completed_lessons: string;
  completed_unit_exams: string;
  completed_cumulative_exams: string;
  completed_topics: string;
  completed_topic_cumulative: string;
  exam_results: string;
  last_active_item: string | null;
  subscription_type: string;
  subscribed_unit_ids: string;
  updated_at: number;
}

export interface QuizAttemptRecord {
  id: number;
  user_id: string;
  quiz_id: string;
  type: string;
  score: number;
  total_questions: number;
  percentage: number;
  passed: number;
  answers: string;
  created_at: number;
}

export const VALID_UNIT_OR_TRACK_RE = /^(g1-unit-[1-4]|unit-[1-4]|prog-bundle-all|track-[a-z0-9-]+)$/;

export function parseJsonStringArray(raw: string | null | undefined): string[] {
  try {
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function parseExamResultsMap(raw: string | null | undefined): Record<string, ExamResult> {
  try {
    const parsed = JSON.parse(raw || '{}');
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? (parsed as Record<string, ExamResult>)
      : {};
  } catch {
    return {};
  }
}

export function parseLastActiveItem(
  raw: string | null | undefined,
): StudentProgress['lastActiveItem'] {
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as StudentProgress['lastActiveItem'];
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function toVoucherView(v: VoucherRecord): VoucherView {
  return {
    code: v.code,
    plan: v.plan === 'term' ? 'term' : 'unit',
    gradeId: v.grade_id || null,
    unitIds: parseJsonStringArray(v.unit_ids),
    maxUses: v.max_uses,
    usedCount: v.used_count,
    isActive: Boolean(v.is_active),
    createdAt: v.created_at,
  };
}
