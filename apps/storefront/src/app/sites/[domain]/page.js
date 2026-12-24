import { Suspense } from "react";
import { FoundationCheckView } from "@/components/foundation/FoundationCheckView";
import { DynamicRouteMarker } from "@/components/foundation/DynamicRouteMarker";

export default function TenantHomePage() {
  return (
    <>
      <Suspense fallback={null}>
        <DynamicRouteMarker />
      </Suspense>
      <FoundationCheckView />
    </>
  );
};