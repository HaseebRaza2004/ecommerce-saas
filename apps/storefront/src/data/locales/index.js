import { en } from "./en";
import { ar } from "./ar";
import { ur } from "./ur";

export const LOCALES = Object.freeze({ en, ar, ur });
export const RTL_LOCALES = new Set(["ar", "ur"]);

export function isRtlLocale(locale) {
  return RTL_LOCALES.has(locale);
}

export function translate(locale, key, fallback = "") {
  const dict = LOCALES[locale] || LOCALES.en;
  const parts = key.split(".");
  let current = dict;
  for (const part of parts) {
    if (current && Object.prototype.hasOwnProperty.call(current, part)) {
      current = current[part];
    } else {
      current = null;
      break;
    }
  }
  if (typeof current === "string") return current;
  return fallback || key;
};