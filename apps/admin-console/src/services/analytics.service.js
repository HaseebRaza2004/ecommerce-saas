import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const analyticsService = {
  getDashboard: (signal) =>
    apiRequest(API.ANALYTICS.DASHBOARD, { method: "GET", signal }),

  getSubscription: (signal) =>
    apiRequest(API.ANALYTICS.SUBSCRIPTION, { method: "GET", signal }),

  updateSubscription: ({ planName, billingCycle, paymentGateway = "stripe" }) =>
    apiRequest(API.ANALYTICS.SUBSCRIPTION, {
      method: "PUT",
      body: { planName, billingCycle, paymentGateway },
    }),
};