import "server-only";
import { cache } from "react";
import { normalizeStoreAsset, normalizeStoreBrandText, STORE_BRAND_LOGO, STORE_BRAND_NAME } from "@/lib/brand";
import { demoProducts, demoSettings } from "@/lib/demo-data";
import { hasSupabaseEnv, isDemoMode } from "@/lib/env";
import { getCatalogPrice } from "@/lib/product-pricing";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { CatalogSettings, Category, FragranceFamily, Product, PublicProductCard } from "@/types/catalog";

type DbRow = Record<string, unknown>;

export function mapPublicProduct(row: DbRow): Product {
  const images = (row.product_images as DbRow[] | null) ?? [];
  const colors = (row.product_colors as DbRow[] | null) ?? [];
  const variants = (row.product_variants as DbRow[] | null) ?? [];
  const sizes = (row.product_sizes as DbRow[] | null) ?? [];
  const measurements = (row.product_measurements as DbRow[] | null) ?? [];

  return {
    id: String(row.id),
    name: String(row.name),
    slug: String(row.slug),
    category: row.category as Category,
    brand: normalizeStoreBrandText(String(row.brand ?? "")),
    fragranceFamily: row.fragrance_family ? String(row.fragrance_family) as FragranceFamily : null,
    accords: Array.isArray(row.accords) ? row.accords.map(String) : [],
    topNotes: Array.isArray(row.top_notes) ? row.top_notes.map(String) : [],
    heartNotes: Array.isArray(row.heart_notes) ? row.heart_notes.map(String) : [],
    baseNotes: Array.isArray(row.base_notes) ? row.base_notes.map(String) : [],
    occasion: String(row.occasion ?? ""),
    intensity: String(row.intensity ?? ""),
    origin: String(row.origin ?? ""),
    featured: Boolean(row.featured),
    price: Number(row.price),
    promotionalPrice: row.promotional_price == null ? null : Number(row.promotional_price),
    shortDescription: String(row.short_description ?? ""),
    description: String(row.description ?? ""),
    fabric: String(row.fabric ?? ""),
    composition: String(row.composition ?? ""),
    threadType: String(row.thread_type ?? ""),
    gsm: String(row.gsm ?? ""),
    fit: String(row.fit ?? ""),
    printingMethod: String(row.printing_method ?? ""),
    finish: String(row.finish ?? ""),
    technicalNotes: String(row.technical_notes ?? ""),
    careInstructions: String(row.care_instructions ?? ""),
    observations: String(row.observations ?? ""),
    active: Boolean(row.active),
    sortOrder: Number(row.sort_order ?? 0),
    mainImageUrl: String(row.processed_image_url ?? row.main_image_url ?? "/brand/rt-imports.png"),
    mainImageAlt: String(row.main_image_alt ?? row.name),
    images: images
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => ({ id: String(item.id), url: String(item.image_url), alt: String(item.alt_text ?? row.name), sortOrder: Number(item.sort_order) })),
    variants: variants
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => ({
        id: String(item.id), model: String(item.model) as Product["variants"][number]["model"],
        price: Number(item.price), promotionalPrice: item.promotional_price == null ? null : Number(item.promotional_price),
        active: Boolean(item.active), sortOrder: Number(item.sort_order),
      })),
    colors: colors
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => ({ id: String(item.id), name: String(item.name), hex: item.hex ? String(item.hex) : null, sortOrder: Number(item.sort_order) })),
    sizes: sizes
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => ({
        name: String(item.name),
        price: item.price == null ? null : Number(item.price),
      })),
    measurements: measurements
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => ({ id: String(item.id), size: String(item.size), width: Number(item.width), length: Number(item.length), extra: (item.extra as Record<string, string | number>) ?? {}, sortOrder: Number(item.sort_order) })),
  };
}

const productSelect = [
  "id", "name", "slug", "category", "brand", "fragrance_family", "accords",
  "top_notes", "heart_notes", "base_notes", "occasion", "intensity", "origin", "featured", "price", "promotional_price",
  "short_description", "description", "fabric", "composition", "thread_type",
  "gsm", "fit", "printing_method", "finish", "technical_notes",
  "care_instructions", "observations", "active", "sort_order", "main_image_url",
  "main_image_alt", "processed_image_url",
  "product_images(id,image_url,alt_text,sort_order)",
  "product_variants(id,model,price,promotional_price,active,sort_order)",
  "product_colors(id,name,hex,sort_order)",
  "product_sizes(id,name,price,sort_order)",
  "product_measurements(id,size,width,length,extra,sort_order)",
].join(",");
const productCardSelect = "id,name,slug,category,brand,fragrance_family,accords,featured,price,sort_order,main_image_url,main_image_alt,processed_image_url,product_sizes(id,name,price,sort_order),product_variants(id,model,price,promotional_price,active,sort_order)";

const settingsSelect = "brand_name,subtitle,institutional_text,logo_url,whatsapp,instagram,legal_name,tax_id,contact_email,business_address,whatsapp_message,order_whatsapp_template,footer_text,show_colors,show_measurements,show_technical_sheet,hero_headline,hero_subheadline,hero_cta_label,hero_cta_href,hero_desktop_image_url,hero_mobile_image_url,announcement_text,editorial_title,editorial_text";

