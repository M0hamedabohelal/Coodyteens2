import type { CumulativeExam, Question, Unit } from '@/shared/types';

const VALID_GRADES = new Set(['grade-1', 'grade-2']);

function assertValidQuestions(questions: Question[], ownerId: string): void {
  const seen = new Set<string>();
  for (const q of questions) {
    if (!q.id || !q.text.trim()) {
      throw new Error(`Invalid question in ${ownerId}: missing id or text`);
    }
    if (seen.has(q.id)) {
      throw new Error(`Duplicate question id "${q.id}" inside ${ownerId}`);
    }
    seen.add(q.id);
    if (!Array.isArray(q.options) || q.options.length < 2) {
      throw new Error(`Question "${q.id}" in ${ownerId} must have at least 2 options`);
    }
  }
}

/** Validates curriculum units and cumulative exams at module boundaries. */
export function validateCurriculumData(units: Unit[], cumulativeExams: CumulativeExam[]): void {
  const unitIds = new Set<string>();
  const lessonIds = new Set<string>();

  for (const unit of units) {
    if (!unit.id || !VALID_GRADES.has(unit.gradeId)) {
      throw new Error(`Invalid unit "${unit.id}" gradeId "${unit.gradeId}"`);
    }
    if (unitIds.has(unit.id)) {
      throw new Error(`Duplicate unit id "${unit.id}"`);
    }
    unitIds.add(unit.id);

    for (const lesson of unit.lessons) {
      if (!lesson.id || lesson.unitId !== unit.id) {
        throw new Error(`Lesson "${lesson.id}" has mismatched unitId "${lesson.unitId}"`);
      }
      if (lessonIds.has(lesson.id)) {
        throw new Error(`Duplicate lesson id "${lesson.id}"`);
      }
      lessonIds.add(lesson.id);
      assertValidQuestions(lesson.questions || [], lesson.id);
    }

    assertValidQuestions(unit.examQuestions || [], unit.id);
  }

  const examIds = new Set<string>();
  for (const exam of cumulativeExams) {
    if (!exam.id || !VALID_GRADES.has(exam.gradeId)) {
      throw new Error(`Invalid cumulative exam "${exam.id}" gradeId "${exam.gradeId}"`);
    }
    if (examIds.has(exam.id)) {
      throw new Error(`Duplicate cumulative exam id "${exam.id}"`);
    }
    examIds.add(exam.id);
    for (const reqUnitId of exam.requiredUnitIds) {
      if (!unitIds.has(reqUnitId)) {
        throw new Error(`Cumulative exam "${exam.id}" references unknown unit "${reqUnitId}"`);
      }
    }
    assertValidQuestions(exam.questions || [], exam.id);
  }
}
