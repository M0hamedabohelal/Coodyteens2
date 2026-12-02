import React from 'react';

export const UnitIcon: React.FC<{ unitNumber: number }> = ({ unitNumber }) => {
  if (unitNumber === 1) {
    return (
      <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs">
        <svg
          className="w-7 h-7 sm:w-8 sm:h-8"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="6"
            y="5"
            width="20"
            height="15"
            rx="2.5"
            className="fill-current/15 stroke-current"
            strokeWidth="1.8"
          />
          <rect
            x="8.5"
            y="7.5"
            width="15"
            height="10"
            rx="1"
            className="fill-current/25 stroke-current/40"
            strokeWidth="0.8"
          />
          <path
            d="M12 11.5L14.5 12.5L12 13.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M17 13.5H20" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M3 22C3 21.4477 3.44772 21 4 21H28C28.5523 21 29 21.4477 29 22V23C29 24.1046 28.1046 25 27 25H5C3.89543 25 3 24.1046 3 23V22Z"
            className="fill-current/20 stroke-current"
            strokeWidth="1.8"
          />
          <path d="M14 22H18" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  if (unitNumber === 2) {
    return (
      <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs relative">
        <svg
          className="w-8 h-8 sm:w-9 sm:h-9"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M30 6L32 4M33 9L35 9M29 3L29 1"
            stroke="var(--gold)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <line
            x1="12"
            y1="5"
            x2="12"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="16"
            y1="5"
            x2="16"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="5"
            x2="20"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="24"
            y1="5"
            x2="24"
            y2="8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="12"
            y1="28"
            x2="12"
            y2="31"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="16"
            y1="28"
            x2="16"
            y2="31"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="20"
            y1="28"
            x2="20"
            y2="31"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="24"
            y1="28"
            x2="24"
            y2="31"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="5"
            y1="12"
            x2="8"
            y2="12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="5"
            y1="16"
            x2="8"
            y2="16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="5"
            y1="20"
            x2="8"
            y2="20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="5"
            y1="24"
            x2="8"
            y2="24"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="28"
            y1="12"
            x2="31"
            y2="12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="28"
            y1="16"
            x2="31"
            y2="16"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="28"
            y1="20"
            x2="31"
            y2="20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <line
            x1="28"
            y1="24"
            x2="31"
            y2="24"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect
            x="8"
            y="8"
            width="20"
            height="20"
            rx="4"
            className="fill-current/30 stroke-current"
            strokeWidth="1.5"
          />
          <rect x="10.5" y="10.5" width="15" height="15" rx="2.5" className="fill-current/40" />
          <text
            x="18"
            y="20.5"
            textAnchor="middle"
            fill="currentColor"
            fontSize="7.5"
            fontWeight="900"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            CPU
          </text>
        </svg>
      </div>
    );
  }
  if (unitNumber === 3) {
    return (
      <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs">
        <svg
          className="w-7 h-7 sm:w-8 sm:h-8"
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect
            x="5"
            y="5"
            width="22"
            height="22"
            rx="4"
            className="fill-current/15 stroke-current"
            strokeWidth="1.8"
          />
          <path
            d="M12 12L8.5 16L12 20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 12L23.5 16L20 20"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M17 11L15 21" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  }
  return (
    <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center shrink-0 border border-[var(--primary)]/20 shadow-xs">
      <svg
        className="w-7 h-7 sm:w-8 sm:h-8"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M16 4L18.5 11.5L26 14L18.5 16.5L16 24L13.5 16.5L6 14L13.5 11.5L16 4Z"
          className="fill-current/25 stroke-current"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle
          cx="23"
          cy="23"
          r="3"
          className="fill-current/20 stroke-current"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
};
