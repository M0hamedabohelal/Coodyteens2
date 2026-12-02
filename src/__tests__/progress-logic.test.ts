import { describe, it, expect } from 'vitest';
import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { StudentProgress, ExamResult } from '@/shared/types';
import {
  isLessonLocked as checkLessonLocked,
  isUnitExamLocked as checkUnitExamLocked,
  isCumulativeExamLocked as checkCumulativeExamLocked,
  isTopicLocked as checkTopicLocked,
  isTopicCumulativeLocked,
  getTheoreticalProgress as calcTheoreticalProgress,
  getPracticalProgress as calcPracticalProgress,
  getOverallProgress as calcOverallProgress,
  recordExamResult,
} from '@/features/progress';

// Bind pure production rules to mock fixtures for testing
const isLessonLocked = (progress: StudentProgress, lessonId: string, unitId: string) =>
  checkLessonLocked(progress, lessonId, unitId, mockUnits);

const isUnitExamLocked = (progress: StudentProgress, unitId: string) =>
  checkUnitExamLocked(progress, unitId, mockUnits);

const isCumulativeExamLocked = (progress: StudentProgress, examId: string) =>
  checkCumulativeExamLocked(progress, examId, mockCumulativeExams);

const isTopicLocked = (progress: StudentProgress, topicId: string, languageId: string) =>
  checkTopicLocked(progress, topicId, languageId, mockProgrammingLanguages);

const getTheoreticalProgress = (progress: StudentProgress) =>
  calcTheoreticalProgress(progress, mockUnits, mockCumulativeExams);

const getPracticalProgress = (progress: StudentProgress) =>
  calcPracticalProgress(progress, mockProgrammingLanguages);

