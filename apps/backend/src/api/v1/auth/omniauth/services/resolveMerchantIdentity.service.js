import crypto from "crypto";
import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db, schema } from "../../../../../config/db.client.js";
import { AppError } from "../../../../../core/errors/AppError.js";
import { syncDomainCache } from "../../../../../core/redis/domainCache.service.js";
import { adminRegisterService } from "../../console/services/registerAdmin.service.js";
import { resolveConsoleAccountService } from "../../console/services/resolveConsoleAccount.service.js";
import { createStoreSelectionSession } from "../../console/services/consoleStoreSelect.service.js";

const { merchants } = schema;

/**
 * 🏢 Unified Console Omni-Auth Resolver (Owner + SaaS Super Admin + Staff — Zero Domain!)
 */
export const resolveMerchantIdentityService = async (data) => {
  const {
    provider,
    email,
    phone,
    password,
    storeName,
    domainUrl,
    merchantId = null,
  } = data;

  const candidates = await resolveConsoleAccountService({
    email,
    phone,
    targetMerchantId: merchantId,
  });

  if (candidates.length > 0) {
    let validAccounts = candidates;

    if (provider === "email_password") {
      validAccounts = [];
      for (const acc of candidates) {
        if (
          acc.password &&
          password &&
          (await bcrypt.compare(password, acc.password))
        ) {
          validAccounts.push(acc);
        }
      }
      if (validAccounts.length === 0)
        throw new AppError("Invalid email/phone or password.", 401);
    }

    // Filter out blocked staff / suspended stores AFTER provider/password verification
    const activeAccounts = validAccounts.filter(
      (c) => c.is_active && !c.is_store_suspended,
    );

    if (activeAccounts.length === 0) {
      const blockedStaff = validAccounts.find(
        (c) => c.staff_id && !c.is_active,
      );
      if (blockedStaff) {
        throw new AppError(
          "Your account has been blocked from accessing the Admin Console. Please contact your store owner or manager.",
          403,
        );
      }
      throw new AppError(
        "Your store account is currently suspended. Please contact support.",
        403,
      );
    }

    if (activeAccounts.length > 1) {
      return await createStoreSelectionSession(activeAccounts);
    }

    const {
      password: _,
      is_active,
      is_store_suspended,
      ...safeAccount
    } = activeAccounts[0];

    if (!safeAccount.staff_id && phone && !safeAccount.phone) {
      await db
        .update(merchants)
        .set({ phone })
        .where(eq(merchants.id, safeAccount.merchant_id));
      safeAccount.phone = phone;
    }

    syncDomainCache(safeAccount.domain_url, {
      merchant_id: safeAccount.merchant_id,
      store_name: safeAccount.store_name,
      domain_url: safeAccount.domain_url,
      db_region: safeAccount.db_region,
      status: safeAccount.status,
    });
    return safeAccount;
  }

  if (!storeName || !domainUrl || !email) {
    throw new AppError(
      "Access denied: No Admin Console (Owner or Staff) account found for this email or phone.",
      403,
    );
  }

  const autoPassword = password || crypto.randomBytes(24).toString("hex");
  return await adminRegisterService({
    storeName,
    domainUrl,
    email,
    password: autoPassword,
    phone,
  });
};