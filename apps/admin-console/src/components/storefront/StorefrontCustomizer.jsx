"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { useToast } from "@/context/ToastContext";
import { storefrontService } from "@/services/storefront.service";
import {
  buildPoliciesPayload,
  buildThemePayload,
  normalizeStorefrontState,
} from "@/lib/storefrontDefaults";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { StorefrontBrandTab } from "@/components/storefront/StorefrontBrandTab";
import { StorefrontLayoutTab } from "@/components/storefront/StorefrontLayoutTab";
import { StorefrontPoliciesTab } from "@/components/storefront/StorefrontPoliciesTab";
import { StorefrontLivePreview } from "@/components/storefront/StorefrontLivePreview";

export function StorefrontCustomizer() {
  const { user } = useAuth();
  const { t } = useLocale();
  const { showToast } = useToast();
  const domain = user?.domainUrl || user?.domain_url || "";
  const storeName = user?.storeName || user?.store_name || "";

  const initial = normalizeStorefrontState(null, storeName);
  const [tab, setTab] = useState("brand");
  const [themeState, setThemeState] = useState(initial.themeState);
  const [policiesState, setPoliciesState] = useState(initial.policiesState);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    storefrontService
      .getBootstrap(domain, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const normalized = normalizeStorefrontState(data, storeName);
        setThemeState(normalized.themeState);
        setPoliciesState(normalized.policiesState);
        setError("");
      })
      .catch((err) => {
        if (!controller.signal.aborted && err?.name !== "AbortError")
          setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [domain, storeName]);

  const handleSave = async () => {
    setError("");
    if (tab !== "policies" && themeState.storeName.trim().length < 2) {
      setError("Store name must be at least 2 characters.");
      return;
    }
    setSaving(true);
    try {
      if (tab === "policies") {
        await storefrontService.updatePolicies(
          buildPoliciesPayload(policiesState),
        );
        showToast({
          title: t("sfSavePolicies"),
          message: t("sfSub"),
          tone: "success",
        });
      } else {
        await storefrontService.updateTheme(buildThemePayload(themeState));
        showToast({
          title: t("sfPublishTheme"),
          message: t("sfSub"),
          tone: "success",
        });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "brand", label: t("sfTabBrand") },
    { id: "layout", label: t("sfTabLayout") },
    { id: "policies", label: t("sfTabPolicies") },
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={t("sfTitle")}
        subtitle={t("sfSub")}
        actions={
          <Button
            variant="primary"
            size="sm"
            loading={saving}
            disabled={loading}
            onClick={handleSave}
            className="rounded-full px-4"
          >
            <Save className="size-3.5" />
            <span>
              {tab === "policies" ? t("sfSavePolicies") : t("sfPublishTheme")}
            </span>
          </Button>
        }
      />

      <SegmentedTabs tabs={tabs} activeId={tab} onChange={setTab} />
      {error && <Alert tone="error" message={error} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <Skeleton className="h-96 rounded-2xl xl:col-span-7" />
          <Skeleton className="h-96 rounded-2xl xl:col-span-5" />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-12">
          <div className="xl:col-span-7">
            {tab === "brand" && (
              <StorefrontBrandTab
                value={themeState}
                onPatch={(p) => setThemeState((prev) => ({ ...prev, ...p }))}
              />
            )}
            {tab === "layout" && (
              <StorefrontLayoutTab
                value={themeState}
                onPatch={(p) => setThemeState((prev) => ({ ...prev, ...p }))}
              />
            )}
            {tab === "policies" && (
              <StorefrontPoliciesTab
                value={policiesState}
                onPatch={(p) => setPoliciesState((prev) => ({ ...prev, ...p }))}
              />
            )}
          </div>
          <div className="xl:col-span-5">
            <StorefrontLivePreview state={themeState} domain={domain} />
          </div>
        </div>
      )}
    </div>
  );
};