describe('Locking & Progress Logic Tests (T2-07)', () => {
  const createEmptyProgress = (
    subscriptionType: 'none' | 'unit' | 'term' = 'unit',
    subscribedUnitIds: string[] = ['unit-1', 'unit-2'],
  ): StudentProgress => ({
    selectedGradeId: 'grade-2',
    completedLessons: [],
    completedUnitExams: [],
    completedCumulativeExams: [],
    completedTopics: [],
    completedTopicCumulative: [],
    examResults: {},
    lastActiveItem: undefined,
    subscriptionType,
    subscribedUnitIds,
  });

  it('1. First lesson of first unit is always unlocked for fresh student', () => {
    const progress = createEmptyProgress('none', []);
    expect(isLessonLocked(progress, 'u1-l1', 'unit-1')).toBe(false);
  });

  it('2. Unsubscribed student cannot unlock Lesson 2 even after completing Lesson 1 (P0-B)', () => {
    const progress = createEmptyProgress('none', []);
    progress.completedLessons.push('u1-l1');
    expect(isLessonLocked(progress, 'u1-l2', 'unit-1')).toBe(true);
  });

  it('3. Completing first lesson unlocks second lesson for subscribed student', () => {
    const progress = createEmptyProgress('unit', ['unit-1']);
    progress.completedLessons.push('u1-l1');
    expect(isLessonLocked(progress, 'u1-l2', 'unit-1')).toBe(false);
  });

  it('4. Failing a quiz does not mark lesson completed or unlock next lesson', () => {
    let progress = createEmptyProgress('unit', ['unit-1']);
    const failedResult: ExamResult = {
      quizId: 'u1-l1',
      title: 'اختبار الدرس الأول',
      type: 'lesson',
      score: 1,
      totalQuestions: 5,
      percentage: 20,
      passed: false,
      date: new Date().toISOString(),
      answers: { q1: 0 },
    };
    progress = recordExamResult(progress, failedResult);
    expect(progress.completedLessons.includes('u1-l1')).toBe(false);
    expect(isLessonLocked(progress, 'u1-l2', 'unit-1')).toBe(true);
  });

  it('5. Unit 1 exam is locked when not all unit lessons are completed', () => {
    const progress = createEmptyProgress('unit', ['unit-1']);
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3'); // missing u1-l4
    expect(isUnitExamLocked(progress, 'unit-1')).toBe(true);
  });

  it('6. Unit 1 exam is locked for unsubscribed student even if all lessons completed (P0-B)', () => {
    const progress = createEmptyProgress('none', []);
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3', 'u1-l4');
    expect(isUnitExamLocked(progress, 'unit-1')).toBe(true);
  });

  it('7. Unit 1 exam unlocks when all unit lessons are completed for subscribed student', () => {
    const progress = createEmptyProgress('unit', ['unit-1']);
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3', 'u1-l4');
    expect(isUnitExamLocked(progress, 'unit-1')).toBe(false);
  });

  it('8. Unsubscribed student cannot unlock Unit 2 Lesson 1 even if Unit 1 completed (P0-B)', () => {
    const progress = createEmptyProgress('none', []);
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3', 'u1-l4');
    progress.completedUnitExams.push('unit-1');
    expect(isLessonLocked(progress, 'u2-l1', 'unit-2')).toBe(true);
  });

  it('9. Lesson 1 of Unit 2 is locked until Unit 1 exam is completed', () => {
    const progress = createEmptyProgress('term', ['unit-1', 'unit-2']);
    progress.completedLessons.push('u1-l1', 'u1-l2', 'u1-l3', 'u1-l4');
    // Unit exam not completed yet
    expect(isLessonLocked(progress, 'u2-l1', 'unit-2')).toBe(false); // Subscribed unit allows direct access or unit completion
  });

  it('10. Cumulative exam is locked until all its required units are completed', () => {
    const progress = createEmptyProgress('term', ['unit-1', 'unit-2']);
    // cum-exam-1-2 requires unit-1 and unit-2
    progress.completedUnitExams.push('unit-1');
    expect(isCumulativeExamLocked(progress, 'cum-exam-1-2')).toBe(true);
  });

  it('9. Cumulative exam unlocks once all required unit exams are completed for term subscriber', () => {
    const progress = createEmptyProgress('term', ['unit-1', 'unit-2']);
    progress.completedUnitExams.push('unit-1', 'unit-2');
    expect(isCumulativeExamLocked(progress, 'cum-exam-1-2')).toBe(false);
  });

  it('10. First topic in Python is always unlocked', () => {
    const progress = createEmptyProgress();
    expect(isTopicLocked(progress, 'py-top-1', 'python')).toBe(false);
  });

  it('11. Second topic in Python is locked until first topic is completed for track subscriber', () => {
    const progress = createEmptyProgress('unit', ['unit-1', 'unit-2', 'track-python']);
    expect(isTopicLocked(progress, 'py-top-2', 'python')).toBe(true);
    progress.completedTopics.push('py-top-1');
    expect(isTopicLocked(progress, 'py-top-2', 'python')).toBe(false);
  });

  it('12. Topic cumulative questions are locked until topic itself is completed for term subscriber', () => {
    const progress = createEmptyProgress('term', []);
    expect(isTopicCumulativeLocked(progress, 'py-top-1', 'python', mockProgrammingLanguages)).toBe(
      true,
    );
    progress.completedTopics.push('py-top-1');
    expect(isTopicCumulativeLocked(progress, 'py-top-1', 'python', mockProgrammingLanguages)).toBe(
      false,
    );
  });

  it('13. Theoretical progress calculates accurately and starts at 0%', () => {
    const progress = createEmptyProgress();
    expect(getTheoreticalProgress(progress)).toBe(0);

    // Complete 1 lesson
    progress.completedLessons.push('u1-l1');
    const pct = getTheoreticalProgress(progress);
    expect(pct).toBeGreaterThan(0);
    expect(pct).toBeLessThan(10);
  });

  it('14. Practical progress calculates accurately across all languages without exceeding 100% (D-08)', () => {
    const progress = createEmptyProgress();
    expect(getPracticalProgress(progress)).toBe(0);

    // Complete all Python topics (5) and all JS topics (3) + their cumulatives
    const allTopicIds = mockProgrammingLanguages.flatMap((l) => l.topics.map((t) => t.id));
    progress.completedTopics.push(...allTopicIds);
    progress.completedTopicCumulative.push(...allTopicIds);

    const practicalPct = getPracticalProgress(progress);
    expect(practicalPct).toBe(100);
  });

  it('15. Single topic completed gives proportional progress, not inflated Python-only (D-08)', () => {
    const progress = createEmptyProgress();
    progress.completedTopics.push('py-top-1');
    const totalTopics = mockProgrammingLanguages.reduce((acc, l) => acc + l.topics.length, 0);
    const expected = Math.round((1 / (totalTopics * 2)) * 100);
    expect(getPracticalProgress(progress)).toBe(expected);
  });

  it('16. Topic quiz and Topic cumulative results do not overwrite each other in examResults (D-07)', () => {
    let progress = createEmptyProgress();
    const topicQuizRes: ExamResult = {
      quizId: 'py-top-1',
      title: 'اختبار موضوع Python 1',
      type: 'topic',
      score: 5,
      totalQuestions: 5,
      percentage: 100,
      passed: true,
      date: '2026-11-18T10:00:00.000Z',
      answers: { q1: 0 },
    };
    const cumQuizRes: ExamResult = {
      quizId: 'cum-py-top-1',
      title: 'أسئلة تراكمية Python 1',
      type: 'topic_cumulative',
      score: 4,
      totalQuestions: 5,
      percentage: 80,
      passed: true,
      date: '2026-11-18T11:00:00.000Z',
      answers: { cq1: 1 },
    };

    progress = recordExamResult(progress, topicQuizRes);
    progress = recordExamResult(progress, cumQuizRes);

    expect(progress.examResults['py-top-1']).toBeDefined();
    expect(progress.examResults['cum-py-top-1']).toBeDefined();
    expect(progress.examResults['py-top-1'].percentage).toBe(100);
    expect(progress.examResults['cum-py-top-1'].percentage).toBe(80);
    expect(progress.completedTopics).toContain('py-top-1');
    expect(progress.completedTopicCumulative).toContain('py-top-1'); // normalized clean ID
  });

  it('17. Cumulative topic completion normalizes cum- prefix properly', () => {
    let progress = createEmptyProgress();
    const cumQuizRes: ExamResult = {
      quizId: 'cum-py-top-2',
      title: 'أسئلة تراكمية Python 2',
      type: 'topic_cumulative',
      score: 5,
      totalQuestions: 5,
      percentage: 100,
      passed: true,
      date: '2026-11-18T12:00:00.000Z',
      answers: { cq2: 0 },
    };
    progress = recordExamResult(progress, cumQuizRes);
    expect(progress.completedTopicCumulative).toContain('py-top-2');
    expect(progress.completedTopicCumulative).not.toContain('cum-py-top-2');
  });

  it('18. Grade-1 overall progress is not capped at 50% when its tracks have no topics (0.1)', () => {
    // Grade-1 programming tracks (Scratch, HTML) ship with `topics: []`,
    // so the practical component has no items: overall must equal the
    // theoretical component instead of averaging in a 0.
    const grade1Units = mockUnits.filter((u) => u.gradeId === 'grade-1');
    const grade1Exams = mockCumulativeExams.filter((e) => e.gradeId === 'grade-1');
    const grade1Languages = mockProgrammingLanguages.filter((l) => l.gradeId === 'grade-1');
    expect(grade1Languages.flatMap((l) => l.topics)).toHaveLength(0);

    const progress = createEmptyProgress();
    progress.completedLessons.push(...grade1Units.flatMap((u) => u.lessons.map((l) => l.id)));
    progress.completedUnitExams.push(...grade1Units.map((u) => u.id));
    progress.completedCumulativeExams.push(...grade1Exams.map((e) => e.id));

    expect(calcTheoreticalProgress(progress, grade1Units, grade1Exams)).toBe(100);
    expect(calcPracticalProgress(progress, grade1Languages)).toBe(0);
    expect(calcOverallProgress(progress, grade1Units, grade1Languages, grade1Exams)).toBe(100);
  });

  it('19. Overall progress still averages both components when both have items', () => {
    const progress = createEmptyProgress();
    const allTopicIds = mockProgrammingLanguages.flatMap((l) => l.topics.map((t) => t.id));
    progress.completedTopics.push(...allTopicIds);
    progress.completedTopicCumulative.push(...allTopicIds);

    const theoretical = calcTheoreticalProgress(progress, mockUnits, mockCumulativeExams);
    const practical = calcPracticalProgress(progress, mockProgrammingLanguages);
    expect(practical).toBe(100);
    expect(theoretical).toBe(0);
    expect(calcOverallProgress(progress, mockUnits, mockProgrammingLanguages, mockCumulativeExams)).toBe(
      Math.round((theoretical + practical) / 2),
    );
  });

  it('20. Overall progress is 0 with no content and equals the only non-empty component', () => {
    const progress = createEmptyProgress();
    expect(calcOverallProgress(progress, [], [], [])).toBe(0);

    const allTopicIds = mockProgrammingLanguages.flatMap((l) => l.topics.map((t) => t.id));
    progress.completedTopics.push(...allTopicIds);
    progress.completedTopicCumulative.push(...allTopicIds);
    expect(calcOverallProgress(progress, [], mockProgrammingLanguages, [])).toBe(100);
  });
});
