import { describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ select: vi.fn(), order: vi.fn(), maybeSingle: vi.fn() }));
vi.mock("@/lib/env", () => ({ isDemoMode: false, hasSupabaseEnv: true }));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => {
    const query = { select: db.select, eq: () => query, not: () => query, order: db.order, maybeSingle: db.maybeSingle };
    db.select.mockReturnValue(query);
    return { from: () => query };
  },
}));
import { getCatalogSettings, getPublicProductCards } from "@/lib/catalog";

describe("public catalog data", () => {
  it("retains volume prices from database rows through to the public card", async () => {
    db.order.mockResolvedValue({ error: null, data: [{
      id: "perfume", name: "Asad", slug: "asad", brand: "Lattafa", fragrance_family: "Orientais",
      accords: [], price: 29, featured: false, sort_order: 0,
      product_variants: [{ model: "EDP", price: 29, active: true, sort_order: 0 }],
      product_sizes: [
        { name: "Decant 5 ml", price: "29.00", sort_order: 0 },
        { name: "100 ml", price: "349.90", sort_order: 1 },
      ],
    }] });
    const cards = await getPublicProductCards();
    expect(cards[0]).toMatchObject({ startingPrice: 349.9, priceSize: "100 ml", sizes: ["Decant 5 ml", "100 ml"] });
    expect(db.select.mock.calls[0][0]).toContain("product_sizes(id,name,price,sort_order)");
  });
  it("returns the configured logo, brand and WhatsApp for every page including the cart", async () => {
    db.maybeSingle.mockResolvedValue({ error: null, data: {
      brand_name: "Rt Imports ", logo_url: "https://example.com/rt-imports.png",
      whatsapp: "5527999999999", footer_text: "Rt Imports — Perfumaria árabe e importada.",
    } });
    const settings = await getCatalogSettings();
    expect(settings).toMatchObject({ brandName: "Rt Imports", logoUrl: "https://example.com/rt-imports.png", whatsapp: "5527999999999", footerText: "Rt Imports — Perfumaria árabe e importada." });
  });

});
