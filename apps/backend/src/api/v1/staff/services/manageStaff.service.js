import { and, eq, desc } from "drizzle-orm";
import { db, schema } from "../../../../config/db.client.js";
import { AppError } from "../../../../core/errors/AppError.js";
import { getOrSetTenantCache } from "../../../../core/redis/stampedeCache.service.js";
import { invalidateTenantCache } from "../../../../core/redis/tenantCache.service.js";
import { clearStaffAuthzCache } from "../../../../core/middlewares/permission.guard.js";
import { revokeAllUserSessions } from "../../../../core/security/sessionManager.service.js";
import { resolveEffectivePermissions } from "../../../../core/security/permissions.registry.js";

const { staffMembers } = schema;

export const getStaffListService = async (merchantId) => {
  return await getOrSetTenantCache(
    merchantId,
    "staff:all",
    async () => {
      const rows = await db
        .select({
          id: staffMembers.id,
          name: staffMembers.name,
          email: staffMembers.email,
          phone: staffMembers.phone,
          role: staffMembers.role,
          branchId: staffMembers.branchId,
          permissions: staffMembers.permissions,
          isActive: staffMembers.isActive,
          createdAt: staffMembers.createdAt,
        })
        .from(staffMembers)
        .where(eq(staffMembers.merchantId, merchantId))
        .orderBy(desc(staffMembers.createdAt));

      return rows.map((row) => ({
        ...row,
        effectivePermissions: resolveEffectivePermissions(
          row.role,
          row.permissions,
        ),
      }));
    },
    1800,
  );
};

export const deleteStaffService = async (merchantId, staffId, actor) => {
  if (actor.staffId && actor.staffId === staffId) {
    throw new AppError("You cannot delete your own account.", 403);
  }

  const rows = await db
    .select({ id: staffMembers.id, role: staffMembers.role })
    .from(staffMembers)
    .where(
      and(
        eq(staffMembers.id, staffId),
        eq(staffMembers.merchantId, merchantId),
      ),
    )
    .limit(1);

  if (!rows[0])
    throw new AppError("Staff member not found in your store.", 404);

  const isOwner =
    actor.role === "super_merchant" || actor.role === "saas_super_admin";
  if (!isOwner && rows[0].role === "store_manager") {
    throw new AppError("Only the store owner can delete a Store Manager.", 403);
  }

  const [deleted] = await db
    .delete(staffMembers)
    .where(
      and(
        eq(staffMembers.id, staffId),
        eq(staffMembers.merchantId, merchantId),
      ),
    )
    .returning({
      id: staffMembers.id,
      name: staffMembers.name,
      role: staffMembers.role,
    });

  await Promise.all([
    invalidateTenantCache(merchantId),
    clearStaffAuthzCache(merchantId, staffId),
    revokeAllUserSessions(staffId),
  ]);

  return deleted;
};