import { DEMO_CATEGORIES } from "@/data/categoriesDemo.data";

function isSafeImage(url) {
  if (typeof url !== "string" || !url.startsWith("http")) return false;
  return !/\.svg(?:\?|$)/i.test(url);
}

/**
 * Self-documenting DB & Admin Console contract for every Category variant.
 * Used for runtime validation AND future Admin Console preset gating.
 */
export const CATEGORY_VARIANT_RULES = Object.freeze({
  kinetic_accordion_bento: {
    minCategories: 3,
    maxVisibleSlots: 6, // If total > 6, slots 1..5 are categories and slot 6 is "See All"
    fallbackVariant: "editorial_portraits",
    requiredFields: ["id", "name", "slug"],
    optionalFields: ["imageUrl", "parentLabel", "children"],
  },
  editorial_portraits: {
    minCategories: 1,
    maxVisibleSlots: 6,
    fallbackVariant: "editorial_portraits",
    requiredFields: ["id", "name", "slug"],
    optionalFields: ["imageUrl", "children"],
  },
  spotlight_story_strip: {
    minCategories: 1,
    maxVisibleSlots: 10,
    fallbackVariant: "spotlight_story_strip",
    requiredFields: ["id", "name", "slug"],
    optionalFields: ["imageUrl", "iconUrl", "children"],
  },
  text_bar_interactive: {
    minCategories: 1,
    maxVisibleSlots: 16,
    fallbackVariant: "text_bar_interactive",
    requiredFields: ["id", "name", "slug"],
    optionalFields: ["children"],
  },
});

export function normalizeCategories(
  rawCategories = [],
  { demoCount = null } = {},
) {
  const hasLive = Array.isArray(rawCategories) && rawCategories.length > 0;
  const source =
    demoCount !== null
      ? DEMO_CATEGORIES.slice(0, demoCount)
      : hasLive
        ? rawCategories
        : DEMO_CATEGORIES;

  return source
    .filter((c) => c && c.name && c.slug)
    .map((cat) => ({
      id: cat.id || cat.slug,
      name: cat.name,
      slug: cat.slug,
      parentLabel:
        cat.parentLabel ||
        (Array.isArray(cat.children) && cat.children.length > 0
          ? `${cat.children.length} Collections`
          : "Collection"),
      imageUrl: isSafeImage(cat.imageUrl)
        ? cat.imageUrl
        : isSafeImage(cat.iconUrl)
          ? cat.iconUrl
          : "",
      children: Array.isArray(cat.children)
        ? cat.children.filter((sub) => sub?.name && sub?.slug)
        : [],
    }));
}

export function resolveCategoryPresentation(requestedVariant, categories = []) {
  const rule =
    CATEGORY_VARIANT_RULES[requestedVariant] ||
    CATEGORY_VARIANT_RULES.kinetic_accordion_bento;

  const meetsMin = categories.length >= rule.minCategories;
  const activeVariant = meetsMin ? requestedVariant : rule.fallbackVariant;
  const activeRule =
    CATEGORY_VARIANT_RULES[activeVariant] ||
    CATEGORY_VARIANT_RULES.editorial_portraits;

  const hasOverflow = categories.length > activeRule.maxVisibleSlots;
  const visibleItems = hasOverflow
    ? categories.slice(0, activeRule.maxVisibleSlots - 1)
    : categories;
  const hiddenCount = hasOverflow ? categories.length - visibleItems.length : 0;

  return {
    activeVariant,
    didFallback: !meetsMin,
    minRequired: rule.minCategories,
    visibleItems,
    hasOverflow,
    hiddenCount,
    totalCount: categories.length,
  };
};