import { Suspense } from "react";
import { headers } from "next/headers";
import { fetchStoreBootstrap } from "@/lib/serverApi";
import { normalizeStoreBootstrap, serializeThemeCss } from "@/lib/themeTokens";
import { isRtlLocale } from "@/data/locales";
import { resolveVisitorCountry } from "@/lib/proxyHelpers";
import { StoreProviders } from "@/components/providers/StoreProviders";
import { StoreStateScreen } from "@/components/states/StoreStateScreen";
import { Skeleton } from "@/components/ui";

export async function generateMetadata({ params }) {
  const { domain } = await params;
  const res = await fetchStoreBootstrap(domain);
  if (!res.ok || !res.data) {
    return {
      title: "Store Unavailable",
      robots: { index: false, follow: false },
    };
  }

  const store = normalizeStoreBootstrap(res.data);
  return {
    title: {
      default: store.storeName,
      template: `%s | ${store.storeName}`,
    },
    description: `Shop authentic products online at ${store.storeName}.`,
    icons: store.theme.faviconUrl
      ? { icon: store.theme.faviconUrl }
      : undefined,
    alternates: { canonical: `https://${domain}` },
  };
}

async function TenantShell({ params, children }) {
  const { domain } = await params;
  const reqHeaders = await headers();
  const visitorCountry = resolveVisitorCountry(reqHeaders);
  const res = await fetchStoreBootstrap(domain);

  if (!res.ok || !res.data) {
    return <StoreStateScreen mode="unavailable" />;
  }

  const store = normalizeStoreBootstrap(res.data);
  if (store.status === "suspended") {
    return <StoreStateScreen mode="unavailable" storeName={store.storeName} />;
  }
  if (store.status === "maintenance") {
    return <StoreStateScreen mode="maintenance" storeName={store.storeName} />;
  }
  if (store.launchStatus && store.launchStatus !== "approved") {
    return (
      <StoreStateScreen mode="pending_approval" storeName={store.storeName} />
    );
  }

  const isRtl = isRtlLocale(store.localization.defaultLanguage);
  const cssVars = serializeThemeCss(store.theme, isRtl);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cssVars }} />
      <div
        dir={isRtl ? "rtl" : "ltr"}
        lang={store.localization.defaultLanguage}
        data-button-shape={store.ui.globalStyles.buttonShape}
        data-input-borders={store.ui.globalStyles.inputBorders}
        data-motion={store.ui.globalStyles.motionPreset}
        data-surface-style={store.ui.globalStyles.surfaceStyle}
        className="sf-ambient-canvas flex min-h-dvh flex-col bg-surface text-ink"
      >
        <StoreProviders initialStore={store} visitorCountry={visitorCountry}>
          {children}
        </StoreProviders>
      </div>
    </>
  );
}

function BootFallback() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8">
      <Skeleton className="h-14 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function TenantLayout({ params, children }) {
  return (
    <Suspense fallback={<BootFallback />}>
      <TenantShell params={params}>{children}</TenantShell>
    </Suspense>
  );
}