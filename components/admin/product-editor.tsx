"use client";

import { useActionState, useState } from "react";
import { LoaderCircle, Plus, Trash2, Upload } from "lucide-react";
import { saveProductAction, type ActionState } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import { CATALOG_CATEGORIES, FRAGRANCE_CONCENTRATIONS, type Product, type ProductColor, type ProductImage, type ProductMeasurement, type ProductSize, type ProductVariant } from "@/types/catalog";

const initialState: ActionState = { ok: false, message: "" };
const emptyProduct: Product = {
  id: "", name: "", slug: "", category: "Amadeirados", brand: "", fragranceFamily: "Amadeirados",
  accords: [], topNotes: [], heartNotes: [], baseNotes: [], occasion: "", intensity: "", origin: "", featured: false,
  price: 0, promotionalPrice: null,
  shortDescription: "", description: "", fabric: "", composition: "", threadType: "", gsm: "",
  fit: "EDT", printingMethod: "", finish: "", technicalNotes: "", careInstructions: "",
  observations: "", active: true, sortOrder: 0, mainImageUrl: "/brand/rt-imports.png",
  mainImageAlt: "", images: [], variants: FRAGRANCE_CONCENTRATIONS.map((model, sortOrder) => ({ model, price: 0, promotionalPrice: null, active: true, sortOrder })), colors: [], sizes: [], measurements: [],
};

function FieldError({ errors }: { errors?: string[] }) { return errors?.length ? <span className="normal-case tracking-normal text-[var(--danger)]">{errors[0]}</span> : null; }
function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) { return <section className="border-t fine-rule py-8"><div className="mb-6 grid gap-2 sm:grid-cols-[13rem_1fr]"><h2 className="eyebrow">{title}</h2>{note && <p className="max-w-xl text-xs leading-relaxed text-[var(--muted)]">{note}</p>}</div>{children}</section>; }

function normalizeSizes(raw: (string | ProductSize)[]): ProductSize[] {
  return raw.map((item) => typeof item === "string" ? { name: item, price: null } : item);
}

