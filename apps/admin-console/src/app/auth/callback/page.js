import { Suspense } from "react";
import { OAuthCallbackView } from "@/components/auth/OAuthCallbackView";
import { Skeleton } from "@/components/ui/Skeleton";

export const instant = false;

export const metadata = {
  title: "Authenticating — Commercia Console",
};

export default function OAuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
          <Skeleton className="h-40 w-full max-w-md rounded-2xl" />
        </div>
      }
    >
      <OAuthCallbackView />
    </Suspense>
  );
};