"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import type { CatalogSettings, Product } from "@/types/catalog";
import { CartProvider, useCart } from "@/lib/cart";
import { DEFAULT_STORE_WHATSAPP } from "@/lib/whatsapp";
import { StoreLink, StoreNavigation } from "@/components/store-link";
import { CartContents } from "@/components/cart-contents";
import { ProductDetails } from "@/components/product-details";
import { ProductGallery } from "@/components/product-gallery";

function Panel({ label, close, children }: { label: string; close: () => void; children: ReactNode }) {
  const { count } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return <dialog ref={dialog} className="rt-panel" aria-label={label}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div>
      <div className="rt-panel-bar">
        <span>Rt Imports</span>
        {label !== "Sua sacola" && <StoreLink className="rt-panel-bag" href="/carrinho">Sacola ({count})</StoreLink>}
        <button type="button" aria-label="Fechar" onClick={close}><X size={20}/></button>
      </div>
      {children}
    </div>
  </dialog>;
}

export function Storefront({ settings, products, preview, policies, children }: {
  settings: CatalogSettings;
  products: Product[];
  preview: boolean;
  policies: Record<string, ReactNode>;
  children: ReactNode;
}) {
  const [panel, setPanel] = useState("");
  const product = products.find(item => "/produto/" + item.slug === panel);
  const cart = panel === "/carrinho";
  const policy = policies[panel];

  useEffect(() => {
    const restore = () => setPanel(window.history.state?.rtPanel || "");
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);

  function close() {
    setPanel("");
    if (window.history.state?.rtPanel) window.history.back();
  }

  function navigate(href: string) {
    if (href === "/" || href.startsWith("/#") || href.startsWith("#")) {
      const anchor = href.split("#")[1];
      const section = anchor ? document.getElementById(anchor) : null;
      if (anchor && !section) return false;
      if (panel) {
        close();
        if (anchor === "perfumes" && section) {
          const bounds = section.getBoundingClientRect();
          if (bounds.top < window.innerHeight * .5 && bounds.bottom > 160) return true;
          requestAnimationFrame(() => section.scrollIntoView({ block: "start" }));
          return true;
        }
      }
      if (section) section.scrollIntoView({ block: "start" });
      else window.scrollTo({ top: 0 });
      return true;
    }
    if (href !== "/carrinho" && !Object.hasOwn(policies, href) && !products.some(item => "/produto/" + item.slug === href)) return false;
    const state = { rtPanel: href, rtFilters: window.history.state?.rtFilters };
    if (panel) window.history.replaceState(state, "", window.location.href);
    else window.history.pushState(state, "", window.location.href);
    setPanel(href);
    return true;
  }

  const body = <StoreNavigation.Provider value={navigate}>
    {children}
    {(cart || product || policy) && <Panel key={panel} label={cart ? "Sua sacola" : product?.name || "Informações da loja"} close={close}>
      {cart && <CartContents embedded preview={preview} brandName={settings.brandName} whatsapp={settings.whatsapp || DEFAULT_STORE_WHATSAPP}/>}
      {product && <>
        {preview && <p className="rt-preview">Demonstração · Fragrância ilustrativa, sem venda real</p>}
        <div className="rt-detail">
          <ProductGallery mainUrl={product.mainImageUrl} mainAlt={product.mainImageAlt} images={product.images}/>
          <ProductDetails product={product} settings={settings}/>
        </div>
      </>}
      {policy && <div className="rt-policy">{policy}</div>}
    </Panel>}
  </StoreNavigation.Provider>;
  return preview ? <CartProvider preview>{body}</CartProvider> : body;
}
