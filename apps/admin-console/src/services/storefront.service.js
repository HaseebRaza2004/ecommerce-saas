import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const storefrontService = {
  getBootstrap: (domain, signal) =>
    apiRequest(API.STOREFRONT.BOOTSTRAP, {
      method: "GET",
      domain: domain || null,
      signal,
    }),

  updateTheme: (payload) =>
    apiRequest(API.STOREFRONT.THEME, { method: "PUT", body: payload }),

  updatePolicies: (payload) =>
    apiRequest(API.STOREFRONT.POLICIES, { method: "PUT", body: payload }),
};