"use client";

import { useState } from "react";
import { FolderTree, Link2 } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Input } from "@/components/ui/Input";
import { Dropdown } from "@/components/ui/Dropdown";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";

function CategoryFormBody({ category, flatCategories, onClose, onSaved }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const isEdit = Boolean(category?.id);

  const [form, setForm] = useState({
    name: category?.name || "",
    slug: category?.slug || "",
    parentId: category?.parentId || "",
    imageUrl: category?.imageUrl || "",
    iconUrl: category?.iconUrl || "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const parentOptions = [
    { value: "", label: t("catRootOption") },
    ...flatCategories.map((c) => ({
      value: c.id,
      label: `${"— ".repeat(c.depth)}${c.name}`,
    })),
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2) {
      setError("Category name must be at least 2 characters.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name: form.name.trim(),
        ...(form.slug.trim() ? { slug: form.slug.trim().toLowerCase() } : {}),
        ...(form.imageUrl ? { imageUrl: form.imageUrl } : {}),
        ...(form.iconUrl ? { iconUrl: form.iconUrl } : {}),
      };
      if (isEdit) {
        await catalogService.updateCategory(category.id, payload);
        showToast({
          title: t("catEditTitle"),
          message: "Category updated.",
          tone: "success",
        });
      } else {
        await catalogService.createCategory({
          ...payload,
          parentId: form.parentId || null,
        });
        showToast({
          title: t("catAddBtn"),
          message: "Category created.",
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
        label={t("catNameLabel")}
        icon={FolderTree}
        value={form.name}
        onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        placeholder="Smart Watches"
      />
      <Input
        label={t("catSlugLabel")}
        icon={Link2}
        forceLtr
        value={form.slug}
        onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
        placeholder="smart-watches (auto if empty)"
      />
      {!isEdit && (
        <Dropdown
          label={t("catParentLabel")}
          align="start"
          value={form.parentId}
          onChange={(v) => setForm((p) => ({ ...p, parentId: v }))}
          options={parentOptions}
        />
      )}
      <R2ImageUploader
        label={t("catGridPhoto")}
        value={form.imageUrl}
        onChange={(url) => setForm((p) => ({ ...p, imageUrl: url }))}
        folder="categories"
      />
      <R2ImageUploader
        label={t("catNavIcon")}
        value={form.iconUrl}
        onChange={(url) => setForm((p) => ({ ...p, iconUrl: url }))}
        folder="categories"
      />
      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={busy}
        className="rounded-full"
      >
        {isEdit ? t("catSaveBtn") : t("catAddBtn")}
      </Button>
    </form>
  );
}

export function CategoryFormDrawer({
  open,
  category,
  flatCategories,
  onClose,
  onSaved,
}) {
  const { t } = useLocale();
  const isEdit = Boolean(category?.id);

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={isEdit ? t("catEditTitle") : t("catAddBtn")}
      subtitle={t("catDrawerSub")}
    >
      {open && (
        <CategoryFormBody
          key={category?.id || "new"}
          category={category}
          flatCategories={flatCategories}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </SlideOverDrawer>
  );
};