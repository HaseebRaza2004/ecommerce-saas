"use client";

import { StoreProvider } from "@/context/StoreContext";
import { LocaleProvider } from "@/context/LocaleContext";
import { CurrencyProvider } from "@/context/CurrencyContext";
import { ToastProvider } from "@/context/ToastContext";
import { StorefrontCartShell } from "@/components/cart/StorefrontCartShell";

export function StoreProviders({
  initialStore,
  visitorCountry = "PK",
  isPreview = false,
  children,
}) {
  return (
    <StoreProvider initialStore={initialStore} isPreview={isPreview}>
      <LocaleProvider
        defaultLanguage={initialStore.localization.defaultLanguage}
      >
        <CurrencyProvider
          baseCurrency={initialStore.localization.defaultCurrency}
          visitorCountry={visitorCountry}
          enableAutoGeoCurrency={
            initialStore.localization.enableAutoGeoCurrency
          }
        >
          <ToastProvider>
            {children}
            <StorefrontCartShell />
          </ToastProvider>
        </CurrencyProvider>
      </LocaleProvider>
    </StoreProvider>
  );
};