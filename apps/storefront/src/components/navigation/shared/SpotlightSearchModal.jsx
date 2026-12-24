"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Loader2, Search } from "lucide-react";
import { Input, Modal, PriceDisplay } from "@/components/ui";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";
import { useLocale } from "@/context/LocaleContext";

export function SpotlightSearchModal({ open, onClose }) {
  const { t } = useLocale();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const timerRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const handleChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    clearTimeout(timerRef.current);
    abortRef.current?.abort();

    if (next.trim().length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    timerRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const data = await apiRequest(API_ENDPOINTS.PRODUCTS.LIST, {
          query: { search: next.trim(), limit: 6 },
          signal: controller.signal,
        });
        const items = Array.isArray(data?.items) ? data.items : [];
        const needle = next.trim().toLowerCase();
        setResults(
          items.filter((p) =>
            String(p.title || "")
              .toLowerCase()
              .includes(needle),
          ),
        );
      } catch {
        if (!controller.signal.aborted) setResults([]);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 260);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t("common.search")}
      maxWidth="max-w-xl"
    >
      <div className="space-y-4">
        <Input
          autoFocus
          value={query}
          onChange={handleChange}
          placeholder={t("nav.searchPlaceholder")}
          startIcon={
            loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )
          }
        />

        {query.trim().length < 2 ? (
          <p className="py-6 text-center text-xs text-ink-muted">
            {t("nav.searchHint")}
          </p>
        ) : results.length === 0 && !loading ? (
          <p className="py-6 text-center text-xs text-ink-muted">
            {t("nav.searchEmpty")}
          </p>
        ) : (
          <ul className="divide-y divide-border-subtle border-y border-border-subtle">
            {results.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/product/${item.slug || item.id}`}
                  onClick={onClose}
                  className="flex items-center justify-between gap-4 py-3 text-start transition-colors hover:bg-surface-muted"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {item.title}
                    </p>
                    <PriceDisplay
                      price={item.basePrice}
                      compareAtPrice={item.compareAtPrice}
                      size="sm"
                    />
                  </div>
                  <ArrowUpRight className="size-4 shrink-0 text-ink-muted rtl:-scale-x-100" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
};