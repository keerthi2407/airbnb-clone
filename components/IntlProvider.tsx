"use client";

import React, { createContext, useContext } from "react";
import { NextIntlClientProvider } from "next-intl";
import { DEFAULT_LOCALE, type AppLocale } from "@/i18n/config";

const LocaleContext = createContext<AppLocale>(DEFAULT_LOCALE);

export function useAppLocale(): AppLocale {
  return useContext(LocaleContext);
}

type Props = {
  locale: AppLocale;
  messages: Record<string, any>;
  children: React.ReactNode;
};

export default function IntlProvider({ locale, messages, children }: Props) {
  return (
    <LocaleContext.Provider value={locale}>
      <NextIntlClientProvider
        locale={locale}
        messages={messages}
        timeZone="Asia/Kolkata"
      >
        {children}
      </NextIntlClientProvider>
    </LocaleContext.Provider>
  );
}
