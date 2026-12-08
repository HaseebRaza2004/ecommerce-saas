"use client";

import { useState } from "react";
import { Lock, Mail, Phone, User } from "lucide-react";
import { staffService } from "@/services/staff.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { getPasswordStrength, normalizeE164 } from "@/lib/authValidators";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { PasswordStrengthBar } from "@/components/auth/PasswordStrengthBar";

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  password: "",
  role: "store_manager",
};

export function AddStaffDrawer({ open, onClose, onCreated }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const roleOptions = [
    { value: "store_manager", label: t("roleManager") },
    { value: "cashier", label: t("roleCashier") },
    { value: "delivery_rider", label: t("roleRider") },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Enter a valid staff name.");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (
      form.password.length < 8 ||
      getPasswordStrength(form.password).score < 2
    ) {
      setError("Password must be 8+ characters with letters and numbers.");
      return;
    }

    setBusy(true);
    try {
      await staffService.create({ ...form, phone: normalizeE164(form.phone) });
      setForm(EMPTY);
      showToast({
        title: t("staffAddBtn"),
        message: "Staff account created.",
        tone: "success",
      });
      onCreated?.();
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SlideOverDrawer
      open={open}
      onClose={() => !busy && onClose?.()}
      title={t("staffDrawerTitle")}
      subtitle={t("staffDrawerSub")}
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4"
        autoComplete="off"
        noValidate
      >
        {error && <Alert tone="error" message={error} />}
        <Input
          label={t("staffFullName")}
          icon={User}
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          placeholder="Bilal Ahmed"
        />
        <Input
          label={t("businessEmail")}
          type="email"
          icon={Mail}
          forceLtr
          value={form.email}
          onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
          placeholder="bilal@store.pk"
        />
        <Input
          label={t("whatsappPhone")}
          icon={Phone}
          forceLtr
          value={form.phone}
          onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          placeholder="+923009988776"
        />
        <Dropdown
          label={t("staffRoleLabel")}
          align="start"
          value={form.role}
          onChange={(v) => setForm((p) => ({ ...p, role: v }))}
          options={roleOptions}
        />
        <Input
          label={t("strongPassword")}
          type="password"
          icon={Lock}
          forceLtr
          autoComplete="new-password"
          value={form.password}
          onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
        />
        <PasswordStrengthBar password={form.password} />
        <Button
          type="submit"
          fullWidth
          size="lg"
          loading={busy}
          className="rounded-full"
        >
          {t("staffCreateBtn")}
        </Button>
      </form>
    </SlideOverDrawer>
  );
};