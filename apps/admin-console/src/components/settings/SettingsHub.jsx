"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { AppearanceSettingsTab } from "@/components/settings/AppearanceSettingsTab";
import { SubscriptionPlanTab } from "@/components/settings/SubscriptionPlanTab";
import { ActiveSessionsManager } from "@/components/sessions/ActiveSessionsManager";

export function SettingsHub() {
  const { role } = useAuth();
  const { t } = useLocale();
  const isOwner = role === "super_merchant" || role === "saas_super_admin";
  const [tab, setTab] = useState("appearance");

  const tabs = [
    { id: "appearance", label: t("tabAppearance") },
    { id: "devices", label: t("tabDevices") },
    ...(isOwner ? [{ id: "subscription", label: t("tabSubscription") }] : []),
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title={t("settingsTitle")} subtitle={t("settingsSub")} />
      <SegmentedTabs tabs={tabs} activeId={tab} onChange={setTab} />
      {tab === "appearance" && <AppearanceSettingsTab />}
      {tab === "devices" && <ActiveSessionsManager />}
      {tab === "subscription" && isOwner && <SubscriptionPlanTab />}
    </div>
  );
};