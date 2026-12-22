import { normalizeStoreBrandText, STORE_BRAND_NAME } from "@/lib/brand";
import { formatPrice } from "@/lib/format";

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  brand: string;
  model: string;
  size: string;
  quantity: number;
  unitPrice: number;
};

export const MAX_ITEM_QUANTITY = 10;

export function normalizeQuantity(value: number, fallback = 1) {
  return Number.isFinite(value) ? Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.trunc(value))) : fallback;
}

export function parseStoredCart(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.flatMap((item, index) => {
      if (!item || typeof item !== "object" || typeof item.slug !== "string" ||
          typeof item.name !== "string" || typeof item.model !== "string" ||
          typeof item.unitPrice !== "number" || !Number.isFinite(item.unitPrice) || item.unitPrice < 0) return [];
      return [{
        id: typeof item.id === "string" ? item.id : `restored-${index}`,
        slug: item.slug, name: item.name, model: item.model,
        brand: normalizeStoreBrandText(typeof item.brand === "string" ? item.brand : STORE_BRAND_NAME),
        size: typeof item.size === "string" ? item.size : "",
        quantity: normalizeQuantity(Number(item.quantity)),
        unitPrice: item.unitPrice,
      }];
    });
  } catch { return []; }
}

export function buildCartWhatsAppMessage(items: CartItem[], brandName = STORE_BRAND_NAME) {
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  return [
    `Olá! Vim pelo site da ${normalizeStoreBrandText(brandName)} e quero fazer este pedido:`,
    "",
    ...items.map((item, index) => [
      `${index + 1}. ${item.name} (${normalizeStoreBrandText(item.brand)})`,
      `   Concentração: ${item.model}`,
      item.size ? `   Volume: ${item.size}` : null,
      `   Quantidade: ${item.quantity}`,
      `   Valor unitário: ${formatPrice(item.unitPrice)}`,
      `   Subtotal: ${formatPrice(item.unitPrice * item.quantity)}`,
      "",
    ].filter((line) => line !== null).join("\n")),
    `Total estimado: ${formatPrice(total)}`,
    "",
    "Pode confirmar a disponibilidade e me orientar sobre pagamento e entrega?",
  ].join("\n");
}
