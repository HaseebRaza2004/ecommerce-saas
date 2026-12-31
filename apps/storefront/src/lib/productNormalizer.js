import { DEMO_PRODUCTS } from "@/data/productsDemo.data";

function isSafeImage(url) {
  if (typeof url !== "string" || !url.startsWith("http")) return false;
  return !/\.svg(?:\?|$)/i.test(url);
}

function normalizeVariant(v, product, idx) {
  const opts = v?.options || {};
  const color = opts.color || v?.color || "";
  const colorHex = opts.colorHex || v?.colorHex || "";
  const size = opts.size || v?.size || "";
  const imageUrl = isSafeImage(v?.imageUrl) ? v.imageUrl : "";

  return {
    id: v?.id || `${product.id}-var-${idx}`,
    title: v?.title || [color, size].filter(Boolean).join(" / ") || "Standard",
    sku: v?.sku || `${product.slug || product.id}-${idx + 1}`,
    color,
    colorHex,
    size,
    imageUrl,
    price: Number(v?.price ?? product.basePrice ?? 0),
    compareAtPrice:
      v?.compareAtPrice != null
        ? Number(v.compareAtPrice)
        : product.compareAtPrice != null
          ? Number(product.compareAtPrice)
          : null,
    stockCount: Number(v?.stockCount ?? product.stockCount ?? 0),
    weightGrams: Number(v?.weightGrams ?? product.weightGrams ?? 500),
  };
}

export function normalizeProducts(rawProducts = []) {
  const hasLive = Array.isArray(rawProducts) && rawProducts.length > 0;
  const source = hasLive ? rawProducts : DEMO_PRODUCTS;

  return source
    .filter((p) => p && p.title)
    .map((product) => {
      const safeImages = Array.isArray(product.images)
        ? product.images.filter(isSafeImage)
        : [];
      const primaryImage = safeImages[0] || "";
      const secondaryImage = safeImages[1] || "";

      const rawVariants =
        Array.isArray(product.variants) && product.variants.length > 0
          ? product.variants
          : [
              {
                id: `${product.id}-default`,
                title: "Default",
                sku: product.slug || product.id,
                imageUrl: primaryImage,
                price: product.basePrice,
                compareAtPrice: product.compareAtPrice,
                stockCount: product.stockCount ?? 25,
                weightGrams: product.weightGrams ?? 500,
              },
            ];

      const variants = rawVariants.map((v, idx) => {
        const normalized = normalizeVariant(v, product, idx);
        return {
          ...normalized,
          imageUrl: normalized.imageUrl || primaryImage,
        };
      });

      const firstCategory =
        Array.isArray(product.categories) && product.categories[0]?.name
          ? product.categories[0].name
          : product.categoryName || "Collection";

      return {
        id: product.id || product.slug,
        slug: product.slug || product.id,
        title: product.title,
        description: product.description || "",
        categoryName: firstCategory,
        primaryImage,
        secondaryImage,
        trackInventory: product.trackInventory !== false,
        productType: product.productType || "physical",
        rating: Number(product.averageRating ?? product.rating ?? 0),
        reviewCount: Number(product.reviewCount ?? 0),
        variants,
      };
    });
}

export function normalizeSingleProduct(rawProduct, fallbackSlug = "") {
  if (rawProduct && rawProduct.title) {
    const normalized = normalizeProducts([rawProduct])[0];
    return {
      ...normalized,
      categories: Array.isArray(rawProduct.categories)
        ? rawProduct.categories
        : [],
      dimensions: rawProduct.dimensions || null,
      weightGrams: Number(rawProduct.weightGrams ?? 500),
      isDemoFallback: false,
    };
  }

  if (fallbackSlug) {
    const demoMatch = DEMO_PRODUCTS.find(
      (p) => p.slug === fallbackSlug || p.id === fallbackSlug,
    );
    if (demoMatch) {
      const normalized = normalizeProducts([demoMatch])[0];
      return {
        ...normalized,
        categories: [
          {
            id: `cat-${demoMatch.categoryName.toLowerCase()}`,
            name: demoMatch.categoryName,
            slug: demoMatch.categoryName.toLowerCase().replace(/\s+/g, "-"),
          },
        ],
        dimensions: null,
        weightGrams: demoMatch.variants[0]?.weightGrams ?? 500,
        isDemoFallback: true,
      };
    }
  }

  return null;
};