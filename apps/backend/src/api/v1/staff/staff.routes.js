import { Router } from "express";
import { requireAuth } from "../../../core/middlewares/auth.guard.js";
import { requirePermission } from "../../../core/middlewares/permission.guard.js";
import { rateLimiter } from "../../../core/middlewares/rateLimiter.js";
import {
  getPermissionsCatalog,
  createStaff,
  loginStaff,
  getStaffList,
  updateStaff,
  updateStaffStatus,
  deleteStaff,
} from "./staff.controller.js";

const router = Router();

// 🌐 Zero-Domain Unified Staff Login Alias
router.post("/login", rateLimiter(5, 900, "staff_login"), loginStaff);

// 🔐 Protected Console Staff Management (Owner = Full Access; Staff = Only If Owner Granted Permission)
router.use(requireAuth);

router.get(
  "/permissions",
  requirePermission("staff.view", "staff.create", "staff.edit"),
  rateLimiter(60, 60, "staff_perms"),
  getPermissionsCatalog,
);
router.get(
  "/",
  requirePermission("staff.view"),
  rateLimiter(60, 60, "staff_list"),
  getStaffList,
);
router.post(
  "/",
  requirePermission("staff.create"),
  rateLimiter(20, 60, "staff_create"),
  createStaff,
);
router.put(
  "/:id",
  requirePermission("staff.edit"),
  rateLimiter(20, 60, "staff_edit"),
  updateStaff,
);
router.patch(
  "/:id/status",
  requirePermission("staff.block"),
  rateLimiter(20, 60, "staff_status"),
  updateStaffStatus,
);
router.delete(
  "/:id",
  requirePermission("staff.delete"),
  rateLimiter(20, 60, "staff_delete"),
  deleteStaff,
);

export default router;