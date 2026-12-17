"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw } from "lucide-react";
import { catalogService } from "@/services/catalog.service";
import { flattenCategoryTree } from "@/lib/catalogHelpers";
import { useAuth } from "@/context/AuthContext";
import { useLocale } from "@/context/LocaleContext";
import { PageHeader } from "@/components/ui/PageHeader";
import { SegmentedTabs } from "@/components/ui/SegmentedTabs";
import { Button } from "@/components/ui/Button";
import { Alert } from "@/components/ui/Alert";
import { Skeleton } from "@/components/ui/Skeleton";
import { ProductsTab } from "@/components/catalog/ProductsTab";
import { CategoriesTab } from "@/components/catalog/CategoriesTab";
import { PromotionsTab } from "@/components/catalog/PromotionsTab";
import { ReviewsTab } from "@/components/catalog/ReviewsTab";

export function CatalogHub() {
  const { can } = useAuth();
  const { t } = useLocale();
  const canProducts = can("products.manage");
  const canPromos = can("promotions.manage");
  const canReviews = can("reviews.manage");

  const [tab, setTab] = useState(canProducts ? "products" : "promotions");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [categoriesTree, setCategoriesTree] = useState([]);
  const [products, setProducts] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  const flatCategories = useMemo(
    () => flattenCategoryTree(categoriesTree),
    [categoriesTree],
  );

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      canProducts
        ? catalogService.getCategories(controller.signal)
        : Promise.resolve(null),
      canProducts || canReviews
        ? catalogService.getProducts(
            { page: 1, limit: 50, categoryId: categoryFilter },
            controller.signal,
          )
        : Promise.resolve(null),
      canPromos
        ? catalogService.getPromotions(controller.signal)
        : Promise.resolve(null),
    ])
      .then(([catRes, prodRes, promoRes]) => {
        if (controller.signal.aborted) return;
        if (catRes) setCategoriesTree(catRes.tree || []);
        if (prodRes)
          setProducts(
            Array.isArray(prodRes)
              ? prodRes
              : prodRes.items || prodRes.products || [],
          );
        if (promoRes)
          setPromotions(
            Array.isArray(promoRes) ? promoRes : promoRes.items || [],
          );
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
  }, [canProducts, canReviews, canPromos, categoryFilter, reloadTick]);

  const triggerReload = () => {
    setLoading(true);
    setReloadTick((n) => n + 1);
  };

  const tabs = [
    ...(canProducts
      ? [
          { id: "products", label: t("prodTabLabel"), count: products.length },
          {
            id: "categories",
            label: t("catTabLabel"),
            count: flatCategories.length,
          },
        ]
      : []),
    ...(canPromos
      ? [
          {
            id: "promotions",
            label: t("promoTabLabel"),
            count: promotions.length,
          },
        ]
      : []),
    ...(canReviews ? [{ id: "reviews", label: t("revTabLabel") }] : []),
  ];

  return (
    <div className="animate-fade-in space-y-6">
      <PageHeader
        title={t("catHubTitle")}
        subtitle={t("catHubSub")}
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={triggerReload}
            disabled={loading}
            className="rounded-full"
          >
            <RefreshCw
              className={`size-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>{t("refresh")}</span>
          </Button>
        }
      />

      <SegmentedTabs tabs={tabs} activeId={tab} onChange={setTab} />
      {error && <Alert tone="error" message={error} />}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-16 w-full rounded-2xl" />
          <Skeleton className="h-16 w-full rounded-2xl" />
        </div>
      ) : (
        <>
          {tab === "products" && canProducts && (
            <ProductsTab
              products={products}
              flatCategories={flatCategories}
              categoryFilter={categoryFilter}
              onCategoryFilter={(val) => {
                setLoading(true);
                setCategoryFilter(val);
              }}
              onReload={triggerReload}
            />
          )}
          {tab === "categories" && canProducts && (
            <CategoriesTab
              flatCategories={flatCategories}
              onReload={triggerReload}
            />
          )}
          {tab === "promotions" && canPromos && (
            <PromotionsTab promotions={promotions} onReload={triggerReload} />
          )}
          {tab === "reviews" && canReviews && (
            <ReviewsTab products={products} />
          )}
        </>
      )}
    </div>
  );
};