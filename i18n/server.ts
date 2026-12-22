import { createTranslator } from "next-intl";
import { cookies, headers } from "next/headers";
import enMessages from "../messages/en.json";
import hiMessages from "../messages/hi.json";
import {
  AppLocale,
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isSupportedLocale,
} from "./config";

const MESSAGE_BUNDLES: Record<AppLocale, typeof enMessages> = {
  en: enMessages,
  hi: hiMessages as typeof enMessages,
};

function mergeFallback(base: any, target: any): any {
  if (!target || typeof target !== "object") return base;
  const result: Record<string, any> = { ...base };
  for (const key of Object.keys(target)) {
    if (
      base[key] &&
      typeof base[key] === "object" &&
      !Array.isArray(base[key]) &&
      typeof target[key] === "object"
    ) {
      result[key] = mergeFallback(base[key], target[key]);
    } else if (target[key] !== undefined && target[key] !== "") {
      result[key] = target[key];
    }
  }
  return result;
}

export function getRequestLocale(): AppLocale {
  try {
    const headerLocale = headers().get("x-next-intl-locale");
    if (isSupportedLocale(headerLocale)) {
      return headerLocale;
    }
    const cookieLocale = cookies().get(LOCALE_COOKIE)?.value;
    if (isSupportedLocale(cookieLocale)) {
      return cookieLocale;
    }
  } catch {
    // Fallback during static generation
  }
  return DEFAULT_LOCALE;
}

export function getMessages(locale: AppLocale = getRequestLocale()) {
  if (locale === "en") return enMessages;
  return mergeFallback(enMessages, MESSAGE_BUNDLES[locale]);
}

export function getServerTranslations(
  namespace?: keyof typeof enMessages,
  locale: AppLocale = getRequestLocale()
) {
  const messages = getMessages(locale);
  return createTranslator({
    locale,
    messages,
    namespace: namespace as any,
  });
}
