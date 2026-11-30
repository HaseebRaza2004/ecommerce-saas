import express, { Router } from "express";
import { requireAuth } from "../../../core/middlewares/auth.guard.js";
import { resolveTenant } from "../../../core/middlewares/tenant.guard.js";
import { requireCustomerAuth } from "../../../core/middlewares/customer.guard.js";
import { rateLimiter } from "../../../core/middlewares/rateLimiter.js";
import {
  adminRegister,
  adminLogin,
  selectConsoleStore,
  getAdminMe,
  adminLogout,
} from "./auth.controller.js";
import {
  refreshAdminSession,
  getActiveSessions,
  forceLogoutAllDevices,
} from "./session.controller.js";
import {
  getEnabledAuthProviders,
  startOAuthFlow,
  handleOAuthCallback,
  exchangeOAuthCode,
} from "./controllers/oauth.controller.js";
import {
  sendEmailOtp,
  sendWhatsappOtp,
  forgotPassword,
  resetPassword,
} from "./controllers/otpAndPassword.controller.js";
import {
  customerOmniAuth,
  merchantOmniAuth,
} from "./controllers/omniAuth.controller.js";
import {
  registerCustomer,
  loginCustomer,
  getCustomerMe,
  logoutCustomer,
} from "./controllers/customerAuth.controller.js";

const router = Router();
const formParser = express.urlencoded({ extended: false, limit: "10kb" });

// 🌍 1. Discovery & Multi-Tenant Central OAuth Broker (Google, Apple, Future Regional Providers)
router.get(
  "/providers",
  rateLimiter(120, 60, "auth_providers"),
  getEnabledAuthProviders,
);
router.get(
  "/oauth/:provider/start",
  rateLimiter(30, 300, "oauth_start"),
  startOAuthFlow,
);
router.get(
  "/oauth/:provider/callback",
  rateLimiter(30, 300, "oauth_cb_get"),
  handleOAuthCallback,
);
router.post(
  "/oauth/:provider/callback",
  formParser,
  rateLimiter(30, 300, "oauth_cb_post"),
  handleOAuthCallback,
);
router.post(
  "/oauth/exchange",
  rateLimiter(20, 300, "oauth_exch"),
  exchangeOAuthCode,
);

// ✉️ 2. OTP Dispatch & One-Time Password Reset (Console & Customer)
router.post("/email/send-otp", rateLimiter(5, 600, "email_otp"), sendEmailOtp);
router.post(
  "/customer/email/send-otp",
  resolveTenant,
  rateLimiter(5, 600, "cust_email_otp"),
  sendEmailOtp,
);
router.post(
  "/whatsapp/send-otp",
  rateLimiter(5, 600, "wa_otp"),
  sendWhatsappOtp,
);
router.post(
  "/password/forgot",
  rateLimiter(5, 600, "pwd_forgot"),
  forgotPassword,
);
router.post("/password/reset", rateLimiter(5, 600, "pwd_reset"), resetPassword);
router.post(
  "/customer/password/forgot",
  resolveTenant,
  rateLimiter(5, 600, "cust_pwd_forgot"),
  forgotPassword,
);
router.post(
  "/customer/password/reset",
  resolveTenant,
  rateLimiter(5, 600, "cust_pwd_reset"),
  resetPassword,
);

// 🏢 3. Admin Console Auth (Owner + SaaS Super Admin + Staff — Zero Domain Needed)
router.post("/admin/register", rateLimiter(5, 900, "admin_reg"), adminRegister);
router.post("/admin/login", rateLimiter(10, 900, "admin_login"), adminLogin);
router.post(
  "/admin/select-store",
  rateLimiter(10, 300, "admin_pick"),
  selectConsoleStore,
);
router.post(
  "/admin/omni",
  rateLimiter(10, 300, "admin_omni"),
  merchantOmniAuth,
);
router.post(
  "/admin/refresh",
  rateLimiter(20, 60, "admin_refresh"),
  refreshAdminSession,
);
router.get(
  "/admin/me",
  requireAuth,
  rateLimiter(60, 60, "admin_me"),
  getAdminMe,
);
router.get(
  "/admin/sessions",
  requireAuth,
  rateLimiter(30, 60, "admin_sess"),
  getActiveSessions,
);
router.post(
  "/admin/logout",
  requireAuth,
  rateLimiter(10, 60, "admin_logout"),
  adminLogout,
);
router.post(
  "/admin/logout-all",
  requireAuth,
  rateLimiter(5, 300, "admin_kill"),
  forceLogoutAllDevices,
);

// 🛍️ 4. Storefront Customer Auth (Strictly Tenant-Scoped by resolveTenant!)
router.post(
  "/customer/register",
  resolveTenant,
  rateLimiter(5, 900, "cust_reg"),
  registerCustomer,
);
router.post(
  "/customer/login",
  resolveTenant,
  rateLimiter(10, 900, "cust_login"),
  loginCustomer,
);
router.post(
  "/customer/omni",
  resolveTenant,
  rateLimiter(10, 300, "cust_omni"),
  customerOmniAuth,
);
router.get(
  "/customer/me",
  resolveTenant,
  requireCustomerAuth,
  rateLimiter(60, 60, "cust_me"),
  getCustomerMe,
);
router.post(
  "/customer/logout",
  resolveTenant,
  requireCustomerAuth,
  rateLimiter(10, 60, "cust_logout"),
  logoutCustomer,
);

export default router;