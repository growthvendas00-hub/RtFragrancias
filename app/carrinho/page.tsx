import { CartContents } from "@/components/cart-contents";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCatalogSettings } from "@/lib/catalog";
import { DEFAULT_STORE_WHATSAPP } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const settings = await getCatalogSettings();
  return <>
    <SiteHeader settings={settings}/>
    <CartContents brandName={settings.brandName} whatsapp={settings.whatsapp || DEFAULT_STORE_WHATSAPP}/>
    <SiteFooter settings={settings}/>
  </>;
}
