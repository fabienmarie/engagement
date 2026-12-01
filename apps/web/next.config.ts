import type { NextConfig } from "next";

/**
 * Site statique pour GitHub Pages.
 * PAGES_BASE_PATH est fourni par la publication automatique (.github/workflows/publier-site.yml) :
 * « /engagement » avec l'adresse fabienmarie.github.io/engagement, vide avec un nom de domaine personnalisé.
 */
const basePath = process.env.PAGES_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Les paquets internes sont écrits en TypeScript / JSON : Next.js les compile avec l'application
  transpilePackages: ["@donnons-ensemble/matching", "@donnons-ensemble/taxonomy"],
};

export default nextConfig;
