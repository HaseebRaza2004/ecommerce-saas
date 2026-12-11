import bcrypt from "bcrypt";
import { AppError } from "../../../../../core/errors/AppError.js";
import { syncDomainCache } from "../../../../../core/redis/domainCache.service.js";
import { resolveConsoleAccountService } from "./resolveConsoleAccount.service.js";
import { createStoreSelectionSession } from "./consoleStoreSelect.service.js";

const DUMMY_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKxGhu6P6zP5v8Q2N9w7L3X9q8R5T6U7V8W9a";

export const adminLoginService = async ({
  email,
  phone,
  password,
  merchantId = null,
}) => {
  const candidates = await resolveConsoleAccountService({
    email,
    phone,
    targetMerchantId: merchantId,
  });

  if (candidates.length === 0) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw new AppError("Invalid email/phone or password.", 401);
  }

  const passwordMatched = [];
  for (const candidate of candidates) {
    if (
      candidate.password &&
      (await bcrypt.compare(password, candidate.password))
    ) {
      passwordMatched.push(candidate);
    }
  }

  if (passwordMatched.length === 0) {
    throw new AppError("Invalid email/phone or password.", 401);
  }

  // Filter out blocked staff / suspended stores AFTER password verification
  const activeMatches = passwordMatched.filter(
    (c) => c.is_active && !c.is_store_suspended,
  );

  if (activeMatches.length === 0) {
    const blockedStaff = passwordMatched.find(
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

  if (activeMatches.length > 1) {
    return await createStoreSelectionSession(activeMatches);
  }

  const {
    password: _,
    is_active,
    is_store_suspended,
    ...safeAccount
  } = activeMatches[0];
  syncDomainCache(safeAccount.domain_url, {
    merchant_id: safeAccount.merchant_id,
    store_name: safeAccount.store_name,
    domain_url: safeAccount.domain_url,
    db_region: safeAccount.db_region,
    status: safeAccount.status,
  });

  return safeAccount;
};