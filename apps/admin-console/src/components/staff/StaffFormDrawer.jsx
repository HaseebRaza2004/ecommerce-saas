"use client";

import { useState } from "react";
import { Lock, Mail, Phone, User } from "lucide-react";
import { staffService } from "@/services/staff.service";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { getPasswordStrength, normalizeE164 } from "@/lib/authValidators";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { PasswordStrengthBar } from "@/components/auth/PasswordStrengthBar";
import { PermissionsMatrix } from "@/components/staff/PermissionsMatrix";

function StaffFormBody({ member, roleDefaultsMap, onClose, onSaved }) {
  const { isOwner } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const isEdit = Boolean(member?.id);

  const [form, setForm] = useState({
    name: member?.name || "",
    email: member?.email || "",
    phone: member?.phone || "",
    password: "",
    role: member?.role || (isOwner ? "store_manager" : "cashier"),
    permissions: member?.permissions ? { ...member.permissions } : {},
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const roleOptions = [
    ...(isOwner ? [{ value: "store_manager", label: t("roleManager") }] : []),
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
    if (!isEdit && !form.email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (
      !isEdit &&
      (form.password.length < 8 || getPasswordStrength(form.password).score < 2)
    ) {
      setError("Password must be 8+ characters with letters and numbers.");
      return;
    }

    setBusy(true);
    try {
      const cleanPhone = normalizeE164(form.phone);
      if (isEdit) {
        await staffService.update(member.id, {
          name: form.name.trim(),
          phone: cleanPhone,
          role: form.role,
          ...(isOwner ? { permissions: form.permissions } : {}),
        });
        showToast({
          title: t("staffEditTitle"),
          message: "Staff member updated.",
          tone: "success",
        });
      } else {
        await staffService.create({
          ...form,
          phone: cleanPhone,
          permissions: isOwner ? form.permissions : {},
        });
        showToast({
          title: t("staffAddBtn"),
          message: "Staff account created.",
          tone: "success",
        });
      }
      onSaved?.();
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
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
        disabled={isEdit}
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
        onChange={(role) => setForm((p) => ({ ...p, role, permissions: {} }))}
        options={roleOptions}
      />
      {!isEdit && (
        <>
          <Input
            label={t("strongPassword")}
            type="password"
            icon={Lock}
            forceLtr
            autoComplete="new-password"
            value={form.password}
            onChange={(e) =>
              setForm((p) => ({ ...p, password: e.target.value }))
            }
          />
          <PasswordStrengthBar password={form.password} />
        </>
      )}

      {isOwner && (
        <PermissionsMatrix
          roleDefaults={roleDefaultsMap?.[form.role] || {}}
          overrides={form.permissions}
          onToggle={(key, val) =>
            setForm((p) => ({
              ...p,
              permissions: { ...p.permissions, [key]: val },
            }))
          }
          onReset={() => setForm((p) => ({ ...p, permissions: {} }))}
        />
      )}

      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={busy}
        className="rounded-full"
      >
        {isEdit ? t("staffSaveBtn") : t("staffCreateBtn")}
      </Button>
    </form>
  );
}

export function StaffFormDrawer({
  open,
  member,
  roleDefaultsMap,
  onClose,
  onSaved,
}) {
  const { t } = useLocale();
  const isEdit = Boolean(member?.id);

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={isEdit ? t("staffEditTitle") : t("staffDrawerTitle")}
      subtitle={isEdit ? t("staffEditSub") : t("staffDrawerSub")}
    >
      {open && (
        <StaffFormBody
          key={member?.id || "new"}
          member={member}
          roleDefaultsMap={roleDefaultsMap}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </SlideOverDrawer>
  );
};