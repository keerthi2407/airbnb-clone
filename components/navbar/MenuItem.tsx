"use client";

import React from "react";

type Props = {
  onClick: () => void;
  label: string;
  badgeCount?: number;
};

function MenuItem({ onClick, label, badgeCount }: Props) {
  return (
    <div
      className="px-4 py-3 hover:bg-powder/50 transition font-semibold text-neutral-800 flex items-center justify-between gap-2"
      onClick={onClick}
    >
      <span>{label}</span>
      {badgeCount && badgeCount > 0 ? (
        <span className="inline-flex min-w-[20px] h-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-bold text-white">
          {badgeCount > 99 ? "99+" : badgeCount}
        </span>
      ) : null}
    </div>
  );
}

export default MenuItem;
