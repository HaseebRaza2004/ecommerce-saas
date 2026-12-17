import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const logisticsService = {
  getCouriers: (signal) =>
    apiRequest(API.LOGISTICS.COURIERS, { method: "GET", signal }),

  createCourier: (body) =>
    apiRequest(API.LOGISTICS.COURIERS, { method: "POST", body }),

  getZones: (signal) =>
    apiRequest(API.LOGISTICS.ZONES, { method: "GET", signal }),

  createZone: (body) =>
    apiRequest(API.LOGISTICS.ZONES, { method: "POST", body }),

  calculateShipping: (body, domain) =>
    apiRequest(API.LOGISTICS.CALCULATE, {
      method: "POST",
      domain: domain || null,
      body,
    }),
};

export const paymentsService = {
  getCheckoutOptions: (domain, country = "PK", signal) =>
    apiRequest(API.PAYMENTS.CHECKOUT_OPTIONS, {
      method: "GET",
      domain: domain || null,
      query: { country },
      signal,
    }),

  saveConfig: (body) =>
    apiRequest(API.PAYMENTS.CONFIG, { method: "PUT", body }),
};