import type { Metadata, Viewport } from "next";
import { STORE_BRAND_NAME } from "@/lib/brand";
import { resolveSiteUrl } from "@/lib/site-url";
import { CartProvider } from "@/lib/cart";
import "./globals.css";
import "./rt.css";

const description = "Descubra perfumes árabes e importados na Rt Imports. Fragrâncias que traduzem personalidade, estilo e presença.";
const shareTitle = `${STORE_BRAND_NAME} — Perfumaria árabe e importada`;

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  applicationName: STORE_BRAND_NAME,
  title: { default: `${STORE_BRAND_NAME} — Perfumaria`, template: `%s | ${STORE_BRAND_NAME}` },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title: shareTitle,
    description,
    type: "website",
    locale: "pt_BR",
    siteName: STORE_BRAND_NAME,
    images: ["/brand/rt-imports.png"],
  },
  twitter: { card: "summary", images: ["/brand/rt-imports.png"], title: shareTitle, description },
  icons: { apple: "/brand/rt-imports.png" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0e0c0a" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
