import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { ApiError } from "@/lib/apiError";

export const STORAGE_UPLOAD_RULES = Object.freeze({
  product_image: {
    maxBytes: 5 * 1024 * 1024,
    mimes: ["image/webp", "image/jpeg", "image/png", "image/avif"],
    hint: "WebP, PNG, JPG, or AVIF up to 5 MB.",
  },
  store_asset: {
    maxBytes: 3 * 1024 * 1024,
    mimes: ["image/webp", "image/jpeg", "image/png"],
    hint: "WebP, PNG, or JPG up to 3 MB.",
  },
  kyc_document: {
    maxBytes: 5 * 1024 * 1024,
    mimes: ["image/webp", "image/jpeg", "image/png"],
    hint: "WebP, PNG, or JPG up to 5 MB.",
  },
});

export function resolveUploadCategory({ category, folder, bucketType } = {}) {
  if (category && STORAGE_UPLOAD_RULES[category]) return category;
  const isPrivate = String(bucketType || "").toLowerCase() === "private";
  const cleanFolder = String(folder || "").toLowerCase();
  if (isPrivate || cleanFolder.startsWith("kyc")) return "kyc_document";
  if (cleanFolder === "products") return "product_image";
  return "store_asset";
}

export async function uploadImageToR2(file, options = {}) {
  if (!file) throw new ApiError("Please select an image file.", 400);

  const category = resolveUploadCategory(options);
  const rule = STORAGE_UPLOAD_RULES[category];

  if (!rule.mimes.includes(file.type)) {
    throw new ApiError(
      `Unsupported file type (${file.type || "unknown"}). ${rule.hint}`,
      415,
    );
  }
  if (file.size <= 0 || file.size > rule.maxBytes) {
    const maxMb = Math.round(rule.maxBytes / (1024 * 1024));
    throw new ApiError(`Image must be ${maxMb} MB or smaller.`, 413);
  }

  const presign = await apiRequest(API.STORAGE.PRESIGN_UPLOAD, {
    method: "POST",
    body: {
      category,
      mimeType: file.type,
      fileSizeBytes: file.size,
    },
  });

  if (!presign?.upload_url) {
    throw new ApiError("Could not generate cloud upload URL.", 500);
  }

  const putRes = await fetch(presign.upload_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });

  if (!putRes.ok) {
    throw new ApiError(
      "Cloud storage upload failed. Check R2 bucket CORS settings.",
      putRes.status,
    );
  }

  return {
    objectKey: presign.object_key,
    publicUrl: presign.file_url || presign.public_cdn_url || "",
  };
};