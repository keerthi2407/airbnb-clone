"use client";

import { useTranslations } from "next-intl";
import EmptyState from "@/components/EmptyState";
import { useEffect } from "react";

type Props = {
  error: Error;
};

function ErrorState({ error }: Props) {
  const t = useTranslations("EmptyState");

  useEffect(() => {
    console.log("🚀 ~ file: error.tsx:12 ~ ErrorState ~ error:", error);
  }, [error]);

  return <EmptyState title={t("errorTitle")} subtitle={t("errorSubtitle")} />;
}

export default ErrorState;
