import { Suspense } from "react";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";
import { CheckoutEngineClient } from "@/components/checkout/CheckoutEngineClient";
import { DesignStudioDock } from "@/components/foundation/DesignStudioDock";
import { Skeleton } from "@/components/ui";

export const metadata = {
  title: "Secure Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <Suspense
        fallback={
          <div className="mx-auto max-w-5xl space-y-6 p-6">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-96 w-full" />
          </div>
        }
      >
        <CheckoutEngineClient />
        <DesignStudioDock />
      </Suspense>
    </>
  );
};