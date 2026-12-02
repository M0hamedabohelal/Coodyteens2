import {
  emptyProgress,
  recordExamResult as applyExamResult,
} from '@/features/progress/lib/progressRules';
import type { ExamResult, StudentProgress } from '@/shared/types';
import { getDb } from './connection';
import {
  parseExamResultsMap,
  parseJsonStringArray,
  parseLastActiveItem,
  type ProgressRow,
  type QuizAttemptRecord,
  type UserRecord,
} from './schema';
import { getUserById } from './users';

function hydrateProgressFromRow(row: ProgressRow | undefined, user: UserRecord): StudentProgress {
  const userGrade = user.grade_id === 'grade-2' ? 'grade-2' : 'grade-1';
  const userUnits = parseJsonStringArray(user.subscribed_unit_ids);
  if (!row) {
    return {
      ...emptyProgress,
      selectedGradeId: userGrade,
      subscriptionType: user.subscription_type || 'none',
      subscribedUnitIds: userUnits,
    };
  }

  return {
    selectedGradeId:
      row.selected_grade_id === 'grade-1' || row.selected_grade_id === 'grade-2'
        ? row.selected_grade_id
        : userGrade,
    completedLessons: parseJsonStringArray(row.completed_lessons),
    completedUnitExams: parseJsonStringArray(row.completed_unit_exams),
    completedCumulativeExams: parseJsonStringArray(row.completed_cumulative_exams),
    completedTopics: parseJsonStringArray(row.completed_topics),
    completedTopicCumulative: Array.from(
      new Set(
        parseJsonStringArray(row.completed_topic_cumulative).map((id) => id.replace(/^cum-/, '')),
      ),
    ),
    examResults: parseExamResultsMap(row.exam_results),
    lastActiveItem: parseLastActiveItem(row.last_active_item),
    subscriptionType: user.subscription_type || 'none',
    subscribedUnitIds: userUnits,
  };
}

function upsertProgressRow(userId: string, progress: StudentProgress, user: UserRecord): void {
  const db = getDb();
  const now = Date.now();
  const grade =
    progress.selectedGradeId === 'grade-1' || progress.selectedGradeId === 'grade-2'
      ? progress.selectedGradeId
      : user.grade_id === 'grade-2'
        ? 'grade-2'
        : 'grade-1';

  db.prepare(
    `
    INSERT INTO progress (
      user_id, selected_grade_id, completed_lessons, completed_unit_exams,
      completed_cumulative_exams, completed_topics, completed_topic_cumulative,
      exam_results, last_active_item, subscription_type, subscribed_unit_ids, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(user_id) DO UPDATE SET
      selected_grade_id = excluded.selected_grade_id,
      completed_lessons = excluded.completed_lessons,
      completed_unit_exams = excluded.completed_unit_exams,
      completed_cumulative_exams = excluded.completed_cumulative_exams,
      completed_topics = excluded.completed_topics,
      completed_topic_cumulative = excluded.completed_topic_cumulative,
      exam_results = excluded.exam_results,
      last_active_item = excluded.last_active_item,
      subscription_type = excluded.subscription_type,
      subscribed_unit_ids = excluded.subscribed_unit_ids,
      updated_at = excluded.updated_at
  `,
  ).run(
    userId,
    grade,
    JSON.stringify(progress.completedLessons),
    JSON.stringify(progress.completedUnitExams),
    JSON.stringify(progress.completedCumulativeExams),
    JSON.stringify(progress.completedTopics),
    JSON.stringify(progress.completedTopicCumulative),
    JSON.stringify(progress.examResults),
    progress.lastActiveItem ? JSON.stringify(progress.lastActiveItem) : null,
    user.subscription_type || 'none',
    user.subscribed_unit_ids || '[]',
    now,
  );
}

/** Returns the server-authoritative student progress (creating the initial row if needed). */
export function getUserProgress(userId: string): StudentProgress | null {
  const user = getUserById(userId);
  if (!user) return null;

  const db = getDb();
  const row = db.prepare('SELECT * FROM progress WHERE user_id = ?').get(userId) as
    ProgressRow | undefined;

  const progress = hydrateProgressFromRow(row, user);
  if (!row) {
    upsertProgressRow(userId, progress, user);
  }
  return progress;
}

/** Updates only non-privileged UX preferences (grade display preference & lastActiveItem). */
export function updateUserPreferencesProgress(
  userId: string,
  updates: {
    selectedGradeId?: 'grade-1' | 'grade-2';
    lastActiveItem?: StudentProgress['lastActiveItem'] | null;
  },
): StudentProgress | null {
  const user = getUserById(userId);
  if (!user) return null;

  const db = getDb();
  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const row = db.prepare('SELECT * FROM progress WHERE user_id = ?').get(userId) as
      ProgressRow | undefined;
    const current = hydrateProgressFromRow(row, user);

    const next: StudentProgress = {
      ...current,
      ...(updates.selectedGradeId ? { selectedGradeId: updates.selectedGradeId } : {}),
      ...(updates.lastActiveItem !== undefined
        ? { lastActiveItem: updates.lastActiveItem ?? undefined }
        : {}),
    };

    upsertProgressRow(userId, next, user);
    db.exec('COMMIT;');
    return next;
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }
}

