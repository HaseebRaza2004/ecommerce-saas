"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  LayoutDashboard,
  LogOut,
  Package,
  PanelLeft,
  ScanFace,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  X,
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand.config";
import { filterNavByRole, ROLE_LABELS } from "@/config/navigation.registry";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";
import { ThemeLocaleControls } from "@/components/ui/ThemeLocaleControls";

const ICONS = {
  LayoutDashboard,
  ScanFace,
  Package,
  ShoppingBag,
  CreditCard,
  Store,
  ShieldCheck,
  Users,
};

export function SidebarContent({
  isMobile,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { role, user, logout } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const groups = filterNavByRole(role);

  const isCompact = !isMobile && collapsed;
  const storeLabel = user?.storeName || user?.store_name || t("consoleBadge");
  const emailLabel = user?.email || "Merchant";
  const initials = emailLabel.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await logout();
    showToast({
      title: t("logout"),
      message: "Signed out safely.",
      tone: "info",
    });
    router.replace("/login");
  };

  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-sidebar text-sidebar-ink shadow-xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -inset-s-16 size-56 rounded-full bg-brand/30 blur-3xl"
      />

      <div
        className={`relative z-10 flex shrink-0 border-b border-white/8 ${isCompact ? "flex-col items-center gap-2.5 py-3.5" : "items-center justify-between px-4 py-3.5"}`}
      >
        <Link
          href="/dashboard"
          onClick={isMobile ? onCloseMobile : undefined}
          className="flex min-w-0 items-center gap-2.5"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-bold text-brand-ink shadow-sm">
            C
          </span>
          {!isCompact && (
            <div className="min-w-0 text-start">
              <p className="truncate text-sm font-semibold tracking-tight">
                {BRAND_CONFIG.name}
              </p>
              <p className="truncate text-[11px] text-sidebar-muted">
                {storeLabel}
              </p>
            </div>
          )}
        </Link>

        {isMobile ? (
          <Button
            variant="sidebarPlain"
            size="iconSm"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
          >
            <X className="size-4" />
          </Button>
        ) : (
          <Button
            variant="sidebarPlain"
            size="iconSm"
            onClick={onToggleCollapse}
            title={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={isCompact ? "Expand sidebar" : "Collapse sidebar"}
            className="size-8 rounded-xl bg-white/8 text-sidebar-ink hover:bg-white/14"
          >
            <PanelLeft className="size-4" />
          </Button>
        )}
      </div>

      {isMobile && (
        <div className="relative z-10 grid grid-cols-3 gap-2 border-b border-white/8 px-3 py-3">
          {[
            {
              label: t("dashboard"),
              href: "/dashboard",
              Icon: LayoutDashboard,
            },
            { label: "Storefront", href: "/storefront", Icon: Store },
            {
              label: t("devices"),
              href: "/security/sessions",
              Icon: ShieldCheck,
            },
          ].map((tile) => (
            <Link
              key={tile.href}
              href={tile.href}
              onClick={onCloseMobile}
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/8 bg-white/6 px-2 py-2.5 text-[11px] font-medium text-sidebar-ink transition-colors hover:bg-white/12"
            >
              <tile.Icon className="size-4 text-accent" />
              <span className="truncate">{tile.label}</span>
            </Link>
          ))}
        </div>
      )}

      <nav
        className={`relative z-10 flex-1 space-y-4 overflow-y-auto py-3.5 ${isCompact ? "px-2" : "px-3"}`}
      >
        {groups.map((group) => (
          <div key={group.id} className="space-y-1">
            {!isCompact && (
              <p className="px-2.5 pb-1 text-start text-[10px] font-semibold tracking-[0.09em] uppercase text-sidebar-muted/75">
                {group.label}
              </p>
            )}
            {group.items.map((item) => {
              const Icon = ICONS[item.icon] || LayoutDashboard;
              const active = pathname === item.href;
              const cls = `flex items-center rounded-2xl border text-xs font-medium transition-all ${
                isCompact
                  ? "mx-auto size-10 justify-center p-0"
                  : "gap-2.5 px-3 py-2.5"
              } ${
                active
                  ? "border-white/14 bg-white/14 text-white shadow-2xs"
                  : item.ready
                    ? "border-transparent text-sidebar-ink/80 hover:bg-white/8 hover:text-white"
                    : "cursor-not-allowed border-transparent text-sidebar-muted/45"
              }`;

              return item.ready ? (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={isMobile ? onCloseMobile : undefined}
                  title={isCompact ? item.label : undefined}
                  className={cls}
                >
                  <Icon
                    className={`size-4 shrink-0 ${active ? "text-accent" : ""}`}
                  />
                  {!isCompact && <span className="truncate">{item.label}</span>}
                </Link>
              ) : (
                <div
                  key={item.id}
                  title={
                    isCompact ? `${item.label} (${item.stepTag})` : undefined
                  }
                  className={cls}
                >
                  <Icon className="size-4 shrink-0" />
                  {!isCompact && (
                    <>
                      <span className="flex-1 truncate text-start">
                        {item.label}
                      </span>
                      <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px]">
                        {item.stepTag}
                      </span>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="relative z-10 shrink-0 space-y-2.5 border-t border-white/8 p-2.5">
        {isMobile && <ThemeLocaleControls compact />}
        <div
          className={`flex items-center gap-2 rounded-2xl border border-white/8 bg-white/6 p-2 ${isCompact ? "flex-col justify-center gap-2 py-2.5" : ""}`}
        >
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-brand/35 text-xs font-semibold text-white">
            {initials}
          </div>
          {!isCompact && (
            <div className="min-w-0 flex-1 text-start">
              <p className="truncate text-xs font-medium text-white" dir="ltr">
                {emailLabel}
              </p>
              <p className="truncate text-[11px] text-accent">
                {ROLE_LABELS[role] || "Store Owner"}
              </p>
            </div>
          )}
          <Button
            variant="sidebarPlain"
            size="iconSm"
            onClick={handleLogout}
            aria-label={t("logout")}
            title={t("logout")}
            className="shrink-0 hover:text-danger"
          >
            <LogOut className="size-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};