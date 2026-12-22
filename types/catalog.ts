export const FRAGRANCE_FAMILIES = [
  "Amadeirados",
  "Frescos",
  "Florais",
  "Orientais",
  "Doces",
  "Cítricos",
] as const;

export const CATALOG_CATEGORIES = FRAGRANCE_FAMILIES;
export const CATALOG_FILTERS = ["Todos", ...FRAGRANCE_FAMILIES] as const;
export type FragranceFamily = (typeof FRAGRANCE_FAMILIES)[number];
export type Category = FragranceFamily;
export type CatalogFilter = (typeof CATALOG_FILTERS)[number];

export const FRAGRANCE_CONCENTRATIONS = ["EDT", "EDP", "Parfum"] as const;
export type FragranceConcentration = (typeof FRAGRANCE_CONCENTRATIONS)[number];

export type ProductVariant = {
  id?: string;
  model: string;
  price: number;
  promotionalPrice?: number | null;
  active: boolean;
  sortOrder?: number;
};

export type ProductSize = {
  name: string;
  price?: number | null;
};

export type ProductColor = {
  id?: string;
  name: string;
  hex?: string | null;
  sortOrder?: number;
};

export type ProductMeasurement = {
  id?: string;
  size: string;
  width: number;
  length: number;
  extra?: Record<string, string | number>;
  sortOrder?: number;
};

export type ProductImage = {
  id?: string;
  url: string;
  alt: string;
  sortOrder?: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  category: Category;
  brand: string;
  fragranceFamily?: FragranceFamily | null;
  accords: string[];
  topNotes: string[];
  heartNotes: string[];
  baseNotes: string[];
  occasion?: string;
  intensity?: string;
  origin?: string;
  featured: boolean;
  price: number;
  promotionalPrice?: number | null;
  shortDescription: string;
  description: string;
  fabric: string;
  composition: string;
  threadType?: string;
  gsm?: string;
  fit: string;
  printingMethod?: string;
  finish?: string;
  technicalNotes?: string;
  careInstructions: string;
  observations?: string;
  active: boolean;
  sortOrder: number;
  mainImageUrl: string;
  mainImageAlt: string;
  images: ProductImage[];
  variants: ProductVariant[];
  colors: ProductColor[];
  sizes: ProductSize[];
  measurements: ProductMeasurement[];
};

export type PublicProductCard = Pick<
  Product,
  "id" | "name" | "slug" | "brand" | "fragranceFamily" | "accords" | "sortOrder" | "mainImageUrl" | "mainImageAlt" | "featured"
> & {
  sizes: string[];
  startingPrice: number;
  priceSize: string | null;
  isDemo?: boolean;
};

export type CatalogSettings = {
  brandName: string;
  subtitle: string;
  institutionalText: string;
  logoUrl?: string | null;
  whatsapp?: string | null;
  instagram?: string | null;
  legalName?: string | null;
  taxId?: string | null;
  contactEmail?: string | null;
  businessAddress?: string | null;
  whatsappMessage: string;
  orderWhatsappTemplate: string;
  footerText: string;
  showColors: boolean;
  showMeasurements: boolean;
  showTechnicalSheet: boolean;
  heroHeadline: string;
  heroSubheadline: string;
  heroCtaLabel: string;
  heroCtaHref: string;
  heroDesktopImageUrl?: string | null;
  heroMobileImageUrl?: string | null;
  announcementText?: string | null;
  editorialTitle: string;
  editorialText: string;
};
