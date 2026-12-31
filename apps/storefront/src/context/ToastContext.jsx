"use client";

import { createContext, useCallback, useContext, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

const ToastContext = createContext(null);

const TONE_META = {
  success: {
    icon: CheckCircle2,
    badgeCls: "bg-primary text-on-primary",
    barCls: "bg-primary",
  },
  error: {
    icon: AlertCircle,
    badgeCls: "bg-accent text-on-accent",
    barCls: "bg-accent",
  },
  warning: {
    icon: AlertTriangle,
    badgeCls: "bg-accent-soft text-accent",
    barCls: "bg-accent",
  },
  info: {
    icon: Info,
    badgeCls: "bg-surface-muted text-ink",
    barCls: "bg-ink",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    ({ title, description = "", tone = "info", duration = 3600 }) => {
      const id = crypto.randomUUID();
      setToasts((prev) => [
        ...prev.slice(-3),
        { id, title, description, tone, duration },
      ]);
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ pushToast, dismiss }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-4 inset-e-4 z-60 flex w-[min(23rem,calc(100vw-2rem))] flex-col gap-2.5 sm:top-auto sm:bottom-5"
      >
        {toasts.map((toast) => {
          const meta = TONE_META[toast.tone] || TONE_META.info;
          const Icon = meta.icon;
          return (
            <div
              key={toast.id}
              role={toast.tone === "error" ? "alert" : "status"}
              className="sf-toast-in pointer-events-auto relative overflow-hidden rounded-2xl border border-border-strong bg-surface-glass p-3.5 text-ink backdrop-blur-xl"
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl ${meta.badgeCls}`}
                >
                  <Icon className="size-4" strokeWidth={2} />
                </span>

                <div className="min-w-0 flex-1 text-start">
                  <p className="text-xs font-semibold tracking-tight text-ink sm:text-sm">
                    {toast.title}
                  </p>
                  {toast.description ? (
                    <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                      {toast.description}
                    </p>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  aria-label="Dismiss notification"
                  className="shrink-0 rounded-full p-1 text-ink-muted transition-colors hover:bg-surface-muted hover:text-ink cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              {toast.duration > 0 ? (
                <span
                  aria-hidden="true"
                  style={{ "--sf-toast-duration": `${toast.duration}ms` }}
                  className={`sf-toast-bar absolute inset-x-0 bottom-0 h-0.5 ${meta.barCls}`}
                />
              ) : null}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider.");
  return ctx;
};