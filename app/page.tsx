import { StoreLink as Link } from "@/components/store-link";
import { Storefront } from "@/components/storefront";
import { showcase } from "@/lib/demo-data";
import { PrivacyArticle, TermsArticle, DeliveryArticle, ReturnsArticle } from "@/components/store-policies";
import { ArrowRight, MessageCircle, Sparkle } from "lucide-react";
import { CatalogExplorer } from "@/components/catalog-explorer";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getCatalogSettings, getPublicProducts } from "@/lib/catalog";
import { getCatalogPrice } from "@/lib/product-pricing";
import { STORE_HERO_IMAGE } from "@/lib/brand";
import { DEFAULT_STORE_WHATSAPP, buildWhatsAppUrl } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, settings] = await Promise.all([getPublicProducts(), getCatalogSettings()]);
  const hero = settings.heroDesktopImageUrl || STORE_HERO_IMAGE;
  const chat = buildWhatsAppUrl(settings.whatsapp || DEFAULT_STORE_WHATSAPP, "Olá! Preciso de ajuda para escolher um perfume.");
  const title = settings.heroHeadline || "A essência do Oriente";
  const live = products.filter(product => product.fragranceFamily);
  const preview = live.length === 0 && process.env.RT_SHOW_DEMOS !== "0";
  const selection = preview ? showcase : live;
  return <Storefront settings={settings} products={selection} preview={preview} policies={{
    "/privacidade": <PrivacyArticle settings={settings}/>,
    "/termos-de-uso": <TermsArticle settings={settings}/>,
    "/trocas-e-devolucoes": <ReturnsArticle/>,
    "/entrega": <DeliveryArticle/>,
  }}>
    <SiteHeader settings={settings}/>
    <main id="conteudo">
      <section className="rt-hero" aria-labelledby="hero-title">
        <picture>
          <source media="(max-width: 680px)" srcSet={settings.heroMobileImageUrl || hero}/>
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
        {preview && <p className="rt-preview">Vitrine de demonstração · Produtos e preços ilustrativos</p>}
        <CatalogExplorer products={selection.map(({ id, name, slug, brand, fragranceFamily, accords, featured, sortOrder, mainImageUrl, mainImageAlt, variants, sizes, price }) => ({
          id, name, slug, brand, fragranceFamily, accords, featured, sortOrder, mainImageUrl, mainImageAlt,
          sizes: sizes.map(size => size.name), isDemo: preview, ...getCatalogPrice(variants, sizes, price),
        }))}/>
      </div>
      <section id="historia" className="rt-story">
        <div><p className="rt-kicker">Nossa história</p><h2>{settings.editorialTitle}</h2></div>
        <div><p>{settings.editorialText}</p>{chat && <a href={chat} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} aria-hidden/> Conversar no WhatsApp</a>}</div>
      </section>
    </main>
    <SiteFooter settings={settings}/>
  </Storefront>;
}
