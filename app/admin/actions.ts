"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { hasSupabaseEnv } from "@/lib/env";
import { onlyDigits, slugify } from "@/lib/format";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { CATALOG_CATEGORIES, FRAGRANCE_CONCENTRATIONS } from "@/types/catalog";

export type ActionState = { ok: boolean; message: string; fieldErrors?: Record<string, string[]> };

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Informe o nome da fragrância."),
  slug: z.string().trim().min(2, "Informe o slug."),
  category: z.enum(CATALOG_CATEGORIES),
  brand: z.string().trim().min(1, "Informe a marca."),
  fragranceFamily: z.enum(CATALOG_CATEGORIES),
  accords: z.array(z.string()), topNotes: z.array(z.string()), heartNotes: z.array(z.string()), baseNotes: z.array(z.string()),
  occasion: z.string().trim(), intensity: z.string().trim(), origin: z.string().trim(), featured: z.boolean(),
  shortDescription: z.string().trim().min(5, "Escreva uma descrição curta."),
  description: z.string().trim().min(5, "Escreva a descrição completa."),
  active: z.boolean(),
  sortOrder: z.coerce.number().int().nonnegative(),
  mainImageUrl: z.string().trim().min(1, "Informe a imagem principal."),
  mainImageAlt: z.string().trim().min(2, "Informe o texto alternativo."),
  fabric: z.string().trim(), composition: z.string().trim(), threadType: z.string().trim(),
  gsm: z.string().trim(), fit: z.string().trim(), printingMethod: z.string().trim(),
  finish: z.string().trim(), technicalNotes: z.string().trim(), careInstructions: z.string().trim(), observations: z.string().trim(),
  sizes: z.array(z.object({ name: z.string().min(1), price: z.number().nonnegative().nullable().optional() })),
  variants: z.array(z.object({
    model: z.enum(FRAGRANCE_CONCENTRATIONS), price: z.coerce.number().nonnegative(),
    promotionalPrice: z.number().nonnegative().nullable().optional(), active: z.boolean(), sortOrder: z.number().optional(),
  })).length(FRAGRANCE_CONCENTRATIONS.length, "Configure as três concentrações."),
  colors: z.array(z.object({ name: z.string().min(1), hex: z.string().nullable().optional() })),
  measurements: z.array(z.object({ size: z.string().min(1), width: z.coerce.number().nonnegative(), length: z.coerce.number().nonnegative(), extra: z.record(z.string(), z.union([z.string(), z.number()])).optional() })),
  images: z.array(z.object({ url: z.string().min(1), alt: z.string(), sortOrder: z.number().optional() })),
}).superRefine((value, context) => {
  const models = new Set(value.variants.map((variant) => variant.model));
  if (models.size !== FRAGRANCE_CONCENTRATIONS.length || FRAGRANCE_CONCENTRATIONS.some((model) => !models.has(model))) {
    context.addIssue({ code: "custom", path: ["variants"], message: "Configure EDT, EDP e Parfum uma única vez." });
  }
  const activeVariants = value.variants.filter((variant) => variant.active);
  if (value.active && activeVariants.length === 0) context.addIssue({ code: "custom", path: ["variants"], message: "Ative pelo menos uma concentração." });
  for (const variant of activeVariants) {
    if (variant.price < 0.5) context.addIssue({ code: "custom", path: ["variants"], message: `${variant.model} precisa custar ao menos R$ 0,50.` });
    if (variant.promotionalPrice != null && variant.promotionalPrice < 0.5) context.addIssue({ code: "custom", path: ["variants"], message: `O preço promocional de ${variant.model} precisa custar ao menos R$ 0,50.` });
    if (variant.promotionalPrice != null && variant.promotionalPrice >= variant.price) context.addIssue({ code: "custom", path: ["variants"], message: `A promoção de ${variant.model} precisa ser menor que o preço normal.` });
  }
});

function jsonField<T>(formData: FormData, name: string, fallback: T): T {
  try { return JSON.parse(String(formData.get(name) ?? "")) as T; } catch { return fallback; }
}

