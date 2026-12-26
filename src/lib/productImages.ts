export const STITCH_IMAGES = {
  hero: "/images/stitch/hero_confectionery.jpg",
  chocolate: "/images/stitch/prod_chocolate.jpg",
  containers: "/images/stitch/prod_containers.jpg",
  molds: "/images/stitch/prod_molds.jpg",
  nozzles: "/images/stitch/prod_nozzles.jpg",
  almondFlour: "/images/stitch/prod_almond_flour.jpg",
} as const;

export function getProductImage(
  slug?: string | null,
  title?: string | null,
  category?: string | null,
  explicitUrl?: string | null
): string {
  if (explicitUrl && explicitUrl.startsWith("/images/")) {
    return explicitUrl;
  }
  const haystack = `${slug || ""} ${title || ""} ${category || ""}`.toLowerCase();

  if (
    haystack.includes("choc") ||
    haystack.includes("cocoa") ||
    haystack.includes("شکلات") ||
    haystack.includes("کاکائو") ||
    haystack.includes("کارات")
  ) {
    return STITCH_IMAGES.chocolate;
  }
  if (
    haystack.includes("crystal") ||
    haystack.includes("jar") ||
    haystack.includes("box") ||
    haystack.includes("container") ||
    haystack.includes("pack") ||
    haystack.includes("ظرف") ||
    haystack.includes("جار") ||
    haystack.includes("جعبه") ||
    haystack.includes("بسته") ||
    haystack.includes("کریستال")
  ) {
    return STITCH_IMAGES.containers;
  }
  if (
    haystack.includes("mold") ||
    haystack.includes("silicone") ||
    haystack.includes("pan") ||
    haystack.includes("قالب") ||
    haystack.includes("سیلیکون") ||
    haystack.includes("تارت")
  ) {
    return STITCH_IMAGES.molds;
  }
  if (
    haystack.includes("nozzle") ||
    haystack.includes("piping") ||
    haystack.includes("turntable") ||
    haystack.includes("tool") ||
    haystack.includes("spatula") ||
    haystack.includes("ماسوره") ||
    haystack.includes("قیف") ||
    haystack.includes("پالت") ||
    haystack.includes("ابزار") ||
    haystack.includes("خامه")
  ) {
    return STITCH_IMAGES.nozzles;
  }
  if (
    haystack.includes("flour") ||
    haystack.includes("almond") ||
    haystack.includes("saffron") ||
    haystack.includes("pistachio") ||
    haystack.includes("sugar") ||
    haystack.includes("آرد") ||
    haystack.includes("بادام") ||
    haystack.includes("پسته") ||
    haystack.includes("زعفران") ||
    haystack.includes("وانیل") ||
    haystack.includes("مواد اولیه")
  ) {
    return STITCH_IMAGES.almondFlour;
  }
  return STITCH_IMAGES.hero;
}

export function getProductGallery(
  slug?: string | null,
  title?: string | null,
  category?: string | null
): string[] {
  const primary = getProductImage(slug, title, category);
  const pool = [
    primary,
    STITCH_IMAGES.almondFlour,
    STITCH_IMAGES.containers,
    STITCH_IMAGES.hero,
    STITCH_IMAGES.molds,
    STITCH_IMAGES.nozzles,
    STITCH_IMAGES.chocolate,
  ];
  const unique: string[] = [];
  for (const img of pool) {
    if (!unique.includes(img)) unique.push(img);
    if (unique.length === 4) break;
  }
  return unique;
}
