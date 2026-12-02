import React from 'react';

interface QuizIconProps {
  className?: string;
}

/**
 * Custom quiz icon: bold ring with an arched "QUIZ" label on top
 * and a heavy question mark inside. Uses currentColor so it inherits
 * the color of its container (light/dark, purple/green states).
 */
export const QuizIcon: React.FC<QuizIconProps> = ({ className }) => {
  // Unique id per instance so multiple icons on one page don't clash
  const arcId = `quiz-arc-${React.useId().replace(/:/g, '')}`;

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Ring with a gap at the top for the label */}
      <path
        d="M 12.85 16.93 A 25 25 0 1 0 51.15 16.93"
        stroke="currentColor"
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Arched QUIZ label */}
      <path id={arcId} d="M 16.3 19.82 A 20.5 20.5 0 0 1 47.7 19.82" fill="none" />
      <text
        fill="currentColor"
        fontFamily="Arial, Helvetica, sans-serif"
        fontSize="10"
        fontWeight="800"
        letterSpacing="1"
      >
        <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
          QUIZ
        </textPath>
      </text>

      {/* Question mark */}
      <path
        d="M 24 30 A 8.5 8.5 0 1 1 40 30 Q 40 36.5 34 39 L 33.6 43.5"
        stroke="currentColor"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="33.3" cy="51.5" r="3.6" fill="currentColor" />
    </svg>
  );
};
