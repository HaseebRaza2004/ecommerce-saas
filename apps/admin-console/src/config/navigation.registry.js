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

const ALL = [
  "saas_super_admin",
  "super_merchant",
  "store_manager",
  "cashier",
  "delivery_rider",
];
const OWNERS = ["saas_super_admin", "super_merchant"];
const MANAGERS = ["saas_super_admin", "super_merchant", "store_manager"];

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
        roles: ALL,
        ready: true,
      },
      {
        id: "storefront",
        labelKey: "navStorefront",
        href: "/storefront",
        icon: "Store",
        roles: MANAGERS,
        ready: true,
      },
      {
        id: "kyc",
        labelKey: "navKyc",
        href: "/kyc",
        icon: "ScanFace",
        roles: OWNERS,
        ready: false,
        stepTag: "Step 3B",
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
        roles: MANAGERS,
        ready: false,
        stepTag: "Step 4",
      },
      {
        id: "orders",
        labelKey: "navOrders",
        href: "/orders",
        icon: "ShoppingBag",
        roles: ALL,
        ready: false,
        stepTag: "Step 5",
      },
      {
        id: "payments",
        labelKey: "navPayments",
        href: "/payments",
        icon: "CreditCard",
        roles: OWNERS,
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
        roles: OWNERS,
        ready: true,
      },
      {
        id: "settings",
        labelKey: "navSettings",
        href: "/settings",
        icon: "Settings",
        roles: ALL,
        ready: true,
      },
    ],
  },
]);

export function filterNavByRole(role) {
  const safeRole = role || "super_merchant";
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.roles.includes(safeRole)),
  })).filter((group) => group.items.length > 0);
};