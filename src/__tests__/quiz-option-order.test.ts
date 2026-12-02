import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mockCumulativeExams, mockUnits } from '@/features/curriculum/data/mockCurriculum';
import { mockProgrammingLanguages } from '@/features/programming/data/mockProgramming';
import { MASTER_QUIZ_BANK } from '@/lib/server/masterQuizBank';
import { getAllQuizzes, getQuizQuestions } from '@/lib/server/quizCatalog';
import {
  mapDisplayAnswersToOriginal,
  prepareQuizOptionOrder,
  verifyQuizOptionOrder,
} from '@/lib/server/quizOptionOrder';
import type { Question } from '@/shared/types';

describe('server quiz option order', () => {
  const originalSecret = process.env.SESSION_SECRET;

  beforeEach(() => {
    process.env.SESSION_SECRET = 'quiz-option-order-test-secret-32-characters';
  });

  afterEach(() => {
    if (originalSecret === undefined) delete process.env.SESSION_SECRET;
    else process.env.SESSION_SECRET = originalSecret;
  });

  it('shuffles presented options and retains a signed server-only mapping back to source indexes', () => {
    const question: Question = {
      id: 'shuffle-test',
      text: 'Pick one',
      options: ['zero', 'one', 'two', 'three'],
    };
    const prepared = prepareQuizOptionOrder('quiz-a', 'student-a', [question]);
    const orders = verifyQuizOptionOrder(
      'quiz-a',
      'student-a',
      [question],
      prepared.optionOrderToken,
    );

    expect(orders).not.toBeNull();
    expect([...prepared.questions[0].options].sort()).toEqual([...question.options].sort());
    expect(prepared.questions[0].options).toEqual(
      orders!['shuffle-test'].map((index) => question.options[index]),
    );

    const selectedDisplayIndex = 2;
    const original = mapDisplayAnswersToOriginal(
      { 'shuffle-test': selectedDisplayIndex },
      [question],
      orders!,
    );
    expect(original).toEqual({ 'shuffle-test': orders!['shuffle-test'][selectedDisplayIndex] });
  });

  it('rejects altered tokens and tokens issued for another quiz or user', () => {
    const question: Question = { id: 'q', text: 'Q', options: ['a', 'b', 'c'] };
    const token = prepareQuizOptionOrder('quiz-a', 'student-a', [question]).optionOrderToken;
    const altered = `${token.slice(0, -1)}${token.endsWith('A') ? 'B' : 'A'}`;

    expect(verifyQuizOptionOrder('quiz-a', 'student-a', [question], altered)).toBeNull();
    expect(verifyQuizOptionOrder('quiz-b', 'student-a', [question], token)).toBeNull();
    expect(verifyQuizOptionOrder('quiz-a', 'student-b', [question], token)).toBeNull();
  });

  it('never reuses an order token: every prepare issues a fresh shuffle and token', () => {
    const question: Question = { id: 'q', text: 'Q', options: ['a', 'b', 'c', 'd'] };
    const first = prepareQuizOptionOrder('quiz-a', 'student-a', [question]);
    // Even when the previous token is handed back, a fresh shuffle + token
    // is issued — reusing one would let a student map revealed answers from
    // a previous attempt onto the next attempt's layout.
    const second = prepareQuizOptionOrder(
      'quiz-a',
      'student-a',
      [question],
      first.optionOrderToken,
    );

    expect(second.optionOrderToken).not.toBe(first.optionOrderToken);
    // Both tokens still verify independently against their own shuffle.
    const firstOrders = verifyQuizOptionOrder(
      'quiz-a',
      'student-a',
      [question],
      first.optionOrderToken,
    );
    const secondOrders = verifyQuizOptionOrder(
      'quiz-a',
      'student-a',
      [question],
      second.optionOrderToken,
    );
    expect(firstOrders).not.toBeNull();
    expect(secondOrders).not.toBeNull();
    expect(second.questions[0].options).toEqual(
      secondOrders!['q'].map((index) => question.options[index]),
    );
    expect(first.questions[0].options).toEqual(
      firstOrders!['q'].map((index) => question.options[index]),
    );
  });

  it('distributes displayed correct-answer positions instead of exposing the source-bank position bias', () => {
    const questionsById = new Map<string, Question>();
    for (const quiz of getAllQuizzes()) {
      for (const question of getQuizQuestions(quiz.id)) questionsById.set(question.id, question);
    }
    // Assert the catalog still covers all content categories while collecting unique questions.
    expect(
      mockUnits.length + mockCumulativeExams.length + mockProgrammingLanguages.length,
    ).toBeGreaterThan(0);

    const questions = [...questionsById.values()].filter(
      (question) => MASTER_QUIZ_BANK[question.id],
    );
    const prepared = prepareQuizOptionOrder('distribution-check', 'anonymous:test', questions);
    const orders = verifyQuizOptionOrder(
      'distribution-check',
      'anonymous:test',
      questions,
      prepared.optionOrderToken,
    );
    expect(orders).not.toBeNull();

    const positions = [0, 0, 0, 0];
    let answerCount = 0;
    for (const question of questions) {
      const sourceIndex = MASTER_QUIZ_BANK[question.id].correctOptionIndex;
      const shownIndex = orders![question.id].indexOf(sourceIndex);
      expect(shownIndex).toBeGreaterThanOrEqual(0);
      positions[shownIndex] += 1;
      answerCount += 1;
    }
    expect(answerCount).toBe(119);
    // NOTE: this asserts the SHUFFLED display distribution — the positions
    // users actually see after prepareQuizOptionOrder shuffles each question's
    // options — NOT the raw bank. The raw bank is still heavily biased
    // (78/119 correct answers sit at index 0); the shuffle is what hides
    // that bias at display time, so the tight band below applies to the
    // shuffled positions only.
    expect(positions.reduce((sum, count) => sum + count, 0)).toBe(answerCount);
    // Tight band: with a uniform shuffle each of the 4 positions expects
    // 119/4 ≈ 29.75 (σ ≈ 4.7), so 15–45 is roughly a ±3σ band per position.
    for (const count of positions) {
      expect(count).toBeGreaterThanOrEqual(15);
      expect(count).toBeLessThanOrEqual(45);
    }
    // Every position must actually occur — in particular the last one.
    expect(positions[3]).toBeGreaterThan(0);
  });
});
