import bcrypt from "bcrypt";
import { and, eq, or } from "drizzle-orm";
import { db, schema } from "../../../../../config/db.client.js";
import { AppError } from "../../../../../core/errors/AppError.js";

const { customers } = schema;
const DUMMY_HASH =
  "$2b$12$C6UzMDM.H6dfI/f/IKxGhu6P6zP5v8Q2N9w7L3X9q8R5T6U7V8W9a";

/**
 * 🔐 Authenticate Storefront Customer via Email OR Global Phone (Strictly Tenant-Isolated)
 */
export const loginCustomerService = async (
  merchantId,
  { email, phone, password },
) => {
  const conds = [];
  if (email) conds.push(eq(customers.email, email));
  if (phone) conds.push(eq(customers.phone, phone));

  const rows = await db
    .select()
    .from(customers)
    .where(and(eq(customers.merchantId, merchantId), or(...conds)))
    .limit(1);

  const customer = rows[0];
  if (!customer || customer.isGuest || !customer.password) {
    await bcrypt.compare(password, DUMMY_HASH); // Constant-time anti-enumeration
    throw new AppError("Invalid email/phone or password.", 401);
  }

  const isMatch = await bcrypt.compare(password, customer.password);
  if (!isMatch) {
    throw new AppError("Invalid email/phone or password.", 401);
  }

  return customer;
};