import { and, eq } from "drizzle-orm";
import { db, schema } from "../../config/db.client.js";
import { redisClient } from "../../config/redis.client.js";
import { AppError } from "../errors/AppError.js";
import { resolveEffectivePermissions } from "../security/permissions.registry.js";

const { staffMembers } = schema;
const AUTHZ_CACHE_TTL_SEC = 600;

export const getStaffAuthzCacheKey = (merchantId, staffId) =>
  `staff:authz:${merchantId}:${staffId}`;

export const clearStaffAuthzCache = async (merchantId, staffId) => {
  try {
    await redisClient.del(getStaffAuthzCacheKey(merchantId, staffId));
  } catch {
    // Non-blocking on transient Redis error
  }
};

// Fetch Live Staff Active Status & Effective Permissions (Redis -> NeonDB Fallback)
const loadLiveStaffAuthz = async (merchantId, staffId) => {
  const cacheKey = getStaffAuthzCacheKey(merchantId, staffId);

  try {
    const cached = await redisClient.get(cacheKey);
    if (cached) return JSON.parse(cached);
  } catch {
    // Fail-safe fallback to PostgreSQL if Redis blips
  }

  const rows = await db
    .select({
      role: staffMembers.role,
      isActive: staffMembers.isActive,
      permissions: staffMembers.permissions,
    })
    .from(staffMembers)
    .where(
      and(
        eq(staffMembers.id, staffId),
        eq(staffMembers.merchantId, merchantId),
      ),
    )
    .limit(1);

  if (!rows[0]) return null;

  const authz = {
    isActive: rows[0].isActive,
    role: rows[0].role,
    permissions: resolveEffectivePermissions(rows[0].role, rows[0].permissions),
  };

  try {
    await redisClient.set(
      cacheKey,
      JSON.stringify(authz),
      "EX",
      AUTHZ_CACHE_TTL_SEC,
    );
  } catch {
    // Non-blocking cache write
  }

  return authz;
};

// Require ANY of the Given Permissions (Owner & SaaS Super Admin Always Allowed)
export const requirePermission = (...requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (
        req.userRole === "super_merchant" ||
        req.userRole === "saas_super_admin"
      ) {
        return next();
      }

      if (!req.staffId) {
        return next(
          new AppError("Access denied. Invalid staff session context.", 403),
        );
      }

      const authz = await loadLiveStaffAuthz(req.merchantId, req.staffId);
      if (!authz) {
        return next(new AppError("Your staff account no longer exists.", 401));
      }
      if (!authz.isActive) {
        return next(
          new AppError(
            "Your account has been suspended by store administration. Please contact your store owner or manager.",
            403,
          ),
        );
      }

      req.userRole = authz.role;
      req.userPermissions = authz.permissions;

      const hasAccess = requiredPermissions.some(
        (perm) => authz.permissions[perm] === true,
      );
      if (!hasAccess) {
        return next(
          new AppError(
            "Access denied. You do not have permission to perform this action. Contact your store owner.",
            403,
          ),
        );
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};