import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Les paquets internes sont écrits en TypeScript / JSON : Next.js les compile avec l'application
  transpilePackages: ["@donnons-ensemble/matching", "@donnons-ensemble/taxonomy"],
};

export default nextConfig;
