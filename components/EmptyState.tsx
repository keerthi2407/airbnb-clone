"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import React from "react";
import Button from "./Button";
import Heading from "./Heading";

type Props = {
  title?: string;
  subtitle?: string;
  showReset?: boolean;
};

function EmptyState({
  title,
  subtitle,
  showReset,
}: Props) {
  const router = useRouter();
  const t = useTranslations("EmptyState");

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="h-[60vh] flex flex-col gap-2 justify-center items-center"
    >
      <Heading
        center
        title={title ?? t("noMatchesTitle")}
        subtitle={subtitle ?? t("noMatchesSubtitle")}
      />
      <div className="w-48 mt-4">
        {showReset && (
          <Button
            outline
            label={t("removeFilters")}
            onClick={() => router.push("/")}
          />
        )}
      </div>
    </motion.div>
  );
}

export default EmptyState;
