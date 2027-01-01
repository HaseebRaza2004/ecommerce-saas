import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { StorefrontHeaderShell } from "@/components/navigation/StorefrontHeaderShell";
import { StorefrontFooterShell } from "@/components/footer/StorefrontFooterShell";
import { WhatsAppFloatingCta } from "@/components/footer/WhatsAppFloatingCta";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { OrderTrackingClient } from "@/components/tracking/OrderTrackingClient";
import { Skeleton } from "@/components/ui";
import { fetchStoreCategories } from "@/lib/serverApi";

export const metadata = {
  title: "Track Order",
  robots: { index: false, follow: false },
};

async function TrackContent({ params, searchParams }) {
  const { domain } = await params;
  const query = await searchParams;
  const catRes = await fetchStoreCategories(domain);
  const categories = Array.isArray(catRes?.data?.tree) ? catRes.data.tree : [];

  return (
    <>
      <StorefrontHeaderShell categories={categories} activeTab="home" />
      <main className="flex-1">
        <OrderTrackingClient
          initialOrderNumber={
            typeof query?.orderNumber === "string" ? query.orderNumber : ""
          }
          initialPhone={typeof query?.phone === "string" ? query.phone : ""}
        />
      </main>
      <StorefrontFooterShell categories={categories} />
      <WhatsAppFloatingCta />
      <DesignStudioDock />
    </>
  );
}

export default function TrackOrderPage({ params, searchParams }) {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-2xl space-y-6 p-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <TrackContent params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
};