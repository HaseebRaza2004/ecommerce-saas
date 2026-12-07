"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { authService } from "@/services/auth.service";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Card } from "@/components/ui/Card";
import { Skeleton } from "@/components/ui/Skeleton";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { SessionItemCard } from "@/components/sessions/SessionItemCard";

export function ActiveSessionsManager() {
  const { logout, logoutAll } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const router = useRouter();
  const [sessions, setSessions] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [panicOpen, setPanicOpen] = useState(false);
  const [actionBusy, setActionBusy] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    authService
      .getSessions(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        setSessions(Array.isArray(data) ? data : data?.sessions || []);
        setError("");
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await authService.getSessions();
      setSessions(Array.isArray(data) ? data : data?.sessions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutCurrent = async () => {
    setActionBusy("current");
    try {
      await logout();
      showToast({
        title: t("logout"),
        message: "Current device session terminated.",
        tone: "info",
      });
      router.replace("/login");
    } catch (err) {
      setError(err.message);
      setActionBusy("");
    }
  };

  const handlePanicLogoutAll = async () => {
    setActionBusy("all");
    try {
      const res = await logoutAll();
      setPanicOpen(false);
      showToast({
        title: "All Devices Revoked",
        message: `${res?.revokedDevicesCount ?? sessions.length} session(s) revoked.`,
        tone: "warning",
      });
      router.replace("/login");
    } catch (err) {
      setError(err.message);
      setActionBusy("");
    }
  };

  const visibleSessions =
    filter === "current"
      ? sessions.filter((s) => s.is_current_device)
      : sessions;

  const tabs = [
    { id: "all", label: "All devices", count: sessions.length },
    {
      id: "current",
      label: "This device",
      count: sessions.filter((s) => s.is_current_device).length,
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs tabs={tabs} activeId={filter} onChange={setFilter} />
        <Button
          variant="secondary"
          size="sm"
          onClick={handleRefresh}
          disabled={loading}
          className="rounded-full"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>{t("refresh")}</span>
        </Button>
      </div>

      {error && <Alert tone="error" message={error} />}

      <Card padded={false} className="overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : visibleSessions.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">
            No matching active sessions found.
          </p>
        ) : (
          <div className="divide-y divide-line/70">
            {visibleSessions.map((item) => (
              <SessionItemCard
                key={item.sessionId || `${item.ip}-${item.createdAt}`}
                session={item}
              />
            ))}
          </div>
        )}

        <div className="flex flex-col gap-2.5 border-t border-line bg-surface-subtle/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <Button
            variant="secondary"
            size="sm"
            loading={actionBusy === "current"}
            onClick={handleLogoutCurrent}
            className="rounded-full"
          >
            <LogOut className="size-3.5" />
            <span>{t("logoutThisDevice")}</span>
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setPanicOpen(true)}
            className="rounded-full"
          >
            <ShieldAlert className="size-3.5" />
            <span>{t("panicLogoutAll")}</span>
          </Button>
        </div>
      </Card>

      <ConfirmModal
        open={panicOpen}
        onClose={() => setPanicOpen(false)}
        onConfirm={handlePanicLogoutAll}
        title={t("panicModalTitle")}
        description={t("panicModalDesc")}
        confirmLabel={t("panicConfirm")}
        cancelLabel={t("cancel")}
        loading={actionBusy === "all"}
      />
    </div>
  );
};