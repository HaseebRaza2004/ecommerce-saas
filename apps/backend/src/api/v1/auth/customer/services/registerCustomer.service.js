import bcrypt from "bcrypt";
import { and, eq, or } from "drizzle-orm";
import { db, schema } from "../../../../../config/db.client.js";
import { AppError } from "../../../../../core/errors/AppError.js";
import { verifyAndBurnOtpService } from "../../../../../core/security/otpVault.service.js";

const { customers } = schema;

/**
 * 🚀 Register Store Customer OR Upgrade Shadow Guest Account (Strictly Tenant-Scoped)
 */
export const registerCustomerService = async (
  merchantId,
  { name, phone, email, password, emailOtp },
) => {
  // 1. Verify Tenant-Scoped Email OTP before creating/upgrading account
  await verifyAndBurnOtpService(
    `email:signup_customer:${merchantId}:${email}`,
    emailOtp,
  );

  const existingRows = await db
    .select()
    .from(customers)
    .where(
      and(
        eq(customers.merchantId, merchantId),
        or(eq(customers.phone, phone), eq(customers.email, email)),
      ),
    );

  const registeredConflict = existingRows.find((r) => !r.isGuest);
  if (registeredConflict) {
    throw new AppError(
      "An account with this email or phone already exists in this store.",
      409,
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const guestShadow = existingRows.find((r) => r.isGuest);

  // 2. Upgrade Existing Shadow Guest Profile (Preserves Guest Order History & Saved Addresses)
  if (guestShadow) {
    const [upgraded] = await db
      .update(customers)
      .set({ name, email, phone, password: hashedPassword, isGuest: false })
      .where(
        and(
          eq(customers.id, guestShadow.id),
          eq(customers.merchantId, merchantId),
        ),
      )
      .returning();
    return upgraded;
  }

  const [created] = await db
    .insert(customers)
    .values({
      merchantId,
      name,
      phone,
      email,
      password: hashedPassword,
      isGuest: false,
      addresses: [],
    })
    .returning();

  return created;
};