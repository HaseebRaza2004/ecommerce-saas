"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw } from "lucide-react";
import { staffService } from "@/services/staff.service";
import { useAuth } from "@/context/AuthContext";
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
import { StaffFormDrawer } from "@/components/staff/StaffFormDrawer";

export function StaffManager() {
  const { isOwner, can } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();

  const [staff, setStaff] = useState([]);
  const [roleDefaultsMap, setRoleDefaultsMap] = useState({});
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [drawerState, setDrawerState] = useState({ open: false, member: null });
  const [targetBlock, setTargetBlock] = useState(null);
  const [targetDelete, setTargetDelete] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      staffService.list(controller.signal),
      isOwner
        ? staffService
            .getPermissionsCatalog(controller.signal)
            .catch(() => null)
        : Promise.resolve(null),
    ])
      .then(([listData, catalog]) => {
        if (controller.signal.aborted) return;
        setStaff(Array.isArray(listData) ? listData : listData?.staff || []);
        if (catalog?.role_defaults) setRoleDefaultsMap(catalog.role_defaults);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [isOwner]);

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

  const handleConfirmBlock = async () => {
    if (!targetBlock) return;
    const nextActive = targetBlock.isActive === false;
    setActionBusy(true);
    try {
      const res = await staffService.updateStatus(targetBlock.id, nextActive);
      setStaff((prev) =>
        prev.map((m) =>
          m.id === targetBlock.id ? { ...m, isActive: nextActive } : m,
        ),
      );
      setTargetBlock(null);
      showToast({
        title: nextActive ? t("staffUnblockBtn") : t("staffBlockBtn"),
        message: nextActive
          ? "Portal access restored."
          : `Blocked (${res?.revoked_devices_count ?? 0} device session(s) killed).`,
        tone: nextActive ? "success" : "warning",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setActionBusy(true);
    try {
      await staffService.remove(targetDelete.id);
      setStaff((prev) => prev.filter((item) => item.id !== targetDelete.id));
      setTargetDelete(null);
      showToast({
        title: t("staffRevokeConfirm"),
        message: "Staff account and sessions removed.",
        tone: "warning",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setActionBusy(false);
    }
  };

  const visible =
    filter === "all"
      ? staff
      : filter === "blocked"
        ? staff.filter((m) => m.isActive === false)
        : staff.filter((m) => m.role === filter);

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
    {
      id: "blocked",
      label: t("statusBlocked"),
      count: staff.filter((m) => m.isActive === false).length,
    },
  ];

  const isBlocking = targetBlock?.isActive !== false;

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
            {can("staff.create") && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => setDrawerState({ open: true, member: null })}
                className="rounded-full px-4"
              >
                <Plus className="size-3.5" />
                <span>{t("staffAddBtn")}</span>
              </Button>
            )}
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
                onEdit={(m) => setDrawerState({ open: true, member: m })}
                onToggleBlock={setTargetBlock}
                onDelete={setTargetDelete}
              />
            ))}
          </div>
        )}
      </Card>

      <StaffFormDrawer
        open={drawerState.open}
        member={drawerState.member}
        roleDefaultsMap={roleDefaultsMap}
        onClose={() => setDrawerState({ open: false, member: null })}
        onSaved={reload}
      />

      <ConfirmModal
        open={Boolean(targetBlock)}
        onClose={() => setTargetBlock(null)}
        onConfirm={handleConfirmBlock}
        tone={isBlocking ? "danger" : "warning"}
        title={isBlocking ? t("staffBlockTitle") : t("staffUnblockTitle")}
        description={isBlocking ? t("staffBlockDesc") : t("staffUnblockDesc")}
        confirmLabel={isBlocking ? t("staffBlockBtn") : t("staffUnblockBtn")}
        cancelLabel={t("cancel")}
        loading={actionBusy}
      />

      <ConfirmModal
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("staffRevokeTitle")}
        description={t("staffRevokeDesc")}
        confirmLabel={t("staffRevokeConfirm")}
        cancelLabel={t("cancel")}
        loading={actionBusy}
      />
    </div>
  );
};