import { getCatalogSettings, getPublicProducts } from "@/lib/catalog";
import { ShopPage } from "@/components/shop-page";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([getPublicProducts(), getCatalogSettings()]);
  return <ShopPage products={products} settings={settings}/>;
}
