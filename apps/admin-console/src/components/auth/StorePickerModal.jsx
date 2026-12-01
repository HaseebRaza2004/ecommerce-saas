"use client";

import { useState } from "react";
import { ArrowRight, Store, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { ROLE_LABELS } from "@/config/navigation.registry";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Alert } from "@/components/ui/Alert";

export function StorePickerModal({ selection, onClose, onSuccess }) {
  const { selectStore } = useAuth();
  const { t } = useLocale();
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  if (!selection?.requires_store_selection) return null;
  const stores = Array.isArray(selection.stores) ? selection.stores : [];

  const handleChoose = async (merchantId) => {
    setError("");
    setBusyId(merchantId);
    try {
      await selectStore({
        selectionToken: selection.selection_token,
        merchantId,
      });
      onSuccess?.();
    } catch (err) {
      setError(err.message);
      setBusyId("");
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div
        aria-hidden="true"
        onClick={() => !busyId && onClose?.()}
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      />
      <div className="animate-fade-in relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-5 text-start shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-ink">
              {t("chooseStoreTitle")}
            </h3>
            <p className="mt-1 text-xs text-muted">{t("chooseStoreSub")}</p>
          </div>
          <Button
            variant="ghost"
            size="iconSm"
            disabled={Boolean(busyId)}
            onClick={onClose}
            aria-label="Close"
          >
            <X className="size-4" />
          </Button>
        </div>

        {error && <Alert tone="error" message={error} />}

        <div className="max-h-72 space-y-2 overflow-y-auto">
          {stores.map((store) => (
            <Button
              key={store.merchant_id}
              variant="secondary"
              loading={busyId === store.merchant_id}
              disabled={Boolean(busyId) && busyId !== store.merchant_id}
              onClick={() => handleChoose(store.merchant_id)}
              className="h-auto w-full justify-between rounded-xl px-3.5 py-3 text-start"
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                  <Store className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {store.store_name}
                  </span>
                  <span
                    className="block truncate text-xs font-normal text-muted"
                    dir="ltr"
                  >
                    {store.domain_url}
                  </span>
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <Badge tone="brand">
                  {ROLE_LABELS[store.role] || store.role}
                </Badge>
                <ArrowRight className="size-4 text-muted rtl:rotate-180" />
              </span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}