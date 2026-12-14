export function flattenCategoryTree(nodes = [], depth = 0) {
  const result = [];
  for (const node of nodes) {
    result.push({ ...node, depth });
    if (Array.isArray(node.children) && node.children.length > 0) {
      result.push(...flattenCategoryTree(node.children, depth + 1));
    }
  }
  return result;
}

export function createEmptyVariant(basePrice = "", weightGrams = 250) {
  return {
    size: "",
    color: "",
    colorHex: "#0f766e",
    imageUrl: "",
    sku: "",
    barcode: "",
    price: basePrice,
    stockCount: 10,
    weightGrams,
  };
}

export function buildProductPayload(form) {
  const basePrice = Number(form.basePrice);
  const compareVal =
    form.compareAtPrice !== "" && form.compareAtPrice !== null
      ? Number(form.compareAtPrice)
      : null;

  const variants = (form.variants || []).map((v, idx) => ({
    size: String(v.size || "").trim() || undefined,
    color: String(v.color || "").trim() || undefined,
    colorHex: v.colorHex || undefined,
    imageUrl: v.imageUrl || undefined,
    sku: String(v.sku || `SKU-${Date.now()}-${idx + 1}`).trim(),
    barcode: String(v.barcode || "").trim() || undefined,
    price: Number(v.price || basePrice),
    stockCount: Math.max(0, Number(v.stockCount || 0)),
    weightGrams: Math.max(0, Number(v.weightGrams || form.weightGrams || 0)),
  }));

  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))];
  const colors = [...new Set(variants.map((v) => v.color).filter(Boolean))];

  return {
    title: form.title.trim(),
    description: form.description.trim(),
    basePrice,
    ...(compareVal && compareVal > basePrice
      ? { compareAtPrice: compareVal }
      : {}),
    images: (form.images || []).filter(Boolean),
    trackInventory: Boolean(form.trackInventory),
    productType: form.productType || "physical",
    weightGrams: Math.max(0, Number(form.weightGrams || 0)),
    status: form.status || "active",
    categoryIds: form.categoryIds || [],
    variantsMatrix: { sizes, colors },
    variants,
  };
};