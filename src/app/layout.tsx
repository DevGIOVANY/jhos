import type { Metadata, Viewport } from "next";
import { Great_Vibes, Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";

const display = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const script = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-script",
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
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Purple Christmas",
  },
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
    <html
      lang="es"
      className={`${display.variable} ${sans.variable} ${script.variable}`}
      suppressHydrationWarning
    >
      <body>
        <a className="skip-link" href="#contenido">
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
