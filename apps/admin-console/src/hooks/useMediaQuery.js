"use client";

import { useSyncExternalStore } from "react";

export function useMediaQuery(query, serverFallback = true) {
  const subscribe = (callback) => {
    if (typeof window === "undefined") return () => {};
    const mql = window.matchMedia(query);
    mql.addEventListener("change", callback);
    return () => mql.removeEventListener("change", callback);
  };

  const getSnapshot = () =>
    typeof window !== "undefined"
      ? window.matchMedia(query).matches
      : serverFallback;

  return useSyncExternalStore(subscribe, getSnapshot, () => serverFallback);
};