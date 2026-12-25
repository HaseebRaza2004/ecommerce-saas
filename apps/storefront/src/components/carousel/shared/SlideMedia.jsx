import Image from "next/image";

export function SlideMedia({
  src,
  alt = "",
  index = 0,
  isPrimaryHero = true,
  active = false,
  sizes = "100vw",
  withScrim = true,
}) {
  const isLcp = isPrimaryHero && index === 0;

  if (!src) {
    return (
      <div
        aria-hidden="true"
        className="relative size-full overflow-hidden bg-ink"
      >
        <div
          className="absolute inset-0 opacity-90"
          style={{
            backgroundImage:
              "radial-gradient(65% 80% at 78% 22%, color-mix(in srgb, var(--accent) 55%, transparent), transparent 65%), radial-gradient(60% 70% at 18% 85%, color-mix(in srgb, var(--primary) 65%, var(--surface) 15%), transparent 68%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.08]"
          style={{
            backgroundImage:
              "linear-gradient(to right, var(--surface) 1px, transparent 1px), linear-gradient(to bottom, var(--surface) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative size-full overflow-hidden bg-surface-muted">
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={isLcp}
        fetchPriority={isLcp ? "high" : undefined}
        className={`object-cover ${active ? "sf-ken-burns" : "scale-100"}`}
      />
      {withScrim ? (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/78 via-black/32 to-black/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-linear-to-r from-black/55 via-transparent to-transparent rtl:bg-linear-to-l"
          />
        </>
      ) : null}
    </div>
  );
};