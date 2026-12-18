import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ConsoleShellSkeleton } from "@/components/ui/skeletons/ConsoleShellSkeleton";

export const instant = false;

async function EntryRedirect() {
  const cookieStore = await cookies();
  const hasSession = cookieStore.has("jwt") || cookieStore.has("refresh_jwt");
  redirect(hasSession ? "/dashboard" : "/login");
}

export default function EntryPage() {
  return (
    <Suspense fallback={<ConsoleShellSkeleton />}>
      <EntryRedirect />
    </Suspense>
  );
};