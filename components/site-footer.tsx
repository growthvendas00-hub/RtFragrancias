import { buildWhatsAppUrl, DEFAULT_STORE_WHATSAPP } from "@/lib/whatsapp";
import { StoreLink as Link } from "@/components/store-link";
import { BrandMark } from "@/components/brand-mark";
import type { CatalogSettings } from "@/types/catalog";

export function SiteFooter({ settings }: { settings: CatalogSettings }) {
  const instagram = settings.instagram?.replace(/^@/, "").replace(/^https?:\/\/(www\.)?instagram\.com\//, "").replace(/\/$/, "");
  return <footer className="site-footer"><div className="footer-lead"><BrandMark logoUrl={settings.logoUrl} brandName={settings.brandName}/><p>{settings.footerText}</p></div><nav aria-label="Informações" className="footer-nav"><Link href="/#perfumes">Perfumes</Link><Link href="/#descobrir">Famílias olfativas</Link><Link href="/#historia">Sobre a RT</Link></nav><nav aria-label="Informações legais" className="footer-nav"><Link href="/privacidade">Privacidade</Link><Link href="/termos-de-uso">Termos de uso</Link><Link href="/trocas-e-devolucoes">Trocas e devoluções</Link><Link href="/entrega">Entrega</Link></nav><div className="footer-contact"><a href={buildWhatsAppUrl(settings.whatsapp || DEFAULT_STORE_WHATSAPP, "Olá, Rt Imports!") || undefined} target="_blank" rel="noreferrer">WhatsApp</a>{settings.contactEmail && <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>}{instagram && <a href={`https://instagram.com/${instagram}`} target="_blank" rel="noreferrer">Instagram</a>}{settings.taxId && <span>CNPJ {settings.taxId}</span>}</div><p className="footer-note">© {new Date().getFullYear()} {settings.brandName}. Pedidos e atendimento finalizados pelo WhatsApp.</p></footer>;
}
