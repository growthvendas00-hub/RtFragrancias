const forcedDemoMode = process.env.NODE_ENV !== "production" && process.env.RT_IMPORTS_DEMO_MODE === "1";

export const supabasePublicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const hasSupabaseEnv = !forcedDemoMode && Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && supabasePublicKey,
);

export const hasSupabaseSecretEnv = Boolean(process.env.SUPABASE_SECRET_KEY);
export const hasMercadoPagoEnv = Boolean(process.env.MERCADO_PAGO_ACCESS_TOKEN);
export const checkoutMode = process.env.CHECKOUT_MODE === "mercado-pago" ? "mercado-pago" : "whatsapp";
export const hasCheckoutEnv = checkoutMode === "mercado-pago" && hasSupabaseEnv && hasSupabaseSecretEnv && hasMercadoPagoEnv;
const isProductionBuild = process.env.NEXT_PHASE === "phase-production-build";
export const isDemoMode = !hasSupabaseEnv && (process.env.NODE_ENV !== "production" || isProductionBuild);
