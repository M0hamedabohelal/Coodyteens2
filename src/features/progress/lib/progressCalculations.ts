import {
  CumulativeExam,
  ExamResult,
  ProgrammingLanguage,
  StudentProgress,
  Unit,
} from '@/shared/types';

export function recordExamResult(prev: StudentProgress, result: ExamResult): StudentProgress {
  const existing = prev.examResults[result.quizId];
  let bestResult = result;
  if (existing) {
    if (existing.passed && !result.passed) {
      bestResult = existing;
    } else if (existing.passed === result.passed && existing.percentage >= result.percentage) {
      bestResult = existing;
    }
  }

  const newResults = {
    ...prev.examResults,
    [result.quizId]: bestResult,
  };

  const newCompletedUnitExams = [...prev.completedUnitExams];
  const newCompletedCumulativeExams = [...prev.completedCumulativeExams];
  const newCompletedLessons = [...prev.completedLessons];
  const newCompletedTopics = [...prev.completedTopics];
  const newCompletedTopicCumulative = [...prev.completedTopicCumulative];

  if (result.passed) {
    if (result.type === 'unit_exam' && !newCompletedUnitExams.includes(result.quizId)) {
      newCompletedUnitExams.push(result.quizId);
    } else if (
      result.type === 'cumulative_exam' &&
      !newCompletedCumulativeExams.includes(result.quizId)
    ) {
      newCompletedCumulativeExams.push(result.quizId);
    } else if (result.type === 'lesson' && !newCompletedLessons.includes(result.quizId)) {
      newCompletedLessons.push(result.quizId);
    } else if (result.type === 'topic' && !newCompletedTopics.includes(result.quizId)) {
      newCompletedTopics.push(result.quizId);
    } else if (result.type === 'topic_cumulative') {
      const rawId = result.quizId.replace(/^cum-/, '');
      if (!newCompletedTopicCumulative.includes(rawId)) {
        newCompletedTopicCumulative.push(rawId);
      }
    }
  }

  return {
    ...prev,
    examResults: newResults,
    completedUnitExams: newCompletedUnitExams,
    completedCumulativeExams: newCompletedCumulativeExams,
    completedLessons: newCompletedLessons,
    completedTopics: newCompletedTopics,
    completedTopicCumulative: newCompletedTopicCumulative,
  };
}

export function getTheoreticalProgress(
  progress: StudentProgress,
  units: Unit[],
  cumulativeExams: CumulativeExam[] = [],
): number {
  const allLessonIds = new Set(units.flatMap((u) => u.lessons.map((l) => l.id)));
  const allUnitIds = new Set(units.map((u) => u.id));
  const allCumulativeIds = new Set(cumulativeExams.map((e) => e.id));

  const totalItems = allLessonIds.size + allUnitIds.size + allCumulativeIds.size;
  if (totalItems === 0) return 0;

  const validCompletedLessons = progress.completedLessons.filter((id) => allLessonIds.has(id));
  const validCompletedUnitExams = progress.completedUnitExams.filter((id) => allUnitIds.has(id));
  const validCompletedCumulativeExams = progress.completedCumulativeExams.filter((id) =>
    allCumulativeIds.has(id),
  );

  const completed =
    validCompletedLessons.length +
    validCompletedUnitExams.length +
    validCompletedCumulativeExams.length;

  return Math.min(100, Math.round((completed / totalItems) * 100));
}

export function getPracticalProgress(
  progress: StudentProgress,
  programmingLanguages: ProgrammingLanguage[],
): number {
  const allTopicIds = new Set(programmingLanguages.flatMap((l) => l.topics.map((t) => t.id)));
  const totalTopics = allTopicIds.size;
  const totalItems = totalTopics * 2;
  if (totalItems === 0) return 0;

  const validCompletedTopics = progress.completedTopics.filter((id) => allTopicIds.has(id));
  const validCompletedCumulative = progress.completedTopicCumulative.filter((id) =>
    allTopicIds.has(id),
  );

  const completed = validCompletedTopics.length + validCompletedCumulative.length;
  return Math.min(100, Math.round((completed / totalItems) * 100));
}

export function getOverallProgress(
  progress: StudentProgress,
  units: Unit[],
  programmingLanguages: ProgrammingLanguage[],
  cumulativeExams: CumulativeExam[] = [],
): number {
  // A grade whose programming tracks have no topics yet (grade-1: Scratch
  // and HTML ship with `topics: []`) has no practical items at all, so the
  // practical component must be excluded from the average instead of
  // counting as 0 — otherwise overall progress caps at 50% for that grade
  // even when every theoretical item is complete.
  const theoreticalTotal =
    new Set(units.flatMap((u) => u.lessons.map((l) => l.id))).size +
    units.length +
    cumulativeExams.length;
  const practicalTotal =
    new Set(programmingLanguages.flatMap((l) => l.topics.map((t) => t.id))).size * 2;

  const theoretical = getTheoreticalProgress(progress, units, cumulativeExams);
  const practical = getPracticalProgress(progress, programmingLanguages);

  if (theoreticalTotal === 0 && practicalTotal === 0) return 0;
  if (theoreticalTotal === 0) return practical;
  if (practicalTotal === 0) return theoretical;
  return Math.round((theoretical + practical) / 2);
}
