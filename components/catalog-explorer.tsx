"use client";

import { useMemo, useRef, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { Grid2X2, Grid3X3, List, Search, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import type { PublicProductCard } from "@/types/catalog";

const PAGE_SIZE = 24;
const views = [
  { value: "list", label: "Lista", Icon: List },
  { value: "grid", label: "Grade", Icon: Grid2X2 },
  { value: "compact", label: "Compacta", Icon: Grid3X3 },
] as const;

function subscribeToFilters(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("rt-filter", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("rt-filter", refresh);
  };
}

function currentFilters(): string | null {
  return window.history.state?.rtFilters ?? null;
}

export function CatalogExplorer({ products }: { products: PublicProductCard[] }) {
  const initialParams = useSearchParams();
  const filtersState = useSyncExternalStore(subscribeToFilters, currentFilters, () => null);
  const searchParams = new URLSearchParams(filtersState ?? initialParams.toString());
  const sectionRef = useRef<HTMLElement>(null);
  const filters = useMemo(() => ["Todos", ...new Set(products.map((product) => product.fragranceFamily).filter((value): value is NonNullable<typeof value> => Boolean(value)))], [products]);
  const requestedCategory = searchParams.get("categoria");
  const category = requestedCategory && filters.includes(requestedCategory) ? requestedCategory : "Todos";
  const query = searchParams.get("q") ?? "";
  const requestedView = searchParams.get("visualizacao");
  const view = requestedView === "list" || requestedView === "compact" ? requestedView : "grid";
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase("pt-BR");
    return products.filter((product) =>
      (category === "Todos" || product.fragranceFamily === category) &&
      (!needle || `${product.name} ${product.brand} ${product.fragranceFamily} ${product.accords.join(" ")}`.toLocaleLowerCase("pt-BR").includes(needle))
    );
  }, [category, products, query]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const requestedPage = Number(searchParams.get("pagina") ?? 1);
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, totalPages)) : 1;
  const offset = (page - 1) * PAGE_SIZE;
  const visible = filtered.slice(offset, offset + PAGE_SIZE);

  function updateParams(values: Record<string, string | null>, replace = false) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(values)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const state = { rtFilters: params.toString() };
    if (replace) window.history.replaceState(state, "", window.location.href);
    else window.history.pushState(state, "", window.location.href);
    window.dispatchEvent(new Event("rt-filter"));
  }

  function changePage(nextPage: number) {
    updateParams({ pagina: nextPage > 1 ? String(nextPage) : null });
    sectionRef.current?.focus({ preventScroll: true });
    sectionRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  }

  if (!products.length) return (
    <section id="descobrir" className="rt-empty">
      <h2>Nossa coleção</h2>
      <p>Em breve, novas fragrâncias por aqui.</p>
    </section>
  );

  return (
    <section ref={sectionRef} tabIndex={-1} aria-labelledby="catalog-title" className={products.length === 3 ? "catalog-section rt-trio" : "catalog-section"}>
      <div className="rt-heading"><h2 id="catalog-title">Nossa coleção</h2>

        <nav id="descobrir" className="filter-scroll" aria-label="Famílias olfativas">
          {filters.map((filter) => <button key={filter} type="button" onClick={() => updateParams({ categoria: filter === "Todos" ? null : filter, pagina: null })} aria-pressed={category === filter}>{filter}</button>)}
        </nav>
        <label className="search-field">
          <Search aria-hidden size={18}/><span className="sr-only">Buscar perfume</span>
          <input type="search" value={query} onChange={(event) => updateParams({ q: event.target.value || null, pagina: null }, true)} placeholder="Buscar perfume ou marca"/>
          {query && <button type="button" onClick={() => updateParams({ q: null, pagina: null }, true)} aria-label="Limpar busca"><X size={18}/></button>}
        </label>
      </div>
      <div className="catalog-display-bar">
        <p className="catalog-count" role="status">{filtered.length ? `${offset + 1}–${Math.min(offset + PAGE_SIZE, filtered.length)} de ${filtered.length} perfumes` : "0 perfumes encontrados"}</p>
        <div className="catalog-view" role="group" aria-label="Visualização do catálogo">
          {views.map(({ value, label, Icon }) => <button key={value} type="button" aria-pressed={view === value} onClick={() => updateParams({ visualizacao: value === "grid" ? null : value }, true)}><Icon size={17} aria-hidden/><span>{label}</span></button>)}
        </div>
      </div>
      {visible.length ? (
        <div className={`catalog-grid catalog-grid--${view}`}>
          {visible.map((product, index) => <ProductCard key={product.id} product={product} index={offset + index} view={view}/>)}
        </div>
      ) : <div className="catalog-empty"><p className="eyebrow">Nenhum perfume encontrado</p><p>Tente outra família olfativa ou um novo termo de busca.</p><button className="button-secondary" type="button" onClick={() => updateParams({ q: null, categoria: null, pagina: null })}>Limpar filtros</button></div>}
      {totalPages > 1 && (
        <nav className="catalog-pagination" aria-label="Páginas do catálogo">
          <button type="button" disabled={page === 1} onClick={() => changePage(page - 1)}>Anterior</button>
          <label>Página <select aria-label="Página do catálogo" value={page} onChange={(event) => changePage(Number(event.target.value))}>{Array.from({ length: totalPages }, (_, index) => <option key={index + 1} value={index + 1}>{index + 1}</option>)}</select> de {totalPages}</label>
          <button type="button" disabled={page === totalPages} onClick={() => changePage(page + 1)}>Próxima</button>
        </nav>
      )}
    </section>
  );
}
