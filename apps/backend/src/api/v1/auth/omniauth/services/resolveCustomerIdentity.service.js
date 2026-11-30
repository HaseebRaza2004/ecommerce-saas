import crypto from "crypto";
import bcrypt from "bcrypt";
import { and, eq, or } from "drizzle-orm";
import { db, schema } from "../../../../../config/db.client.js";
import { AppError } from "../../../../../core/errors/AppError.js";

const { customers, orders, productReviews } = schema;

/**
 * 🤝 Resolve or Auto-Merge Customer Within ONE Single Store (Zero Cross-Tenant Leakage!)
 */
export const resolveCustomerIdentityService = async (
  merchantId,
  { provider, email, phone, name, password },
) => {
  const matchConds = [];
  if (email) matchConds.push(eq(customers.email, email));
  if (phone) matchConds.push(eq(customers.phone, phone));

  const matchedRows = await db
    .select()
    .from(customers)
    .where(and(eq(customers.merchantId, merchantId), or(...matchConds)));

  if (matchedRows.length === 0) {
    const hashedPassword = password ? await bcrypt.hash(password, 12) : null;
    const [created] = await db
      .insert(customers)
      .values({
        merchantId,
        name: name || "Verified Buyer",
        email,
        phone: phone || `unlinked_${crypto.randomBytes(6).toString("hex")}`,
        password: hashedPassword,
        isGuest: false,
        addresses: [],
      })
      .returning();
    return created;
  }

  const primary = matchedRows.find((r) => !r.isGuest) || matchedRows[0];
  const secondary =
    matchedRows.length > 1
      ? matchedRows.find((r) => r.id !== primary.id)
      : null;

  if (provider === "email_password") {
    if (
      !primary.password ||
      !password ||
      !(await bcrypt.compare(password, primary.password))
    ) {
      throw new AppError("Invalid email/phone or password.", 401);
    }
  }

  let mergedAddresses = Array.isArray(primary.addresses)
    ? [...primary.addresses]
    : [];
  if (secondary) {
    const secAddr = Array.isArray(secondary.addresses)
      ? secondary.addresses
      : [];
    mergedAddresses = [...mergedAddresses, ...secAddr].slice(0, 5);
    await Promise.all([
      db
        .update(orders)
        .set({ customerId: primary.id })
        .where(
          and(
            eq(orders.customerId, secondary.id),
            eq(orders.merchantId, merchantId),
          ),
        ),
      db
        .update(productReviews)
        .set({ customerId: primary.id })
        .where(
          and(
            eq(productReviews.customerId, secondary.id),
            eq(productReviews.merchantId, merchantId),
          ),
        ),
      db
        .delete(customers)
        .where(
          and(
            eq(customers.id, secondary.id),
            eq(customers.merchantId, merchantId),
          ),
        ),
    ]);
  }

  const resolvedPhone =
    phone ||
    (!String(primary.phone || "").startsWith("unlinked_")
      ? primary.phone
      : secondary?.phone || primary.phone);

  const [updated] = await db
    .update(customers)
    .set({
      name: primary.name === "Guest Buyer" ? name : primary.name,
      email: email || primary.email,
      phone: resolvedPhone,
      isGuest: false,
      addresses: mergedAddresses,
    })
    .where(
      and(eq(customers.id, primary.id), eq(customers.merchantId, merchantId)),
    )
    .returning();

  return updated;
};