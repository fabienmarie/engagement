import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le paquet db est écrit en TypeScript, Next.js le compile avec l'application
  transpilePackages: ["@donnons-ensemble/db"],
  serverExternalPackages: ["@prisma/client"],
};

export default nextConfig;
