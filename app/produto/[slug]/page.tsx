import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product-details";
import { ProductGallery } from "@/components/product-gallery";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCatalogSettings, getProductBySlug } from "@/lib/catalog";
import { STORE_BRAND_NAME } from "@/lib/brand";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Fragrância não encontrada" };
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: `/produto/${product.slug}` },
    openGraph: { title: `${product.name} | ${STORE_BRAND_NAME}`, description: product.shortDescription, siteName: STORE_BRAND_NAME, images: [{ url: product.mainImageUrl, alt: `${product.mainImageAlt} — ${STORE_BRAND_NAME}` }] },
    twitter: { card: "summary_large_image", title: `${product.name} | ${STORE_BRAND_NAME}`, description: product.shortDescription, images: [{ url: product.mainImageUrl, alt: product.mainImageAlt }] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  const settings = await getCatalogSettings();
  if (!product) notFound();
  return (
    <>
      <SiteHeader settings={settings} />
      <main id="conteudo" className="container-wide">
        <div className="border-b fine-rule px-[var(--page-gutter)] py-4">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-[.08em] uppercase">
            <ArrowLeft size={16} aria-hidden /> Voltar ao catálogo
          </Link>
        </div>
        <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(30rem,.9fr)]">
          <div className="border-b fine-rule lg:border-b-0 lg:border-r">
            <ProductGallery mainUrl={product.mainImageUrl} mainAlt={product.mainImageAlt} images={product.images} />
          </div>
          <ProductDetails product={product} settings={settings} />
        </div>
      </main>
      <SiteFooter settings={settings} />
    </>
  );
}
