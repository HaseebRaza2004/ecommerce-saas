import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const kycService = {
  getStatus: (signal) => apiRequest(API.KYC.STATUS, { method: "GET", signal }),

  startSession: () => apiRequest(API.KYC.SESSION, { method: "POST", body: {} }),

  submitKyc: (payload) =>
    apiRequest(API.KYC.SUBMIT, { method: "POST", body: payload }),
};