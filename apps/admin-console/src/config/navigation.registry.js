export const ROLE_LABEL_KEYS = Object.freeze({
  saas_super_admin: "roleSaasAdmin",
  super_merchant: "roleOwner",
  store_manager: "roleManager",
  cashier: "roleCashier",
  delivery_rider: "roleRider",
});

export const ROLE_LABELS = Object.freeze({
  saas_super_admin: "SaaS Super Admin",
  super_merchant: "Store Owner",
  store_manager: "Store Manager",
  cashier: "Cashier",
  delivery_rider: "Delivery Rider",
});

export const NAV_GROUPS = Object.freeze([
  {
    id: "overview",
    labelKey: "navGroupOverview",
    items: [
      {
        id: "dashboard",
        labelKey: "navDashboard",
        href: "/dashboard",
        icon: "LayoutDashboard",
        ready: true,
      },
      {
        id: "storefront",
        labelKey: "navStorefront",
        href: "/storefront",
        icon: "Store",
        permissions: ["storefront.manage"],
        ready: true,
      },
      {
        id: "kyc",
        labelKey: "navKyc",
        href: "/kyc",
        icon: "ScanFace",
        ownerOnly: true,
        ready: true,
      },
    ],
  },
  {
    id: "commerce",
    labelKey: "navGroupCommerce",
    items: [
      {
        id: "catalog",
        labelKey: "navCatalog",
        href: "/products",
        icon: "Package",
        permissions: ["products.manage", "promotions.manage"],
        ready: true,
      },
      {
        id: "orders",
        labelKey: "navOrders",
        href: "/orders",
        icon: "ShoppingBag",
        permissions: ["orders.view", "orders.verify_delivery"],
        ready: false,
        stepTag: "Step 5",
      },
      {
        id: "payments",
        labelKey: "navPayments",
        href: "/payments",
        icon: "CreditCard",
        permissions: ["logistics.manage", "payments.manage"],
        ready: false,
        stepTag: "Step 5",
      },
    ],
  },
  {
    id: "security",
    labelKey: "navGroupSecurity",
    items: [
      {
        id: "staff",
        labelKey: "navStaff",
        href: "/staff",
        icon: "Users",
        permissions: ["staff.view"],
        ready: true,
      },
      {
        id: "settings",
        labelKey: "navSettings",
        href: "/settings",
        icon: "Settings",
        ready: true,
      },
    ],
  },
]);

export function filterNavByAccess({ isOwner, can }) {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.ownerOnly) return Boolean(isOwner);
      if (Array.isArray(item.permissions) && item.permissions.length > 0) {
        return typeof can === "function" ? can(...item.permissions) : false;
      }
      return true;
    }),
  })).filter((group) => group.items.length > 0);
};