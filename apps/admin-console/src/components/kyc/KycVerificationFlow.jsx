"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { kycService } from "@/services/kyc.service";
import {
  validateKycBankStep,
  validateKycIdentityStep,
} from "@/lib/kycValidators";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { KycStatusBanner } from "@/components/kyc/KycStatusBanner";
import { KycIdentityStep } from "@/components/kyc/KycIdentityStep";
import { LiveFlashCamera } from "@/components/kyc/LiveFlashCamera";
import { KycBankStep } from "@/components/kyc/KycBankStep";

export function KycVerificationFlow() {
  const { refreshProfile } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();

  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState("identity");
  const [identity, setIdentity] = useState({
    cnicNumber: "",
    cnicExpiryDate: "",
    cnicFrontObjectKey: "",
    cnicBackObjectKey: "",
  });
  const [liveness, setLiveness] = useState(null);
  const [bank, setBank] = useState({
    bankName: "",
    accountTitle: "",
    iban: "",
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    kycService
      .getStatus(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setStatusData(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setApiError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const isLocked =
    statusData?.kyc_status === "verified" ||
    statusData?.kyc_status === "under_review";

  const handleNext = () => {
    setApiError("");
    if (step === "identity") {
      const e = validateKycIdentityStep(identity);
      setErrors(e);
      if (Object.keys(e).length === 0) setStep("liveness");
      return;
    }
    if (step === "liveness") {
      if (!liveness?.kycSessionToken) {
        setApiError(t("kycCompleteLivenessFirst"));
        return;
      }
      setStep("bank");
    }
  };

  const handleSubmit = async () => {
    setApiError("");
    const idErr = validateKycIdentityStep(identity);
    if (Object.keys(idErr).length > 0) {
      setErrors(idErr);
      setStep("identity");
      return;
    }
    if (!liveness?.kycSessionToken) {
      setApiError(t("kycCompleteLivenessFirst"));
      setStep("liveness");
      return;
    }
    const bankErr = validateKycBankStep(bank);
    setErrors(bankErr);
    if (Object.keys(bankErr).length > 0) return;

    setSubmitting(true);
    try {
      await kycService.submitKyc({
        ...identity,
        ...liveness,
        bankDetails: {
          bankName: bank.bankName.trim(),
          accountTitle: bank.accountTitle.trim(),
          iban: bank.iban.trim(),
        },
      });
      const latest = await kycService.getStatus();
      setStatusData(latest);
      await refreshProfile();
      showToast({
        title: t("kycSubmittedTitle"),
        message: t("kycReviewDesc"),
        tone: "success",
      });
    } catch (err) {
      setApiError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { id: "identity", label: `1. ${t("kycTabIdentity")}` },
    { id: "liveness", label: `2. ${t("kycTabLiveness")}` },
    { id: "bank", label: `3. ${t("kycTabBank")}` },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader title={t("kycPageTitle")} subtitle={t("kycPageSub")} />
      {apiError && <Alert tone="error" message={apiError} />}

      {loading ? (
        <Skeleton className="h-64 w-full rounded-2xl" />
      ) : (
        <>
          <KycStatusBanner statusData={statusData} />

          {!isLocked && (
            <div className="space-y-5">
              <SegmentedTabs tabs={tabs} activeId={step} onChange={setStep} />

              {step === "identity" && (
                <KycIdentityStep
                  form={identity}
                  errors={errors}
                  onPatch={(p) => setIdentity((prev) => ({ ...prev, ...p }))}
                />
              )}
              {step === "liveness" && (
                <LiveFlashCamera
                  completedProof={liveness}
                  onComplete={(proof) => setLiveness(proof)}
                />
              )}
              {step === "bank" && (
                <KycBankStep
                  bank={bank}
                  errors={errors}
                  onPatch={(p) => setBank((prev) => ({ ...prev, ...p }))}
                />
              )}

              <div className="flex items-center justify-between gap-3">
                <Button
                  variant="secondary"
                  size="md"
                  disabled={step === "identity" || submitting}
                  onClick={() =>
                    setStep(step === "bank" ? "liveness" : "identity")
                  }
                  className="rounded-full"
                >
                  <ArrowLeft className="size-4 rtl:rotate-180" />
                  <span>{t("kycBackBtn")}</span>
                </Button>

                {step === "bank" ? (
                  <Button
                    variant="primary"
                    size="md"
                    loading={submitting}
                    onClick={handleSubmit}
                    className="rounded-full px-5"
                  >
                    <ShieldCheck className="size-4" />
                    <span>{t("kycSubmitBtn")}</span>
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={handleNext}
                    className="rounded-full px-5"
                  >
                    <span>{t("kycNextBtn")}</span>
                    <ArrowRight className="size-4 rtl:rotate-180" />
                  </Button>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};