import type { ProgrammingLanguage } from '@/shared/types';

const VALID_GRADES = new Set(['grade-1', 'grade-2']);

/** Validates programming tracks, topics, and question definitions at module boundaries. */
export function validateProgrammingData(languages: ProgrammingLanguage[]): void {
  const langIds = new Set<string>();
  const topicIds = new Set<string>();

  for (const lang of languages) {
    if (!lang.id || !VALID_GRADES.has(lang.gradeId)) {
      throw new Error(`Invalid language "${lang.id}" gradeId "${lang.gradeId}"`);
    }
    if (langIds.has(lang.id)) {
      throw new Error(`Duplicate language id "${lang.id}"`);
    }
    langIds.add(lang.id);

    for (const topic of lang.topics) {
      if (!topic.id || topic.languageId !== lang.id) {
        throw new Error(`Topic "${topic.id}" has mismatched languageId "${topic.languageId}"`);
      }
      if (topicIds.has(topic.id)) {
        throw new Error(`Duplicate topic id "${topic.id}"`);
      }
      topicIds.add(topic.id);

      for (const q of [...(topic.questions || []), ...(topic.cumulativeQuestions || [])]) {
        if (!q.id || !q.text.trim() || !Array.isArray(q.options) || q.options.length < 2) {
          throw new Error(`Invalid question "${q.id}" in topic "${topic.id}"`);
        }
      }
    }
  }
}
