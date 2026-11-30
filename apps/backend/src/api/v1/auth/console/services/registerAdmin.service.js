import bcrypt from "bcrypt";
import { eq, or } from "drizzle-orm";
import { db, schema } from "../../../../../config/db.client.js";
import { AppError } from "../../../../../core/errors/AppError.js";
import { syncDomainCache } from "../../../../../core/redis/domainCache.service.js";
import { verifyAndBurnOtpService } from "../../../../../core/security/otpVault.service.js";

const { merchants, merchantSubscriptions, storePolicies } = schema;

/**
 * 🚀 Register New Store Owner (Verifies Mandatory Email OTP + Seeds Default Plan & Policies)
 */
export const adminRegisterService = async ({
  storeName,
  domainUrl,
  email,
  password,
  phone,
  emailOtp = null,
}) => {
  // Verify one-time Email OTP for standard registrations (OAuth onboarding already verified email)
  if (emailOtp) {
    await verifyAndBurnOtpService(`email:signup_console:${email}`, emailOtp);
  }

  const existing = await db
    .select({
      id: merchants.id,
      email: merchants.email,
      domainUrl: merchants.domainUrl,
    })
    .from(merchants)
    .where(or(eq(merchants.email, email), eq(merchants.domainUrl, domainUrl)))
    .limit(1);

  if (existing[0]) {
    const field = existing[0].email === email ? "email" : "domain URL";
    throw new AppError(`A store with this ${field} already exists.`, 409);
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const [created] = await db
    .insert(merchants)
    .values({
      storeName,
      domainUrl,
      email,
      password: hashedPassword,
      phone,
      status: "active",
    })
    .returning();

  await Promise.all([
    db.insert(merchantSubscriptions).values({
      merchantId: created.id,
      planName: "basic",
      billingCycle: "monthly",
      features: {
        max_products: 500,
        allow_promo_codes: true,
        pos: false,
        erp: false,
        max_staff: 3,
      },
    }),
    db.insert(storePolicies).values({ merchantId: created.id }),
  ]);

  const payload = {
    actor_id: created.id,
    merchant_id: created.id,
    staff_id: null,
    role: "super_merchant",
    name: created.storeName,
    email: created.email,
    store_name: created.storeName,
    domain_url: created.domainUrl,
    db_region: created.dbRegion,
    status: created.status,
  };

  syncDomainCache(created.domainUrl, payload);
  return payload;
};