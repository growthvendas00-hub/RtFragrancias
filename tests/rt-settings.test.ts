import { describe, expect, it } from "vitest";
import { demoProducts, demoSettings } from "@/lib/demo-data";
import { STORE_BRAND_LOGO, STORE_BRAND_NAME } from "@/lib/brand";
import { DEFAULT_STORE_WHATSAPP } from "@/lib/whatsapp";

describe("Rt Imports", () => {
  it("opens without listings until a product is published", () => {
    expect(demoProducts).toHaveLength(0);
  });
  it("uses the same store defaults across the storefront and checkout", () => {
    expect(demoSettings).toMatchObject({
      brandName: STORE_BRAND_NAME,
      logoUrl: STORE_BRAND_LOGO,
      whatsapp: DEFAULT_STORE_WHATSAPP,
    });
    expect(DEFAULT_STORE_WHATSAPP).toBe("5528999482887");
  });
});
