"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { apiRequest } from "@/lib/apiClient";

const CurrencyContext = createContext(null);

export function CurrencyProvider({
  baseCurrency = "PKR",
  visitorCountry = "PK",
  enableAutoGeoCurrency = true,
  children,
}) {
  const [fx, setFx] = useState({
    displayCurrency: baseCurrency,
    exchangeRate: 1,
  });

  useEffect(() => {
    if (!enableAutoGeoCurrency || !visitorCountry) return undefined;
    const controller = new AbortController();

    apiRequest(API_ENDPOINTS.PAYMENTS.CURRENCY_QUOTE, {
      query: { country: visitorCountry, amount: 100 },
      signal: controller.signal,
    })
      .then((quote) => {
        if (quote?.display_currency && Number(quote.exchange_rate) > 0) {
          setFx({
            displayCurrency: quote.display_currency,
            exchangeRate: Number(quote.exchange_rate),
          });
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, [enableAutoGeoCurrency, visitorCountry]);

  const formatPrice = useCallback(
    (baseAmount) => {
      const numeric = Number(baseAmount || 0) * fx.exchangeRate;
      try {
        return new Intl.NumberFormat(undefined, {
          style: "currency",
          currency: fx.displayCurrency,
          maximumFractionDigits: fx.displayCurrency === "PKR" ? 0 : 2,
        }).format(numeric);
      } catch {
        return `${fx.displayCurrency} ${numeric.toFixed(0)}`;
      }
    },
    [fx.displayCurrency, fx.exchangeRate],
  );

  return (
    <CurrencyContext.Provider
      value={{
        baseCurrency,
        displayCurrency: fx.displayCurrency,
        exchangeRate: fx.exchangeRate,
        visitorCountry,
        formatPrice,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx)
    throw new Error("useCurrency must be used inside CurrencyProvider.");
  return ctx;
};