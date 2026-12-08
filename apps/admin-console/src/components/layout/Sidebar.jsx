"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { SidebarContent } from "@/components/layout/SidebarContent";

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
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
        className={`hidden shrink-0 transition-[width] duration-200 md:block ${
          collapsed ? "w-21" : "w-63"
        }`}
      >
        <div className="sticky top-0 h-screen p-3 pe-0">
          <SidebarContent
            isMobile={false}
            collapsed={collapsed}
            onToggleCollapse={onToggleCollapse}
          />
        </div>
      </aside>

      {mobileOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex p-2.5 md:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div
              aria-hidden="true"
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
            />
            <aside className="animate-fade-in relative z-10 h-full w-76 max-w-[88vw]">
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