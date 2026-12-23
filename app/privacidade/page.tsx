import { PrivacyArticle } from "@/components/store-policies";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getCatalogSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Política de Privacidade", description: "Como a Rt Imports trata dados pessoais no catálogo e nos pedidos." };

export default async function PrivacyPage() {
  const settings = await getCatalogSettings();
  return <LegalPage settings={settings}><PrivacyArticle settings={settings}/></LegalPage>;
}
