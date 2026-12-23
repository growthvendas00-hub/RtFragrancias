import { TermsArticle } from "@/components/store-policies";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getCatalogSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Termos de Uso e Compra", description: "Condições de navegação, pedidos e compras no catálogo Rt Imports." };

export default async function TermsPage() {
  const settings = await getCatalogSettings();
  return <LegalPage settings={settings}><TermsArticle settings={settings}/></LegalPage>;
}
