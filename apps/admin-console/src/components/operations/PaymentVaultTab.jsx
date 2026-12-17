"use client";

import { useState } from "react";
import {
  Building2,
  CreditCard,
  KeyRound,
  Landmark,
  Lock,
  Save,
  Smartphone,
} from "lucide-react";
import { paymentsService } from "@/services/operations.service";
import { validatePaymentVault } from "@/lib/operationsValidators";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";
import { StatusPill } from "@/components/ui/StatusPill";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

const GATEWAYS = [
  { value: "", label: "None (Disable Card Gateway)" },
  { value: "safepay", label: "Safepay (Pakistan)" },
  { value: "payfast", label: "PayFast (Pakistan)" },
  { value: "abhipay", label: "AbhiPay" },
  { value: "alfalah_mpgs", label: "Bank Alfalah MPGS" },
  { value: "stripe", label: "Stripe Global" },
  { value: "paytabs", label: "PayTabs (MENA)" },
  { value: "adyen", label: "Adyen Enterprise" },
];

export function PaymentVaultTab({ checkoutStatus, onSaved }) {
  const { t } = useLocale();
  const { showToast } = useToast();

  const bankInit = checkoutStatus?.instant_bank_qr || {};
  const [form, setForm] = useState({
    enableInstantBankQr: Boolean(bankInit.enabled),
    bankName: bankInit.bankName || bankInit.bank_name || "",
    accountTitle: bankInit.accountTitle || bankInit.account_title || "",
    iban: bankInit.iban || "",
    raastIdOrPhone: bankInit.raastIdOrPhone || bankInit.raast_id || "",
    qrImageUrl: bankInit.qrImageUrl || bankInit.qr_image_url || "",
    activeGatewayProvider: checkoutStatus?.card_gateway?.provider || "",
    publicKey: "",
    secretKey: "",
    jazzcash:
      Array.isArray(checkoutStatus?.mobile_wallet?.wallets) &&
      checkoutStatus.mobile_wallet.wallets.includes("jazzcash"),
    easypaisa:
      Array.isArray(checkoutStatus?.mobile_wallet?.wallets) &&
      checkoutStatus.mobile_wallet.wallets.includes("easypaisa"),
    jazzcashMerchantId: "",
    easypaisaStoreId: "",
    enableCod: checkoutStatus?.cod?.enabled !== false,
    requireAdvanceDeliveryFeeForCod: Boolean(
      checkoutStatus?.cod?.require_advance_delivery_fee,
    ),
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const patch = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    const errMsg = validatePaymentVault(form);
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError("");
    setSaving(true);

    try {
      const enabledWallets = [
        ...(form.jazzcash ? ["jazzcash"] : []),
        ...(form.easypaisa ? ["easypaisa"] : []),
      ];
      const walletCredentials = {};
      if (form.jazzcashMerchantId.trim())
        walletCredentials.jazzcashMerchantId = form.jazzcashMerchantId.trim();
      if (form.easypaisaStoreId.trim())
        walletCredentials.easypaisaStoreId = form.easypaisaStoreId.trim();

      const payload = {
        enableInstantBankQr: form.enableInstantBankQr,
        bankQrDetails: {
          bankName: form.bankName.trim(),
          accountTitle: form.accountTitle.trim(),
          iban: form.iban.replace(/\s+/g, "").toUpperCase(),
          raastIdOrPhone: form.raastIdOrPhone.trim(),
          ...(form.qrImageUrl ? { qrImageUrl: form.qrImageUrl } : {}),
        },
        ...(form.activeGatewayProvider
          ? { activeGatewayProvider: form.activeGatewayProvider }
          : {}),
        ...(form.publicKey.trim() && form.secretKey.trim()
          ? {
              gatewayKeys: {
                publicKey: form.publicKey.trim(),
                secretKey: form.secretKey.trim(),
              },
            }
          : {}),
        enabledWallets,
        ...(Object.keys(walletCredentials).length > 0
          ? { walletCredentials }
          : {}),
        enableCod: form.enableCod,
        requireAdvanceDeliveryFeeForCod: form.requireAdvanceDeliveryFeeForCod,
      };

      await paymentsService.saveConfig(payload);
      setForm((p) => ({
        ...p,
        publicKey: "",
        secretKey: "",
        jazzcashMerchantId: "",
        easypaisaStoreId: "",
      }));
      showToast({
        title: t("opsSaveVault"),
        message: "Payment config encrypted with AES-256-GCM.",
        tone: "success",
      });
      onSaved?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-5 text-start"
      autoComplete="off"
      noValidate
    >
      <Alert tone="info" message={t("opsVaultWriteOnlyNote")} />
      {error && <Alert tone="error" message={error} />}

      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Landmark className="size-4 text-brand" />
            <h2 className="text-sm font-semibold text-ink">
              {t("opsBankQrTitle")}
            </h2>
          </div>
          <StatusPill tone={form.enableInstantBankQr ? "success" : "neutral"}>
            {form.enableInstantBankQr ? t("statusActive") : "Off"}
          </StatusPill>
        </div>
        <ToggleSwitch
          label={t("opsEnableBankQr")}
          description={t("opsEnableBankQrDesc")}
          checked={form.enableInstantBankQr}
          onChange={(v) => setForm((p) => ({ ...p, enableInstantBankQr: v }))}
        />
        {form.enableInstantBankQr && (
          <div className="space-y-3.5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label={t("kycBankName")}
                icon={Building2}
                placeholder="Meezan Bank / Raast"
                value={form.bankName}
                onChange={patch("bankName")}
              />
              <Input
                label={t("kycAccountTitle")}
                placeholder="M. Haseeb Raza"
                value={form.accountTitle}
                onChange={patch("accountTitle")}
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Input
                label={t("kycIbanLabel")}
                forceLtr
                placeholder="PK36MEZN0001234567890102"
                value={form.iban}
                onChange={patch("iban")}
              />
              <Input
                label="Raast ID / Mobile"
                forceLtr
                placeholder="03001234567"
                value={form.raastIdOrPhone}
                onChange={patch("raastIdOrPhone")}
              />
            </div>
            <R2ImageUploader
              label="Raast / Bank QR Image"
              value={form.qrImageUrl}
              onChange={(url) => setForm((p) => ({ ...p, qrImageUrl: url }))}
              category="store_asset"
            />
          </div>
        )}
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="size-4 text-brand" />
            <h2 className="text-sm font-semibold text-ink">
              {t("opsGatewayTitle")}
            </h2>
          </div>
          <StatusPill tone="brand" dot={false}>
            <Lock className="size-3" /> BYOK AES-256
          </StatusPill>
        </div>
        <Dropdown
          label="Card Payment Provider"
          align="start"
          value={form.activeGatewayProvider}
          onChange={(v) => setForm((p) => ({ ...p, activeGatewayProvider: v }))}
          options={GATEWAYS}
        />
        {form.activeGatewayProvider && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              label="Live Public Key"
              icon={KeyRound}
              forceLtr
              autoComplete="off"
              placeholder="sec_live_..."
              value={form.publicKey}
              onChange={patch("publicKey")}
            />
            <Input
              label="Live Secret Key (Write-Only)"
              type="password"
              icon={Lock}
              forceLtr
              autoComplete="new-password"
              placeholder="sk_live_..."
              value={form.secretKey}
              onChange={patch("secretKey")}
            />
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card className="space-y-3.5">
          <div className="flex items-center gap-2">
            <Smartphone className="size-4 text-brand" />
            <h2 className="text-sm font-semibold text-ink">
              {t("opsWalletsTitle")}
            </h2>
          </div>
          <ToggleSwitch
            label="JazzCash Wallet"
            description="Enable JazzCash checkout"
            checked={form.jazzcash}
            onChange={(v) => setForm((p) => ({ ...p, jazzcash: v }))}
          />
          {form.jazzcash && (
            <Input
              label="JazzCash Merchant ID (Optional)"
              forceLtr
              value={form.jazzcashMerchantId}
              onChange={patch("jazzcashMerchantId")}
            />
          )}
          <ToggleSwitch
            label="Easypaisa Wallet"
            description="Enable Easypaisa checkout"
            checked={form.easypaisa}
            onChange={(v) => setForm((p) => ({ ...p, easypaisa: v }))}
          />
          {form.easypaisa && (
            <Input
              label="Easypaisa Store ID (Optional)"
              forceLtr
              value={form.easypaisaStoreId}
              onChange={patch("easypaisaStoreId")}
            />
          )}
        </Card>

        <Card className="space-y-3.5">
          <h2 className="text-sm font-semibold text-ink">{t("opsCodTitle")}</h2>
          <ToggleSwitch
            label={t("opsEnableCod")}
            description={t("opsEnableCodDesc")}
            checked={form.enableCod}
            onChange={(v) => setForm((p) => ({ ...p, enableCod: v }))}
          />
          {form.enableCod && (
            <ToggleSwitch
              label={t("opsAdvanceCod")}
              description={t("opsAdvanceCodDesc")}
              checked={form.requireAdvanceDeliveryFeeForCod}
              onChange={(v) =>
                setForm((p) => ({ ...p, requireAdvanceDeliveryFeeForCod: v }))
              }
            />
          )}
        </Card>
      </div>

      <div className="flex justify-end">
        <Button
          type="submit"
          size="lg"
          loading={saving}
          className="rounded-full px-6"
        >
          <Save className="size-4" />
          <span>{t("opsSaveVault")}</span>
        </Button>
      </div>
    </form>
  );
};