"use client";

import { useState } from "react";
import { CornerDownRight, Folder, Pencil, Plus, Trash2 } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { StatusPill } from "@/components/ui/StatusPill";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { CategoryFormDrawer } from "@/components/catalog/CategoryFormDrawer";

export function CategoriesTab({ flatCategories, onReload }) {
  const { t } = useLocale();
  const { showToast } = useToast();
  const [drawer, setDrawer] = useState({ open: false, category: null });
  const [targetDelete, setTargetDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleConfirmDelete = async () => {
    if (!targetDelete) return;
    setDeleting(true);
    try {
      await catalogService.deleteCategory(targetDelete.id);
      setTargetDelete(null);
      showToast({
        title: t("catDeleteBtn"),
        message: "Category and sub-categories deleted.",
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
      <div className="flex justify-end">
        <Button
          variant="primary"
          size="sm"
          onClick={() => setDrawer({ open: true, category: null })}
          className="rounded-full px-4"
        >
          <Plus className="size-3.5" />
          <span>{t("catAddBtn")}</span>
        </Button>
      </div>

      <Card padded={false} className="overflow-hidden">
        {flatCategories.length === 0 ? (
          <p className="p-8 text-center text-xs text-muted">{t("catEmpty")}</p>
        ) : (
          <div className="divide-y divide-line/70">
            {flatCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-surface-subtle/50 sm:px-5"
              >
                <div
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                  style={{
                    paddingInlineStart: `${Math.min(cat.depth, 4) * 18}px`,
                  }}
                >
                  {cat.depth > 0 && (
                    <CornerDownRight className="size-3.5 shrink-0 text-muted rtl:-scale-x-100" />
                  )}
                  {cat.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cat.imageUrl}
                      alt={cat.name}
                      className="size-9 shrink-0 rounded-lg border border-line object-cover"
                    />
                  ) : (
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Folder className="size-4" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-medium text-ink">
                        {cat.name}
                      </p>
                      {cat.depth === 0 && (
                        <StatusPill tone="neutral" dot={false}>
                          Root
                        </StatusPill>
                      )}
                    </div>
                    <p
                      className="truncate font-mono text-[11px] text-muted"
                      dir="ltr"
                    >
                      {cat.path || `/${cat.slug}`}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="plain"
                    size="iconSm"
                    onClick={() => setDrawer({ open: true, category: cat })}
                    aria-label={t("catEditTitle")}
                    className="hover:text-brand"
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    variant="plain"
                    size="iconSm"
                    onClick={() => setTargetDelete(cat)}
                    aria-label={t("catDeleteBtn")}
                    className="hover:text-danger"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <CategoryFormDrawer
        open={drawer.open}
        category={drawer.category}
        flatCategories={flatCategories}
        onClose={() => setDrawer({ open: false, category: null })}
        onSaved={onReload}
      />

      <ConfirmModal
        open={Boolean(targetDelete)}
        onClose={() => setTargetDelete(null)}
        onConfirm={handleConfirmDelete}
        title={t("catDeleteTitle")}
        description={t("catDeleteDesc")}
        confirmLabel={t("catDeleteBtn")}
        cancelLabel={t("cancel")}
        loading={deleting}
      />
    </div>
  );
};