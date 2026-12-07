"use client";

import { Clock, Globe, Laptop, Smartphone } from "lucide-react";
import { StatusPill } from "@/components/ui/StatusPill";
import { ROLE_LABELS } from "@/config/navigation.registry";

function parseDeviceLabel(ua) {
  const text = String(ua || "");
  if (!text) return "Unknown Browser";
  const browser = /Edg\//.test(text)
    ? "Edge"
    : /Chrome\//.test(text)
      ? "Chrome"
      : /Firefox\//.test(text)
        ? "Firefox"
        : /Safari\//.test(text)
          ? "Safari"
          : "Browser";
  const os = /Windows/.test(text)
    ? "Windows"
    : /Mac OS/.test(text)
      ? "macOS"
      : /Android/.test(text)
        ? "Android"
        : /iPhone|iPad/.test(text)
          ? "iOS"
          : /Linux/.test(text)
            ? "Linux"
            : "Device";
  return `${browser} on ${os}`;
}

function formatDateTime(iso) {
  if (!iso) return "Just now";
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? "Recent" : dt.toLocaleString();
}

export function SessionItemCard({ session }) {
  const rawDevice = session.device || "";
  const isMobile = /android|iphone|ipad|mobile/i.test(rawDevice);
  const Icon = isMobile ? Smartphone : Laptop;

  return (
    <div className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:flex-row sm:items-center sm:justify-between sm:px-5">
      <div className="flex min-w-0 items-center gap-3.5 text-start">
        <div className="flex size-9.5 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-brand">
          <Icon className="size-4" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-medium text-ink">
              {parseDeviceLabel(rawDevice)}
            </p>
            {session.is_current_device && (
              <StatusPill tone="success">Current device</StatusPill>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-muted">
            <span
              className="inline-flex items-center gap-1 tabular-nums"
              dir="ltr"
            >
              <Globe className="size-3 shrink-0" /> {session.ip || "Unknown IP"}
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="size-3 shrink-0" />{" "}
              {formatDateTime(session.lastUsedAt || session.createdAt)}
            </span>
          </div>
        </div>
      </div>

      {session.role && (
        <div className="shrink-0 self-start sm:self-center">
          <StatusPill tone="neutral" dot={false}>
            {ROLE_LABELS[session.role] || session.role}
          </StatusPill>
        </div>
      )}
    </div>
  );
};