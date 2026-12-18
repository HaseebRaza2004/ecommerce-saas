"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { BRAND_CONFIG } from "@/config/brand.config";
import { Button } from "@/components/ui/Button";
import { AuthShowcasePanel } from "@/components/auth/AuthShowcasePanel";
import { AuthScreenSkeleton } from "@/components/ui/skeletons/AuthScreenSkeleton";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { StorePickerModal } from "@/components/auth/StorePickerModal";

export function UnifiedAuthScreen() {
  const { status } = useAuth();
  const { t } = useLocale();
  const router = useRouter();
  const [view, setView] = useState("login");
  const [hasSwitched, setHasSwitched] = useState(false);
  const [storeSelection, setStoreSelection] = useState(null);

  useEffect(() => {
    if (status === "authenticated") router.replace("/dashboard");
  }, [status, router]);

  if (status === "loading" || status === "authenticated") {
    return <AuthScreenSkeleton />;
  }

  const isRegister = view === "register";

  const handleToggleView = () => {
    setHasSwitched(true);
    setView((prev) => (prev === "login" ? "register" : "login"));
  };

  const handleSuccess = () => {
    setStoreSelection(null);
    router.replace("/dashboard");
  };

  const animClass = !hasSwitched
    ? "animate-fade-in"
    : isRegister
      ? "animate-auth-forward"
      : "animate-auth-back";

  return (
    <div className="flex min-h-screen w-full flex-col bg-surface lg:flex-row">
      <AuthShowcasePanel />

      <main className="order-1 flex flex-1 flex-col justify-between bg-surface px-5 py-6 sm:px-10 lg:order-2 lg:min-h-screen lg:px-14">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-sm font-bold text-brand-ink shadow-xs">
              C
            </span>
            <span className="text-base font-bold text-ink">
              {BRAND_CONFIG.name}
            </span>
          </div>

          <div className="ms-auto">
            <Button
              variant="link"
              onClick={handleToggleView}
              className="group text-sm font-normal text-muted"
            >
              <span>{isRegister ? t("haveStore") : t("newToBrand")}</span>
              <span className="ms-1.5 font-semibold text-brand underline-offset-4 transition-colors group-hover:text-brand-hover group-hover:underline">
                {isRegister ? t("signIn") : t("createStore")}
              </span>
            </Button>
          </div>
        </header>

        <div
          key={view}
          className={`${animClass} mx-auto my-8 w-full max-w-md space-y-6`}
        >
          <div className="space-y-1.5 text-start">
            <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              {isRegister ? t("createStoreTitle") : t("welcomeBack")}
            </h2>
            <p className="text-sm text-muted">
              {isRegister ? t("createStoreSub") : t("signInSub")}
            </p>
          </div>

          {isRegister ? (
            <RegisterForm onSuccess={handleSuccess} />
          ) : (
            <LoginForm
              onSuccess={handleSuccess}
              onStoreSelection={setStoreSelection}
            />
          )}
        </div>

        <footer className="mx-auto flex w-full max-w-md flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="size-3.5 text-brand" />
            <span>{t("cloudflareShield")}</span>
          </span>
          <nav aria-label="Legal links" className="flex items-center gap-2">
            <Link
              href="/legal/privacy"
              className="transition-colors hover:text-brand hover:underline"
            >
              {t("legalPrivacy")}
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href="/legal/terms"
              className="transition-colors hover:text-brand hover:underline"
            >
              {t("legalTerms")}
            </Link>
            <span aria-hidden="true">·</span>
            <Link
              href="/legal/security"
              className="transition-colors hover:text-brand hover:underline"
            >
              {t("legalSecurity")}
            </Link>
          </nav>
        </footer>
      </main>

      <StorePickerModal
        selection={storeSelection}
        onClose={() => setStoreSelection(null)}
        onSuccess={handleSuccess}
      />
    </div>
  );
};