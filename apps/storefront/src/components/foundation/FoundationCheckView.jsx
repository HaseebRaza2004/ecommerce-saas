"use client";

import { useState } from "react";
import { useStore } from "@/context/StoreContext";
import { useLocale } from "@/context/LocaleContext";
import { useCurrency } from "@/context/CurrencyContext";
import { useToast } from "@/context/ToastContext";
import {
  Badge,
  Button,
  Card,
  Input,
  PriceDisplay,
  Select,
} from "@/components/ui";

const LOCALE_OPTIONS = [
  { value: "en", label: "English (LTR)" },
  { value: "ur", label: "اردو (RTL)" },
  { value: "ar", label: "العربية (RTL)" },
];

export function FoundationCheckView() {
  const { store } = useStore();
  const { locale, setLocale, dir } = useLocale();
  const { displayCurrency, visitorCountry } = useCurrency();
  const { pushToast } = useToast();
  const [sampleText, setSampleText] = useState("");

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-12">
      <div className="space-y-2 border-b border-border-subtle pb-6 text-start">
        <Badge tone="softAccent">Step 1 Foundation Active</Badge>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
          {store.storeName}
        </h1>
        <p className="text-sm text-ink-muted">
          Domain:{" "}
          <span className="font-medium text-ink">{store.domainUrl}</span> ·
          Direction: <span className="uppercase">{dir}</span> · Region:{" "}
          <span>{visitorCountry}</span> ({displayCurrency})
        </p>
      </div>

      <Card className="grid gap-6 p-6 md:grid-cols-2">
        <div className="space-y-4">
          <Select
            label="Test Live RTL / LTR Mirroring"
            options={LOCALE_OPTIONS}
            value={locale}
            onChange={setLocale}
          />
          <Input
            label="Token-Driven Field"
            placeholder="Inherits merchant input_borders..."
            value={sampleText}
            onChange={(e) => setSampleText(e.target.value)}
          />
        </div>
        <div className="flex flex-col justify-between gap-4 border-t border-border-subtle pt-4 md:border-s md:border-t-0 md:ps-6 md:pt-0">
          <PriceDisplay price={12500} compareAtPrice={15600} size="lg" />
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() =>
                pushToast({
                  title: "Tokens & Proxy Ready",
                  description: `Loaded ${store.storeName} cleanly.`,
                })
              }
            >
              Test Primary CTA
            </Button>
            <Button variant="accent">Accent CTA</Button>
            <Button variant="outline">Outline</Button>
          </div>
        </div>
      </Card>
    </main>
  );
};