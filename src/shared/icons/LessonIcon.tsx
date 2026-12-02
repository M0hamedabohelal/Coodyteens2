import React from 'react';

interface LessonIconProps {
  className?: string;
}

/**
 * Custom lesson icon: a video screen (with play button and speed dashes)
 * above an open book. Hand-drawn feel, uses currentColor so it inherits
 * the color of its container (light/dark, primary/white states).
 */
export const LessonIcon: React.FC<LessonIconProps> = ({ className }) => {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Screen (speech-bubble style with a tail) */}
      <path
        d="M 13 6.5 L 51 6.5 Q 55 6.5 55 10.5 L 55 27.5 Q 55 31.5 51 31.5 L 37 31.5 L 32 37.2 L 27 31.5 L 13 31.5 Q 9 31.5 9 27.5 L 9 10.5 Q 9 6.5 13 6.5 Z"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinejoin="round"
      />

      {/* Play triangle */}
      <path
        d="M 27 12.5 L 27 25 L 38.5 18.75 Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Speed dashes */}
      <path d="M 43.5 9.5 L 46 12" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
      <path
        d="M 48 14.5 L 51.5 16.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Open book: outer cover */}
      <path
        d="M 14.5 42.5 L 14.5 58 Q 14.5 60 17 59.6 C 22 58.8 27 58.4 32 60.2 C 37 58.4 42 58.8 47 59.6 Q 49.5 60 49.5 58 L 49.5 42.5"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />

      {/* Open book: pages */}
      <path
        d="M 32 40.5 C 28.5 38.2 23.2 37.6 18.5 38.9 L 18.5 55.8 C 23.2 54.5 28.5 55.1 32 57.4 C 35.5 55.1 40.8 54.5 45.5 55.8 L 45.5 38.9 C 40.8 37.6 35.5 38.2 32 40.5 Z"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinejoin="round"
      />

      {/* Page lines */}
      <path d="M 22.5 44 L 28.5 44.6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M 22.5 48.2 L 28.5 48.8"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M 22.5 52.4 L 28.5 53" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path d="M 35.5 44.6 L 41.5 44" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M 35.5 48.8 L 41.5 48.2"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M 35.5 53 L 41.5 52.4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};
