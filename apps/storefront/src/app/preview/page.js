import { Suspense } from "react";
import { headers } from "next/headers";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StoreProviders } from "@/components/providers/StoreProviders";
import { StoreStateScreen } from "@/components/states/StoreStateScreen";
import { PreviewBridgeClient } from "@/components/preview/PreviewBridgeClient";
import { Skeleton } from "@/components/ui";
import {
  fetchStoreBootstrap,
  fetchStoreCategories,
  fetchStoreProducts,
} from "@/lib/serverApi";
import { normalizeStoreBootstrap, serializeThemeCss } from "@/lib/themeTokens";
import { isRtlLocale } from "@/data/locales";
import {
  resolveDomainFromHost,
  resolveVisitorCountry,
} from "@/lib/proxyHelpers";

export const metadata = {
  title: "Live Storefront Preview",
  robots: { index: false, follow: false },
};

async function PreviewContent({ searchParams }) {
  const query = await searchParams;
  const reqHeaders = await headers();
  const visitorCountry = resolveVisitorCountry(reqHeaders);

  const requestedDomain =
    typeof query?.domain === "string" && query.domain.trim()
      ? query.domain.trim().toLowerCase()
      : resolveDomainFromHost(
          reqHeaders.get("x-forwarded-host") || reqHeaders.get("host") || "",
        );

  const isEmbedded = query?.embed === "1" || query?.embed === "true";

  const [bootRes, catRes, prodRes] = await Promise.all([
    fetchStoreBootstrap(requestedDomain),
    fetchStoreCategories(requestedDomain),
    fetchStoreProducts(requestedDomain, { limit: 12 }),
  ]);

  if (!bootRes.ok || !bootRes.data) {
    return <StoreStateScreen mode="unavailable" />;
  }

  const store = normalizeStoreBootstrap(bootRes.data);
  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];
  const products = Array.isArray(prodRes?.data?.items)
    ? prodRes.data.items
    : [];
  const isRtl = isRtlLocale(store.localization.defaultLanguage);
  const cssVars = serializeThemeCss(store.theme, isRtl);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: cssVars }} />
      <div
        data-button-shape={store.ui.globalStyles.buttonShape}
        data-input-borders={store.ui.globalStyles.inputBorders}
        data-motion={store.ui.globalStyles.motionPreset}
        data-surface-style={store.ui.globalStyles.surfaceStyle}
        className="sf-ambient-canvas min-h-dvh bg-surface text-ink"
      >
        <StoreProviders
          initialStore={store}
          visitorCountry={visitorCountry}
          isPreview
        >
          <PreviewBridgeClient
            categories={categories}
            products={products}
            isEmbedded={isEmbedded}
          />
        </StoreProviders>
      </div>
    </>
  );
}

export default function StorefrontPreviewPage({ searchParams }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-130 w-full" />
          </div>
        }
      >
        <PreviewContent searchParams={searchParams} />
      </Suspense>
    </>
  );
};