"use client";

import { motion } from "framer-motion";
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

function FooterColumn({ index, data }: Props) {
  const columnItems = data.map((item, itemIndex) =>
    itemIndex === 0 ? (
      <h5 key={item} className="font-bold text-neutral-900">
        {item}
      </h5>
    ) : (
      <Link
        key={`${item}-${itemIndex}`}
        href={`/info/${toSlug(item)}`}
        className="block w-fit text-neutral-700 hover:text-neutral-950 hover:underline transition"
      >
        {item}
      </Link>
    )
  );

  return (
    <motion.div
      initial={{
        x: index % 2 === 0 ? -200 : 200,
        opacity: 0,
      }}
      transition={{ duration: 1 }}
      whileInView={{ opacity: 1, x: 0 }}
      className="space-y-4 text-xs text-gray-800"
    >
      {columnItems}
    </motion.div>
  );
}

export default FooterColumn;
