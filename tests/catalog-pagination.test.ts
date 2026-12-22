import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicProductCard } from "@/types/catalog";

const navigation = vi.hoisted(() => ({ params: new URLSearchParams() }));
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useSearchParams: () => navigation.params,
}));
vi.mock("@/components/product-card", () => ({
  ProductCard: ({ product }: { product: PublicProductCard }) => createElement("article", { "data-product": product.id }, product.name),
}));
import { CatalogExplorer } from "@/components/catalog-explorer";

const products: PublicProductCard[] = Array.from({ length: 300 }, (_, index) => ({
  id: String(index + 1), name: `Perfume ${index + 1}`, slug: `perfume-${index + 1}`,
  brand: index === 299 ? "Marca especial" : "Lattafa",
  fragranceFamily: index % 2 ? "Frescos" : "Orientais",
  accords: [], featured: false, sizes: ["100 ml"], startingPrice: 300, priceSize: "100 ml",
  sortOrder: index, mainImageUrl: "/brand/rt-imports.png", mainImageAlt: "",
}));
const render = () => renderToStaticMarkup(createElement(CatalogExplorer, { products }));
const ids = (html: string) => [...html.matchAll(/data-product="(\d+)"/g)].map((match) => match[1]);

describe("300-product catalog", () => {
  beforeEach(() => { navigation.params = new URLSearchParams(); });

  it("renders just 24 products on the first page", () => {
    const html = render();
    expect(ids(html)).toHaveLength(24);
    expect(html).toContain("1–24 de 300 perfumes");
  });

  it("makes every product reachable exactly once across all 13 pages", () => {
    const allIds: string[] = [];
    for (let page = 1; page <= 13; page++) {
      navigation.params.set("pagina", String(page));
      allIds.push(...ids(render()));
    }
    expect(allIds).toEqual(products.map((product) => product.id));
    expect(new Set(allIds).size).toBe(300);
  });

  it("searches the entire catalog, including the last page, before paginating", () => {
    navigation.params.set("q", "marca especial");
    expect(ids(render())).toEqual(["300"]);
  });

  it("filters all products by fragrance family before paginating", () => {
    navigation.params.set("categoria", "Frescos");
    expect(ids(render())).toEqual(Array.from({ length: 24 }, (_, index) => String((index + 1) * 2)));
    expect(render()).toContain("1–24 de 150 perfumes");
  });

  it.each(["-1", "NaN", "Infinity", "1.5"])("handles an invalid page %s", (page) => {
    navigation.params.set("pagina", page);
    expect(ids(render())[0]).toBe("1");
  });

  it("clamps a page beyond the result count and keeps the last products reachable", () => {
    navigation.params.set("pagina", "999");
    expect(ids(render())).toEqual(products.slice(288).map((product) => product.id));
    expect(render()).toContain("289–300 de 300 perfumes");
  });

  it("handles empty results and provides a way to clear filters", () => {
    navigation.params.set("q", "inexistente");
    expect(ids(render())).toHaveLength(0);
    expect(render()).toContain("Limpar filtros");
  });
});
