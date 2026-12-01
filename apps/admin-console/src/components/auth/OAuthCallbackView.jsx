"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, ShieldAlert } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { Card } from "@/components/ui/Card";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { StorePickerModal } from "@/components/auth/StorePickerModal";

export function OAuthCallbackView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { exchangeOAuthCode } = useAuth();
  const { t } = useLocale();
  const exchangedRef = useRef(false);

  const code = searchParams.get("code") || "";
  const urlError = searchParams.get("error") || "";
  const initialError = urlError || (!code ? t("oauthMissingCode") : "");

  const [apiError, setApiError] = useState("");
  const [storeSelection, setStoreSelection] = useState(null);

  useEffect(() => {
    if (!code || urlError || exchangedRef.current) return;
    exchangedRef.current = true;

    exchangeOAuthCode(code)
      .then((res) => {
        if (res?.requires_store_selection) setStoreSelection(res);
        else router.replace("/dashboard");
      })
      .catch((err) => setApiError(err.message));
  }, [code, urlError, exchangeOAuthCode, router]);

  const finalError = initialError || apiError;

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas p-4">
      <Card className="w-full max-w-md space-y-4 text-center">
        {finalError ? (
          <>
            <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-danger-soft text-danger">
              <ShieldAlert className="size-5" />
            </div>
            <h1 className="text-base font-semibold text-ink">
              {t("oauthFailedTitle")}
            </h1>
            <Alert tone="error" message={finalError} />
            <Button fullWidth onClick={() => router.replace("/login")}>
              {t("backToSignIn")}
            </Button>
          </>
        ) : (
          <div className="space-y-3 py-4">
            <Loader2 className="mx-auto size-7 animate-spin text-brand" />
            <h1 className="text-base font-semibold text-ink">
              {t("oauthCompleting")}
            </h1>
            <p className="text-xs text-muted">{t("oauthSub")}</p>
          </div>
        )}
      </Card>

      <StorePickerModal
        selection={storeSelection}
        onClose={() => router.replace("/login")}
        onSuccess={() => router.replace("/dashboard")}
      />
    </div>
  );
};