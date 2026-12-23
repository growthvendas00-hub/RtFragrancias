import Image from "next/image";
import { StoreLink as Link } from "@/components/store-link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { PublicProductCard } from "@/types/catalog";

function isExternal(url: string) {
  return url.startsWith("http://") || url.startsWith("https://");
}

export function ProductCard({ product, index, view = "grid" }: { product: PublicProductCard; index: number; view?: "grid" | "compact" | "list" }) {
  const label = product.startingPrice > 0
    ? formatPrice(product.startingPrice)
    : "Consulte no WhatsApp";
  const src = product.mainImageUrl || "/brand/rt-imports.png";
  return (
    <article className="catalog-cell">
      <Link href={`/produto/${product.slug}`} preview={product.isDemo} className="product-link" aria-label={`Ver ${product.name}`}>
        <div className="product-visual">
          <Image
            src={src}
            alt={product.mainImageAlt || product.name}
            fill
            sizes={view === "list" ? "(max-width: 620px) 112px, 144px" : view === "compact" ? "(max-width: 620px) 50vw, (max-width: 900px) 33vw, (max-width: 1439px) 25vw, 20vw" : "(max-width: 620px) 50vw, (max-width: 900px) 33vw, 25vw"}
            className="product-image"
            priority={index < 3}
            unoptimized={isExternal(src)}
          />
          {product.isDemo && <span className="featured-badge">Demonstração</span>}
          {product.featured && <span className="featured-badge">Destaque</span>}
        </div>
        <div className="product-copy">
          <div>
            <p className="product-brand">{product.brand || "Rt Imports"}</p>
            <h3>{product.name}</h3>
            <p className="product-family">
              {product.fragranceFamily}
              {product.accords.length ? ` · ${product.accords.slice(0, 2).join(", ")}` : ""}
            </p>
          </div>
          <div className="product-price">
            <div>{product.priceSize && <span className="product-volume">{product.priceSize}</span>}<span>{label}</span></div>
            <ArrowUpRight aria-hidden size={18} />
          </div>
        </div>
      </Link>
    </article>
  );
}
