import { ShieldAlert, Sparkles, Wrench } from "lucide-react";

const STATE_CONFIG = {
  unavailable: {
    icon: ShieldAlert,
    title: "Store Unavailable",
    body: "This storefront is currently offline or could not be found.",
  },
  maintenance: {
    icon: Wrench,
    title: "Upgrading Our Store",
    body: "We are polishing a few details and will be back shortly.",
  },
  pending_approval: {
    icon: Sparkles,
    title: "Launching Soon",
    body: "This storefront is completing final verification before launch.",
  },
};

export function StoreStateScreen({ mode = "unavailable", storeName = "" }) {
  const cfg = STATE_CONFIG[mode] || STATE_CONFIG.unavailable;
  const Icon = cfg.icon;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-surface px-6 text-center text-ink">
      <div className="w-full max-w-md rounded-ui border border-border-subtle bg-surface-muted p-8">
        <Icon className="mx-auto size-8 text-primary" strokeWidth={1.5} />
        {storeName ? (
          <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            {storeName}
          </p>
        ) : null}
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          {cfg.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {cfg.body}
        </p>
      </div>
    </main>
  );
};