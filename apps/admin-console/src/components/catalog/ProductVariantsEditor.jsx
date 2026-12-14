"use client";

import { Plus, Trash2 } from "lucide-react";
import { createEmptyVariant } from "@/lib/catalogHelpers";
import { useLocale } from "@/context/LocaleContext";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { R2ImageUploader } from "@/components/ui/R2ImageUploader";

export function ProductVariantsEditor({
  variants,
  basePrice,
  defaultWeight,
  onChange,
}) {
  const { t } = useLocale();

  const addRow = () =>
    onChange([...variants, createEmptyVariant(basePrice, defaultWeight)]);
  const removeRow = (idx) => onChange(variants.filter((_, i) => i !== idx));
  const patchRow = (idx, patch) =>
    onChange(
      variants.map((item, i) => (i === idx ? { ...item, ...patch } : item)),
    );

  return (
    <div className="space-y-3 border-t border-line pt-4 text-start">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-ink">
            {t("prodVariantsTitle")}
          </p>
          <p className="text-[11px] text-muted">{t("prodVariantsSub")}</p>
        </div>
        <Button
          variant="soft"
          size="xs"
          onClick={addRow}
          className="rounded-full"
        >
          <Plus className="size-3.5" />
          <span>{t("prodAddVariant")}</span>
        </Button>
      </div>

      <div className="space-y-3">
        {variants.map((variant, idx) => (
          <div
            key={idx}
            className="space-y-3 rounded-2xl border border-line bg-surface-subtle/35 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-muted">
                Variant #{idx + 1}
              </span>
              {variants.length > 1 && (
                <Button
                  variant="plain"
                  size="iconSm"
                  onClick={() => removeRow(idx)}
                  aria-label="Remove variant"
                  className="hover:text-danger"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Input
                label="Size / Option"
                placeholder="42mm / Large"
                value={variant.size}
                onChange={(e) => patchRow(idx, { size: e.target.value })}
              />
              <Input
                label="Color"
                placeholder="Jet Black"
                value={variant.color}
                onChange={(e) => patchRow(idx, { color: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <Input
                label="Price (PKR)"
                type="number"
                forceLtr
                min="0"
                value={variant.price}
                onChange={(e) => patchRow(idx, { price: e.target.value })}
              />
              <Input
                label="Stock"
                type="number"
                forceLtr
                min="0"
                value={variant.stockCount}
                onChange={(e) => patchRow(idx, { stockCount: e.target.value })}
              />
              <Input
                label="Weight (g)"
                type="number"
                forceLtr
                min="0"
                value={variant.weightGrams}
                onChange={(e) => patchRow(idx, { weightGrams: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Input
                label="SKU"
                forceLtr
                placeholder="ZW-42-BLK"
                value={variant.sku}
                onChange={(e) => patchRow(idx, { sku: e.target.value })}
              />
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    label="Color Hex"
                    forceLtr
                    value={variant.colorHex}
                    onChange={(e) =>
                      patchRow(idx, { colorHex: e.target.value })
                    }
                  />
                </div>
                <input
                  type="color"
                  value={variant.colorHex || "#0f766e"}
                  onChange={(e) => patchRow(idx, { colorHex: e.target.value })}
                  aria-label="Pick variant color"
                  className="mb-1 size-8 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent"
                />
              </div>
            </div>

            <R2ImageUploader
              label="Variant Swatch Photo (Optional)"
              value={variant.imageUrl}
              onChange={(url) => patchRow(idx, { imageUrl: url })}
              folder="products"
            />
          </div>
        ))}
      </div>
    </div>
  );
};