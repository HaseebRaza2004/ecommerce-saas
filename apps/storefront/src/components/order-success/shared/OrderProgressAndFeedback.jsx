"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useLocale } from "@/context/LocaleContext";
import { deriveOrderProgressIndex } from "@/lib/checkoutValidators";

const EMOJIS = ["😍", "😊", "😐", "😕"];

export function OrderProgressBar({ status = "confirmed" }) {
  const { t } = useLocale();
  const activeIdx = deriveOrderProgressIndex(status);
  const steps = [
    t("orderSuccess.stepConfirmed"),
    t("orderSuccess.stepPacking"),
    t("orderSuccess.stepShipped"),
    t("orderSuccess.stepDelivered"),
  ];

  return (
    <ol className="grid grid-cols-4 gap-2">
      {steps.map((label, idx) => {
        const done = idx <= activeIdx;
        return (
          <li
            key={label}
            className="flex flex-col items-center gap-2 text-center"
          >
            <div className="relative flex w-full items-center justify-center">
              <span
                className={`z-10 inline-flex size-7 items-center justify-center rounded-full text-xs font-bold tabular-nums ${
                  done
                    ? "bg-primary text-on-primary"
                    : "bg-surface-muted text-ink-muted"
                }`}
              >
                {done ? <Check className="size-3.5" /> : idx + 1}
              </span>
            </div>
            <span
              className={`text-[11px] font-medium ${
                done ? "text-ink" : "text-ink-muted"
              }`}
            >
              {label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function InstantEmojiFeedback() {
  const { t } = useLocale();
  const [picked, setPicked] = useState("");

  return (
    <div className="sf-no-print sf-surface-muted flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-start">
      <p className="text-xs font-medium text-ink">
        {picked
          ? t("orderSuccess.feedbackThanks")
          : t("orderSuccess.feedbackTitle")}
      </p>
      <div className="flex items-center gap-1.5">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => setPicked(emoji)}
            aria-label={`Rate ${emoji}`}
            className={`inline-flex size-9 items-center justify-center rounded-full text-base transition-transform hover:scale-110 active:scale-95 cursor-pointer ${
              picked === emoji
                ? "bg-primary/15 ring-2 ring-primary"
                : "bg-surface"
            }`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};