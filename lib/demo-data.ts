import { FRAGRANCE_CONCENTRATIONS, type CatalogSettings, type FragranceFamily, type Product } from "@/types/catalog";

type DemoSeed = {
  name: string;
  brand: string;
  family: FragranceFamily;
  accords: string[];
  top: string[];
  heart: string[];
  base: string[];
  price: number;
  occasion: string;
};

export const DEMO_MEASUREMENTS_NOTICE = "Conteúdo demonstrativo — dados comerciais ainda não publicados.";

const seeds: DemoSeed[] = [
  { name: "Oud Royale", brand: "Lattafa", family: "Orientais", accords: ["Oud", "Âmbar"], top: ["Açafrão"], heart: ["Rosa"], base: ["Oud"], price: 189, occasion: "Noite" },
  { name: "Club de Nuit", brand: "Armaf", family: "Amadeirados", accords: ["Frutado", "Amadeirado"], top: ["Limão"], heart: ["Rosa"], base: ["Almíscar"], price: 149, occasion: "Dia a dia" },
  { name: "Asad", brand: "Lattafa", family: "Orientais", accords: ["Especiarias", "Âmbar"], top: ["Pimenta preta"], heart: ["Café"], base: ["Baunilha"], price: 169, occasion: "Noite" },
  { name: "Hawas", brand: "Rasasi", family: "Frescos", accords: ["Aquático", "Cítrico"], top: ["Maçã"], heart: ["Canela"], base: ["Almíscar"], price: 199, occasion: "Dia" },
  { name: "Ameer Al Oudh", brand: "Lattafa", family: "Doces", accords: ["Oud", "Gourmand"], top: ["Açafrão"], heart: ["Oud"], base: ["Baunilha"], price: 179, occasion: "Noite" },
  { name: "Qaed Al Fursan", brand: "Lattafa", family: "Cítricos", accords: ["Cítrico", "Frutado"], top: ["Limão"], heart: ["Maçã"], base: ["Almíscar"], price: 139, occasion: "Dia" },
];

function buildProduct(seed: DemoSeed, index: number): Product {
  return {
  id: `demo-${String(index + 1).padStart(2, "0")}`,
  name: seed.name,
  slug: seed.name.toLowerCase().replace(/\s+/g, "-").normalize("NFD").replace(/[\u0300-\u036f]/g, ""),
  category: seed.family,
  brand: seed.brand,
  fragranceFamily: seed.family,
  accords: seed.accords,
  topNotes: seed.top,
  heartNotes: seed.heart,
  baseNotes: seed.base,
  occasion: seed.occasion,
  intensity: "Média",
  origin: "Árabe / Importado",
  featured: index < 3,
  price: seed.price,
  promotionalPrice: null,
  shortDescription: `Fragrância ${seed.family.toLowerCase()} da ${seed.brand}. Ideal para ${seed.occasion.toLowerCase()}.`,
  description: `Uma fragrância ${seed.family.toLowerCase()} com acordes de ${seed.accords.join(" e ").toLowerCase()}. Perfeita para quem busca presença e personalidade.`,
  fabric: "",
  composition: seed.base.join(", "),
  threadType: "",
  gsm: "",
  fit: FRAGRANCE_CONCENTRATIONS.join(", "),
  printingMethod: "",
  finish: "",
  technicalNotes: "",
  careInstructions: "",
  observations: "",
  active: true,
  sortOrder: index + 1,
  mainImageUrl: "/brand/rt-imports.png",
  mainImageAlt: `Frasco de ${seed.name}`,
  images: [],
  variants: FRAGRANCE_CONCENTRATIONS.map((model, sortOrder) => ({ model, price: seed.price + sortOrder * 40, promotionalPrice: null, active: true, sortOrder })),
  colors: [],
  sizes: [
    { name: "50 ml", price: seed.price },
    { name: "100 ml", price: Math.round(seed.price * 1.6) },
    { name: "200 ml", price: Math.round(seed.price * 2.4) },
  ],
  measurements: [],
  };
}

export const demoProducts: Product[] = (process.env.NODE_ENV !== "production" && process.env.RT_TEST_CATALOG === "1" ? seeds : []).map(buildProduct);

const samples: DemoSeed[] = [
  { name: "Oud Imperial", brand: "Rt Imports", family: "Orientais", accords: ["Oud", "Âmbar"], top: ["Açafrão"], heart: ["Rosa"], base: ["Oud", "Âmbar"], price: 149.9, occasion: "Noite" },
  { name: "Veludo de Íris", brand: "Rt Imports", family: "Florais", accords: ["Íris", "Baunilha"], top: ["Bergamota"], heart: ["Íris", "Jasmim"], base: ["Baunilha"], price: 129.9, occasion: "Dia a dia" },
  { name: "Cedro Noir", brand: "Rt Imports", family: "Amadeirados", accords: ["Cedro", "Especiarias"], top: ["Cardamomo"], heart: ["Cedro"], base: ["Sândalo"], price: 159.9, occasion: "Noite" },
];

export const showcase = samples.map((seed, index): Product => {
  const base = buildProduct(seed, index);
  const fullPrice = seed.price + 90;
  return {
    ...base, slug: "rt-demo-" + (index + 1), featured: false,
    description: ["A rosa suaviza a intensidade do oud. O âmbar deixa uma nota quente na pele.", "A bergamota abre a composição. A íris ganha um toque macio de baunilha no fundo.", "O cardamomo abre com um toque picante e dá lugar às notas secas do cedro."][index],
    shortDescription: ["Rosa e açafrão sobre uma base quente de oud e âmbar.", "O frescor da bergamota encontra a suavidade da íris e da baunilha.", "Cardamomo e cedro com um fundo cremoso de sândalo."][index],
    mainImageUrl: "/brand/demo-" + (index + 1) + ".webp",
    variants: [{ model: "EDP", price: fullPrice, active: true, sortOrder: 0 }],
    sizes: [{ name: "50 ml", price: seed.price }, { name: "100 ml", price: fullPrice }],
    origin: "Demonstração", fit: "EDP",
  };
});

export const demoSettings: CatalogSettings = {
  brandName: "Rt Imports",
  logoUrl: "/brand/rt-imports.png",
  subtitle: "Perfumaria árabe e importada com curadoria.",
  institutionalText: "Uma seleção de fragrâncias que traduzem presença, personalidade e memória.",
  whatsapp: "5528999482887",
  instagram: null,
  legalName: null,
  taxId: null,
  contactEmail: null,
  businessAddress: null,
  whatsappMessage: "Olá! Gostaria de saber mais sobre {produto}.",
  orderWhatsappTemplate: "Oi {nome}, sou {vendedora} e estou entrando em contato sobre o seu pedido {numero}. Tudo bem?",
  footerText: "Rt Imports — Perfumaria árabe e importada.",
  showColors: false,
  showMeasurements: false,
  showTechnicalSheet: true,
  heroHeadline: "A essência do Oriente",
  heroSubheadline: "Do frescor da bergamota à intensidade do oud. Explore nossa seleção de perfumes árabes e importados.",
  heroCtaLabel: "Explorar perfumes",
  heroCtaHref: "#perfumes",
  heroDesktopImageUrl: "/brand/oud.webp",
  heroMobileImageUrl: "/brand/oud.webp",
  announcementText: "",
  editorialTitle: "Sobre a Rt Imports",
  editorialText: "Dos cítricos leves ao oud intenso, reunimos fragrâncias árabes e importadas para diferentes momentos. Fale com a gente para escolher a sua.",
};
