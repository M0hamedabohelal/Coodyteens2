import type { CumulativeExam, Unit } from '@/shared/types';
import { mockGrade1CumulativeExams, mockGrade1Units } from './grade-1';
import { mockGrade2CumulativeExams, mockGrade2Units } from './grade-2';
import { validateCurriculumData } from './schema';

export { mockGrades, mockSemesters } from './grades';

export const mockUnits: Unit[] = [...mockGrade1Units, ...mockGrade2Units];

export const mockCumulativeExams: CumulativeExam[] = [
  ...mockGrade1CumulativeExams,
  ...mockGrade2CumulativeExams,
];

validateCurriculumData(mockUnits, mockCumulativeExams);
