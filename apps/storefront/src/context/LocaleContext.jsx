"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { isRtlLocale, LOCALES, translate } from "@/data/locales";
import { useStore } from "@/context/StoreContext";
import { buildThemeCssVars } from "@/lib/themeTokens";

const LocaleContext = createContext(null);

export function LocaleProvider({ defaultLanguage = "en", children }) {
  const { store } = useStore();
  const [locale, setLocaleState] = useState(() =>
    LOCALES[defaultLanguage] ? defaultLanguage : "en",
  );
  const rtl = isRtlLocale(locale);
  const dir = rtl ? "rtl" : "ltr";

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = dir;

    const vars = buildThemeCssVars(store.theme, rtl);
    root.style.setProperty(
      "--font-heading-active",
      vars["--font-heading-active"],
    );
    root.style.setProperty("--font-body-active", vars["--font-body-active"]);
  }, [locale, dir, rtl, store.theme]);

  const setLocale = useCallback((nextLocale) => {
    if (LOCALES[nextLocale]) setLocaleState(nextLocale);
  }, []);

  const t = useCallback(
    (key, fallback) => translate(locale, key, fallback),
    [locale],
  );

  return (
    <LocaleContext.Provider value={{ locale, dir, isRtl: rtl, setLocale, t }}>
      <div dir={dir} lang={locale} className="flex min-h-dvh flex-col">
        {children}
      </div>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useLocale must be used inside LocaleProvider.");
  return ctx;
};