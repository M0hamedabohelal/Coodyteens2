import { mockUnits, mockCumulativeExams } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import type { Question } from '@/shared/types';

export { authorizeQuiz, type UserAuthContext } from './quizAuthorization';

export type QuizKind = 'lesson' | 'unit_exam' | 'cumulative_exam' | 'topic' | 'topic_cumulative';

export interface QuizDefinition {
  id: string;
  kind: QuizKind;
  gradeId: string;
  semesterId?: string;
  unitId?: string;
  languageId?: string;
  questionIds: string[];
  questionOptionCounts: Record<string, number>;
  requiresTerm: boolean;
  isFreePreview: boolean;
}

const QUIZ_CATALOG: Map<string, QuizDefinition> = new Map();
const QUIZ_QUESTIONS: Map<string, Question> = new Map();

function registerQuestions(questions: Question[] = []): void {
  for (const question of questions) QUIZ_QUESTIONS.set(question.id, question);
}

function buildOptionCounts(
  questions: Array<{ id: string; options?: string[] }> = [],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const q of questions) {
    counts[q.id] = Array.isArray(q.options) ? q.options.length : 0;
  }
  return counts;
}

function buildCatalog() {
  if (QUIZ_CATALOG.size > 0) return;

  for (const unit of mockUnits) {
    for (const lesson of unit.lessons) {
      registerQuestions(lesson.questions || []);
      const isFree = lesson.id === 'g1-u1-l1' || lesson.id === 'u1-l1';
      QUIZ_CATALOG.set(lesson.id, {
        id: lesson.id,
        kind: 'lesson',
        gradeId: unit.gradeId,
        semesterId: unit.semesterId,
        unitId: unit.id,
        questionIds: (lesson.questions || []).map((q) => q.id),
        questionOptionCounts: buildOptionCounts(lesson.questions),
        requiresTerm: false,
        isFreePreview: isFree,
      });
    }

    registerQuestions(unit.examQuestions || []);
    QUIZ_CATALOG.set(unit.id, {
      id: unit.id,
      kind: 'unit_exam',
      gradeId: unit.gradeId,
      semesterId: unit.semesterId,
      unitId: unit.id,
      questionIds: (unit.examQuestions || []).map((q) => q.id),
      questionOptionCounts: buildOptionCounts(unit.examQuestions),
      requiresTerm: false,
      isFreePreview: false,
    });
  }

  for (const exam of mockCumulativeExams) {
    registerQuestions(exam.questions || []);
    QUIZ_CATALOG.set(exam.id, {
      id: exam.id,
      kind: 'cumulative_exam',
      gradeId: exam.gradeId,
      semesterId: exam.semesterId,
      questionIds: (exam.questions || []).map((q) => q.id),
      questionOptionCounts: buildOptionCounts(exam.questions),
      requiresTerm: true,
      isFreePreview: false,
    });
  }

  for (const lang of mockProgrammingLanguages) {
    const semId =
      lang.gradeId === 'grade-1' ? (lang.termId === 'term-2' ? 'sem-2' : 'sem-1') : 'all';
    for (const topic of lang.topics) {
      registerQuestions(topic.questions || []);
      registerQuestions(topic.cumulativeQuestions || []);
      QUIZ_CATALOG.set(topic.id, {
        id: topic.id,
        kind: 'topic',
        gradeId: lang.gradeId,
        semesterId: semId,
        languageId: lang.id,
        questionIds: (topic.questions || []).map((q) => q.id),
        questionOptionCounts: buildOptionCounts(topic.questions),
        requiresTerm: true,
        isFreePreview: topic.order === 1,
      });

      const cumId = `cum-${topic.id}`;
      QUIZ_CATALOG.set(cumId, {
        id: cumId,
        kind: 'topic_cumulative',
        gradeId: lang.gradeId,
        semesterId: semId,
        languageId: lang.id,
        questionIds: (topic.cumulativeQuestions || []).map((q) => q.id),
        questionOptionCounts: buildOptionCounts(topic.cumulativeQuestions),
        requiresTerm: true,
        isFreePreview: false,
      });
    }
  }
}

buildCatalog();

export function getQuizDefinition(quizId: string): QuizDefinition | undefined {
  buildCatalog();
  return QUIZ_CATALOG.get(quizId);
}

export function getQuizQuestions(quizId: string): Question[] {
  const quiz = getQuizDefinition(quizId);
  if (!quiz) return [];
  return quiz.questionIds
    .map((id) => QUIZ_QUESTIONS.get(id))
    .filter((question): question is Question => Boolean(question))
    .map(({ id, text, options }) => ({ id, text, options: [...options] }));
}

export function getAllQuizzes(): QuizDefinition[] {
  buildCatalog();
  return Array.from(QUIZ_CATALOG.values());
}
