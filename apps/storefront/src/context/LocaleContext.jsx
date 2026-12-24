"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { isRtlLocale, LOCALES, translate } from "@/data/locales";

const LocaleContext = createContext(null);

export function LocaleProvider({ defaultLanguage = "en", children }) {
  const [locale, setLocaleState] = useState(() =>
    LOCALES[defaultLanguage] ? defaultLanguage : "en",
  );
  const rtl = isRtlLocale(locale);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
  }, [locale, rtl]);

  const setLocale = useCallback((nextLocale) => {
    if (LOCALES[nextLocale]) setLocaleState(nextLocale);
  }, []);

  const t = useCallback(
    (key, fallback) => translate(locale, key, fallback),
    [locale],
  );

  return (
    <LocaleContext.Provider
      value={{ locale, dir: rtl ? "rtl" : "ltr", isRtl: rtl, setLocale, t }}
    >
      {children}
    </LocaleContext.Provider>
  );
};

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider.");
  return ctx;
};