"use client";

import { Ban, CheckCircle2, Mail, Pencil, Phone, Trash2 } from "lucide-react";
import { ROLE_LABEL_KEYS } from "@/config/navigation.registry";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

export function StaffRow({ member, onEdit, onToggleBlock, onDelete }) {
  const { user, isOwner, can } = useAuth();
  const { t } = useLocale();

  const initials = String(member.name || member.email || "ST")
    .slice(0, 2)
    .toUpperCase();
  const isActive = member.isActive !== false;
  const isSelf = Boolean(user?.staff_id && user.staff_id === member.id);
  const protectedTarget = !isOwner && member.role === "store_manager";

  const canEdit = can("staff.edit") && !isSelf && !protectedTarget;
  const canBlock = can("staff.block") && !isSelf && !protectedTarget;
  const canDelete = can("staff.delete") && !isSelf && !protectedTarget;

  return (
    <div className="flex items-center justify-between gap-2.5 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-3 text-start">
        <div
          className={`flex size-9.5 shrink-0 items-center justify-center rounded-xl text-xs font-semibold ${isActive ? "bg-brand-soft text-brand" : "bg-danger-soft text-danger"}`}
        >
          {initials}
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="truncate text-sm font-medium text-ink">
              {member.name}
            </p>
            <StatusPill tone="brand" dot={false}>
              {t(ROLE_LABEL_KEYS[member.role] || "roleManager")}
            </StatusPill>
            <StatusPill tone={isActive ? "success" : "danger"}>
              {isActive ? t("statusActive") : t("statusBlocked")}
            </StatusPill>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted">
            <span
              className="inline-flex max-w-full items-center gap-1 truncate"
              dir="ltr"
            >
              <Mail className="size-3 shrink-0" />
              <span className="truncate">{member.email}</span>
            </span>
            {member.phone && (
              <span
                className="inline-flex items-center gap-1 tabular-nums"
                dir="ltr"
              >
                <Phone className="size-3 shrink-0" /> {member.phone}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {canEdit && (
          <Button
            variant="plain"
            size="iconSm"
            onClick={() => onEdit(member)}
            title={t("staffEditTitle")}
            aria-label={t("staffEditTitle")}
            className="hover:text-brand"
          >
            <Pencil className="size-4" />
          </Button>
        )}
        {canBlock && (
          <Button
            variant="plain"
            size="iconSm"
            onClick={() => onToggleBlock(member)}
            title={isActive ? t("staffBlockBtn") : t("staffUnblockBtn")}
            aria-label={isActive ? t("staffBlockBtn") : t("staffUnblockBtn")}
            className={
              isActive ? "hover:text-warning" : "text-success hover:text-brand"
            }
          >
            {isActive ? (
              <Ban className="size-4" />
            ) : (
              <CheckCircle2 className="size-4" />
            )}
          </Button>
        )}
        {canDelete && (
          <Button
            variant="plain"
            size="iconSm"
            onClick={() => onDelete(member)}
            title={t("staffRevokeConfirm")}
            aria-label={t("staffRevokeConfirm")}
            className="hover:text-danger"
          >
            <Trash2 className="size-4" />
          </Button>
        )}
      </div>
    </div>
  );
};