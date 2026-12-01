import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Donnons Ensemble",
  description: "Trouvez une association locale qui vous ressemble et soutenez-la directement.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen antialiased">
        <header className="border-b border-sable">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
            <Link href="/" className="text-lg font-semibold text-foret">
              Donnons Ensemble
            </Link>
            <div className="flex gap-5 text-sm font-medium">
              <Link href="/decouvrir/" className="hover:text-foret hover:underline">
                Découvrir
              </Link>
              <Link href="/associations/" className="hover:text-foret hover:underline">
                Associations
              </Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
        <footer className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-4 py-8 text-sm text-encre/70">
          <p>Aucune mise en avant payante. Donnons Ensemble ne perçoit rien sur les dons.</p>
          <Link href="/methode/" className="underline hover:text-foret">
            Méthode, confidentialité et mentions légales
          </Link>
        </footer>
      </body>
    </html>
  );
}
