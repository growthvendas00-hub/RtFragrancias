import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, MessageCircle, Sparkle } from "lucide-react";
import { CatalogExplorer } from "@/components/catalog-explorer";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCatalogSettings, getPublicProductCards } from "@/lib/catalog";
import { STORE_HERO_IMAGE } from "@/lib/brand";
import { DEFAULT_STORE_WHATSAPP, buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([getPublicProductCards(), getCatalogSettings()]);
  const hero = settings.heroDesktopImageUrl || STORE_HERO_IMAGE;
  const chat = buildWhatsAppUrl(settings.whatsapp || DEFAULT_STORE_WHATSAPP, "Olá! Preciso de ajuda para escolher um perfume.");
  const title = settings.heroHeadline || "A essência do Oriente";
  return <>
    <SiteHeader settings={settings}/>
    <main id="conteudo">
      <section className="rt-hero" aria-labelledby="hero-title">
        <picture>
          <source media="(max-width: 680px)" srcSet={settings.heroMobileImageUrl || hero}/>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hero} alt="" fetchPriority="high"/>
        </picture>
        <div className="rt-intro">
          <p className="rt-kicker"><Sparkle size={15} fill="currentColor" aria-hidden/> Perfumaria árabe</p>
          <h1 id="hero-title">{title === "A essência do Oriente" ? <>A essência<br/>do <em>Oriente</em></> : title}</h1>
          <p>{settings.heroSubheadline}</p>
          <Link className="rt-action" href={settings.heroCtaHref || "#perfumes"}>{settings.heroCtaLabel || "Explorar perfumes"} <ArrowRight size={19} aria-hidden/></Link>
        </div>
      </section>
      <div id="perfumes" className="rt-collection">
        <Suspense fallback={<div className="catalog-loading" aria-label="Carregando catálogo"/>}>
          <CatalogExplorer products={products}/>
        </Suspense>
      </div>
      <section id="historia" className="rt-story">
        <div><p className="rt-kicker">Nossa história</p><h2>{settings.editorialTitle}</h2></div>
        <div><p>{settings.editorialText}</p>{chat && <a href={chat} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden/> Conversar no WhatsApp</a>}</div>
      </section>
    </main>
    <SiteFooter settings={settings}/>
  </>;
}
