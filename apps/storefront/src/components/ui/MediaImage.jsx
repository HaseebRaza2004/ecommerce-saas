import Image from "next/image";
import { ImageOff } from "lucide-react";

function isSafeImageUrl(src) {
  if (!src || typeof src !== "string") return false;
  if (/\.svg(?:\?|$)/i.test(src)) return false;
  return (
    src.startsWith("https://") ||
    src.startsWith("http://") ||
    src.startsWith("/")
  );
}

export function MediaImage({
  src,
  alt = "",
  ratioClass = "aspect-4/5",
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority = false,
  className = "",
  imgClassName = "",
}) {
  const safe = isSafeImageUrl(src);

  return (
    <div
      className={`relative w-full overflow-hidden bg-surface-muted ${ratioClass} ${className}`}
    >
      {safe ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          className={`object-cover ${imgClassName}`}
        />
      ) : (
        <div className="flex size-full items-center justify-center text-ink-muted">
          <ImageOff className="size-6" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
};