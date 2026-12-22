import { describe, expect, it } from "vitest";
import { getCatalogPrice } from "@/lib/product-pricing";

const variants = [
  { model: "EDP", price: 29, active: true },
  { model: "Parfum", price: 50, active: false },
];

describe("storefront bottle prices", () => {
  it("shows the 100 ml price instead of a cheaper decant, 50 ml or concentration", () => {
    expect(getCatalogPrice(variants, [
      { name: "Decant 5 ml", price: 29 },
      { name: "50 ml", price: 180 },
      { name: "100 ml", price: 329.9 },
      { name: "200 ml", price: 499 },
    ])).toEqual({ startingPrice: 329.9, priceSize: "100 ml" });
  });

  it.each(["100ml", "100 ML", "Frasco 100 ml", "100,0 ml"])("recognizes %s", (name) => {
    expect(getCatalogPrice(variants, [{ name: "5 ml", price: 29 }, { name, price: 349.9 }])).toEqual({ startingPrice: 349.9, priceSize: name });
  });

  it("does not confuse 1000 ml or an explicitly labelled decant with the 100 ml bottle", () => {
    expect(getCatalogPrice(variants, [{ name: "Decant 100 ml", price: 50 }, { name: "1000 ml", price: 900 }, { name: "100 ml", price: 300 }])).toEqual({ startingPrice: 300, priceSize: "100 ml" });
  });

  it("identifies the actual bottle volume when there is no 100 ml option", () => {
    expect(getCatalogPrice(variants, [{ name: "Decant 5 ml", price: 29 }, { name: "75 ml", price: 259 }])).toEqual({ startingPrice: 259, priceSize: "75 ml" });
  });

  it("keeps a decant-only product correctly labelled", () => {
    expect(getCatalogPrice(variants, [{ name: "Decant 5 ml", price: 29 }])).toEqual({ startingPrice: 29, priceSize: "Decant 5 ml" });
  });

  it("uses the concentration's effective price when the volume has no price, matching the order form", () => {
    expect(getCatalogPrice([{ model: "EDP", price: 350, promotionalPrice: 320, active: true }], [{ name: "100 ml", price: null }])).toEqual({ startingPrice: 320, priceSize: "100 ml" });
  });

  it("returns a consultation price without inventing a volume for incomplete products", () => {
    expect(getCatalogPrice([], [])).toEqual({ startingPrice: 0, priceSize: null });
  });
});
