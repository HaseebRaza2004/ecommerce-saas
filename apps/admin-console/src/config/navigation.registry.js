export const ROLE_LABELS = Object.freeze({
  saas_super_admin: "SaaS Super Admin",
  super_merchant: "Store Owner",
  store_manager: "Store Manager",
  cashier: "Cashier",
  delivery_rider: "Delivery Rider",
});

const ALL_ROLES = [
  "saas_super_admin",
  "super_merchant",
  "store_manager",
  "cashier",
  "delivery_rider",
];
const OWNER_ROLES = ["saas_super_admin", "super_merchant"];
const MANAGER_ROLES = ["saas_super_admin", "super_merchant", "store_manager"];

export const NAV_GROUPS = Object.freeze([
  {
    id: "overview",
    label: "Command Center",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        href: "/dashboard",
        icon: "LayoutDashboard",
        roles: ALL_ROLES,
        ready: true,
      },
      {
        id: "kyc",
        label: "Biometric KYC",
        href: "/kyc",
        icon: "ScanFace",
        roles: OWNER_ROLES,
        ready: false,
        stepTag: "Step 2",
      },
    ],
  },
  {
    id: "commerce",
    label: "Commerce",
    items: [
      {
        id: "catalog",
        label: "Categories & Products",
        href: "/products",
        icon: "Package",
        roles: MANAGER_ROLES,
        ready: false,
        stepTag: "Step 3",
      },
      {
        id: "orders",
        label: "Orders & PIN Unlock",
        href: "/orders",
        icon: "ShoppingBag",
        roles: ALL_ROLES,
        ready: false,
        stepTag: "Step 4",
      },
      {
        id: "payments",
        label: "Logistics & Payments",
        href: "/payments",
        icon: "CreditCard",
        roles: OWNER_ROLES,
        ready: false,
        stepTag: "Step 4",
      },
      {
        id: "storefront",
        label: "Storefront & Policies",
        href: "/storefront",
        icon: "Store",
        roles: MANAGER_ROLES,
        ready: false,
        stepTag: "Step 5",
      },
    ],
  },
  {
    id: "security",
    label: "Security & Access",
    items: [
      {
        id: "sessions",
        label: "Active Devices",
        href: "/security/sessions",
        icon: "ShieldCheck",
        roles: ALL_ROLES,
        ready: true,
      },
      {
        id: "staff",
        label: "Staff & Roles",
        href: "/staff",
        icon: "Users",
        roles: OWNER_ROLES,
        ready: false,
        stepTag: "Step 2",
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