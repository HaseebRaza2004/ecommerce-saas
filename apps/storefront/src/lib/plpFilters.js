export const SMART_FILTER_MIN_ITEMS = 6;

export function findCategoryTrail(tree = [], targetSlug = "") {
  const slug = String(targetSlug).toLowerCase();

  for (const node of tree) {
    if (String(node.slug || "").toLowerCase() === slug) {
      return [node];
    }
    if (Array.isArray(node.children) && node.children.length > 0) {
      const childTrail = findCategoryTrail(node.children, slug);
      if (childTrail.length > 0) {
        return [node, ...childTrail];
      }
    }
  }
  return [];
}

export function extractFilterFacets(products = []) {
  const colorMap = new Map();
  const sizes = new Set();
  let minPrice = Infinity;
  let maxPrice = 0;

  for (const product of products) {
    for (const v of product.variants || []) {
      const p = Number(v.price || 0);
      if (p > 0) {
        if (p < minPrice) minPrice = p;
        if (p > maxPrice) maxPrice = p;
      }
      if (v.color) {
        const key = v.color.toLowerCase();
        if (!colorMap.has(key)) {
          colorMap.set(key, {
            name: v.color,
            hex: v.colorHex || "var(--primary)",
          });
        }
      }
      if (v.size) sizes.add(String(v.size));
    }
  }

  return {
    colors: Array.from(colorMap.values()),
    sizes: Array.from(sizes),
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice: maxPrice > 0 ? maxPrice : 0,
  };
}

export function filterAndSortProducts(products = [], filters = {}) {
  const {
    search = "",
    color = "",
    size = "",
    maxPrice = null,
    inStockOnly = false,
    onSaleOnly = false,
    sortBy = "featured",
  } = filters;

  const needle = search.trim().toLowerCase();

  const filtered = products.filter((product) => {
    const variants = product.variants || [];

    if (needle) {
      const hay =
        `${product.title} ${product.categoryName} ${product.description}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }

    if (color) {
      const hasColor = variants.some(
        (v) => String(v.color || "").toLowerCase() === color.toLowerCase(),
      );
      if (!hasColor) return false;
    }

    if (size) {
      const hasSize = variants.some(
        (v) => String(v.size || "").toLowerCase() === size.toLowerCase(),
      );
      if (!hasSize) return false;
    }

    if (maxPrice !== null && Number(maxPrice) > 0) {
      const lowest = Math.min(...variants.map((v) => Number(v.price || 0)));
      if (lowest > Number(maxPrice)) return false;
    }

    if (inStockOnly && product.trackInventory) {
      const hasStock = variants.some((v) => (v.stockCount ?? 0) > 0);
      if (!hasStock) return false;
    }

    if (onSaleOnly) {
      const hasSale = variants.some(
        (v) => v.compareAtPrice && v.compareAtPrice > v.price,
      );
      if (!hasSale) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  const basePrice = (p) => Number(p.variants?.[0]?.price ?? 0);

  if (sortBy === "price_asc")
    sorted.sort((a, b) => basePrice(a) - basePrice(b));
  else if (sortBy === "price_desc")
    sorted.sort((a, b) => basePrice(b) - basePrice(a));
  else if (sortBy === "rating")
    sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0));

  return sorted;
};