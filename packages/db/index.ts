// Client Prisma partagé par l'application web et les scripts (imports, jobs).
import path from "node:path";
import { PrismaClient } from "@prisma/client";

export * from "@prisma/client";

// Un chemin SQLite relatif (file:./...) est résolu depuis le dossier courant du processus :
// l'app web (lancée depuis apps/web) et les scripts (lancés depuis packages/db) pointent
// ainsi vers le même fichier packages/db/dev.db, chacun avec son propre .env.
function resolveDatabaseUrl(): string | undefined {
  const url = process.env.DATABASE_URL;
  if (!url || !url.startsWith("file:")) return url;
  const file = url.slice("file:".length);
  return path.isAbsolute(file) ? url : `file:${path.resolve(process.cwd(), file)}`;
}

// Une seule instance en développement (le rechargement à chaud de Next.js en créerait sinon plusieurs)
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ datasourceUrl: resolveDatabaseUrl() });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
