import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const ordersService = {
  list: (signal) => apiRequest(API.ORDERS.BASE, { method: "GET", signal }),

  updateStatus: (id, payload) =>
    apiRequest(API.ORDERS.STATUS(id), { method: "PUT", body: payload }),

  verifyDelivery: (id, payload) =>
    apiRequest(API.ORDERS.VERIFY_DELIVERY(id), {
      method: "POST",
      body: payload,
    }),
};

export const reviewsService = {
  getByProduct: (productId, signal) =>
    apiRequest(API.REVIEWS.BY_PRODUCT(productId), { method: "GET", signal }),

  reply: (reviewId, merchantReply) =>
    apiRequest(API.REVIEWS.REPLY(reviewId), {
      method: "PUT",
      body: { merchantReply: merchantReply.trim() },
    }),

  removeUnverified: (reviewId) =>
    apiRequest(API.REVIEWS.BY_ID(reviewId), { method: "DELETE" }),
};