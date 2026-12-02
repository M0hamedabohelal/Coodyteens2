import { StudentProgress } from '@/shared/types';
import { logger } from '@/shared/lib/logger';
import { emptyProgress } from '../lib/progressRules';

export function sanitizeCachedDisplayProgress(
  raw: unknown,
  serverUser?: {
    gradeId?: string;
    subscriptionType?: 'none' | 'unit' | 'term';
    subscribedUnitIds?: string[];
  } | null,
): StudentProgress {
  const parsed =
    raw && typeof raw === 'object' && !Array.isArray(raw)
      ? (raw as Partial<StudentProgress>)
      : null;

  const preferredGrade =
    serverUser?.gradeId === 'grade-1' || serverUser?.gradeId === 'grade-2'
      ? serverUser.gradeId
      : parsed?.selectedGradeId === 'grade-1' || parsed?.selectedGradeId === 'grade-2'
        ? parsed.selectedGradeId
        : emptyProgress.selectedGradeId;

  const safeLastActive =
    parsed?.lastActiveItem &&
    typeof parsed.lastActiveItem === 'object' &&
    (parsed.lastActiveItem.type === 'lesson' || parsed.lastActiveItem.type === 'topic') &&
    typeof parsed.lastActiveItem.id === 'string' &&
    typeof parsed.lastActiveItem.link === 'string' &&
    (parsed.lastActiveItem.link.startsWith('/curriculum/') ||
      parsed.lastActiveItem.link.startsWith('/programming/'))
      ? parsed.lastActiveItem
      : undefined;

  return {
    ...emptyProgress,
    selectedGradeId: preferredGrade,
    lastActiveItem: safeLastActive,
    subscriptionType: serverUser?.subscriptionType || 'none',
    subscribedUnitIds: serverUser?.subscribedUnitIds || [],
  };
}

export function writeProgressCache(key: string, next: StudentProgress): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(next));
  } catch (e) {
    logger.error('Failed to save progress cache', e);
  }
}

export function readProgressCache(key: string): unknown {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : null;
  } catch (e) {
    logger.error('Failed to initialize progress cache', e);
    return null;
  }
}
