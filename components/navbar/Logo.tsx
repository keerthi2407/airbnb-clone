"use client";

import { Allura, Dancing_Script } from "next/font/google";
import Image from "next/image";
import { useRouter } from "next/navigation";
import React from "react";

const cursiveFont = Dancing_Script({
  subsets: ["latin"],
  weight: ["700"],
});

const alluraFont = Allura({
  subsets: ["latin"],
  weight: ["400"],
});

type Props = {};

function Logo({}: Props) {
  const router = useRouter();

  return (
    <div
      onClick={() => router.push("/")}
      className="hidden md:flex items-center gap-1.5 cursor-pointer select-none shrink-0"
      aria-label="Euphoria"
    >
      <Image
        src="/euphoria-globe-logo.jpg"
        alt="Euphoria logo"
        width={112}
        height={56}
        className="h-12 w-auto object-contain mix-blend-multiply shrink-0"
        priority
      />
      <div className="flex flex-col leading-none whitespace-nowrap">
        <span
          className={`${cursiveFont.className} italic text-3xl leading-none tracking-tight bg-gradient-to-r from-[#7B92C9] to-[#A77BCA] bg-clip-text text-transparent pr-1`}
        >
          Euphoria
        </span>
        <span
          className={`${alluraFont.className} text-base leading-none mt-0.5 tracking-wide bg-gradient-to-r from-[#7B92C9] to-[#A77BCA] bg-clip-text text-transparent pr-1 whitespace-nowrap`}
        >
          Escape. Explore. Embrace.
        </span>
      </div>
    </div>
  );
}

export default Logo;
