import Link from "next/link";
import { AssociationCard } from "@/components/association-card";
import { DonateButton } from "@/components/donate-button";
import { getAssociations } from "@/lib/sheet";
import { MAIN_CAUSES, mainCauseSlugs } from "@/lib/taxonomy";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AssociationsPage({ searchParams }: { searchParams: SearchParams }) {
  const { cause } = await searchParams;
  const selected = typeof cause === "string" ? cause : undefined;
  const all = await getAssociations();
  const associations = selected ? all.filter((a) => mainCauseSlugs(a).includes(selected)) : all;

  // On n'affiche que les filtres qui ont au moins une association
  const available = MAIN_CAUSES.filter((c) => all.some((a) => mainCauseSlugs(a).includes(c.slug)));

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${active ? "border-foret bg-foret text-creme" : "border-sable bg-white hover:border-foret"}`;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-foret">Les associations</h1>
        <p className="mt-2">Chaque association a été vérifiée, et son lien de don a été testé.</p>
      </header>

      <nav aria-label="Filtrer par cause" className="flex flex-wrap gap-2">
        <Link href="/associations" className={chip(!selected)} aria-current={!selected ? "page" : undefined}>
          Toutes
        </Link>
        {available.map((c) => (
          <Link
            key={c.slug}
            href={`/associations?cause=${c.slug}`}
            className={chip(selected === c.slug)}
            aria-current={selected === c.slug ? "page" : undefined}
          >
            {c.label}
          </Link>
        ))}
      </nav>

      {associations.length === 0 ? (
        <p>Aucune association pour cette cause pour le moment.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {associations.map((a) => (
            <li key={a.id}>
              <AssociationCard association={a}>
                <DonateButton association={a} size="sm" />
              </AssociationCard>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
