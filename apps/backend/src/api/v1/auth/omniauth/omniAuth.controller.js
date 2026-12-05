import { sendResponse } from "../../../../utils/responseHandler.js";
import { sendTokenResponse } from "../../../../utils/jwt.util.js";
import { sendCustomerTokenResponse } from "../../../../utils/customerJwt.util.js";
import { extractClientIp } from "../../../../utils/ip.util.js";
import {
  checkAccountLockout,
  recordFailedLogin,
  evaluateLoginAnomaly,
} from "../../../../core/security/loginAnomaly.service.js";
import { getAuthProvider } from "../providers/providerRegistry.js";
import { validateOmniAuthInput } from "./validators/omniAuth.validator.js";
import { resolveCustomerIdentityService } from "./services/resolveCustomerIdentity.service.js";
import { resolveMerchantIdentityService } from "./services/resolveMerchantIdentity.service.js";
import { AppError } from "../../../../core/errors/AppError.js";
import { assertProviderEnabled } from "../providers/providerRegistry.js";

const verifyProviderProof = async (data, actorType, merchantId = "console") => {
  if (data.provider === "email_password") {
    throw new AppError(
      "Use dedicated email/password login or register endpoints.",
      400,
    );
  }

  const target = actorType === "customer" ? "storefront" : "console";
  const provider = assertProviderEnabled(data.provider, target);

  if (provider.type === "otp") {
    const verified = await provider.verifyOtp({
      phone: data.phone,
      actorType,
      otpCode: data.otpCode,
      merchantId,
    });
    return { ...data, ...verified };
  }

  const verified = await provider.verifyIdToken(data.oauthToken);
  return { ...data, ...verified };
};

export const customerOmniAuth = async (req, res, next) => {
  const ip = extractClientIp(req);
  let lockKey = null;
  try {
    const raw = validateOmniAuthInput(req.body);
    lockKey = `cust:${req.merchantId}:${raw.phone || raw.email || ip}`;
    await checkAccountLockout(lockKey);

    const verifiedData = await verifyProviderProof(
      raw,
      "customer",
      req.merchantId,
    );
    const customer = await resolveCustomerIdentityService(
      req.merchantId,
      verifiedData,
    );
    return await sendCustomerTokenResponse(
      customer,
      200,
      res,
      `Authenticated via ${raw.provider}.`,
    );
  } catch (error) {
    if ((error.statusCode === 401 || error.status === 401) && lockKey) {
      await recordFailedLogin(lockKey, ip);
    }
    next(error);
  }
};

export const merchantOmniAuth = async (req, res, next) => {
  const ip = extractClientIp(req);
  let lockKey = null;
  try {
    const raw = validateOmniAuthInput(req.body);
    lockKey = `console:${raw.phone || raw.email || ip}`;
    await checkAccountLockout(lockKey);

    const verifiedData = await verifyProviderProof(raw, "merchant", "console");
    const result = await resolveMerchantIdentityService(verifiedData);
    if (result.requires_store_selection) {
      return sendResponse(
        res,
        200,
        "Multiple stores found. Please select a store.",
        result,
      );
    }

    await evaluateLoginAnomaly(result.actor_id, ip, req.headers["user-agent"]);
    return await sendTokenResponse(
      result,
      200,
      res,
      `Authenticated via ${raw.provider}.`,
      req,
    );
  } catch (error) {
    if ((error.statusCode === 401 || error.status === 401) && lockKey) {
      await recordFailedLogin(lockKey, ip);
    }
    next(error);
  }
};