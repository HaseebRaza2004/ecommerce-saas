"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { buildThemeCssVars, normalizeStoreBootstrap } from "@/lib/themeTokens";
import { isRtlLocale } from "@/data/locales";

const StoreContext = createContext(null);

const TRUSTED_PREVIEW_ORIGINS = new Set([
  "https://commercia-admin-console.vercel.app",
  // "http://localhost:3000",
  "http://localhost:3001",
]);

export function StoreProvider({ initialStore, isPreview = false, children }) {
  const [store, setStore] = useState(() => initialStore);

  useEffect(() => {
    const rtl = isRtlLocale(store.localization.defaultLanguage);
    const vars = buildThemeCssVars(store.theme, rtl);
    const root = document.documentElement;
    for (const [key, value] of Object.entries(vars)) {
      root.style.setProperty(key, value);
    }
    root.dataset.buttonShape = store.ui.globalStyles.buttonShape;
    root.dataset.inputBorders = store.ui.globalStyles.inputBorders;
    root.dataset.motion = store.ui.globalStyles.motionPreset;
    root.dataset.surfaceStyle = store.ui.globalStyles.surfaceStyle;
  }, [store]);

  useEffect(() => {
    if (!isPreview) return undefined;

    const handleMessage = (event) => {
      if (!TRUSTED_PREVIEW_ORIGINS.has(event.origin)) return;
      if (event.data?.type !== "STOREFRONT_PREVIEW_UPDATE") return;
      setStore(normalizeStoreBootstrap(event.data.payload));
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isPreview]);

  return (
    <StoreContext.Provider value={{ store, setStore, isPreview }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider.");
  return ctx;
}