import { Loader2 } from "lucide-react";

const VARIANT_CLASSES = {
  primary: "bg-primary text-on-primary border border-primary hover:opacity-92",
  secondary:
    "bg-secondary text-ink border border-border-subtle hover:border-border-strong",
  accent: "bg-accent text-on-accent border border-accent hover:opacity-92",
  outline:
    "bg-transparent text-ink border border-border-strong hover:bg-surface-muted",
  ghost:
    "bg-transparent text-ink border border-transparent hover:bg-surface-muted",
};

const SIZE_CLASSES = {
  sm: "h-9 px-3.5 text-xs gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-12 px-6 text-sm gap-2.5",
  icon: "size-10 p-0",
};

export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`sf-btn inline-flex items-center justify-center font-medium tracking-tight transition-[transform,opacity,background-color,border-color] duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-45 cursor-pointer ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin shrink-0" /> : null}
      {children}
    </button>
  );
};