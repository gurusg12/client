import React from 'react';

export function BrandMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="bglEmblemGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00E995" />
          <stop offset="55%" stopColor="#00C878" />
          <stop offset="100%" stopColor="#087B4C" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="9" fill="#0B1D14" stroke="url(#bglEmblemGrad)" strokeWidth="1.6" />
      <path
        d="M11 14.5H29L26.8 27.5H13.2L11 14.5Z"
        stroke="url(#bglEmblemGrad)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M15.5 14.5V12C15.5 9.51472 17.5147 7.5 20 7.5C22.4853 7.5 24.5 9.51472 24.5 12V14.5"
        stroke="#00C878"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M17 21L19.2 23.2L23.5 18.8" stroke="#00E995" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
