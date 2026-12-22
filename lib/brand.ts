export const STORE_BRAND_NAME = "Rt Imports";
export const STORE_BRAND_LOGO = "/brand/rt-imports.png";
export const STORE_HERO_IMAGE = "/brand/oud.webp";

export function normalizeStoreBrandText(value: string) {
  return value.trim();
}

export function normalizeStoreAsset(value?: string | null) {
  const url = value?.trim();
  return url && (/^\/brand\//.test(url) || /^https:\/\/[\w.-]+\.supabase\.co\//.test(url)) ? url : null;
}
