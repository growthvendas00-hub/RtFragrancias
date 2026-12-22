import { describe, expect, it } from "vitest";
import { buildCartWhatsAppMessage, normalizeQuantity, parseStoredCart, type CartItem } from "@/lib/cart-domain";
import { normalizeStoreBrandText } from "@/lib/brand";

const item: CartItem = { id: "item", slug: "asad", name: "Asad", brand: "Lattafa", model: "EDP", size: "100 ml", quantity: 2, unitPrice: 300 };

describe("cart quantities and store branding", () => {
  it.each([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])("accepts quantity %i without jumping to a limit", (quantity) => expect(normalizeQuantity(quantity)).toBe(quantity));
  it("clamps invalid quantities to the checkout limits", () => {
    expect(normalizeQuantity(0)).toBe(1);
    expect(normalizeQuantity(99)).toBe(10);
    expect(normalizeQuantity(2.5)).toBe(2);
    expect(normalizeQuantity(NaN, 3)).toBe(3);
  });
  it("restores carts and preserves manufacturer names", () => {
    const restored = parseStoredCart(JSON.stringify([{ ...item, brand: "Rt Imports" }, { ...item, id: "second", brand: "Lattafa" }]));
    expect(restored.map((entry) => entry.brand)).toEqual(["Rt Imports", "Lattafa"]);
    expect(restored[0]).toMatchObject({ quantity: 2, unitPrice: 300 });
  });
  it("ignores malformed persisted entries without breaking the cart", () => {
    expect(parseStoredCart("bad json")).toEqual([]);
    expect(parseStoredCart("{}")).toEqual([]);
    expect(parseStoredCart(JSON.stringify([null, { name: "invalid" }, item]))).toEqual([item]);
  });
  it("builds the Rt Imports WhatsApp message with the current quantity and total", () => {
    const message = buildCartWhatsAppMessage([item]);
    expect(message).toContain("Olá! Vim pelo site da Rt Imports");
    expect(message).toContain("Quantidade: 2");
    expect(message).toMatch(/Subtotal: R\$\s*600,00/);
    expect(message).toMatch(/Total estimado: R\$\s*600,00/);
    expect(message).not.toContain("undefined");
  });
  it("normalizes settings text without changing perfume manufacturers", () => {
    expect(normalizeStoreBrandText("Rt Imports — Perfumaria árabe e importada.")).toBe("Rt Imports — Perfumaria árabe e importada.");
    expect(normalizeStoreBrandText("Lattafa | Unissex")).toBe("Lattafa | Unissex");
  });
});
