import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "../../../../config/db.client.js";
import { AppError } from "../../../../core/errors/AppError.js";
import { invalidateTenantCache } from "../../../../core/redis/tenantCache.service.js";
import { clearStaffAuthzCache } from "../../../../core/middlewares/permission.guard.js";
import { resolveEffectivePermissions } from "../../../../core/security/permissions.registry.js";

const { staffMembers } = schema;

/**
 * ✏️ Update Staff Profile, Role, Branch or Owner-Defined Permissions
 */
export const updateStaffService = async (
  merchantId,
  staffId,
  actor,
  updates,
) => {
  if (actor.staffId && actor.staffId === staffId) {
    throw new AppError(
      "You cannot edit your own staff role or permissions.",
      403,
    );
  }

  const rows = await db
    .select()
    .from(staffMembers)
    .where(
      and(
        eq(staffMembers.id, staffId),
        eq(staffMembers.merchantId, merchantId),
      ),
    )
    .limit(1);

  const target = rows[0];
  if (!target) throw new AppError("Staff member not found in your store.", 404);

  const isOwner =
    actor.role === "super_merchant" || actor.role === "saas_super_admin";

  // Anti-Escalation: Non-owners cannot edit a manager, promote to manager, or touch permissions
  if (!isOwner) {
    if (target.role === "store_manager" || updates.role === "store_manager") {
      throw new AppError(
        "Only the store owner can edit or assign a Store Manager.",
        403,
      );
    }
    if (updates.permissions !== undefined) {
      throw new AppError(
        "Only the store owner can modify staff permissions.",
        403,
      );
    }
  }

  if (updates.phone && updates.phone !== target.phone) {
    const dupPhone = await db
      .select({ id: staffMembers.id })
      .from(staffMembers)
      .where(
        and(
          eq(staffMembers.merchantId, merchantId),
          eq(staffMembers.phone, updates.phone),
          ne(staffMembers.id, staffId),
        ),
      )
      .limit(1);
    if (dupPhone.length > 0) {
      throw new AppError(
        "Another staff member in your store already uses this phone number.",
        409,
      );
    }
  }

  const nextSet = { ...updates };
  if (updates.permissions !== undefined) {
    nextSet.permissions = {
      ...(target.permissions || {}),
      ...updates.permissions,
    };
  }

  const [updated] = await db
    .update(staffMembers)
    .set(nextSet)
    .where(
      and(
        eq(staffMembers.id, staffId),
        eq(staffMembers.merchantId, merchantId),
      ),
    )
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

  // Immediately clear live authz cache so new role/permissions apply on their very next request
  await Promise.all([
    invalidateTenantCache(merchantId),
    clearStaffAuthzCache(merchantId, staffId),
  ]);

  return {
    ...updated,
    effectivePermissions: resolveEffectivePermissions(
      updated.role,
      updated.permissions,
    ),
  };
};