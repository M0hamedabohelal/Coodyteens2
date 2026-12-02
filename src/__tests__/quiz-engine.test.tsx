// @vitest-environment jsdom
import { QuizEngine } from '@/features/quiz/components/session/QuizEngine';
import type { ExamResult, Question } from '@/shared/types';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const questions: Question[] = [
  { id: 'quiz-q1', text: 'Which color is first?', options: ['Red', 'Blue'] },
  { id: 'quiz-q2', text: 'Which color is second?', options: ['Green', 'Gold'] },
];

const preparedQuestions = questions.map((question) => ({
  ...question,
  options: [...question.options].reverse(),
}));

const successResult: ExamResult = {
  quizId: 'quiz-test',
  title: 'Colors',
  type: 'lesson',
  score: 1,
  totalQuestions: 2,
  percentage: 50,
  passed: false,
  date: '2026-12-01 12:00',
  answers: { 'quiz-q1': 0, 'quiz-q2': 0 },
};

function mockFetch() {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    if (url === '/api/curriculum/quiz/prepare') {
      const requestBody = JSON.parse(String(init?.body || '{}'));
      const reusableOrderToken = requestBody.orderToken;
      return {
        ok: true,
        status: 200,
        json: async () => ({
          questions: preparedQuestions,
          optionOrderToken: reusableOrderToken || 'signed-order-token',
        }),
      } as Response;
    }
    if (url === '/api/curriculum/quiz/evaluate') {
      return { ok: true, status: 200, json: async () => successResult } as Response;
    }
    throw new Error(`Unexpected fetch: ${url} ${init?.method || 'GET'}`);
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

describe('QuizEngine interactions', () => {
  beforeEach(() => {
    sessionStorage.clear();
    mockFetch();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('uses server-prepared options, selects and flags answers, and navigates questions', async () => {
    render(
      <QuizEngine
        title="Colors"
        questions={questions}
        quizId="quiz-test"
        quizType="lesson"
        onComplete={vi.fn()}
      />,
    );

    expect(await screen.findByText('Which color is first?')).toBeTruthy();
    const radios = screen.getAllByRole('radio');
    expect(radios[0].textContent).toContain('Blue');
    fireEvent.click(radios[0]);
    expect(radios[0].getAttribute('aria-checked')).toBe('true');

    fireEvent.click(screen.getByTitle('تمييز السؤال للمراجعة لاحقاً'));
    expect(screen.getByTitle('إزالة علامة المراجعة')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'السؤال التالي' }));
    expect(await screen.findByText('Which color is second?')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'السؤال السابق' }));
    expect(await screen.findByText('Which color is first?')).toBeTruthy();
  });

  it('never restores a saved draft: every prepare starts fresh with a new option-order token', async () => {
    // A stale draft from a previous attempt sits in sessionStorage. Its
    // answers were recorded against a different option shuffle, so restoring
    // them would map to the wrong options — the engine must ignore it.
    sessionStorage.setItem(
      'codyteens_quiz_draft_quiz-test',
      JSON.stringify({
        answers: { 'quiz-q1': 1 },
        flaggedIds: { 'quiz-q2': true },
        currentIndex: 1,
        optionOrderToken: 'old-order-token',
      }),
    );
    const fetchMock = mockFetch();
    render(
      <QuizEngine
        title="Colors"
        questions={questions}
        quizId="quiz-test"
        quizType="lesson"
        onComplete={vi.fn()}
      />,
    );

    // Fresh attempt: first question, no restored answers or flags, and the
    // prepare request carries no orderToken (the server always issues a
    // fresh shuffle + token).
    expect(await screen.findByText('Which color is first?')).toBeTruthy();
    expect(JSON.parse(String(fetchMock.mock.calls[0][1]?.body))).toEqual({
      quizId: 'quiz-test',
    });
    expect(screen.getAllByRole('radio').every((radio) => radio.getAttribute('aria-checked') === 'false')).toBe(true);
  });

  it('cancelling the submit confirmation keeps the quiz open and never calls evaluate', async () => {
    const fetchMock = mockFetch();
    const onComplete = vi.fn();
    render(
      <QuizEngine
        title="Colors"
        questions={questions}
        quizId="quiz-test"
        quizType="lesson"
        onComplete={onComplete}
      />,
    );

    fireEvent.click((await screen.findAllByRole('radio'))[0]);
    fireEvent.click(screen.getByRole('button', { name: 'السؤال التالي' }));
    fireEvent.click((await screen.findAllByRole('radio'))[0]);
    fireEvent.click(screen.getByRole('button', { name: 'تسليم الإجابات' }));
    expect(screen.getByRole('button', { name: 'نعم، تسليم الاختبار' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'مراجعة الأسئلة' }));

    // Still on the last question, nothing submitted.
    expect(await screen.findByText('Which color is second?')).toBeTruthy();
    expect(
      fetchMock.mock.calls.some(([url]) => String(url) === '/api/curriculum/quiz/evaluate'),
    ).toBe(false);
    expect(onComplete).not.toHaveBeenCalled();
  });

  it('submits the selected display indexes with the signed option-order token', async () => {
    const fetchMock = mockFetch();
    const onComplete = vi.fn();
    render(
      <QuizEngine
        title="Colors"
        questions={questions}
        quizId="quiz-test"
        quizType="lesson"
        onComplete={onComplete}
      />,
    );

    fireEvent.click((await screen.findAllByRole('radio'))[0]);
    fireEvent.click(screen.getByRole('button', { name: 'السؤال التالي' }));
    fireEvent.click((await screen.findAllByRole('radio'))[0]);
    fireEvent.click(screen.getByRole('button', { name: 'تسليم الإجابات' }));
    fireEvent.click(screen.getByRole('button', { name: 'نعم، تسليم الاختبار' }));

    await waitFor(() =>
      expect(onComplete).toHaveBeenCalledWith(expect.objectContaining(successResult)),
    );
    const evaluateCall = fetchMock.mock.calls.find(
      ([url]) => String(url) === '/api/curriculum/quiz/evaluate',
    );
    expect(evaluateCall).toBeDefined();
    const payload = JSON.parse(String(evaluateCall?.[1]?.body));
    expect(payload.optionOrderToken).toBe('signed-order-token');
    expect(payload.answers).toEqual({ 'quiz-q1': 0, 'quiz-q2': 0 });
  });
});
