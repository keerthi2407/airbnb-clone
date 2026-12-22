"use client";

import { useTranslations } from "next-intl";
import Link from "next/link";

type Props = {
  index: number;
  data: Array<string>;
};

function toSlug(label: string): string {
  return label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function FooterColumn({ data }: Props) {
  const t = useTranslations("Footer");

  const columnItems = data.map((item, itemIndex) =>
    itemIndex === 0 ? (
      <h5 key={item} className="font-bold text-neutral-900">
        {t(`columns.${item}`)}
      </h5>
    ) : (
      <Link
        key={`${item}-${itemIndex}`}
        href={`/info/${toSlug(item)}`}
        className="block w-fit text-neutral-700 hover:text-neutral-950 hover:underline transition"
      >
        {t(`links.${item}`)}
      </Link>
    )
  );

  return <div className="space-y-4 text-xs text-gray-800">{columnItems}</div>;
}

export default FooterColumn;
