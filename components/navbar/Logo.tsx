"use client";

import { useRouter } from "next/navigation";
import React from "react";

type Props = {};

function Logo({}: Props) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push("/")}
      className="hidden md:flex items-center gap-2 cursor-pointer select-none"
      aria-label="Euphoria"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500 text-white font-extrabold text-lg">
        E
      </span>
      <span className="text-xl font-extrabold tracking-tight text-rose-500">
        Euphoria
      </span>
    </div>
  );
}

export default Logo;
