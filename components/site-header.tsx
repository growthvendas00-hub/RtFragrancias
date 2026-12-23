"use client";

import { StoreLink as Link } from "@/components/store-link";
import { Menu, MessageCircle, ShoppingBag, X } from "lucide-react";
import { useState } from "react";
import { BrandMark } from "@/components/brand-mark";
import { useCart } from "@/lib/cart";
import { DEFAULT_STORE_WHATSAPP, buildWhatsAppUrl } from "@/lib/whatsapp";
import type { CatalogSettings } from "@/types/catalog";

export function SiteHeader({ settings }: { settings: CatalogSettings }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const chat = buildWhatsAppUrl(settings.whatsapp || DEFAULT_STORE_WHATSAPP, "Olá! Vim pelo site da Rt Imports.");
  return <>
    {settings.announcementText && <p className="announcement">{settings.announcementText}</p>}
    <header className="site-header" onKeyDown={event => { if (event.key === "Escape") setOpen(false); }}>
      <button type="button" aria-label="Menu" className="rt-toggle" aria-controls="rt-nav" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      <nav id="rt-nav" aria-label="Navegação principal" className="rt-nav" data-open={open} onClick={() => setOpen(false)}>
        <Link href="/">Início</Link>
        <Link href="/#perfumes">Perfumes</Link>
        <Link href="/#historia">Sobre a RT</Link>
      </nav>
      <Link href="/" onClick={() => setOpen(false)} aria-label={`Página inicial ${settings.brandName}`}>
        <BrandMark logoUrl={settings.logoUrl} brandName={settings.brandName} compact/>
      </Link>
      <div className="rt-links">
        {chat && <a href={chat} aria-label="Atendimento pelo WhatsApp" target="_blank" rel="noopener noreferrer"><MessageCircle size={19}/><span>Atendimento</span></a>}
        <Link href="/carrinho" className="rt-bag" aria-label={`Sacola (${count} ${count === 1 ? "item" : "itens"})`} onClick={() => setOpen(false)}>
          <ShoppingBag size={21}/><span>Sacola</span><b aria-live="polite">{count}</b>
        </Link>
      </div>
    </header>
  </>;
}
