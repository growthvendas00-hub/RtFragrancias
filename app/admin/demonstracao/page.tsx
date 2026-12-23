import Link from "next/link";
import { ShopPage } from "@/components/shop-page";
import { requireAdmin } from "@/lib/auth";
import { getCatalogSettings } from "@/lib/catalog";
import { showcase } from "@/lib/demo-data";

export const dynamic = "force-dynamic";
export const metadata = { title: "Demonstração da loja" };

export default async function PreviewPage() {
  await requireAdmin();
  const settings = await getCatalogSettings();
  return <>
    <div className="rt-preview">Prévia administrativa · <Link className="underline" href="/admin/painel">Voltar ao painel</Link></div>
    <ShopPage products={showcase} settings={settings} preview/>
  </>;
}
