"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { staffService } from "@/services/staff.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { StaffRow } from "@/components/staff/StaffRow";
import { AddStaffDrawer } from "@/components/staff/AddStaffDrawer";

export function StaffManager() {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [staff, setStaff] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    staffService
      .list(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted)
          setStaff(Array.isArray(data) ? data : data?.staff || []);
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

  const reload = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await staffService.list();
      setStaff(Array.isArray(data) ? data : data?.staff || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await staffService.remove(targetDelete.id);
      setStaff((prev) => prev.filter((item) => item.id !== targetDelete.id));
      setTargetDelete(null);
      showToast({
        title: t("staffRevokeConfirm"),
        message: "Staff account and active sessions revoked.",
        tone: "warning",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  };

  const visible =
    filter === "all" ? staff : staff.filter((m) => m.role === filter);
  const tabs = [
    { id: "all", label: t("staffAllTab"), count: staff.length },
    {
      id: "store_manager",
      label: t("roleManager"),
      count: staff.filter((m) => m.role === "store_manager").length,
    },
    {
      id: "cashier",
      label: t("roleCashier"),
      count: staff.filter((m) => m.role === "cashier").length,
    },
    {
      id: "delivery_rider",
      label: t("roleRider"),
      count: staff.filter((m) => m.role === "delivery_rider").length,
    },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={t("staffTitle")}
        subtitle={t("staffSub")}
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={reload}
              disabled={loading}
              className="rounded-full"
            >
              <RefreshCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span>{t("refresh")}</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setDrawerOpen(true)}
              className="rounded-full px-4"
            >
              <Plus className="size-3.5" />
              <span>{t("staffAddBtn")}</span>
            </Button>
          </>
        }
      />

      <SegmentedTabs tabs={tabs} activeId={filter} onChange={setFilter} />
      {error && <Alert tone="error" message={error} />}

      <Card padded={false} className="overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">
            <Skeleton className="h-14 w-full rounded-xl" />
            <Skeleton className="h-14 w-full rounded-xl" />
          </div>
        ) : visible.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">
            {t("staffEmpty")}
          </p>
        ) : (
          <div className="divide-y divide-line/70">
            {visible.map((member) => (
              <StaffRow
                key={member.id}
                member={member}
                onDelete={setTargetDelete}
              />
            ))}
          </div>
        )}
      </Card>

      <AddStaffDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onCreated={reload}
      />
      <ConfirmModal
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("staffRevokeTitle")}
        description={t("staffRevokeDesc")}
        confirmLabel={t("staffRevokeConfirm")}
        cancelLabel={t("cancel")}
        loading={deleting}
      />
    </div>
  );
};