export const getPublicProducts = cache(async (): Promise<Product[]> => {
  if (isDemoMode) return demoProducts;
  if (!hasSupabaseEnv) throw new Error("Supabase não configurado em produção.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("products").select(productSelect).eq("active", true).order("sort_order");
  if (error) throw new Error(`Não foi possível carregar o catálogo: ${error.message}`);
  return (data ?? []).map((row) => mapPublicProduct(row as unknown as DbRow));
});

export const getPublicProductCards = cache(async (): Promise<PublicProductCard[]> => {
  if (isDemoMode) return demoProducts.map(({ id, name, slug, brand, fragranceFamily, accords, price, sortOrder, mainImageUrl, mainImageAlt, variants, sizes, featured }) => ({
    id, name, slug, brand, fragranceFamily, accords, sortOrder, mainImageUrl, mainImageAlt, featured,
    sizes: sizes.map((s) => s.name),
    ...getCatalogPrice(variants, sizes, price),
    isDemo: true,
  }));
  if (!hasSupabaseEnv) throw new Error("Supabase não configurado em produção.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("products").select(productCardSelect).eq("active", true).not("fragrance_family", "is", null).order("sort_order");
  if (error) throw new Error(`Não foi possível carregar o catálogo: ${error.message}`);
  return (data ?? []).map((row) => {
    const variants = ((row.product_variants ?? []) as DbRow[]).map((item) => ({
      model: String(item.model) as Product["variants"][number]["model"], price: Number(item.price),
      promotionalPrice: item.promotional_price == null ? null : Number(item.promotional_price),
      active: Boolean(item.active), sortOrder: Number(item.sort_order),
    }));
    const sizes = ((row.product_sizes ?? []) as DbRow[])
      .sort((a, b) => Number(a.sort_order) - Number(b.sort_order))
      .map((item) => ({ name: String(item.name), price: item.price == null ? null : Number(item.price) }));
    return {
      id: String(row.id), name: String(row.name), slug: String(row.slug), brand: normalizeStoreBrandText(String(row.brand ?? "")),
      fragranceFamily: row.fragrance_family ? String(row.fragrance_family) as FragranceFamily : null,
      accords: Array.isArray(row.accords) ? row.accords.map(String) : [], featured: Boolean(row.featured), sizes: sizes.map((size) => size.name),
      sortOrder: Number(row.sort_order ?? 0), ...getCatalogPrice(variants, sizes, Number(row.price)),
      mainImageUrl: String(row.processed_image_url ?? row.main_image_url ?? "/brand/rt-imports.png"),
      mainImageAlt: String(row.main_image_alt ?? row.name),
    };
  });
});

export const getAllProducts = cache(async (): Promise<Product[]> => {
  if (isDemoMode) return demoProducts;
  if (!hasSupabaseEnv) throw new Error("Supabase não configurado em produção.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("products").select(productSelect).order("sort_order");
  if (error) throw new Error(`Não foi possível carregar os produtos: ${error.message}`);
  return (data ?? []).map((row) => mapPublicProduct(row as unknown as DbRow));
});

export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  if (isDemoMode) return demoProducts.find((product) => product.slug === slug && product.active) ?? null;
  if (!hasSupabaseEnv) throw new Error("Supabase não configurado em produção.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("products").select(productSelect).eq("slug", slug).eq("active", true).maybeSingle();
  if (error) throw new Error(`Não foi possível carregar a fragrância: ${error.message}`);
  return data ? mapPublicProduct(data as unknown as DbRow) : null;
});

export const getProductById = cache(async (id: string): Promise<Product | null> => {
  if (isDemoMode) return demoProducts.find((product) => product.id === id) ?? null;
  if (!hasSupabaseEnv) throw new Error("Supabase não configurado em produção.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("products").select(productSelect).eq("id", id).maybeSingle();
  if (error) throw new Error(`Não foi possível carregar a fragrância: ${error.message}`);
  return data ? mapPublicProduct(data as unknown as DbRow) : null;
});

export const getCatalogSettings = cache(async (): Promise<CatalogSettings> => {
  if (isDemoMode) return demoSettings;
  if (!hasSupabaseEnv) throw new Error("Supabase não configurado em produção.");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("catalog_settings").select(settingsSelect).eq("id", 1).maybeSingle();
  if (error || !data) throw new Error(`Não foi possível carregar as configurações: ${error?.message ?? "registro ausente"}`);
  return {
    brandName: normalizeStoreBrandText(data.brand_name || STORE_BRAND_NAME).trim(),
    subtitle: normalizeStoreBrandText(data.subtitle ?? ""),
    institutionalText: normalizeStoreBrandText(data.institutional_text ?? ""),
    logoUrl: data.logo_url || STORE_BRAND_LOGO,
    whatsapp: data.whatsapp,
    instagram: data.instagram,
    legalName: data.legal_name,
    taxId: data.tax_id,
    contactEmail: data.contact_email,
    businessAddress: data.business_address,
    whatsappMessage: normalizeStoreBrandText(data.whatsapp_message ?? ""),
    orderWhatsappTemplate: normalizeStoreBrandText(data.order_whatsapp_template ?? ""),
    footerText: normalizeStoreBrandText(data.footer_text ?? ""),
    showColors: data.show_colors,
    showMeasurements: data.show_measurements,
    showTechnicalSheet: data.show_technical_sheet,
    heroHeadline: normalizeStoreBrandText(data.hero_headline ?? ""),
    heroSubheadline: normalizeStoreBrandText(data.hero_subheadline ?? ""),
    heroCtaLabel: data.hero_cta_label,
    heroCtaHref: data.hero_cta_href,
    heroDesktopImageUrl: normalizeStoreAsset(data.hero_desktop_image_url),
    heroMobileImageUrl: normalizeStoreAsset(data.hero_mobile_image_url),
    announcementText: data.announcement_text?.trim() === "Catálogo demonstrativo — informações comerciais ainda não publicadas."
      ? null
      : normalizeStoreBrandText(data.announcement_text ?? ""),
    editorialTitle: normalizeStoreBrandText(data.editorial_title ?? ""),
    editorialText: normalizeStoreBrandText(data.editorial_text ?? ""),
  };
});
