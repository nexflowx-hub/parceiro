import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://parceiros-institucionais.pt";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Programa de Parceiros Institucionais | Portugal",
    template: "%s | Programa de Parceiros Institucionais",
  },
  description:
    "Integre projetos de comércio, formação, tecnologia e marketing digital já estruturados. Torne-se Parceiro Institucional e participe numa rede de negócios em expansão em Portugal.",
  applicationName: "Programa de Parceiros Institucionais",
  keywords: [
    "parceiro institucional",
    "parceiros Portugal",
    "marketing digital Portugal",
    "formação profissional",
    "tecnologia e IA",
    "e-commerce Portugal",
    "investidores Portugal",
    "parceria empresarial",
    "programa de parceiros",
    "negócios Portugal",
  ],
  authors: [{ name: "Programa de Parceiros Institucionais" }],
  creator: "Programa de Parceiros Institucionais",
  publisher: "Programa de Parceiros Institucionais",
  alternates: { canonical: "/" },
  category: "business",
  openGraph: {
    title: "Programa de Parceiros Institucionais",
    description:
      "Integre projetos de comércio, formação, tecnologia e marketing digital já estruturados. Torne-se Parceiro Institucional.",
    url: SITE_URL,
    siteName: "Programa de Parceiros Institucionais",
    locale: "pt_PT",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Programa de Parceiros Institucionais — Torne-se Parceiro Institucional",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Programa de Parceiros Institucionais",
    description:
      "Integre projetos de comércio, formação, tecnologia e marketing digital já estruturados.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  icons: {
    icon: [
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/logo.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a2e26" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "light dark",
};

// JSON-LD structured data for rich SEO results
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Programa de Parceiros Institucionais",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.svg`,
  description:
    "Plataforma de recrutamento e qualificação de parceiros institucionais, comerciais, de marketing digital e investidores em Portugal.",
  areaServed: { "@type": "Country", name: "Portugal" },
  knowsAbout: [
    "Formação profissional",
    "Tecnologia e IA",
    "Marketing digital",
    "E-commerce",
    "Consultoria empresarial",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-PT" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
