import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

export const staffService = {
  list: (signal) => apiRequest(API.STAFF.BASE, { method: "GET", signal }),

  create: ({ name, email, phone, password, role }) =>
    apiRequest(API.STAFF.BASE, {
      method: "POST",
      body: {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
        branchId: null,
      },
    }),

  remove: (id) => apiRequest(API.STAFF.BY_ID(id), { method: "DELETE" }),
};