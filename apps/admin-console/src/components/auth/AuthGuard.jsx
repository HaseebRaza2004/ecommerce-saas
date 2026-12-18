"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { ConsoleShellSkeleton } from "@/components/ui/skeletons/ConsoleShellSkeleton";

export function AuthGuard({ children }) {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
  }, [status, router]);

  if (status !== "authenticated") {
    return <ConsoleShellSkeleton />;
  }

  return children;
};