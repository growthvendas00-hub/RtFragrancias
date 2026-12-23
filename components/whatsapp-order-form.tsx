"use client";

import { useState, useRef, useEffect } from "react";
import { StoreLink } from "@/components/store-link";
import { QuantityControl } from "@/components/quantity-control";
import { STORE_BRAND_NAME } from "@/lib/brand";
import { ShoppingBag, CheckCircle2, ArrowLeft } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { effectiveVariantPrice, getCatalogPrice, getStartingPrice } from "@/lib/product-pricing";
import { MAX_ITEM_QUANTITY } from "@/lib/cart-domain";
import { useCart } from "@/lib/cart";
import type { ProductColor, ProductSize, ProductVariant } from "@/types/catalog";

export function WhatsAppOrderForm({
  productName,
  productBrand,
  productSlug,
  variants,
  sizes,
  colors,
}: {
  productName: string;
  productBrand: string;
  productSlug: string;
  whatsapp: string;
  variants: ProductVariant[];
  sizes: ProductSize[];
  colors: ProductColor[];
}) {
  const { addItem, count, items, total: bagTotal } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [selectedModel, setSelectedModel] = useState(() => variants.find((variant) => variant.active && effectiveVariantPrice(variant) === getStartingPrice(variants))?.model ?? "");
  const [selectedSize, setSelectedSize] = useState(() => getCatalogPrice(variants, sizes).priceSize ?? "");
  const [message, setMessage] = useState("");
  const [added, setAdded] = useState<{ model: string; size: string; quantity: number } | null>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (added) {
      confirmation.current?.focus({ preventScroll: true });
      confirmation.current?.scrollIntoView({ block: "center" });
    }
  }, [added]);

  const selectedVariant = variants.find((variant) => variant.model === selectedModel && variant.active);
  const selectedSizeObj = sizes.find((s) => s.name === selectedSize);
  const basePrice = selectedVariant ? effectiveVariantPrice(selectedVariant) : getStartingPrice(variants);
  const unitPrice = selectedSizeObj?.price != null && selectedSizeObj.price > 0 ? selectedSizeObj.price : basePrice;
  const total = unitPrice * quantity;

  function addToCart(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setAdded(null);

    const formData = new FormData(event.currentTarget);
    const model = String(formData.get("model") ?? "");
    const size = String(formData.get("size") ?? "");
    const variant = variants.find((item) => item.model === model && item.active);
    const sizeObj = sizes.find((s) => s.name === size);

    if (!variant) {
      setMessage("Selecione uma concentração disponível.");
      return;
    }

    const price = sizeObj?.price != null && sizeObj.price > 0 ? sizeObj.price : effectiveVariantPrice(variant);

    const existing = items.find(item => item.slug === productSlug && item.model === model && item.size === size);
    const available = MAX_ITEM_QUANTITY - (existing?.quantity ?? 0);
    if (available <= 0) {
      setMessage(`Você já tem ${existing?.quantity ?? 0} na sacola. O limite por opção é ${MAX_ITEM_QUANTITY} unidades.`);
      return;
    }
    const addedQuantity = Math.min(quantity, available);
    addItem({
      slug: productSlug,
      name: productName,
      brand: productBrand || STORE_BRAND_NAME,
      model,
      size,
      quantity: addedQuantity,
      unitPrice: price,
    });

    setAdded({ model, size, quantity: addedQuantity });
  }

  if (added && items.some(item => item.slug === productSlug && item.model === added.model && item.size === added.size)) {
    return <div className="rt-added" tabIndex={-1} ref={confirmation}>
      <CheckCircle2 aria-hidden size={34}/>
      <h2 role="status">Produto adicionado à sacola</h2>
      <p>{added.quantity} × {productName} · {added.model}{added.size && " · " + added.size}</p>
      {added.quantity < quantity && <p>Limite de {MAX_ITEM_QUANTITY} unidades atingido para esta opção.</p>}
      <p className="rt-added-total">{count} {count === 1 ? "item" : "itens"} na sacola · {formatPrice(bagTotal)}</p>
      <div className="rt-bag-actions">
        <StoreLink className="button-secondary" href="/#perfumes"><ArrowLeft size={16}/>Continuar comprando</StoreLink>
        <StoreLink className="button-primary" href="/carrinho"><ShoppingBag size={17}/>Ver sacola</StoreLink>
      </div>
    </div>;
  }

  return (
    <section className="mt-8 border-y fine-rule bg-[var(--paper-bright)] px-4 py-6 sm:px-5" aria-labelledby="whatsapp-order-title">
      <div className="flex items-start justify-between gap-5">
        <div>
          <p className="eyebrow text-[var(--muted)]">Sua seleção</p>
          <h2 id="whatsapp-order-title" className="mt-2 text-xl font-medium tracking-[-.025em]">Escolha sua fragrância</h2>
        </div>
        <ShoppingBag className="shrink-0 text-[var(--bronze)]" size={24} aria-hidden />
      </div>

      <form className="mt-6 space-y-4" onSubmit={addToCart}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="admin-label">Concentração
            <select className="admin-input" name="model" value={selectedModel} onChange={(event) => setSelectedModel(event.target.value)} required>
              <option value="" disabled>Selecione</option>
              {variants.filter((variant) => variant.active).map((variant) => (
                <option key={variant.model} value={variant.model}>{variant.model}</option>
              ))}
            </select>
          </label>

          {sizes.length > 0 && (
            <label className="admin-label">Volume
              <select className="admin-input" name="size" value={selectedSize} onChange={(e) => setSelectedSize(e.target.value)} required>
                <option value="" disabled>Selecione</option>
                {sizes.map((size) => (
                  <option key={size.name} value={size.name}>
                    {size.name}{size.price != null && size.price > 0 ? ` — ${formatPrice(size.price)}` : ""}
                  </option>
                ))}
              </select>
            </label>
          )}

          {colors.length > 0 && (
            <label className="admin-label">Variação
              <select className="admin-input" name="color" defaultValue="" required>
                <option value="" disabled>Selecione</option>
                {colors.map((color) => <option key={color.name} value={color.name}>{color.name}</option>)}
              </select>
            </label>
          )}

          <QuantityControl value={quantity} onChange={setQuantity}/>
        </div>

        <div className="flex flex-col gap-3 border-t fine-rule pt-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="eyebrow text-[var(--muted)]">{selectedSizeObj?.price || selectedVariant ? "Total estimado" : "Total a partir de"}</span>
            <p className="mt-1 text-xl font-semibold tabular-nums">{formatPrice(total)}</p>
          </div>
          <button className="button-primary w-full sm:w-auto" type="submit">
            <ShoppingBag size={16} aria-hidden />
            Adicionar à sacola
          </button>
        </div>

        <p className="text-xs leading-relaxed text-[var(--muted)]">Adicione quantos perfumes quiser e revise tudo na sacola antes de finalizar.</p>
        {message && <p role="alert" className="border-l-2 border-[var(--danger)] pl-3 text-sm text-[var(--danger)]">{message} <StoreLink className="underline" href="/carrinho">Ver sacola</StoreLink></p>}
      </form>
    </section>
  );
}
