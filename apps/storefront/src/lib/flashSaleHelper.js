export function extractFlashSaleDeals(normalizedProducts = []) {
  return normalizedProducts
    .map((product) => {
      const bestVariant =
        product.variants.find(
          (v) => v.compareAtPrice && v.compareAtPrice > v.price,
        ) || null;
      if (!bestVariant) return null;

      const discountPct = Math.round(
        ((bestVariant.compareAtPrice - bestVariant.price) /
          bestVariant.compareAtPrice) *
          100,
      );
      if (discountPct <= 0) return null;

      const stock = bestVariant.stockCount ?? 0;
      const fillPct = product.trackInventory
        ? Math.max(12, Math.min(92, 100 - stock * 5))
        : 64;

      return {
        product,
        variant: bestVariant,
        discountPct,
        stock,
        fillPct,
      };
    })
    .filter(Boolean)
    .sort((a, b) => b.discountPct - a.discountPct);
}

export function resolveFlashExpiryMs(explicitIso) {
  if (explicitIso) {
    const parsed = new Date(explicitIso).getTime();
    if (Number.isFinite(parsed)) return parsed;
  }
  // Stable end-of-day UTC + 18h window for active compare-at deals when DB expiry isn't set
  const now = new Date();
  return Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    18,
    0,
    0,
  );
};