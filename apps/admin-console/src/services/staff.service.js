import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const staffService = {
  list: (signal) => apiRequest(API.STAFF.BASE, { method: "GET", signal }),

  getPermissionsCatalog: (signal) =>
    apiRequest(API.STAFF.PERMISSIONS, { method: "GET", signal }),

  create: ({ name, email, phone, password, role, permissions }) =>
    apiRequest(API.STAFF.BASE, {
      method: "POST",
      body: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
        branchId: null,
        ...(permissions && Object.keys(permissions).length > 0
          ? { permissions }
          : {}),
      },
    }),

  update: (id, payload) =>
    apiRequest(API.STAFF.BY_ID(id), { method: "PUT", body: payload }),

  updateStatus: (id, isActive) =>
    apiRequest(API.STAFF.STATUS(id), { method: "PATCH", body: { isActive } }),

  remove: (id) => apiRequest(API.STAFF.BY_ID(id), { method: "DELETE" }),
};