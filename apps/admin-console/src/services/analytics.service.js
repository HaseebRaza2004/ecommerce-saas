import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const analyticsService = {
  getDashboard: (signal) =>
    apiRequest(API.ANALYTICS.DASHBOARD, { method: "GET", signal }),
};