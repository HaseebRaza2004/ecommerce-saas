"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  CornerDownLeft,
  LayoutDashboard,
  Package,
  ScanFace,
  Search,
  Settings,
  Store,
  Users,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SearchResultRow } from "@/components/layout/SearchResultRow";

function CommandSearchDialog({ onClose }) {
  const router = useRouter();
  const { isOwner, can } = useAuth();
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);

  const items = useMemo(
    () =>
      [
        {
          id: "dash",
          section: "top",
          code: "DB",
          label: t("navDashboard"),
          meta: t("workspaceSub"),
          href: "/dashboard",
          icon: LayoutDashboard,
          allow: true,
        },
        {
          id: "cat",
          section: "top",
          code: "PR",
          label: t("navCatalog"),
          meta: t("catHubSub"),
          href: "/products",
          icon: Package,
          allow: can("products.manage", "promotions.manage"),
        },
        {
          id: "sf",
          section: "top",
          code: "SF",
          label: t("navStorefront"),
          meta: t("sfSub"),
          href: "/storefront",
          icon: Store,
          allow: can("storefront.manage"),
        },
        {
          id: "kyc",
          section: "top",
          code: "KY",
          label: t("navKyc"),
          meta: t("kycPageSub"),
          href: "/kyc",
          icon: ScanFace,
          allow: isOwner,
        },
        {
          id: "staff",
          section: "top",
          code: "ST",
          label: t("navStaff"),
          meta: t("staffSub"),
          href: "/staff",
          icon: Users,
          allow: can("staff.view"),
        },
        {
          id: "set",
          section: "goto",
          label: t("navSettings"),
          meta: t("settingsSub"),
          href: "/settings",
          icon: Settings,
          allow: true,
        },
      ].filter((item) => item.allow),
    [t, can, isOwner],
  );

  const q = query.trim().toLowerCase();
  const { topItems, gotoItems, flatList } = useMemo(() => {
    const matched = items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.meta.toLowerCase().includes(q),
    );
    const top = matched.filter((i) => i.section === "top");
    const go = matched.filter((i) => i.section === "goto");
    return { topItems: top, gotoItems: go, flatList: [...top, ...go] };
  }, [items, q]);

  const safeIdx =
    flatList.length > 0 ? Math.min(activeIdx, flatList.length - 1) : 0;
  const selectItem = (href) => {
    router.push(href);
    onClose(false);
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose(false);
      } else if (e.key === "ArrowDown" && flatList.length > 0) {
        e.preventDefault();
        setActiveIdx((p) => (p + 1) % flatList.length);
      } else if (e.key === "ArrowUp" && flatList.length > 0) {
        e.preventDefault();
        setActiveIdx((p) => (p - 1 + flatList.length) % flatList.length);
      } else if (e.key === "Enter" && flatList[safeIdx]) {
        e.preventDefault();
        router.push(flatList[safeIdx].href);
        onClose(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [flatList, safeIdx, router, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-20"
      role="dialog"
      aria-modal="true"
    >
      <div
        aria-hidden="true"
        onClick={() => onClose(false)}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />
      <div className="animate-fade-in relative z-10 flex max-h-[75vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Search className="size-4 shrink-0 text-muted" />
          <Input
            variant="ghost"
            autoFocus
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            placeholder={t("quickSearch")}
          />
          <Button
            variant="secondary"
            size="xs"
            onClick={() => onClose(false)}
            className="h-6.5 shrink-0 px-2 font-mono text-[11px] text-muted"
          >
            esc
          </Button>
        </div>
        <div className="flex-1 space-y-3 overflow-y-auto p-2.5 text-start">
          {flatList.length === 0 ? (
            <p className="py-8 text-center text-xs text-muted">—</p>
          ) : (
            <>
              <div className="space-y-1">
                {topItems.map((item) => {
                  const idx = flatList.indexOf(item);
                  return (
                    <SearchResultRow
                      key={item.id}
                      item={item}
                      active={idx === safeIdx}
                      onHover={() => setActiveIdx(idx)}
                      onSelect={selectItem}
                    />
                  );
                })}
              </div>
              {gotoItems.length > 0 && (
                <div className="space-y-1 pt-1">
                  <p className="px-3 pb-1 text-[10px] font-semibold tracking-wider uppercase text-muted">
                    {t("goTo")}
                  </p>
                  {gotoItems.map((item) => {
                    const idx = flatList.indexOf(item);
                    return (
                      <SearchResultRow
                        key={item.id}
                        item={item}
                        active={idx === safeIdx}
                        onHover={() => setActiveIdx(idx)}
                        onSelect={selectItem}
                      />
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
        <footer className="flex flex-wrap items-center gap-4 border-t border-line bg-surface-subtle/60 px-4 py-2.5 text-[11px] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px]">
              ↑↓
            </kbd>
            {t("move")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="inline-flex items-center rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px]">
              <CornerDownLeft className="size-2.5" />
            </kbd>
            {t("open")}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px]">
              esc
            </kbd>
            {t("close")}
          </span>
        </footer>
      </div>
    </div>,
    document.body,
  );
}

export function CommandSearchModal({ open, onClose }) {
  useEffect(() => {
    const onShortcut = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onClose("toggle");
      }
    };
    window.addEventListener("keydown", onShortcut);
    return () => window.removeEventListener("keydown", onShortcut);
  }, [onClose]);

  return open ? <CommandSearchDialog onClose={onClose} /> : null;
};