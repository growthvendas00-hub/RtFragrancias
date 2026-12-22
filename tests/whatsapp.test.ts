import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl, CUSTOM_QUOTE_MESSAGE, DEFAULT_STORE_WHATSAPP, renderWhatsAppTemplate } from "@/lib/whatsapp";

describe("personalized quote WhatsApp", () => {
  it("builds the seller link with the required ready-to-send message", () => {
    expect(buildWhatsAppUrl("+55 (21) 99999-9999", CUSTOM_QUOTE_MESSAGE)).toBe(
      "https://wa.me/5521999999999?text=Oi%2C%20vim%20do%20site%20e%20quero%20escolher%20um%20perfume.",
    );
  });

  it("does not create a link from an invalid number", () => {
    expect(buildWhatsAppUrl("123", CUSTOM_QUOTE_MESSAGE)).toBeNull();
  });

  it("prefixes Brazilian numbers and never uses @", () => {
    const url = buildWhatsAppUrl("(27) 99999-9999", "Teste");
    expect(url).toBe("https://wa.me/5527999999999?text=Teste");
    expect(url).not.toContain("@");
  });

  it("uses the Rt Imports sales number as the storefront fallback", () => {
    expect(buildWhatsAppUrl(DEFAULT_STORE_WHATSAPP, "Pedido")).toBe("https://wa.me/5528999482887?text=Pedido");
  });

  it("renders every accepted order variable", () => {
    expect(renderWhatsAppTemplate("{nome}|{vendedora}|{numero}|{produto}|{total}|{status}|{cupom}", {
      nome: "Ana", vendedora: "Bia", numero: "ABC12345", produto: "Perfume", total: "R$ 80,00", status: "Aprovado", cupom: "ANA10",
    })).toBe("Ana|Bia|ABC12345|Perfume|R$ 80,00|Aprovado|ANA10");
  });

  it("blocks unavailable products in the payment API", () => {
    const migration = readFileSync(path.resolve("supabase/migrations/20261002090000_operational_closeout.sql"), "utf8");
    expect(migration).toContain("raise exception 'Produto indisponível.'");
  });
});
