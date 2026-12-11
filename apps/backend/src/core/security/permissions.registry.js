// Central Delegatable Permission Keys & Role Baselines
export const DELEGATABLE_PERMISSIONS = [
  "analytics.view",
  "orders.view",
  "orders.manage",
  "orders.verify_delivery",
  "pos.access",
  "products.manage",
  "promotions.manage",
  "logistics.manage",
  "reviews.manage",
  "storefront.manage",
  "payments.manage",
  "staff.view",
  "staff.create",
  "staff.edit",
  "staff.block",
  "staff.delete",
];

const VALID_PERM_SET = new Set(DELEGATABLE_PERMISSIONS);

export const ROLE_DEFAULT_PERMISSIONS = {
  store_manager: {
    "analytics.view": true,
    "orders.view": true,
    "orders.manage": true,
    "orders.verify_delivery": true,
    "pos.access": true,
    "products.manage": true,
    "promotions.manage": true,
    "logistics.manage": true,
    "reviews.manage": true,
    "storefront.manage": false,
    "payments.manage": false,
    "staff.view": true,
    "staff.create": false,
    "staff.edit": false,
    "staff.block": false,
    "staff.delete": false,
  },
  cashier: {
    "analytics.view": false,
    "orders.view": true,
    "orders.manage": false,
    "orders.verify_delivery": true,
    "pos.access": true,
    "products.manage": false,
    "promotions.manage": false,
    "logistics.manage": false,
    "reviews.manage": false,
    "storefront.manage": false,
    "payments.manage": false,
    "staff.view": false,
    "staff.create": false,
    "staff.edit": false,
    "staff.block": false,
    "staff.delete": false,
  },
  delivery_rider: {
    "analytics.view": false,
    "orders.view": true,
    "orders.manage": false,
    "orders.verify_delivery": true,
    "pos.access": false,
    "products.manage": false,
    "promotions.manage": false,
    "logistics.manage": false,
    "reviews.manage": false,
    "storefront.manage": false,
    "payments.manage": false,
    "staff.view": false,
    "staff.create": false,
    "staff.edit": false,
    "staff.block": false,
    "staff.delete": false,
  },
};

export const FULL_OWNER_PERMISSIONS = Object.fromEntries(
  DELEGATABLE_PERMISSIONS.map((key) => [key, true]),
);

// Strip Unknown Keys & Enforce Strict Boolean Values for Stored Overrides
export const sanitizePermissionOverrides = (rawPermissions) => {
  if (
    !rawPermissions ||
    typeof rawPermissions !== "object" ||
    Array.isArray(rawPermissions)
  ) {
    return {};
  }
  const clean = {};
  for (const [key, val] of Object.entries(rawPermissions)) {
    if (VALID_PERM_SET.has(key) && typeof val === "boolean") {
      clean[key] = val;
    }
  }
  return clean;
};

// Compute Effective Permissions (Owner = All True; Staff = Role Defaults + Owner Overrides)
export const resolveEffectivePermissions = (role, customOverrides = {}) => {
  if (role === "super_merchant" || role === "saas_super_admin") {
    return { ...FULL_OWNER_PERMISSIONS };
  }
  const baseline =
    ROLE_DEFAULT_PERMISSIONS[role] || ROLE_DEFAULT_PERMISSIONS.cashier;
  const safeOverrides = sanitizePermissionOverrides(customOverrides);
  return { ...baseline, ...safeOverrides };
};