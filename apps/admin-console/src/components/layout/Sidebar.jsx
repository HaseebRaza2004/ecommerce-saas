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
        className={`hidden shrink-0 border-e border-line transition-[width] duration-200 lg:block ${collapsed ? "w-18" : "w-60"}`}
      >
        <div className="sticky top-0 h-screen">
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
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
          >
            <div
              aria-hidden="true"
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            />
            <aside className="animate-fade-in relative z-10 h-full w-72 max-w-[85vw] overflow-hidden rounded-e-2xl shadow-2xl">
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