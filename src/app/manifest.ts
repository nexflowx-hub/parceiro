import type { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://parceiros-institucionais.pt";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Programa de Parceiros Institucionais",
    short_name: "Parceiros",
    description:
      "Integre projetos de comércio, formação, tecnologia e marketing digital já estruturados.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#047857",
    lang: "pt-PT",
    categories: ["business", "productivity"],
    icons: [
      { src: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { src: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { src: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
      { src: "/logo.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
