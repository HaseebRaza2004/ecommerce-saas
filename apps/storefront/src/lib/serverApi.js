import "server-only";
import { API_ENDPOINTS } from "@/config/apiEndpoints";
import { getBackendBaseUrl } from "@/lib/proxyHelpers";

export async function serverStoreFetch(
  endpoint,
  { domain, query = null, revalidate = 60, tags = [] } = {},
) {
  let url = `${getBackendBaseUrl()}${endpoint}`;
  const params = new URLSearchParams();

  if (domain) params.set("domain", domain);
  if (query && typeof query === "object") {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== "") {
        params.set(key, String(value));
      }
    }
  }

  const qs = params.toString();
  if (qs) url += (url.includes("?") ? "&" : "?") + qs;

  const res = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      ...(domain ? { "x-store-domain": domain } : {}),
    },
    ...(revalidate === 0
      ? { cache: "no-store" }
      : { next: { revalidate, tags } }),
  });

  const payload = await res.json().catch(() => null);
  if (!res.ok || payload?.error) {
    return {
      ok: false,
      status: payload?.status || res.status,
      message: payload?.message || "Store data unavailable.",
      data: null,
    };
  }

  return {
    ok: true,
    status: 200,
    message: payload.message,
    data: payload.data,
  };
}

export async function fetchStoreBootstrap(domain) {
  return serverStoreFetch(API_ENDPOINTS.STOREFRONT.BOOTSTRAP, {
    domain,
    revalidate: 60,
    tags: [`tenant:${domain}`, `tenant:${domain}:bootstrap`],
  });
}

export async function fetchStoreCategories(domain) {
  return serverStoreFetch(API_ENDPOINTS.CATEGORIES.TREE, {
    domain,
    revalidate: 120,
    tags: [`tenant:${domain}`, `tenant:${domain}:categories`],
  });
}

export async function fetchStoreProducts(
  domain,
  { categoryId = "all", page = 1, limit = 24 } = {},
) {
  return serverStoreFetch(API_ENDPOINTS.PRODUCTS.LIST, {
    domain,
    query: { categoryId, page, limit },
    revalidate: 60,
    tags: [`tenant:${domain}`, `tenant:${domain}:products`],
  });
}

export async function fetchProductDetail(domain, slugOrId) {
  return serverStoreFetch(API_ENDPOINTS.PRODUCTS.DETAIL(slugOrId), {
    domain,
    revalidate: 60,
    tags: [
      `tenant:${domain}`,
      `tenant:${domain}:products`,
      `tenant:${domain}:product:${slugOrId}`,
    ],
  });
}

export async function fetchProductReviews(domain, productId) {
  return serverStoreFetch(API_ENDPOINTS.REVIEWS.BY_PRODUCT(productId), {
    domain,
    revalidate: 60,
    tags: [`tenant:${domain}`, `tenant:${domain}:reviews:${productId}`],
  });
}