export async function loginAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  if (!hasSupabaseEnv) redirect("/admin/painel");
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "E-mail ou senha inválidos." };
  const { data: { user } } = await supabase.auth.getUser();
  const { data: admin } = await supabase.from("admin_profiles").select("user_id").eq("user_id", user!.id).maybeSingle();
  if (!admin) { await supabase.auth.signOut(); return { ok: false, message: "Este usuário não possui acesso administrativo." }; }
  redirect("/admin/painel");
}

export async function logoutAction() {
  if (hasSupabaseEnv) { const supabase = await createSupabaseServerClient(); await supabase.auth.signOut(); }
  redirect("/admin/login");
}

export async function saveProductAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const rawSizes = jsonField<(string | { name: string; price?: number | null })[]>(formData, "sizesJson", []);
  const sizes = rawSizes.map((item) => typeof item === "string" ? { name: item, price: null } : item);
  const candidate = {
    id: String(formData.get("id") ?? "") || undefined,
    name: String(formData.get("name") ?? ""),
    slug: slugify(String(formData.get("slug") || formData.get("name") || "")),
    category: formData.get("category"),
    brand: String(formData.get("brand") ?? ""), fragranceFamily: formData.get("category"),
    accords: String(formData.get("accords") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    topNotes: String(formData.get("topNotes") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    heartNotes: String(formData.get("heartNotes") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    baseNotes: String(formData.get("baseNotes") ?? "").split(",").map((value) => value.trim()).filter(Boolean),
    occasion: String(formData.get("occasion") ?? ""), intensity: String(formData.get("intensity") ?? ""), origin: String(formData.get("origin") ?? ""), featured: formData.get("featured") === "on",
    shortDescription: String(formData.get("shortDescription") ?? ""),
    description: String(formData.get("description") ?? ""),
    active: formData.get("active") === "on",
    sortOrder: formData.get("sortOrder") ?? 0,
    mainImageUrl: String(formData.get("mainImageUrl") ?? ""),
    mainImageAlt: String(formData.get("mainImageAlt") ?? ""),
    fabric: String(formData.get("fabric") ?? ""), composition: String(formData.get("composition") ?? ""), threadType: String(formData.get("threadType") ?? ""),
    gsm: String(formData.get("gsm") ?? ""), fit: String(formData.get("fit") ?? ""), printingMethod: String(formData.get("printingMethod") ?? ""), finish: String(formData.get("finish") ?? ""), technicalNotes: String(formData.get("technicalNotes") ?? ""), careInstructions: String(formData.get("careInstructions") ?? ""), observations: String(formData.get("observations") ?? ""),
    sizes,
    variants: jsonField(formData, "variantsJson", []),
    colors: jsonField(formData, "colorsJson", []),
    measurements: jsonField(formData, "measurementsJson", []),
    images: jsonField(formData, "imagesJson", []),
  };
  const parsed = productSchema.safeParse(candidate);
  if (!parsed.success) return { ok: false, message: "Revise os campos destacados e tente novamente.", fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]> };
  if (!hasSupabaseEnv) return { ok: true, message: "Produto validado no modo demonstração. Alterações não são persistidas." };

  const data = parsed.data;
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("save_product_with_relations", { p_product: data });
  if (error) return { ok: false, message: `Não foi possível salvar o produto e seus detalhes: ${error.message}` };
  revalidatePath("/"); revalidatePath("/admin/produtos"); revalidatePath(`/produto/${data.slug}`);
  return { ok: true, message: "Produto salvo." };
}

export async function deleteProductAction(id: string): Promise<ActionState> {
  await requireAdmin();
  if (!hasSupabaseEnv) return { ok: true, message: "Exclusão simulada. O catálogo demo permanece intacto." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error?.code === "23503") return { ok: false, message: "Esta fragrância já possui pedidos. Desative-a para preservar o histórico." };
  if (error) return { ok: false, message: "Não foi possível excluir a fragrância." };
  revalidatePath("/"); revalidatePath("/admin/produtos");
  return { ok: true, message: "Fragrância excluída." };
}

export async function toggleProductAction(id: string, active: boolean): Promise<ActionState> {
  await requireAdmin();
  if (!hasSupabaseEnv) return { ok: true, message: `${active ? "Ativação" : "Desativação"} simulada no modo demo.` };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("products").update({ active }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/"); revalidatePath("/admin/produtos");
  return { ok: true, message: active ? "Fragrância ativada." : "Fragrância desativada." };
}

export async function toggleFeaturedAction(id: string, featured: boolean): Promise<ActionState> {
  await requireAdmin();
  if (!hasSupabaseEnv) return { ok: true, message: "Destaque simulado no modo demo." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("products").update({ featured }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/"); revalidatePath("/admin/produtos");
  return { ok: true, message: featured ? "Produto destacado." : "Destaque removido." };
}

export async function duplicateProductAction(id: string): Promise<ActionState> {
  await requireAdmin();
  if (!hasSupabaseEnv) return { ok: true, message: "Duplicação simulada no modo demo." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.rpc("duplicate_product_with_relations", { p_source_id: id });
  if (error) return { ok: false, message: `Não foi possível duplicar a fragrância completa: ${error.message}` };
  revalidatePath("/admin/produtos");
  return { ok: true, message: "Fragrância duplicada como inativa." };
}

export async function updatePositionAction(id: string, sortOrder: number): Promise<ActionState> {
  await requireAdmin();
  if (!hasSupabaseEnv) return { ok: true, message: "Posição validada no modo demo." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("products").update({ sort_order: sortOrder }).eq("id", id);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/"); revalidatePath("/admin/produtos");
  return { ok: true, message: "Posição atualizada." };
}

export async function saveSettingsAction(_state: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const whatsapp = onlyDigits(String(formData.get("whatsapp") ?? ""));
  if (whatsapp && !/^\d{10,15}$/.test(whatsapp)) {
    return { ok: false, message: "Informe o WhatsApp do vendedor com DDI e DDD. Exemplo: 5528999482887.", fieldErrors: { whatsapp: ["Número inválido."] } };
  }
  const row = {
    id: 1,
    brand_name: String(formData.get("brandName") ?? "Rt Imports"),
    subtitle: String(formData.get("subtitle") ?? ""),
    institutional_text: String(formData.get("institutionalText") ?? ""),
    logo_url: String(formData.get("logoUrl") ?? "") || null,
    whatsapp: whatsapp || null,
    instagram: String(formData.get("instagram") ?? "") || null,
    legal_name: String(formData.get("legalName") ?? "").trim() || null,
    tax_id: String(formData.get("taxId") ?? "").trim() || null,
    contact_email: String(formData.get("contactEmail") ?? "").trim().toLowerCase() || null,
    business_address: String(formData.get("businessAddress") ?? "").trim() || null,
    whatsapp_message: String(formData.get("whatsappMessage") ?? ""),
    order_whatsapp_template: String(formData.get("orderWhatsappTemplate") ?? "").trim(),
    footer_text: String(formData.get("footerText") ?? ""),
    show_colors: formData.get("showColors") === "on",
    show_measurements: formData.get("showMeasurements") === "on",
    show_technical_sheet: formData.get("showTechnicalSheet") === "on",
    hero_headline: String(formData.get("heroHeadline") ?? ""),
    hero_subheadline: String(formData.get("heroSubheadline") ?? ""),
    hero_cta_label: String(formData.get("heroCtaLabel") ?? ""),
    hero_cta_href: String(formData.get("heroCtaHref") ?? "#perfumes"),
    hero_desktop_image_url: String(formData.get("heroDesktopImageUrl") ?? "") || null,
    hero_mobile_image_url: String(formData.get("heroMobileImageUrl") ?? "") || null,
    announcement_text: String(formData.get("announcementText") ?? "") || null,
    editorial_title: String(formData.get("editorialTitle") ?? ""),
    editorial_text: String(formData.get("editorialText") ?? ""),
  };
  if (!hasSupabaseEnv) return { ok: true, message: "Configurações validadas no modo demo. Alterações não são persistidas." };
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("catalog_settings").upsert(row);
  if (error) return { ok: false, message: error.message };
  revalidatePath("/"); revalidatePath("/admin/configuracoes"); revalidatePath("/produto/[slug]", "page");
  return { ok: true, message: "Configurações salvas." };
}
