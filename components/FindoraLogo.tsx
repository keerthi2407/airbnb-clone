"use client";

import React from "react";

type Props = {
  size?: "sm" | "md";
};

function FindoraLogo({ size = "sm" }: Props) {
  const isSmall = size === "sm";
  const boxSize = isSmall ? "h-7 w-7" : "h-10 w-10";
  const svgSize = isSmall ? 16 : 22;

  return (
    <span className={`relative inline-flex ${boxSize} items-center justify-center shrink-0`}>
      {/* Outer technical neon glow */}
      <span
        aria-hidden="true"
        className="absolute inset-0 rounded-full bg-gradient-to-tr from-rose-500 via-fuchsia-500 to-cyan-400 opacity-75 blur-[5px] animate-pulse"
      />
      {/* Precision dark-tech badge */}
      <span
        className={`relative flex ${boxSize} items-center justify-center rounded-full bg-neutral-950 ring-1 ring-white/30 shadow-[0_0_14px_rgba(244,63,94,0.65)]`}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="findora-tech-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="50%" stopColor="#F43F5E" />
              <stop offset="100%" stopColor="#E879F9" />
            </linearGradient>
          </defs>
          {/* Outer hexagonal/orbital circuit ring */}
          <path
            d="M12 2.5L19.8 7V17L12 21.5L4.2 17V7L12 2.5Z"
            stroke="url(#findora-tech-grad)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Neural trace lines */}
          <path
            d="M12 2.5V7.5M19.8 7L15.5 9.5M19.8 17L15.5 14.5M12 21.5V16.5M4.2 17L8.5 14.5M4.2 7L8.5 9.5"
            stroke="url(#findora-tech-grad)"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Glowing AI core spark */}
          <path
            d="M12 7.2L13.3 10.7L16.8 12L13.3 13.3L12 16.8L10.7 13.3L7.2 12L10.7 10.7L12 7.2Z"
            fill="#FFFFFF"
          />
          <circle cx="12" cy="12" r="1.4" fill="#22D3EE" />
        </svg>
      </span>
    </span>
  );
}

export default FindoraLogo;
