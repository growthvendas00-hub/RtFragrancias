"use client";

import Link from "next/link";
import { MessageCircle, Trash2, ArrowLeft } from "lucide-react";
import { useCart } from "@/lib/cart";
import { buildCartWhatsAppMessage } from "@/lib/cart-domain";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { QuantityControl } from "@/components/quantity-control";

export function CartContents({ brandName, whatsapp }: { brandName: string; whatsapp: string }) {
  const { items, ready, removeItem, updateQuantity, clear, total } = useCart();
  const whatsappUrl = items.length ? buildWhatsAppUrl(whatsapp, buildCartWhatsAppMessage(items, brandName)) : null;

  return (
    <main id="conteudo" className="container-wide px-[var(--page-gutter)] py-10">
      <Link href="/#perfumes" className="inline-flex min-h-11 items-center gap-2 text-xs font-bold tracking-[.08em] uppercase mb-6">
        <ArrowLeft size={16} aria-hidden/> Continuar comprando
      </Link>
      <h1 className="font-[family-name:var(--display)] text-4xl font-medium tracking-[-.04em] mb-8">Seu pedido</h1>
      {!ready ? <p role="status">Carregando seu pedido...</p> : items.length === 0 ? (
        <div className="border fine-rule p-10 text-center">
          <p className="text-[var(--muted)]">Seu pedido está vazio.</p>
          <Link href="/#perfumes" className="button-primary mt-6 inline-flex">Ver perfumes</Link>
        </div>
      ) : (
        <>
          <ul className="divide-y fine-rule border-y fine-rule">
            {items.map((item) => (
              <li key={item.id} className="cart-item">
                <div className="cart-item-description">
                  <p className="font-[family-name:var(--display)] text-xl">{item.name}</p>
                  <p className="text-sm text-[var(--muted)]">{item.brand} · {item.model}{item.size ? ` · ${item.size}` : ""}</p>
                  <p className="mt-1 text-sm">{formatPrice(item.unitPrice)} cada</p>
                </div>
                <div className="cart-item-actions">
                  <QuantityControl label="Qtd" itemName={item.name} value={item.quantity} onChange={(quantity) => updateQuantity(item.id, quantity)}/>
                  <span className="cart-line-total font-semibold tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</span>
                  <button type="button" onClick={() => removeItem(item.id)} aria-label={`Remover ${item.name}`} className="cart-remove"><Trash2 size={18} aria-hidden/></button>
                </div>
              </li>
            ))}
          </ul>
          <div className="cart-summary">
            <div aria-live="polite">
              <p className="eyebrow text-[var(--muted)]">Total estimado</p>
              <p className="cart-total text-2xl font-semibold tabular-nums">{formatPrice(total)}</p>
            </div>
            <div className="cart-submit-actions">
              <button type="button" onClick={clear} className="button-secondary">Limpar</button>
              {whatsappUrl ? <a href={whatsappUrl} className="button-primary"><MessageCircle size={16} aria-hidden/>Enviar pedido no WhatsApp</a> : <p role="alert">O WhatsApp da loja precisa ser configurado.</p>}
            </div>
          </div>
          <p className="mt-6 text-xs text-[var(--muted)]">Nenhum pagamento é feito no site. A disponibilidade e a forma de pagamento são confirmadas no WhatsApp.</p>
        </>
      )}
    </main>
  );
}
