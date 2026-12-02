export type UserRole = 'student' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  gradeId?: string;
  avatar?: string;
  studentPhone?: string;
  parentPhone?: string;
  subscriptionType?: 'none' | 'unit' | 'term';
  subscribedUnitIds?: string[];
}

export interface Grade {
  id: string;
  name: string;
  code: string;
  description: string;
  badge: string;
}

export interface Semester {
  id: string;
  name: string;
  code: string;
  isCurrent: boolean;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOptionIndex?: number;
  explanation?: string;
}

export interface Lesson {
  id: string;
  unitId: string;
  lessonNumber: number;
  title: string;
  description: string;
  durationMinutes: number;
  videoUrl: string;
  videoDuration: string;
  pdfUrl: string;
  pdfTitle: string;
  pdfPages: number;
  pdfSize: string;
  questions: Question[];
  order: number;
}

export interface Unit {
  id: string;
  gradeId: string;
  semesterId: string;
  unitNumber: number;
  title: string;
  description: string;
  lessons: Lesson[];
  examQuestions: Question[];
  order: number;
}

export interface CumulativeExam {
  id: string;
  gradeId: string;
  semesterId: string;
  title: string;
  description: string;
  requiredUnitIds: string[]; // which units must be completed
  questions: Question[];
  passingScorePercentage: number;
  timeLimitMinutes: number;
  afterUnitId?: string; // unit ID after which this exam is placed
}

export interface TopicContentSection {
  id: string;
  title: string;
  body: string;
  codeSnippet?: string;
  tip?: string;
}

export interface Topic {
  id: string;
  languageId: string;
  topicNumber: number;
  title: string;
  titleAr: string;
  description: string;
  durationMinutes: number;
  videoUrl: string;
  videoDuration: string;
  pdfUrl: string;
  pdfTitle: string;
  pdfPages: number;
  contentSections: TopicContentSection[];
  codeSnippet?: string;
  codeLanguage?: string;
  questions: Question[];
  cumulativeQuestions: Question[];
  order: number;
}

export interface ProgrammingLanguage {
  id: string;
  name: string;
  nameAr: string;
  description: string;
  /** Grade this practical track belongs to (e.g. 'grade-1'). */
  gradeId: string;
  /** Term within the grade ('term-1' | 'term-2' for Grade 1, 'all' for Grade 2). */
  termId: string;
  topics: Topic[];
}

export interface ExamResult {
  quizId: string;
  title: string;
  type: 'lesson' | 'unit_exam' | 'cumulative_exam' | 'topic' | 'topic_cumulative';
  score: number;
  totalQuestions: number;
  percentage: number;
  passed: boolean;
  passingScorePercentage?: number;
  date: string;
  answers: Record<string, number>; // questionId -> selectedOptionIndex
  displayQuestions?: Question[];
  explanations?: Record<
    string,
    { correctOptionIndex?: number; explanation?: string; isCorrect?: boolean }
  >;
  remainingAttempts?: number;
}

export interface StudentProgress {
  selectedGradeId: string;
  completedLessons: string[]; // lesson ids
  completedUnitExams: string[]; // unit ids
  completedCumulativeExams: string[]; // cumulative exam ids
  completedTopics: string[]; // topic ids
  completedTopicCumulative: string[]; // topic ids
  examResults: Record<string, ExamResult>;
  lastActiveItem?: {
    type: 'lesson' | 'topic';
    id: string;
    title: string;
    subtitle: string;
    link: string;
  };
  subscriptionType?: 'term' | 'unit' | 'none';
  subscribedUnitIds?: string[]; // IDs of units unlocked/purchased
}