export function countQuizAttempts(userId: string, quizId: string): number {
  const db = getDb();
  const row = db
    .prepare('SELECT COUNT(*) as cnt FROM quiz_attempts WHERE user_id = ? AND quiz_id = ?')
    .get(userId, quizId) as { cnt: number } | undefined;
  return Number(row?.cnt ?? 0);
}

export function getQuizAttemptsForUser(userId: string, quizId: string): QuizAttemptRecord[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM quiz_attempts WHERE user_id = ? AND quiz_id = ? ORDER BY id ASC')
    .all(userId, quizId) as unknown as QuizAttemptRecord[];
}

/**
 * Atomically checks the attempt cap, persists the graded attempt to `quiz_attempts`,
 * and (when `progressUserId` maps to a student in `users`) updates the server `progress` table.
 */
export function recordQuizAttemptAndProgress(options: {
  attemptUserId: string;
  progressUserId: string | null;
  result: ExamResult;
  maxAttempts: number;
  bypassAttemptLimit?: boolean;
}):
  | {
      allowed: true;
      attemptId: number;
      remainingAttempts: number;
      progress: StudentProgress | null;
    }
  | {
      allowed: false;
      remainingAttempts: number;
    } {
  const db = getDb();
  const now = Date.now();

  db.exec('BEGIN IMMEDIATE TRANSACTION;');
  try {
    const countRow = db
      .prepare('SELECT COUNT(*) as cnt FROM quiz_attempts WHERE user_id = ? AND quiz_id = ?')
      .get(options.attemptUserId, options.result.quizId) as { cnt: number } | undefined;
    const currentAttempts = Number(countRow?.cnt ?? 0);

    if (!options.bypassAttemptLimit && currentAttempts >= options.maxAttempts) {
      db.exec('COMMIT;');
      return { allowed: false, remainingAttempts: 0 };
    }

    const insertRes = db
      .prepare(
        `
      INSERT INTO quiz_attempts (
        user_id, quiz_id, type, score, total_questions, percentage, passed, answers, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
      )
      .run(
        options.attemptUserId,
        options.result.quizId,
        options.result.type,
        options.result.score,
        options.result.totalQuestions,
        options.result.percentage,
        options.result.passed ? 1 : 0,
        JSON.stringify(options.result.answers || {}),
        now,
      );

    let updatedProgress: StudentProgress | null = null;
    if (options.progressUserId) {
      const user = getUserById(options.progressUserId);
      if (user) {
        const row = db.prepare('SELECT * FROM progress WHERE user_id = ?').get(user.id) as
          ProgressRow | undefined;
        const current = hydrateProgressFromRow(row, user);
        const previousResult = current.examResults[options.result.quizId];
        const keepPreviousResult =
          previousResult &&
          (previousResult.passed !== options.result.passed
            ? previousResult.passed
            : previousResult.percentage >= options.result.percentage);
        const bestResult = keepPreviousResult ? previousResult : options.result;
        updatedProgress = applyExamResult(current, bestResult);
        upsertProgressRow(user.id, updatedProgress, user);
      }
    }

    db.exec('COMMIT;');
    const usedAfter = currentAttempts + 1;
    return {
      allowed: true,
      attemptId: Number(insertRes.lastInsertRowid),
      remainingAttempts: options.bypassAttemptLimit
        ? options.maxAttempts
        : Math.max(0, options.maxAttempts - usedAfter),
      progress: updatedProgress,
    };
  } catch (err) {
    try {
      db.exec('ROLLBACK;');
    } catch {}
    throw err;
  }
}

/** Vitest-only helper for seeding prerequisite server progress rows in unit tests. */
export function setUserProgressForTesting(
  userId: string,
  partial: Partial<StudentProgress>,
): StudentProgress {
  if (!process.env.VITEST) {
    throw new Error('setUserProgressForTesting is only available in test environments');
  }
  const user = getUserById(userId);
  if (!user) {
    throw new Error(`User not found: ${userId}`);
  }
  const current = getUserProgress(userId)!;
  const next: StudentProgress = {
    ...current,
    ...partial,
    subscriptionType: user.subscription_type || 'none',
    subscribedUnitIds: parseJsonStringArray(user.subscribed_unit_ids),
  };
  upsertProgressRow(userId, next, user);
  return next;
}
