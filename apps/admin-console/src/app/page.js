import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Skeleton } from "@/components/ui/Skeleton";

export const instant = false;

async function EntryRedirect() {
  const cookieStore = await cookies();
  const hasSession = cookieStore.has("jwt") || cookieStore.has("refresh_jwt");
  redirect(hasSession ? "/dashboard" : "/login");
}

function EntryFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <div className="w-full max-w-xs space-y-3 rounded-2xl border border-line bg-surface p-5">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-3 w-full" />
      </div>
    </div>
  );
}

export default function EntryPage() {
  return (
    <Suspense fallback={<EntryFallback />}>
      <EntryRedirect />
    </Suspense>
  );
};