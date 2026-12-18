"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { authService } from "@/services/auth.service";
import { setUnauthorizedHandler } from "@/lib/apiClient";

const AuthContext = createContext(null);
const BOOTSTRAP_TIMEOUT_MS = 10000;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [status, setStatus] = useState("loading");

  const applyUser = (profile, explicitRole = null) => {
    setUser(profile);
    setRole(explicitRole || profile?.role || "super_merchant");
    setStatus("authenticated");
  };

  const clearSession = () => {
    setUser(null);
    setRole(null);
    setStatus("unauthenticated");
  };

  const refreshProfile = async (explicitRole = null) => {
    const profile = await authService.getMe();
    applyUser(profile, explicitRole);
    return profile;
  };

  const finalizeResult = async (result) => {
    if (result?.requires_store_selection) return result;
    await refreshProfile(result?.role || null);
    return result;
  };

  useEffect(() => {
    let disposed = false;
    let activeController = null;
    setUnauthorizedHandler(clearSession);

    const bootstrapSession = () => {
      activeController?.abort();
      const controller = new AbortController();
      activeController = controller;
      let timedOut = false;

      const timer = window.setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, BOOTSTRAP_TIMEOUT_MS);

      authService
        .getMe(controller.signal)
        .then((profile) => {
          if (!disposed && !controller.signal.aborted) applyUser(profile);
        })
        .catch((err) => {
          if (disposed) return;
          if (
            timedOut ||
            (!controller.signal.aborted && err?.name !== "AbortError")
          ) {
            clearSession();
          }
        })
        .finally(() => window.clearTimeout(timer));
    };

    const onPageShow = (e) => {
      if (e.persisted) bootstrapSession();
    };

    if (document.prerendering) {
      document.addEventListener("prerenderingchange", bootstrapSession, {
        once: true,
      });
    } else {
      bootstrapSession();
    }
    window.addEventListener("pageshow", onPageShow);

    return () => {
      disposed = true;
      activeController?.abort();
      document.removeEventListener("prerenderingchange", bootstrapSession);
      window.removeEventListener("pageshow", onPageShow);
      setUnauthorizedHandler(null);
    };
  }, []);

  const isOwner = role === "super_merchant" || role === "saas_super_admin";
  const permissions = user?.permissions || {};
  const can = (...keys) => {
    if (isOwner) return true;
    if (keys.length === 0) return true;
    return keys.some((k) => permissions[k] === true);
  };

  const login = async (creds) => finalizeResult(await authService.login(creds));
  const registerMerchant = async (data) =>
    finalizeResult(await authService.registerMerchant(data));
  const loginWithOmniAuth = async (data) =>
    finalizeResult(await authService.omniLogin(data));
  const selectStore = async (data) =>
    finalizeResult(await authService.selectStore(data));
  const exchangeOAuthCode = async (code) =>
    finalizeResult(await authService.exchangeOAuthCode(code));

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      clearSession();
    }
  };

  const logoutAll = async () => {
    const res = await authService.logoutAll();
    clearSession();
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isOwner,
        permissions,
        can,
        status,
        isAuthenticated: status === "authenticated",
        login,
        registerMerchant,
        loginWithOmniAuth,
        selectStore,
        exchangeOAuthCode,
        refreshProfile,
        logout,
        logoutAll,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};