"use client";

import { useSyncExternalStore } from "react";

export function useScrolled(threshold = 24) {
  return useSyncExternalStore(
    (onStoreChange) => {
      if (typeof window === "undefined") return () => {};
      window.addEventListener("scroll", onStoreChange, { passive: true });
      return () => window.removeEventListener("scroll", onStoreChange);
    },
    () => (typeof window !== "undefined" ? window.scrollY > threshold : false),
    () => false,
  );
};