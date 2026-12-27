"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useAppLocale } from "@/components/IntlProvider";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { FiCheck, FiChevronDown, FiGlobe } from "react-icons/fi";
import {
  LANGUAGE_OPTIONS,
  LOCALE_COOKIE,
  LOCALES,
  type AppLocale,
} from "@/i18n/config";

export default function LanguageSelector() {
  const locale = useAppLocale();
  const t = useTranslations("Navbar");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentOption =
    LANGUAGE_OPTIONS.find((opt) => opt.code === locale) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleSelectLocale = (nextLocale: AppLocale) => {
    setIsOpen(false);
    if (nextLocale === locale) return;

    document.cookie = `${LOCALE_COOKIE}=${nextLocale}; path=/; max-age=31536000; SameSite=Lax`;

    // If the user navigated via an explicit /en/... or /hi/... prefix, swap it cleanly
    const segments = (pathname || "/").split("/");
    if (LOCALES.includes(segments[1] as AppLocale)) {
      const rest = segments.slice(2).join("/");
      const query = searchParams?.toString();
      const target = `/${nextLocale}${rest ? `/${rest}` : ""}${
        query ? `?${query}` : ""
      }`;
      router.push(target);
    }

    router.refresh();
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={t("language")}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="inline-flex items-center gap-1.5 rounded-full border border-silver bg-pearl px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-medium text-neutral-800 hover:bg-powder/40 hover:shadow-euphoria transition-all duration-300 cursor-pointer shrink-0"
      >
        <FiGlobe className="w-4 h-4 text-neutral-700 shrink-0" />
        <span className="hidden md:inline">{currentOption.nativeName}</span>
        <span className="md:hidden">{currentOption.shortLabel}</span>
        <FiChevronDown
          className={`w-3.5 h-3.5 text-neutral-500 transition-transform duration-150 ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label={t("language")}
          className="absolute right-0 top-12 z-50 w-44 rounded-xl border border-silver bg-pearl shadow-lg py-1.5 overflow-hidden"
        >
          <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-muted border-b border-silver/60">
            {t("language")}
          </div>
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = option.code === locale;
            return (
              <button
                key={option.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelectLocale(option.code)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm transition cursor-pointer ${
                  isSelected
                    ? "bg-powder/60 font-semibold text-neutral-900"
                    : "text-neutral-700 hover:bg-powder/30"
                }`}
              >
                <span>{option.nativeName}</span>
                {isSelected && <FiCheck className="w-4 h-4 text-neutral-900" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
