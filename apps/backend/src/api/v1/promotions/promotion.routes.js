import { Router } from "express";
import { requireAuth } from "../../../core/middlewares/auth.guard.js";
import { rateLimiter } from "../../../core/middlewares/rateLimiter.js";
import { createPromotion, getPromotions } from "./promotion.controller.js";
import { requirePermission } from "../../../core/middlewares/permission.guard.js";

const router = Router();

router.use(requireAuth);

router.post(
  "/",
  requirePermission("promotions.manage"),
  rateLimiter(20, 60, "promo_create"),
  createPromotion,
);
router.get(
  "/",
  requirePermission("promotions.manage"),
  rateLimiter(60, 60, "promo_list"),
  getPromotions,
);

export default router;