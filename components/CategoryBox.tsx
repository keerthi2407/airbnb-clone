"use client";

import { useRouter, useSearchParams } from "next/navigation";
import qs from "query-string";
import React, { useCallback } from "react";
import { IconType } from "react-icons";

type Props = {
  icon: IconType;
  label: string;
  displayLabel?: string;
  selected?: boolean;
};

function CategoryBox({ icon: Icon, label, displayLabel, selected }: Props) {
  const router = useRouter();
  const params = useSearchParams();

  const handleClick = useCallback(() => {
    let currentQuery = {};

    if (params) {
      currentQuery = qs.parse(params.toString());
    }

    const updatedQuery: any = {
      ...currentQuery,
      category: label,
    };

    if (label === "All" || params?.get("category") === label) {
      delete updatedQuery.category;
    }

    const url = qs.stringifyUrl(
      {
        url: "/",
        query: updatedQuery,
      },
      { skipNull: true }
    );

    router.push(url);
  }, [label, params, router]);

  return (
    <div
      onClick={handleClick}
      className={`flex flex-col items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl border-b-2 hover:text-neutral-900 hover:bg-powder/35 transition cursor-pointer ${
        selected
          ? "border-b-neutral-800 bg-powder/60 text-neutral-900"
          : "border-transparent text-slate-muted"
      }`}
    >
      <Icon size={22} />
      <div className="font-medium text-xs">{displayLabel ?? label}</div>
    </div>
  );
}

export default CategoryBox;
