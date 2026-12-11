import { Router } from "express";
import { requireAuth } from "../../../core/middlewares/auth.guard.js";
import { resolveTenant } from "../../../core/middlewares/tenant.guard.js";
import { rateLimiter } from "../../../core/middlewares/rateLimiter.js";
import {
  createProduct,
  getProducts,
  getProductDetail,
  deleteProduct,
  updateProduct,
} from "./product.controller.js";
import { requirePermission } from "../../../core/middlewares/permission.guard.js";

const router = Router();

// Public Storefront (Guest) + Admin Console Read Endpoints
router.get("/", resolveTenant, rateLimiter(120, 60, "prod_list"), getProducts);
router.get(
  "/:slugOrId",
  resolveTenant,
  rateLimiter(120, 60, "prod_detail"),
  getProductDetail,
);

// Strictly Admin Protected Write Endpoints
router.post(
  "/",
  requireAuth,
  requirePermission("products.manage"),
  rateLimiter(30, 60, "prod_create"),
  createProduct,
);
router.delete(
  "/:id",
  requireAuth,
  requirePermission("products.manage"),
  rateLimiter(20, 60, "prod_delete"),
  deleteProduct,
);
router.put(
  "/:id",
  requireAuth,
  requirePermission("products.manage"),
  rateLimiter(30, 60, "prod_update"),
  updateProduct,
);

export default router;
