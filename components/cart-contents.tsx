"use client";

import { useEffect, useRef, useState } from "react";
import { StoreLink } from "@/components/store-link";
import { ArrowLeft, ArrowRight, MessageCircle, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/lib/cart";
import { buildCartWhatsAppMessage } from "@/lib/cart-domain";
import { formatPrice } from "@/lib/format";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { QuantityControl } from "@/components/quantity-control";

export function CartContents({ brandName, whatsapp, embedded, preview }: {
  brandName: string;
  whatsapp: string;
  embedded?: boolean;
  preview?: boolean;
}) {
  const { items, count, ready, removeItem, updateQuantity, clear, total } = useCart();
  const [reviewing, setReviewing] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const review = reviewing && items.length > 0;
  const Container = embedded ? "section" : "main";
  const message = (preview ? "DEMONSTRAÇÃO — TESTE SEM VALOR DE COMPRA. Não processar este pedido.\n\n" : "") + buildCartWhatsAppMessage(items, brandName);
  const whatsappUrl = review ? buildWhatsAppUrl(whatsapp, message) : null;

  useEffect(() => {
    if (review) {
      title.current?.focus({ preventScroll: true });
      title.current?.scrollIntoView({ block: "nearest" });
    }
  }, [review]);

  return <Container id={embedded ? undefined : "conteudo"} className="rt-cart container-wide">
    <div className="rt-cart-top">
      <ShoppingBag size={26} aria-hidden/>
      <h1 ref={title} tabIndex={-1}>{review ? "Revise seu pedido" : "Sua sacola"}</h1>
      {ready && count > 0 && <span aria-live="polite">{count} {count === 1 ? "item" : "itens"}</span>}
    </div>
    {preview && <p className="rt-preview">Simulação de pedido · Nenhuma compra será registrada.</p>}
    {!ready ? <p role="status">Carregando sua sacola...</p> : items.length === 0 ? (
      <div className="border fine-rule p-8 text-center">
        <p>Sua sacola está vazia.</p>
        <StoreLink href="/#perfumes" className="button-primary mt-6">Ver perfumes</StoreLink>
      </div>
    ) : <>
      {review ? <p className="rt-cart-note">Confira os itens e o total. No próximo passo, o WhatsApp abrirá com a mensagem pronta para você enviar.</p> :
        <div className="rt-cart-tools">
          <StoreLink href="/#perfumes"><ArrowLeft size={17} aria-hidden/>Adicionar mais perfumes</StoreLink>
          <button type="button" onClick={clear}>Esvaziar sacola</button>
        </div>}
      <ul className="divide-y fine-rule border-y fine-rule">
        {items.map((item) => (
          <li key={item.id} className="cart-item">
            <div className="cart-item-description">
              <p className="font-[family-name:var(--display)] text-xl">{item.name}</p>
              <p className="text-sm text-[var(--muted)]">{item.brand} · {item.model}{item.size ? " · " + item.size : ""}</p>
              <p className="mt-1 text-sm">{review && item.quantity + " × "}{formatPrice(item.unitPrice)} cada</p>
            </div>
            <div className="cart-item-actions">
              {!review && <QuantityControl label="Qtd" itemName={item.name} value={item.quantity} onChange={(quantity) => updateQuantity(item.id, quantity)}/>}
              <span className="cart-line-total font-semibold tabular-nums">{formatPrice(item.unitPrice * item.quantity)}</span>
              {!review && <button type="button" onClick={() => removeItem(item.id)} aria-label={`Remover ${item.name}`} className="cart-remove"><Trash2 size={18} aria-hidden/></button>}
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
          {review ? <>
            <button type="button" onClick={() => setReviewing(false)} className="button-secondary"><ArrowLeft size={16}/>Editar sacola</button>
            {whatsappUrl ? <a href={whatsappUrl} className="button-primary" target="_blank" rel="noopener noreferrer"><MessageCircle size={17} aria-hidden/>{preview ? "Simular no WhatsApp" : "Enviar pedido no WhatsApp"}</a> : <p role="alert">O WhatsApp da loja precisa ser configurado.</p>}
          </> : <>
            <StoreLink href="/#perfumes" className="button-secondary">Continuar comprando</StoreLink>
            <button type="button" className="button-primary" onClick={() => setReviewing(true)}>Finalizar pedido <ArrowRight size={17} aria-hidden/></button>
          </>}
        </div>
      </div>
      <p className="rt-cart-note">{review ? "A loja confirma a disponibilidade, a entrega e o pagamento pelo WhatsApp." : "Você poderá revisar os itens antes de enviar o pedido. Nenhum pagamento é feito aqui."}</p>
    </>}
  </Container>;
}
