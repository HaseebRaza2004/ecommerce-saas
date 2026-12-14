"use client";

import { useEffect, useState } from "react";
import { Package } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { buildProductPayload, createEmptyVariant } from "@/lib/catalogHelpers";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { SlideOverDrawer } from "@/components/ui/SlideOverDrawer";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Dropdown } from "@/components/ui/Dropdown";
import { ToggleSwitch } from "@/components/ui/ToggleSwitch";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductVariantsEditor } from "@/components/catalog/ProductVariantsEditor";

function ProductFormBody({ productId, flatCategories, onClose, onSaved }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const isEdit = Boolean(productId);

  const [loading, setLoading] = useState(isEdit);
  const [form, setForm] = useState({
    title: "",
    description: "",
    basePrice: "",
    compareAtPrice: "",
    images: [],
    trackInventory: true,
    productType: "physical",
    weightGrams: 250,
    status: "active",
    categoryIds: [],
    variants: [createEmptyVariant("", 250)],
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!productId) return undefined;
    const controller = new AbortController();
    catalogService
      .getProductDetail(productId, controller.signal)
      .then((data) => {
        if (controller.signal.aborted || !data) return;
        const mappedVariants =
          Array.isArray(data.variants) && data.variants.length > 0
            ? data.variants.map((v) => ({
                size: v.options?.size || "",
                color: v.options?.color || "",
                colorHex: v.options?.colorHex || "#0f766e",
                imageUrl: v.imageUrl || "",
                sku: v.sku || "",
                barcode: v.barcode || "",
                price: v.price ?? data.basePrice ?? "",
                stockCount: v.stockCount ?? 0,
                weightGrams: v.weightGrams ?? data.weightGrams ?? 250,
              }))
            : [
                createEmptyVariant(
                  data.basePrice ?? "",
                  data.weightGrams ?? 250,
                ),
              ];

        setForm({
          title: data.title || "",
          description: data.description || "",
          basePrice: data.basePrice ?? "",
          compareAtPrice: data.compareAtPrice ?? "",
          images: Array.isArray(data.images) ? data.images : [],
          trackInventory: data.trackInventory !== false,
          productType: data.productType || "physical",
          weightGrams: data.weightGrams ?? 250,
          status: data.status || "active",
          categoryIds: Array.isArray(data.categories)
            ? data.categories.map((c) => c.id)
            : [],
          variants: mappedVariants,
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [productId]);

  const toggleCategory = (catId) => {
    setForm((p) => ({
      ...p,
      categoryIds: p.categoryIds.includes(catId)
        ? p.categoryIds.filter((id) => id !== catId)
        : [...p.categoryIds, catId],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.title.trim().length < 2) {
      setError("Product title is required.");
      return;
    }
    if (!form.basePrice || Number(form.basePrice) <= 0) {
      setError("Enter a valid base price.");
      return;
    }

    setBusy(true);
    try {
      const payload = buildProductPayload(form);
      if (isEdit) {
        await catalogService.updateProduct(productId, payload);
        showToast({
          title: t("prodEditTitle"),
          message: "Product updated & cache refreshed.",
          tone: "success",
        });
      } else {
        await catalogService.createProduct(payload);
        showToast({
          title: t("prodAddBtn"),
          message: "Product published to catalog.",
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

  if (loading)
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-44 w-full" />
      </div>
    );

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 text-start"
      autoComplete="off"
      noValidate
    >
      {error && <Alert tone="error" message={error} />}
      <Input
        label={t("prodTitleLabel")}
        icon={Package}
        value={form.title}
        onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
        placeholder="Luxury Smart Watch"
      />
      <Textarea
        label={t("prodDescLabel")}
        rows={3}
        value={form.description}
        onChange={(e) =>
          setForm((p) => ({ ...p, description: e.target.value }))
        }
        placeholder="Key features, materials, warranty..."
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label={t("prodBasePrice")}
          type="number"
          forceLtr
          min="0"
          value={form.basePrice}
          onChange={(e) =>
            setForm((p) => ({ ...p, basePrice: e.target.value }))
          }
        />
        <Input
          label={t("prodCutPrice")}
          type="number"
          forceLtr
          min="0"
          value={form.compareAtPrice}
          onChange={(e) =>
            setForm((p) => ({ ...p, compareAtPrice: e.target.value }))
          }
        />
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <Dropdown
          label={t("prodTypeLabel")}
          align="start"
          value={form.productType}
          onChange={(v) => setForm((p) => ({ ...p, productType: v }))}
          options={[
            { value: "physical", label: "Physical" },
            { value: "digital", label: "Digital" },
          ]}
        />
        <Dropdown
          label={t("prodStatusLabel")}
          align="start"
          value={form.status}
          onChange={(v) => setForm((p) => ({ ...p, status: v }))}
          options={[
            { value: "active", label: "Active" },
            { value: "draft", label: "Draft" },
            { value: "archived", label: "Archived" },
          ]}
        />
        <Input
          label="Weight (g)"
          type="number"
          forceLtr
          min="0"
          value={form.weightGrams}
          onChange={(e) =>
            setForm((p) => ({ ...p, weightGrams: e.target.value }))
          }
        />
      </div>

      <R2ImageUploader
        label={t("prodMainImage")}
        value={form.images?.[0] || ""}
        onChange={(url) => setForm((p) => ({ ...p, images: url ? [url] : [] }))}
        folder="products"
      />

      {flatCategories.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-ink">{t("catTabLabel")}</p>
          <div className="flex flex-wrap gap-1.5">
            {flatCategories.map((cat) => {
              const selected = form.categoryIds.includes(cat.id);
              return (
                <Button
                  key={cat.id}
                  variant={selected ? "soft" : "secondary"}
                  size="xs"
                  onClick={() => toggleCategory(cat.id)}
                  className="rounded-full"
                >
                  {cat.name}
                </Button>
              );
            })}
          </div>
        </div>
      )}

      <ToggleSwitch
        label={t("prodTrackStock")}
        description={t("prodTrackStockDesc")}
        checked={form.trackInventory}
        onChange={(v) => setForm((p) => ({ ...p, trackInventory: v }))}
      />

      <ProductVariantsEditor
        variants={form.variants}
        basePrice={form.basePrice}
        defaultWeight={form.weightGrams}
        onChange={(variants) => setForm((p) => ({ ...p, variants }))}
      />

      <Button
        type="submit"
        fullWidth
        size="lg"
        loading={busy}
        className="rounded-full"
      >
        {isEdit ? t("prodSaveBtn") : t("prodAddBtn")}
      </Button>
    </form>
  );
}

export function ProductFormDrawer({
  open,
  productId,
  flatCategories,
  onClose,
  onSaved,
}) {
  const { t } = useLocale();

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title={productId ? t("prodEditTitle") : t("prodAddBtn")}
      subtitle={t("prodDrawerSub")}
    >
      {open && (
        <ProductFormBody
          key={productId || "new"}
          productId={productId}
          flatCategories={flatCategories}
          onClose={onClose}
          onSaved={onSaved}
        />
      )}
    </SlideOverDrawer>
  );
};