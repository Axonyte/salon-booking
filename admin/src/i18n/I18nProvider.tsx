"use client";

import React, { createContext, useContext, useMemo } from "react";
import { useEffect, useState } from "react";
import { defaultLanguage, Language } from "./config";
import { getCurrentLanguage, getTranslation } from "./utils";

type TranslateParams = Record<string, string | number>;

type I18nContextValue = {
  language: Language;
  t: (key: string, params?: TranslateParams) => string;
};

const I18nContext = createContext<I18nContextValue>({
  language: "en",
  t: (key: string) => key,
});

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<Language>(defaultLanguage);

  useEffect(() => {
    setLanguage(getCurrentLanguage());
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  }, [language]);

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      t: (key, params) => getTranslation(key, language, params),
    }),
    [language],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export const useI18n = () => useContext(I18nContext);
