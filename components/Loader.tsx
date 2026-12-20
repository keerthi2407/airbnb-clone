"use client";

import { motion } from "framer-motion";
import React from "react";

type Props = {};

function Loader({}: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
      className="h-[70vh] flex flex-col justify-center items-center overflow-hidden px-4"
    >
      <div className="flex flex-col items-center justify-center rounded-3xl border border-silver bg-pearl/90 backdrop-blur-sm px-12 py-10 shadow-sm">
        <div className="relative flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-powder via-pearl to-lilac border border-silver/70" />
          <svg
            className="h-24 w-24 animate-spin"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id="euphoria-loader-grad"
                x1="10"
                y1="10"
                x2="90"
                y2="90"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#7B92C9" />
                <stop offset="100%" stopColor="#A77BCA" />
              </linearGradient>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="42"
              stroke="#D9DCE5"
              strokeWidth="5"
            />
            <path
              d="M50 8 A42 42 0 0 1 92 50"
              stroke="url(#euphoria-loader-grad)"
              strokeWidth="6"
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute h-3 w-3 rounded-full bg-gradient-to-r from-[#7B92C9] to-[#A77BCA] animate-pulse" />
        </div>
        <p className="mt-5 text-lg font-semibold tracking-wide bg-gradient-to-r from-[#7B92C9] to-[#A77BCA] bg-clip-text text-transparent">
          Loading...
        </p>
        <p className="mt-1 text-xs text-slate-muted">
          Preparing your stay experience
        </p>
      </div>
    </motion.div>
  );
}

export default Loader;
