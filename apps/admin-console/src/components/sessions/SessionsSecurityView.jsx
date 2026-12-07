"use client";

import { useLocale } from "@/context/LocaleContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { ActiveSessionsManager } from "@/components/sessions/ActiveSessionsManager";

export function SessionsSecurityView() {
  const { t } = useLocale();

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title={t("sessionsTitle")} subtitle={t("sessionsSub")} />
      <ActiveSessionsManager />
    </div>
  );
};