"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { CommandSearchModal } from "@/components/layout/CommandSearchModal";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

export function DashboardShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const handleSearchState = (next) => {
    setSearchOpen((prev) => (next === "toggle" ? !prev : Boolean(next)));
  };

  return (
    <div className="console-canvas flex min-h-screen w-full">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-20 sm:p-6 md:pb-8">
          {children}
        </main>
      </div>

      <MobileBottomNav
        onOpenSearch={() => setSearchOpen(true)}
        onOpenMenu={() => setMobileOpen(true)}
      />
      <CommandSearchModal open={searchOpen} onClose={handleSearchState} />
    </div>
  );
};