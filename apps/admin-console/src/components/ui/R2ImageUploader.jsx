"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Lock, Trash2 } from "lucide-react";
import {
  resolveUploadCategory,
  STORAGE_UPLOAD_RULES,
  uploadImageToR2,
} from "@/services/storage.service";
import { Button } from "@/components/ui/Button";

export function R2ImageUploader({
  label,
  value = "",
  onChange,
  category,
  folder = "banners",
  bucketType = "public",
  returnField = "publicUrl",
  hint,
}) {
  const inputRef = useRef(null);
  const previewRef = useRef("");
  const [localPreview, setLocalPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const resolvedCategory = resolveUploadCategory({
    category,
    folder,
    bucketType,
  });
  const rule = STORAGE_UPLOAD_RULES[resolvedCategory];
  const isPrivate = resolvedCategory === "kyc_document";

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    },
    [],
  );

  const clearPreview = () => {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = "";
    }
    setLocalPreview("");
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const result = await uploadImageToR2(file, {
        category: resolvedCategory,
      });
      clearPreview();
      if (isPrivate) {
        const blobUrl = URL.createObjectURL(file);
        previewRef.current = blobUrl;
        setLocalPreview(blobUrl);
      }
      onChange(
        returnField === "objectKey" ? result.objectKey : result.publicUrl,
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const previewSrc = isPrivate ? localPreview : value;

  return (
    <div className="space-y-1.5 text-start">
      {label && <p className="text-xs font-medium text-ink">{label}</p>}
      <input
        ref={inputRef}
        type="file"
        accept={rule.mimes.join(",")}
        onChange={handleFile}
        className="hidden"
      />

      <div className="flex items-center gap-3 rounded-xl border border-dashed border-line bg-surface-subtle/40 p-3">
        {previewSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={previewSrc}
            alt={label || "Uploaded preview"}
            className="size-12 shrink-0 rounded-lg border border-line bg-surface object-cover"
          />
        ) : (
          <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-surface text-muted">
            {uploading ? (
              <Loader2 className="size-4 animate-spin text-brand" />
            ) : value && isPrivate ? (
              <Lock className="size-4 text-success" />
            ) : (
              <ImagePlus className="size-4" />
            )}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-ink">
            {uploading
              ? "Uploading to Cloudflare R2..."
              : value
                ? isPrivate
                  ? "Encrypted private upload ready"
                  : "Image uploaded"
                : "No image selected"}
          </p>
          <p className="truncate text-[11px] text-muted">{hint || rule.hint}</p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            variant="secondary"
            size="xs"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
          >
            {value ? "Replace" : "Upload"}
          </Button>
          {value && (
            <Button
              variant="plain"
              size="iconSm"
              disabled={uploading}
              onClick={() => {
                clearPreview();
                onChange("");
              }}
              aria-label="Remove image"
              className="hover:text-danger"
            >
              <Trash2 className="size-3.5" />
            </Button>
          )}
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
};