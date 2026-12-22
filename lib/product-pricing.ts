import type { ProductSize, ProductVariant } from "@/types/catalog";

export function effectiveVariantPrice(variant: Pick<ProductVariant, "price" | "promotionalPrice">) {
  return Number(variant.promotionalPrice ?? variant.price);
}

export function getStartingPrice(variants: ProductVariant[], fallback = 0) {
  const prices = variants
    .filter((variant) => variant.active)
    .map(effectiveVariantPrice)
    .filter((price) => Number.isFinite(price) && price >= 0.5);
  return prices.length ? Math.min(...prices) : fallback;
}

function volumeInMl(name: string) {
  const match = name.match(/\b(\d+(?:[.,]\d+)?)\s*ml\b/i);
  return match ? Number(match[1].replace(",", ".")) : 0;
}

/** Prefer the 100 ml bottle and keep the displayed price tied to its actual volume. */
export function getCatalogPrice(variants: ProductVariant[], sizes: ProductSize[], fallback = 0) {
  const bottles = sizes.filter((size) => !/decant|amostra/i.test(size.name));
  const size = bottles.find((item) => volumeInMl(item.name) === 100)
    ?? [...bottles].sort((a, b) => volumeInMl(b.name) - volumeInMl(a.name))[0]
    ?? sizes[0];
  const sizePrice = size?.price;
  return {
    startingPrice: sizePrice != null && Number.isFinite(sizePrice) && sizePrice >= 0.5
      ? sizePrice
      : getStartingPrice(variants, fallback),
    priceSize: size?.name ?? null,
  };
}
