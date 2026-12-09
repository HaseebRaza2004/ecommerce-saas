"use client";

import { Mail, Phone, Trash2 } from "lucide-react";
import { ROLE_LABEL_KEYS } from "@/config/navigation.registry";
import { useLocale } from "@/context/LocaleContext";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";

export function StaffRow({ member, onDelete }) {
  const { t } = useLocale();
  const initials = String(member.name || member.email || "ST")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:px-5">
      <div className="flex min-w-0 flex-1 items-center gap-3 text-start">
        <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-xs font-semibold text-brand">
          {initials}
        </div>
        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <p className="truncate text-sm font-medium text-ink">
              {member.name}
            </p>
            <StatusPill tone="brand" dot={false}>
              {t(ROLE_LABEL_KEYS[member.role] || "roleManager")}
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

      <Button
        variant="plain"
        size="iconSm"
        onClick={() => onDelete(member)}
        aria-label="Remove staff"
        className="shrink-0 hover:text-danger"
      >
        <Trash2 className="size-4" />
      </Button>
    </div>
  );
};