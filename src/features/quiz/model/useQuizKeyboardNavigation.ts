'use client';

import { useEffect } from 'react';
import type { Question } from '@/shared/types';

interface QuizKeyboardNavigationArgs {
  currentQuestion: Question | null;
  currentIndex: number;
  totalQuestions: number;
  showConfirmSubmit: boolean;
  isSubmitted: boolean;
  setAnswers: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setCurrentIndex: React.Dispatch<React.SetStateAction<number>>;
}

export function useQuizKeyboardNavigation({
  currentQuestion,
  currentIndex,
  totalQuestions,
  showConfirmSubmit,
  isSubmitted,
  setAnswers,
  setCurrentIndex,
}: QuizKeyboardNavigationArgs): void {
  useEffect(() => {
    if (showConfirmSubmit || isSubmitted || !currentQuestion) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (event.key >= '1' && event.key <= '9') {
        const optionIndex = Number(event.key) - 1;
        if (optionIndex < currentQuestion.options.length) {
          event.preventDefault();
          setAnswers((answers) => ({ ...answers, [currentQuestion.id]: optionIndex }));
        }
      } else if (event.key === 'ArrowLeft' && currentIndex < totalQuestions - 1) {
        event.preventDefault();
        setCurrentIndex((index) => index + 1);
      } else if (event.key === 'ArrowRight' && currentIndex > 0) {
        event.preventDefault();
        setCurrentIndex((index) => index - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showConfirmSubmit,
    isSubmitted,
    currentQuestion,
    currentIndex,
    totalQuestions,
    setAnswers,
    setCurrentIndex,
  ]);
}
