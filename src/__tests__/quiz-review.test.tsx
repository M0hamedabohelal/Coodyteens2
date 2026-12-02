// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { QuestionReviewList } from '@/features/quiz/components/results/QuestionReviewList';
import { POST as postEvaluate } from '@/app/api/curriculum/quiz/evaluate/route';
import { getQuizDefinition, getQuizQuestions } from '@/lib/server/quizCatalog';
import { MASTER_QUIZ_BANK } from '@/lib/server/masterQuizBank';
import {
  prepareQuizOptionOrder,
  verifyQuizOptionOrder,
} from '@/lib/server/quizOptionOrder';
import { resetTestDbForTesting } from '@/lib/server/db';
import type { ExamResult, Question } from '@/shared/types';

describe('quiz review correctness (3.1, 3.2)', () => {
  const origEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...origEnv };
    process.env.SESSION_SECRET = 'quiz-review-test-secret-32-characters!';
    resetTestDbForTesting();
  });

  afterEach(() => {
    process.env = { ...origEnv };
  });

  it('3.1: a failed attempt still marks the correctly answered question as correct', () => {
    // Display-order questions as returned by /prepare: no correctOptionIndex.
    const questions: Question[] = [
      {
        id: 'q1',
        text: 'ما ناتج 2 + 2؟',
        options: ['3', '4', '5', '6'],
      },
      {
        id: 'q2',
        text: 'ما عاصمة مصر؟',
        options: ['الإسكندرية', 'القاهرة', 'الجيزة', 'أسوان'],
      },
    ];
    // Failed attempt: the server withholds the key and reports only
    // isCorrect. The student answered q1 right (display index 1) and q2
    // wrong (display index 0).
    const result: ExamResult = {
      quizId: 'quiz-review',
      title: 'مراجعة',
      type: 'lesson',
      score: 1,
      totalQuestions: 2,
      percentage: 50,
      passed: false,
      date: '2026-12-02 13:00',
      answers: { q1: 1, q2: 0 },
      explanations: {
        q1: { isCorrect: true },
        q2: { isCorrect: false },
      },
      remainingAttempts: 2,
    };

    render(<QuestionReviewList questions={questions} result={result} />);

    expect(screen.getAllByText('إجابة صحيحة ✓')).toHaveLength(1);
    expect(screen.getAllByText('إجابة غير صحيحة ✗')).toHaveLength(1);
    // The key is withheld on a fail, so no option is revealed as the
    // model answer.
    expect(screen.queryByText('الإجابة النموذجية')).toBeNull();
    // (E1) The student's correct answer must be shown green as their
    // correct answer — never struck through in red — even though the key
    // is withheld and no option can be identified as the model answer.
    expect(screen.getByText('إجابتك الصحيحة')).toBeTruthy();
    const correctRow = screen.getByText('4').closest('div');
    expect(correctRow?.className).not.toContain('line-through');
    expect(correctRow?.className).toContain('success');
    // The wrong answer still shows as the student's (red, struck through).
    expect(screen.getByText('إجابتك')).toBeTruthy();
    const wrongRow = screen.getByText('الإسكندرية').closest('div');
    expect(wrongRow?.className).toContain('line-through');
  });

  it('3.2: the evaluate response carries no answers field and failed explanations carry only isCorrect', async () => {
    const quiz = getQuizDefinition('g1-u1-l1');
    expect(quiz).toBeDefined();
    const questions = getQuizQuestions('g1-u1-l1');
    const userKey = 'anon:127.0.0.1';
    const prepared = prepareQuizOptionOrder('g1-u1-l1', userKey, questions);
    const orders = verifyQuizOptionOrder('g1-u1-l1', userKey, questions, prepared.optionOrderToken);
    expect(orders).not.toBeNull();

    // Answer every question wrong (display index of a wrong original option).
    const answers: Record<string, number> = {};
    for (const q of questions) {
      const correctOriginal = MASTER_QUIZ_BANK[q.id].correctOptionIndex;
      const wrongOriginal = (correctOriginal + 1) % q.options.length;
      answers[q.id] = orders![q.id].indexOf(wrongOriginal);
    }

    const response = await postEvaluate(
      new NextRequest('http://localhost:3000/api/curriculum/quiz/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', host: 'localhost:3000' },
        body: JSON.stringify({
          quizId: 'g1-u1-l1',
          answers,
          optionOrderToken: prepared.optionOrderToken,
        }),
      }),
    );
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.passed).toBe(false);
    expect('answers' in data).toBe(false);
    for (const explanation of Object.values(
      data.explanations as Record<string, { isCorrect?: boolean; correctOptionIndex?: number }>,
    )) {
      expect(explanation.isCorrect).toBe(false);
      expect(explanation.correctOptionIndex).toBeUndefined();
    }
  });
});
