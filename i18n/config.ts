export const LOCALES = ["en", "hi"] as const;
export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";
export const LOCALE_COOKIE = "NEXT_LOCALE";

export interface LanguageOption {
  code: AppLocale;
  nativeName: string;
  englishName: string;
  shortLabel: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: "en",
    nativeName: "English",
    englishName: "English",
    shortLabel: "EN",
  },
  {
    code: "hi",
    nativeName: "हिन्दी",
    englishName: "Hindi",
    shortLabel: "हिन्दी",
  },
];

export function isSupportedLocale(value?: string | null): value is AppLocale {
  return Boolean(value && (LOCALES as readonly string[]).includes(value));
}
