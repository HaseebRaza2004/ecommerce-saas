import { and, eq } from "drizzle-orm";
import { db, schema } from "../../../../config/db.client.js";
import { AppError } from "../../../../core/errors/AppError.js";
import { invalidateTenantCache } from "../../../../core/redis/tenantCache.service.js";
import { clearStaffAuthzCache } from "../../../../core/middlewares/permission.guard.js";
import { revokeAllUserSessions } from "../../../../core/security/sessionManager.service.js";
import { logSecurityEvent } from "../../../../utils/logger.js";

const { staffMembers } = schema;

/**
 * 🚫 Block or Unblock Staff Member (Instant All-Device Kill Switch on Block)
 */
export const updateStaffStatusService = async (
  merchantId,
  staffId,
  actor,
  isActive,
) => {
  if (actor.staffId && actor.staffId === staffId) {
    throw new AppError("You cannot block or unblock your own account.", 403);
  }

  const rows = await db
    .select({
      id: staffMembers.id,
      role: staffMembers.role,
      name: staffMembers.name,
      isActive: staffMembers.isActive,
    })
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
  if (!isOwner && target.role === "store_manager") {
    throw new AppError(
      "Only the store owner can block or unblock a Store Manager.",
      403,
    );
  }

  const [updated] = await db
    .update(staffMembers)
    .set({ isActive })
    .where(
      and(
        eq(staffMembers.id, staffId),
        eq(staffMembers.merchantId, merchantId),
      ),
    )
    .returning({
      id: staffMembers.id,
      name: staffMembers.name,
      email: staffMembers.email,
      role: staffMembers.role,
      isActive: staffMembers.isActive,
    });

  const tasks = [
    invalidateTenantCache(merchantId),
    clearStaffAuthzCache(merchantId, staffId),
  ];

  let revokedDevicesCount = 0;
  if (!isActive) {
    // Increments auth:ver:{staffId} & wipes all active refresh/device sessions instantly
    const killResult = await revokeAllUserSessions(staffId);
    revokedDevicesCount = killResult.revokedDevicesCount;
    tasks.push(
      logSecurityEvent("STAFF_ACCOUNT_BLOCKED", {
        merchantId,
        targetStaffId: staffId,
        blockedBy: actor.actorId,
        revokedDevicesCount,
      }),
    );
  }

  await Promise.all(tasks);
  return { ...updated, revoked_devices_count: revokedDevicesCount };
};