export function ProductEditor({ product: initialProduct }: { product?: Product }) {
  const product = initialProduct ?? emptyProduct;
  const [state, action, pending] = useActionState(saveProductAction, initialState);
  const [name, setName] = useState(product.name);
  const [slug, setSlug] = useState(product.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(product.slug));
  const [sizes, setSizes] = useState<ProductSize[]>(normalizeSizes(product.sizes));
  const [variants, setVariants] = useState<ProductVariant[]>(product.variants.length ? product.variants : emptyProduct.variants);
  const [newSizeName, setNewSizeName] = useState("");
  const [newSizePrice, setNewSizePrice] = useState("");
  const [colors, setColors] = useState<ProductColor[]>(product.colors);
  const [measurements, setMeasurements] = useState<ProductMeasurement[]>(product.measurements);
  const [images, setImages] = useState<ProductImage[]>(product.images);
  const [mainImageUrl, setMainImageUrl] = useState(product.mainImageUrl);
  const [uploading, setUploading] = useState<number | "main" | null>(null);
  const [uploadMsg, setUploadMsg] = useState("");

  const changeName = (value: string) => { setName(value); if (!slugTouched) setSlug(slugify(value)); };
  const addSize = () => {
    const n = newSizeName.trim();
    if (!n || sizes.some((s) => s.name === n)) return;
    const price = newSizePrice ? Number(newSizePrice) : null;
    setSizes([...sizes, { name: n, price: price && price > 0 ? price : null }]);
    setNewSizeName("");
    setNewSizePrice("");
  };

  async function uploadFile(file: File): Promise<string | null> {
    const body = new FormData();
    body.set("file", file);
    body.set("productId", product.id || "new");
    const res = await fetch("/api/admin/upload-image", { method: "POST", body });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Falha no upload.");
    return data.url as string;
  }

  async function handleMainUpload(file: File) {
    setUploading("main");
    setUploadMsg("");
    try {
      const url = await uploadFile(file);
      if (url) { setMainImageUrl(url); setUploadMsg("Foto principal enviada."); }
    } catch (e) { setUploadMsg(e instanceof Error ? e.message : "Erro de conexão."); }
    finally { setUploading(null); }
  }

  async function handleSecondaryUpload(index: number, file: File) {
    setUploading(index);
    setUploadMsg("");
    try {
      const url = await uploadFile(file);
      if (url) {
        setImages((prev) => prev.map((item, i) => i === index ? { ...item, url } : item));
        setUploadMsg(`Foto ${index + 1} enviada.`);
      }
    } catch (e) { setUploadMsg(e instanceof Error ? e.message : "Erro de conexão."); }
    finally { setUploading(null); }
  }

  return <form action={action} className="max-w-5xl">
    {product.id && <input type="hidden" name="id" value={product.id} />}
    <input type="hidden" name="sizesJson" value={JSON.stringify(sizes)} />
    <input type="hidden" name="variantsJson" value={JSON.stringify(variants)} />
    <input type="hidden" name="colorsJson" value={JSON.stringify(colors)} />
    <input type="hidden" name="measurementsJson" value={JSON.stringify(measurements)} />
    <input type="hidden" name="imagesJson" value={JSON.stringify(images)} />
    <input type="hidden" name="mainImageUrl" value={mainImageUrl} />

    <Section title="Informações principais">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="admin-label sm:col-span-2">Nome da fragrância<FieldError errors={state.fieldErrors?.name} /><input className="admin-input" name="name" value={name} onChange={(event) => changeName(event.target.value)} required /></label>
        <label className="admin-label">Marca<input className="admin-input" name="brand" defaultValue={product.brand} required /></label>
        <label className="admin-label">Slug<FieldError errors={state.fieldErrors?.slug} /><input className="admin-input" name="slug" value={slug} onChange={(event) => { setSlugTouched(true); setSlug(slugify(event.target.value)); }} required /></label>
        <label className="admin-label">Família olfativa<select className="admin-input" name="category" defaultValue={product.fragranceFamily ?? product.category}>{CATALOG_CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label className="admin-label sm:col-span-2">Acordes principais<input className="admin-input" name="accords" defaultValue={product.accords.join(", ")} placeholder="Amadeirado, especiado, âmbar" /></label>
        <label className="admin-label">Notas de saída<input className="admin-input" name="topNotes" defaultValue={product.topNotes.join(", ")} /></label>
        <label className="admin-label">Notas de coração<input className="admin-input" name="heartNotes" defaultValue={product.heartNotes.join(", ")} /></label>
        <label className="admin-label">Notas de fundo<input className="admin-input" name="baseNotes" defaultValue={product.baseNotes.join(", ")} /></label>
        <label className="admin-label">Ocasião<input className="admin-input" name="occasion" defaultValue={product.occasion} /></label>
        <label className="admin-label">Intensidade<input className="admin-input" name="intensity" defaultValue={product.intensity} placeholder="Ex.: Alta / Projeção - Moderada / Fixação - Boa" /></label>
        <label className="admin-label">Origem<input className="admin-input" name="origin" defaultValue={product.origin} /></label>
        <label className="flex min-h-12 items-center gap-3 self-end border fine-rule bg-[var(--paper-bright)] px-3 text-sm"><input name="featured" type="checkbox" defaultChecked={product.featured} className="size-5 accent-black" /> Destacar na vitrine</label>
        <label className="admin-label sm:col-span-2">Descrição curta<FieldError errors={state.fieldErrors?.shortDescription} /><textarea className="admin-input min-h-24 normal-case tracking-normal" name="shortDescription" defaultValue={product.shortDescription} required /></label>
        <label className="admin-label sm:col-span-2">Descrição completa<FieldError errors={state.fieldErrors?.description} /><textarea className="admin-input min-h-36 normal-case tracking-normal" name="description" defaultValue={product.description} required /></label>
        <label className="admin-label">Posição no catálogo<input className="admin-input" name="sortOrder" type="number" min="0" defaultValue={product.sortOrder} /></label>
        <label className="flex min-h-12 items-center gap-3 self-end border fine-rule bg-[var(--paper-bright)] px-3 text-sm"><input name="active" type="checkbox" defaultChecked={product.active} className="size-5 accent-black" /> Produto ativo e visível</label>
      </div>
    </Section>

    <Section title="Concentrações e preços" note="Defina os valores de EDT, EDP e Parfum. O menor preço ativo será mostrado na vitrine.">
      <FieldError errors={state.fieldErrors?.variants} />
      <div className="grid gap-4 lg:grid-cols-3">
        {variants.map((variant, index) => <fieldset key={variant.model} className="border fine-rule bg-[var(--paper-bright)] p-4">
          <legend className="eyebrow px-1">{variant.model}</legend>
          <label className="mt-2 flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="size-5 accent-black" checked={variant.active} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, active: event.target.checked } : item))} />Concentração disponível</label>
          <div className="mt-4 grid gap-4">
            <label className="admin-label">Preço (R$)<input className="admin-input" type="number" min={variant.active ? "0.50" : "0"} step="0.01" value={variant.price || ""} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, price: Number(event.target.value) } : item))} required={variant.active} /></label>
            <label className="admin-label">Promocional (opcional)<input className="admin-input" type="number" min="0.50" step="0.01" value={variant.promotionalPrice ?? ""} onChange={(event) => setVariants(variants.map((item, itemIndex) => itemIndex === index ? { ...item, promotionalPrice: event.target.value ? Number(event.target.value) : null } : item))} /></label>
          </div>
        </fieldset>)}
      </div>
    </Section>

    <Section title="Imagens" note="Envie qualquer foto direto daqui. A principal e as secundárias.">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className="admin-label">Imagem principal<FieldError errors={state.fieldErrors?.mainImageUrl} />
            <div className="flex gap-2">
              <input className="admin-input normal-case tracking-normal flex-1" value={mainImageUrl} onChange={(e) => setMainImageUrl(e.target.value)} required />
              <label className="button-secondary shrink-0 cursor-pointer">
                <Upload size={15} />
                {uploading === "main" ? "Enviando..." : "Enviar"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading !== null} onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleMainUpload(f); }} />
              </label>
            </div>
          </label>
          {uploadMsg && uploading === null && <p className="mt-1 text-xs text-[var(--muted)]">{uploadMsg}</p>}
          {mainImageUrl && (
            <div className="relative mt-3 aspect-[4/5] max-w-[12rem] overflow-hidden border fine-rule bg-[#e9e6de]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mainImageUrl} alt="Prévia" className="h-full w-full object-contain p-2" />
            </div>
          )}
        </div>
        <label className="admin-label">Texto alternativo<FieldError errors={state.fieldErrors?.mainImageAlt} /><input className="admin-input normal-case tracking-normal" name="mainImageAlt" defaultValue={product.mainImageAlt || product.name} required /></label>
      </div>

      <div className="mt-6 space-y-3">
        {images.map((image, index) => (
          <div key={index} className="border fine-rule p-3">
            <div className="flex items-center justify-between gap-3">
              <p className="eyebrow text-[var(--muted)]">Foto {index + 1}</p>
              <button type="button" className="button-danger" onClick={() => setImages(images.filter((_, i) => i !== index))} aria-label={`Remover imagem ${index + 1}`}><Trash2 size={15} /></button>
            </div>
            <div className="mt-3 flex gap-2">
              <input aria-label={`URL da imagem ${index + 1}`} className="admin-input normal-case tracking-normal flex-1" value={image.url} onChange={(e) => setImages(images.map((item, i) => i === index ? { ...item, url: e.target.value } : item))} placeholder="URL ou envie o arquivo" />
              <label className="button-secondary shrink-0 cursor-pointer">
                <Upload size={15} />
                {uploading === index ? "Enviando..." : "Enviar"}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={uploading !== null} onChange={(e) => { const f = e.target.files?.[0]; if (f) void handleSecondaryUpload(index, f); }} />
              </label>
            </div>
            <input aria-label={`Texto alternativo da imagem ${index + 1}`} className="admin-input mt-2 normal-case tracking-normal" value={image.alt} onChange={(e) => setImages(images.map((item, i) => i === index ? { ...item, alt: e.target.value } : item))} placeholder="Texto alternativo" />
            {image.url && (
              <div className="relative mt-3 aspect-[4/5] max-w-[10rem] overflow-hidden border fine-rule bg-[#e9e6de]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt="Prévia" className="h-full w-full object-contain p-2" />
              </div>
            )}
          </div>
        ))}
      </div>
      <button type="button" className="button-secondary mt-4" onClick={() => setImages([...images, { url: "", alt: "", sortOrder: images.length }])}><Plus size={15} /> Adicionar foto</button>
    </Section>

    <input type="hidden" name="fabric" value={product.fabric} /><input type="hidden" name="composition" value={product.composition} /><input type="hidden" name="threadType" value={product.threadType ?? ""} /><input type="hidden" name="gsm" value={product.gsm ?? ""} /><input type="hidden" name="fit" value={product.fit} /><input type="hidden" name="printingMethod" value={product.printingMethod ?? ""} /><input type="hidden" name="finish" value={product.finish ?? ""} /><input type="hidden" name="technicalNotes" value={product.technicalNotes ?? ""} />

    <Section title="Volumes e preços" note="Cada volume tem seu próprio preço. Ex.: 50 ml = R$ 150, 100 ml = R$ 249.">
      <div className="space-y-2">
        {sizes.map((size, index) => (
          <div key={index} className="grid grid-cols-[1fr_8rem_auto] gap-2 border fine-rule p-3 items-end">
            <label className="admin-label">Volume
              <input className="admin-input" value={size.name} onChange={(e) => setSizes(sizes.map((s, i) => i === index ? { ...s, name: e.target.value } : s))} />
            </label>
            <label className="admin-label">Preço (R$)
              <input className="admin-input" type="number" min="0" step="0.01" value={size.price ?? ""} onChange={(e) => setSizes(sizes.map((s, i) => i === index ? { ...s, price: e.target.value ? Number(e.target.value) : null } : s))} />
            </label>
            <button type="button" className="button-danger" onClick={() => setSizes(sizes.filter((_, i) => i !== index))} aria-label="Remover"><Trash2 size={15} /></button>
          </div>
        ))}
      </div>
      <div className="mt-4 flex max-w-md gap-2 items-end">
        <label className="admin-label flex-1">Novo volume
          <input className="admin-input" value={newSizeName} onChange={(e) => setNewSizeName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addSize(); } }} placeholder="Ex.: 100 ml" />
        </label>
        <label className="admin-label w-28">Preço
          <input className="admin-input" type="number" min="0" step="0.01" value={newSizePrice} onChange={(e) => setNewSizePrice(e.target.value)} placeholder="249" />
        </label>
        <button type="button" className="button-secondary shrink-0" onClick={addSize}><Plus size={15} /> Adicionar</button>
      </div>
    </Section>

    <Section title="Dimensões da embalagem" note="Opcional. Use apenas quando largura e comprimento da apresentação forem relevantes.">
      <div className="space-y-3">{measurements.map((item, index) => <div key={index} className="grid grid-cols-2 gap-3 border fine-rule p-3 sm:grid-cols-[1fr_1fr_1fr_auto]"><label className="admin-label">Tamanho<input className="admin-input" value={item.size} onChange={(e) => setMeasurements(measurements.map((row, i) => i === index ? { ...row, size: e.target.value } : row))} /></label><label className="admin-label">Largura<input className="admin-input" type="number" min="0" step="0.1" value={item.width} onChange={(e) => setMeasurements(measurements.map((row, i) => i === index ? { ...row, width: Number(e.target.value) } : row))} /></label><label className="admin-label">Comprimento<input className="admin-input" type="number" min="0" step="0.1" value={item.length} onChange={(e) => setMeasurements(measurements.map((row, i) => i === index ? { ...row, length: Number(e.target.value) } : row))} /></label><button type="button" className="button-danger self-end" onClick={() => setMeasurements(measurements.filter((_, i) => i !== index))} aria-label={`Remover medida ${index + 1}`}><Trash2 size={15} /></button></div>)}</div>
      <button type="button" className="button-secondary mt-4" onClick={() => setMeasurements([...measurements, { size: "", width: 0, length: 0 }])}><Plus size={15} /> Adicionar linha</button>
    </Section>

    <Section title="Variações visuais" note="Opcional para kits, cores de frasco ou embalagens especiais.">
      <div className="space-y-3">{colors.map((color, index) => <div key={index} className="grid grid-cols-[1fr_6rem_auto] gap-3 border fine-rule p-3 sm:grid-cols-[1fr_10rem_auto]"><input aria-label={`Nome da cor ${index + 1}`} className="admin-input" value={color.name} onChange={(e) => setColors(colors.map((item, i) => i === index ? { ...item, name: e.target.value } : item))} placeholder="Nome" /><input aria-label={`Código da cor ${index + 1}`} className="admin-input h-full min-h-12 p-1" type="color" value={color.hex ?? "#000000"} onChange={(e) => setColors(colors.map((item, i) => i === index ? { ...item, hex: e.target.value } : item))} /><button type="button" className="button-danger" onClick={() => setColors(colors.filter((_, i) => i !== index))} aria-label={`Remover cor ${index + 1}`}><Trash2 size={15} /></button></div>)}</div>
      <button type="button" className="button-secondary mt-4" onClick={() => setColors([...colors, { name: "", hex: "#000000" }])}><Plus size={15} /> Adicionar cor</button>
    </Section>

    <Section title="Conservação e observações"><div className="grid gap-5"><label className="admin-label">Cuidados de conservação<textarea className="admin-input min-h-28 normal-case tracking-normal" name="careInstructions" defaultValue={product.careInstructions} /></label><label className="admin-label">Observações gerais<textarea className="admin-input min-h-28 normal-case tracking-normal" name="observations" defaultValue={product.observations} /></label></div></Section>

    <div className="sticky bottom-0 z-20 flex flex-wrap items-center justify-between gap-4 border-t border-black bg-[#efede7]/95 py-4 backdrop-blur-sm"><p role="status" className={`text-sm ${state.ok ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>{state.message}</p><button className="button-primary min-w-40" disabled={pending}>{pending && <LoaderCircle className="animate-spin" size={15} />}{pending ? "Salvando..." : "Salvar produto"}</button></div>
  </form>;
}
