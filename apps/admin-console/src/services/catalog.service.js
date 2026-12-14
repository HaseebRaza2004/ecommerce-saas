import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const catalogService = {
  getCategories: (signal) =>
    apiRequest(API.CATEGORIES.BASE, { method: "GET", signal }),
  createCategory: (body) =>
    apiRequest(API.CATEGORIES.BASE, { method: "POST", body }),
  updateCategory: (id, body) =>
    apiRequest(API.CATEGORIES.BY_ID(id), { method: "PUT", body }),
  deleteCategory: (id) =>
    apiRequest(API.CATEGORIES.BY_ID(id), { method: "DELETE" }),

  getProducts: ({ page = 1, limit = 20, categoryId = "all" } = {}, signal) =>
    apiRequest(API.PRODUCTS.BASE, {
      method: "GET",
      query: { page, limit, categoryId },
      signal,
    }),
  getProductDetail: (slugOrId, signal) =>
    apiRequest(API.PRODUCTS.BY_ID(slugOrId), { method: "GET", signal }),
  createProduct: (body) =>
    apiRequest(API.PRODUCTS.BASE, { method: "POST", body }),
  updateProduct: (id, body) =>
    apiRequest(API.PRODUCTS.BY_ID(id), { method: "PUT", body }),
  deleteProduct: (id) =>
    apiRequest(API.PRODUCTS.BY_ID(id), { method: "DELETE" }),

  getPromotions: (signal) =>
    apiRequest(API.PROMOTIONS.BASE, { method: "GET", signal }),
  createPromotion: (body) =>
    apiRequest(API.PROMOTIONS.BASE, { method: "POST", body }),
};