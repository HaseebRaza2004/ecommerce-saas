"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useIsClient } from "@/hooks/useIsClient";
import { SidebarContent } from "@/components/layout/SidebarContent";

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const isClient = useIsClient();

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <aside
        className={`hidden shrink-0 transition-[width] duration-250 ease-out md:block ${collapsed ? "w-[84px]" : "w-[252px]"}`}
      >
        <div className="sticky top-0 h-screen p-3 pe-0">
          <SidebarContent
            isMobile={false}
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
          />
        </div>
      </aside>

      {isClient &&
        createPortal(
          <div
            role="dialog"
            aria-modal={mobileOpen}
            aria-hidden={!mobileOpen}
            inert={!mobileOpen}
            className={`fixed inset-0 z-50 flex p-2.5 transition-opacity duration-250 md:hidden ${
              mobileOpen
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
          >
            <div
              aria-hidden="true"
              onClick={onCloseMobile}
              className={`fixed inset-0 bg-black/50 backdrop-blur-[3px] transition-opacity duration-250 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
            />
            <aside
              className={`relative z-10 h-full w-76 max-w-[88vw] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                mobileOpen
                  ? "translate-x-0"
                  : "-translate-x-full rtl:translate-x-full"
              }`}
            >
              <SidebarContent
                isMobile
                collapsed={false}
                onCloseMobile={onCloseMobile}
              />
            </aside>
          </div>,
          document.body,
        )}
    </>
  );
};