import bcrypt from "bcrypt";
import { and, eq, or } from "drizzle-orm";
import { db, schema } from "../../../../config/db.client.js";
import { AppError } from "../../../../core/errors/AppError.js";
import { invalidateTenantCache } from "../../../../core/redis/tenantCache.service.js";
import { resolveEffectivePermissions } from "../../../../core/security/permissions.registry.js";

const { staffMembers } = schema;

export const createStaffService = async (
  merchantId,
  actorRole,
  { name, email, phone, password, role, branchId, permissions },
) => {
  const isOwner =
    actorRole === "super_merchant" || actorRole === "saas_super_admin";

  // Anti-Escalation: Only Owner can create store_managers or set custom permission overrides
  if (!isOwner && role === "store_manager") {
    throw new AppError(
      "Only the store owner can create a Store Manager account.",
      403,
    );
  }
  if (!isOwner && Object.keys(permissions || {}).length > 0) {
    throw new AppError(
      "Only the store owner can customize granular staff permissions.",
      403,
    );
  }

  const existing = await db
    .select({ id: staffMembers.id })
    .from(staffMembers)
    .where(
      and(
        eq(staffMembers.merchantId, merchantId),
        or(eq(staffMembers.email, email), eq(staffMembers.phone, phone)),
      ),
    )
    .limit(1);

  if (existing.length > 0) {
    throw new AppError(
      "A staff member with this email or phone already exists in your store.",
      409,
    );
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const [created] = await db
    .insert(staffMembers)
    .values({
      merchantId,
      name,
      email,
      phone,
      password: hashedPassword,
      role,
      branchId,
      permissions: isOwner ? permissions : {},
      isActive: true,
    })
    .returning({
      id: staffMembers.id,
      merchantId: staffMembers.merchantId,
      name: staffMembers.name,
      email: staffMembers.email,
      phone: staffMembers.phone,
      role: staffMembers.role,
      branchId: staffMembers.branchId,
      permissions: staffMembers.permissions,
      isActive: staffMembers.isActive,
      createdAt: staffMembers.createdAt,
    });

  await invalidateTenantCache(merchantId);
  return {
    ...created,
    effectivePermissions: resolveEffectivePermissions(
      created.role,
      created.permissions,
    ),
  };
};