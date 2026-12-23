import { DeliveryArticle } from "@/components/store-policies";
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal-page";
import { getCatalogSettings } from "@/lib/catalog";

export const metadata: Metadata = { title: "Política de Entrega", description: "Como funcionam preparação, prazo e entrega dos pedidos Rt Imports." };

export default async function DeliveryPage() {
  const settings = await getCatalogSettings();
  return <LegalPage settings={settings}><DeliveryArticle/></LegalPage>;
}
