"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { KeyRound, QrCode, ShieldCheck, X } from "lucide-react";
import { ordersService } from "@/services/orders.service";
import { useIsClient } from "@/hooks/useIsClient";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

export function DeliveryPinUnlockModal({ order, onClose, onUnlocked }) {
  const isClient = useIsClient();
  const { t } = useLocale();
  const { showToast } = useToast();
  const open = Boolean(order?.id);

  const [mode, setMode] = useState("pin");
  const [secretPin, setSecretPin] = useState("");
  const [qrToken, setQrToken] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape" && !busy) onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);

  const handleClose = () => {
    setSecretPin("");
    setQrToken("");
    setError("");
    onClose?.();
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError("");
    if (mode === "pin" && !/^[0-9]{6}$/.test(secretPin.trim())) {
      setError("Enter the exact 6-digit customer delivery PIN.");
      return;
    }
    if (mode === "qr" && qrToken.trim().length < 6) {
      setError("Enter or scan a valid delivery QR token.");
      return;
    }

    setBusy(true);
    try {
      const payload =
        mode === "pin"
          ? { secretPin: secretPin.trim() }
          : { qrToken: qrToken.trim() };
      await ordersService.verifyDelivery(order.id, payload);
      showToast({
        title: t("ordPinUnlocked"),
        message: `${order.orderNumber || "Order"} verified & marked delivered.`,
        tone: "success",
      });
      handleClose();
      onUnlocked?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!isClient) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      inert={!open}
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-opacity duration-200 ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
    >
      <div
        aria-hidden="true"
        onClick={() => !busy && handleClose()}
        className="fixed inset-0 bg-black/50 backdrop-blur-[3px]"
      />
      <div
        className={`relative z-10 w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-5 text-start shadow-2xl transition-all duration-220 ease-[cubic-bezier(0.16,1,0.3,1)] ${open ? "translate-y-0 scale-100 opacity-100" : "translate-y-2 scale-95 opacity-0"}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-ink">
                {t("ordUnlockTitle")}
              </h3>
              <p className="mt-0.5 font-mono text-xs text-muted" dir="ltr">
                {order?.orderNumber || ""}
              </p>
            </div>
          </div>
          <Button
            variant="plain"
            size="iconSm"
            disabled={busy}
            onClick={handleClose}
            aria-label="Close"
          >
            <X className="size-4" />
          </Button>
        </div>

        <SegmentedTabs
          activeId={mode}
          onChange={(next) => {
            setMode(next);
            setError("");
          }}
          tabs={[
            { id: "pin", label: t("ordPinTab") },
            { id: "qr", label: t("ordQrTab") },
          ]}
        />

        <form
          onSubmit={handleVerify}
          className="space-y-4"
          autoComplete="off"
          noValidate
        >
          {error && <Alert tone="error" message={error} />}
          {mode === "pin" ? (
            <Input
              label={t("ordPinLabel")}
              icon={KeyRound}
              forceLtr
              inputMode="numeric"
              maxLength={6}
              placeholder="482910"
              value={secretPin}
              onChange={(e) => setSecretPin(e.target.value.replace(/\D/g, ""))}
            />
          ) : (
            <Input
              label={t("ordQrLabel")}
              icon={QrCode}
              forceLtr
              placeholder="DQR-..."
              value={qrToken}
              onChange={(e) => setQrToken(e.target.value)}
            />
          )}
          <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
            <Button
              variant="secondary"
              size="sm"
              disabled={busy}
              onClick={handleClose}
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={busy}
              className="rounded-full px-4"
            >
              {t("ordUnlockSubmit")}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
};