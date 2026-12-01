"use client";

import { useEffect, useState } from "react";
import { authService } from "@/services/auth.service";

const FALLBACK = [{ id: "email_password", type: "credentials", enabled: true }];

export function useAuthProviders() {
  const [providers, setProviders] = useState(FALLBACK);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    authService
      .getProviders(controller.signal)
      .then((list) => {
        if (!controller.signal.aborted && Array.isArray(list)) {
          setProviders(list);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const enabledMap = Object.fromEntries(
    providers.map((item) => [item.id, Boolean(item.enabled)]),
  );

  return { providers, enabledMap, loading };
};