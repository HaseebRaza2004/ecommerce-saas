export function CategoryMonogram({ name = "C", className = "" }) {
  const letters = String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || "")
    .join("");

  return (
    <div
      aria-hidden="true"
      className={`flex size-full items-center justify-center bg-surface-muted font-heading text-2xl font-semibold tracking-widest text-ink/35 ${className}`}
    >
      {letters || "C"}
    </div>
  );
};