import bcrypt from "bcrypt";
import { and, eq } from "drizzle-orm";
import { db, schema } from "../../../../config/db.client.js";
import { redisClient } from "../../../../config/redis.client.js";
import { AppError } from "../../../../core/errors/AppError.js";
import {
  issueOtpService,
  verifyAndBurnOtpService,
} from "../../../../core/security/otpVault.service.js";
import { sendTransactionalEmail } from "../../../../core/email/emailDispatcher.service.js";
import { buildOtpEmailTemplate } from "../../../../core/email/otpTemplates.util.js";
import { revokeAllUserSessions } from "../../../../core/security/sessionManager.service.js";
import { resolveConsoleAccountService } from "./resolveConsoleAccount.service.js";

const { merchants, staffMembers, customers } = schema;

const resetScope = (target, email, merchantId) =>
  target === "customer"
    ? `pwd:cust:${merchantId}:${email}`
    : `pwd:console:${email}`;

/// 🔁 1. Request Password Reset (Issues OTP, Sends Email, Returns Generic Response)
export const requestPasswordResetService = async ({
  email,
  target,
  merchantId = null,
}) => {
  let accountExists = false;

  if (target === "customer") {
    if (!merchantId)
      throw new AppError(
        "Store context required for customer password reset.",
        400,
      );
    const rows = await db
      .select({ id: customers.id })
      .from(customers)
      .where(
        and(eq(customers.merchantId, merchantId), eq(customers.email, email)),
      )
      .limit(1);
    accountExists = rows.length > 0;
  } else {
    const accounts = await resolveConsoleAccountService({ email });
    accountExists = accounts.length > 0;
  }

  if (!accountExists) {
    return { sent: true }; // Generic response prevents hackers from checking registered emails
  }

  const { otpCode, expiresInSeconds } = await issueOtpService(
    resetScope(target, email, merchantId),
  );
  const template = buildOtpEmailTemplate({
    purpose: "password_reset",
    otpCode,
  });
  await sendTransactionalEmail({ to: email, ...template });

  return {
    sent: true,
    expires_in_seconds: expiresInSeconds,
    dev_otp_preview:
      process.env.NODE_ENV !== "production" ? otpCode : undefined,
  };
};

// 🔁 2. Confirm Password Reset (Verifies OTP, Updates Password, Revokes Sessions)
export const confirmPasswordResetService = async ({
  email,
  otpCode,
  newPassword,
  target,
  merchantId = null,
}) => {
  await verifyAndBurnOtpService(resetScope(target, email, merchantId), otpCode);
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  if (target === "customer") {
    if (!merchantId) throw new AppError("Store context required.", 400);
    const [updated] = await db
      .update(customers)
      .set({ password: hashedPassword, isGuest: false })
      .where(
        and(eq(customers.merchantId, merchantId), eq(customers.email, email)),
      )
      .returning({ id: customers.id });

    if (!updated) throw new AppError("Customer account not found.", 404);
    await redisClient.incr(`auth:ver:cust:${merchantId}:${updated.id}`);
    return { reset: true };
  }

  // Console: Update matching Owner and/or Staff records and nuke their active sessions
  const [updatedOwners, updatedStaff] = await Promise.all([
    db
      .update(merchants)
      .set({ password: hashedPassword })
      .where(eq(merchants.email, email))
      .returning({ id: merchants.id }),
    db
      .update(staffMembers)
      .set({ password: hashedPassword })
      .where(eq(staffMembers.email, email))
      .returning({ id: staffMembers.id }),
  ]);

  const actorIds = [
    ...updatedOwners.map((o) => o.id),
    ...updatedStaff.map((s) => s.id),
  ];
  if (actorIds.length === 0) throw new AppError("Account not found.", 404);

  await Promise.all(actorIds.map((id) => revokeAllUserSessions(id)));
  return { reset: true, revoked_accounts: actorIds.length };
};