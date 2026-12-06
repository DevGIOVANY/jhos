import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";

import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const sans = Manrope({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

function resolveSiteUrl() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  try {
    return new URL(raw || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

const siteUrl = resolveSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Purple Christmas · Un regalo para ti",
    template: "%s · Purple Christmas",
  },
  description:
    "Un calendario de Adviento hecho a mano: veinticuatro días, veinticuatro sorpresas y una historia que merece celebrarse.",
  applicationName: "Purple Christmas",
  authors: [{ name: "Purple Christmas" }],
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: { index: false, follow: false },
  },
  openGraph: {
    type: "website",
    locale: "es_PE",
    siteName: "Purple Christmas",
    title: "Purple Christmas · Un regalo para ti",
    description:
      "Veinticuatro días, veinticuatro sorpresas. Un calendario de Adviento creado con dedicación para una persona extraordinaria.",
  },
  twitter: {
    card: "summary",
    title: "Purple Christmas · Un regalo para ti",
    description: "Veinticuatro días, veinticuatro sorpresas.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#160D25",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className={`${display.variable} ${sans.variable}`} suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
