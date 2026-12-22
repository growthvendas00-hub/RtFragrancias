import Image from "next/image";
import { STORE_BRAND_LOGO, STORE_BRAND_NAME } from "@/lib/brand";

export function BrandMark({ logoUrl, compact = false, brandName = STORE_BRAND_NAME }: {
  logoUrl?: string | null;
  compact?: boolean;
  brandName?: string;
}) {
  return <span className={compact ? "rt-mark small" : "rt-mark"}>
    <Image src={logoUrl || STORE_BRAND_LOGO} alt={brandName} fill sizes="180px" priority
      className={!logoUrl || logoUrl === STORE_BRAND_LOGO ? "rt-original" : "object-contain"}/>
  </span>;
}
