import { ReturnsArticle } from "@/components/store-policies";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getCatalogSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Trocas e Devoluções", description: "Regras para arrependimento, trocas e produtos com defeito." };

export default async function ReturnsPage() {
  const settings = await getCatalogSettings();
  return <LegalPage settings={settings}><ReturnsArticle/></LegalPage>;
}
