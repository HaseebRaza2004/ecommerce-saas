import { API } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { ApiError } from "@/lib/apiError";

const ALLOWED_TYPES = new Set([
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export async function uploadImageToR2(
  file,
  { folder = "banners", bucketType = "public" } = {},
) {
  if (!file) throw new ApiError("Please select an image file.", 400);
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new ApiError(
      "Only WebP, JPEG, PNG, or AVIF images are allowed.",
      415,
    );
  }
  if (file.size > MAX_BYTES) {
    throw new ApiError("Image must be 5 MB or smaller.", 413);
  }

  const presign = await apiRequest(API.STORAGE.PRESIGN_UPLOAD, {
    method: "POST",
    body: {
      fileName: file.name,
      contentType: file.type,
      fileSizeBytes: file.size,
      bucketType,
      folder,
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
      "Cloud storage upload failed. Check R2 CORS settings.",
      putRes.status,
    );
  }

  return {
    objectKey: presign.object_key,
    publicUrl: presign.public_cdn_url || "",
  };
};