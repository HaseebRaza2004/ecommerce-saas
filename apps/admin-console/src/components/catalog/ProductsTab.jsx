"use client";

import { useState } from "react";
import { Package, Pencil, Plus, Trash2 } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Dropdown } from "@/components/ui/Dropdown";
import { StatusPill } from "@/components/ui/StatusPill";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ProductFormDrawer } from "@/components/catalog/ProductFormDrawer";

export function ProductsTab({
  products,
  flatCategories,
  categoryFilter,
  onCategoryFilter,
  onReload,
}) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [drawer, setDrawer] = useState({ open: false, productId: null });
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const filterOptions = [
    { value: "all", label: t("prodAllCategories") },
    ...flatCategories.map((c) => ({
      value: c.id,
      label: `${"— ".repeat(c.depth)}${c.name}`,
    })),
  ];

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await catalogService.deleteProduct(targetDelete.id);
      setTargetDelete(null);
      showToast({
        title: t("prodDeleteBtn"),
        message: "Product removed from catalog.",
        tone: "warning",
      });
      onReload?.();
    } catch (err) {
      showToast({ title: "Error", message: err.message, tone: "error" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Dropdown
          size="sm"
          align="start"
          value={categoryFilter}
          onChange={onCategoryFilter}
          options={filterOptions}
        />
        <Button
          variant="primary"
          size="sm"
          onClick={() => setDrawer({ open: true, productId: null })}
          className="rounded-full px-4"
        >
          <Plus className="size-3.5" />
          <span>{t("prodAddBtn")}</span>
        </Button>
      </div>

      <Card padded={false} className="overflow-hidden">
        {products.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">{t("prodEmpty")}</p>
        ) : (
          <div className="divide-y divide-line/70">
            {products.map((prod) => {
              const thumb = Array.isArray(prod.images) ? prod.images[0] : "";
              const tone =
                prod.status === "active"
                  ? "success"
                  : prod.status === "draft"
                    ? "warning"
                    : "neutral";
              return (
                <div
                  key={prod.id}
                  className="flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-surface-subtle/50 sm:px-5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3 text-start">
                    {thumb ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumb}
                        alt={prod.title}
                        className="size-11 shrink-0 rounded-xl border border-line object-cover"
                      />
                    ) : (
                      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand">
                        <Package className="size-4" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-ink">
                          {prod.title}
                        </p>
                        <StatusPill tone={tone}>
                          {prod.status || "active"}
                        </StatusPill>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs tabular-nums text-muted">
                        <span className="font-semibold text-ink">
                          PKR {Number(prod.basePrice || 0).toLocaleString()}
                        </span>
                        {prod.compareAtPrice && (
                          <span className="line-through opacity-70">
                            PKR {Number(prod.compareAtPrice).toLocaleString()}
                          </span>
                        )}
                        <span>
                          {prod.trackInventory === false
                            ? "Unlimited"
                            : `Stock: ${prod.stockCount ?? 0}`}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="plain"
                      size="iconSm"
                      onClick={() =>
                        setDrawer({ open: true, productId: prod.id })
                      }
                      aria-label={t("prodEditTitle")}
                      className="hover:text-brand"
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="plain"
                      size="iconSm"
                      onClick={() => setTargetDelete(prod)}
                      aria-label={t("prodDeleteBtn")}
                      className="hover:text-danger"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      <ProductFormDrawer
        open={drawer.open}
        productId={drawer.productId}
        flatCategories={flatCategories}
        onClose={() => setDrawer({ open: false, productId: null })}
        onSaved={onReload}
      />

      <ConfirmModal
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("prodDeleteTitle")}
        description={t("prodDeleteDesc")}
        confirmLabel={t("prodDeleteBtn")}
        cancelLabel={t("cancel")}
        loading={deleting}
      />
    </div>
  );
};