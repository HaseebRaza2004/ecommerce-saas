import { sendResponse } from "../../../../utils/responseHandler.js";
import { sendTokenResponse } from "../../../../utils/jwt.util.js";
import { sendCustomerTokenResponse } from "../../../../utils/customerJwt.util.js";
import { extractClientIp } from "../../../../utils/ip.util.js";
import { evaluateLoginAnomaly } from "../../../../core/security/loginAnomaly.service.js";
import { listAuthProvidersMeta } from "../providers/providerRegistry.js";
import {
  startOAuthBrokerService,
  handleOAuthCallbackService,
  consumeOAuthExchangeCode,
} from "./services/oauthBroker.service.js";
import { resolveMerchantIdentityService } from "./services/resolveMerchantIdentity.service.js";
import { resolveCustomerIdentityService } from "./services/resolveCustomerIdentity.service.js";

export const getEnabledAuthProviders = (req, res) => {
  const target = req.query.target === "storefront" ? "storefront" : "console";
  return sendResponse(res, 200, "Available authentication providers.", listAuthProvidersMeta(target));
};

export const startOAuthFlow = async (req, res, next) => {
  try {
    const redirectUrl = await startOAuthBrokerService({
      providerId: req.params.provider,
      target: req.query.target === "storefront" ? "storefront" : "console",
      domain: req.query.domain || null,
    });
    return res.redirect(302, redirectUrl);
  } catch (error) {
    next(error);
  }
};

export const handleOAuthCallback = async (req, res, next) => {
  try {
    const src = req.method === "POST" ? req.body : req.query;
    const returnUrl = await handleOAuthCallbackService({
      providerId: req.params.provider,
      state: src.state,
      code: src.code,
      idToken: src.id_token,
      userJson: src.user,
    });
    return res.redirect(302, returnUrl);
  } catch (error) {
    next(error);
  }
};

export const exchangeOAuthCode = async (req, res, next) => {
  try {
    const ip = extractClientIp(req);
    const { provider, target, merchantId, identity } =
      await consumeOAuthExchangeCode(req.body?.code);

    if (target === "storefront") {
      const customer = await resolveCustomerIdentityService(merchantId, {
        provider,
        ...identity,
      });
      return await sendCustomerTokenResponse(
        customer,
        200,
        res,
        `Authenticated via ${provider}.`,
      );
    }

    const result = await resolveMerchantIdentityService({
      provider,
      ...identity,
    });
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
      `Authenticated via ${provider}.`,
      req,
    );
  } catch (error) {
    next(error);
  }
};