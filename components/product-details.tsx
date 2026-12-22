import { WhatsAppOrderForm } from "@/components/whatsapp-order-form";
import { formatPrice } from "@/lib/format";
import { effectiveVariantPrice, getCatalogPrice } from "@/lib/product-pricing";
import { DEFAULT_STORE_WHATSAPP } from "@/lib/whatsapp";
import type { CatalogSettings, Product } from "@/types/catalog";

function DetailRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="grid grid-cols-[8.5rem_1fr] gap-4 border-t fine-rule py-3.5 text-sm">
      <dt className="font-semibold text-[var(--ink)]">{label}</dt>
      <dd className="text-black/70 leading-relaxed">{value}</dd>
    </div>
  );
}

function parseMultiField(raw?: string): { label: string; value: string }[] {
  if (!raw) return [];
  const parts = raw.split(/\s*\/\s*/).map((p) => p.trim()).filter(Boolean);
  if (parts.length <= 1) return [];
  return parts.map((part) => {
    const match = part.match(/^(.+?)\s*[-:\u2013]\s*(.+)$/);
    if (match) return { label: match[1].trim(), value: match[2].trim() };
    return { label: "", value: part };
  });
}

function CharacteristicRows({ label, value }: { label: string; value?: string }) {
  const multi = parseMultiField(value);
  if (multi.length > 0) {
    return (
      <>
        {multi.map((item, i) => (
          <DetailRow key={i} label={item.label || label} value={item.value} />
        ))}
      </>
    );
  }
  return <DetailRow label={label} value={value} />;
}

function NoteGroup({ title, notes }: { title: string; notes: string[] }) {
  return (
    <div className="border-l border-[var(--bronze)] pl-4">
      <h3 className="eyebrow text-[var(--muted)]">{title}</h3>
      <p className="mt-2 text-sm leading-6">{notes.length ? notes.join(", ") : "Não informado"}</p>
    </div>
  );
}

function FormattedText({ text }: { text: string }) {
  const blocks = text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);
  if (blocks.length === 0) return null;
  return (
    <div className="space-y-4">
      {blocks.map((block, i) => {
        const lines = block.split(/\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length > 1 && lines.every((l) => l.includes(":") || l.length < 40)) {
          return (
            <dl key={i} className="divide-y fine-rule border-y fine-rule">
              {lines.map((line, j) => {
                const [lbl, ...rest] = line.split(":");
                const val = rest.join(":").trim();
                return (
                  <div key={j} className="grid grid-cols-[8.5rem_1fr] gap-4 py-2.5 text-sm">
                    <dt className="font-semibold">{lbl.trim()}</dt>
                    <dd className="text-black/70">{val || lbl}</dd>
                  </div>
                );
              })}
            </dl>
          );
        }
        return (
          <p key={i} className="text-sm leading-7 text-black/70 whitespace-pre-line">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export function ProductDetails({ product, settings }: { product: Product; settings: CatalogSettings }) {
  const { startingPrice: price, priceSize } = getCatalogPrice(product.variants, product.sizes, product.price);
  const whatsapp = settings.whatsapp || DEFAULT_STORE_WHATSAPP;
  const sizeNames = product.sizes.map((s) => (typeof s === "string" ? s : s.name));

  return (
    <div className="px-[var(--page-gutter)] py-8 sm:py-12 lg:sticky lg:top-0 lg:max-h-screen lg:overflow-y-auto">
      <p className="eyebrow text-[var(--bronze)]">
        {product.brand || "Rt Imports"} · {product.fragranceFamily || product.category}
      </p>
      <h1 className="mt-4 max-w-[17ch] font-[family-name:var(--display)] text-4xl font-medium leading-[.98] tracking-[-.045em] sm:text-6xl">
        {product.name}
      </h1>
      <p className="mt-5 text-xl font-semibold tabular-nums">{price > 0 ? formatPrice(price) : "Consulte no WhatsApp"}</p>
      {priceSize && <p className="mt-1 text-sm text-[var(--muted)]">{priceSize}</p>}
      {product.shortDescription && (
        <p className="mt-7 max-w-xl text-base leading-relaxed text-black/70 whitespace-pre-line">
          {product.shortDescription}
        </p>
      )}
      <WhatsAppOrderForm
        productName={product.name}
        productBrand={product.brand}
        productSlug={product.slug}
        whatsapp={whatsapp}
        variants={product.variants}
        sizes={product.sizes}
        colors={settings.showColors ? product.colors : []}
      />
      <div className="mt-12 space-y-10">
        {product.description && (
          <section>
            <h2 className="eyebrow mb-4">A fragrância</h2>
            <div className="max-w-xl">
              <FormattedText text={product.description} />
            </div>
            {product.accords.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {product.accords.map((accord) => (
                  <span key={accord} className="border fine-rule px-3 py-2 text-xs">{accord}</span>
                ))}
              </div>
            )}
          </section>
        )}
        {settings.showTechnicalSheet && (
          <section>
            <h2 className="eyebrow mb-5">Pirâmide olfativa</h2>
            <div className="grid gap-6 sm:grid-cols-3">
              <NoteGroup title="Saída" notes={product.topNotes} />
              <NoteGroup title="Coração" notes={product.heartNotes} />
              <NoteGroup title="Fundo" notes={product.baseNotes} />
            </div>
          </section>
        )}
        <section>
          <h2 className="eyebrow mb-4">Concentrações</h2>
          <ul className="grid gap-2 sm:grid-cols-3">
            {product.variants.filter((variant) => variant.active).map((variant) => (
              <li key={variant.model} className="border fine-rule p-3">
                <span className="block text-xs font-semibold uppercase tracking-[.05em]">{variant.model}</span>
                <span className="mt-1 block text-sm tabular-nums">{formatPrice(effectiveVariantPrice(variant))}</span>
                {variant.promotionalPrice && (
                  <span className="mt-1 block text-xs text-[var(--muted)] line-through">{formatPrice(variant.price)}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
        {sizeNames.length > 0 && (
          <section>
            <h2 className="eyebrow mb-4">Volumes disponíveis</h2>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const name = typeof size === "string" ? size : size.name;
                const priceLabel = typeof size === "object" && size.price != null && size.price > 0 ? ` · ${formatPrice(size.price)}` : "";
                return (
                  <span key={name} className="grid min-h-11 place-items-center border fine-rule px-4 text-xs font-semibold">
                    {name}{priceLabel}
                  </span>
                );
              })}
            </div>
          </section>
        )}
        <section>
          <h2 className="eyebrow mb-4">Características</h2>
          <dl className="divide-y fine-rule border-y fine-rule">
            <DetailRow label="Família" value={product.fragranceFamily || product.category} />
            <CharacteristicRows label="Intensidade" value={product.intensity} />
            <DetailRow label="Ocasião" value={product.occasion} />
            <DetailRow label="Origem" value={product.origin} />
            <DetailRow label="Observações" value={product.observations} />
          </dl>
        </section>
      </div>
    </div>
  );
}
