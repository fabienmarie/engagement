import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DemoBadge } from "@/components/demo-badge";
import { DonateButton } from "@/components/donate-button";
import { getAssociation, getAssociations } from "@/lib/sheet";

// Une page par association est créée au moment de la construction du site
export const dynamicParams = false;

export async function generateStaticParams() {
  const ids = (await getAssociations()).map((a) => ({ id: a.id }));
  // Tableur vide : une page « introuvable » évite l'échec de la construction
  return ids.length > 0 ? ids : [{ id: "aucune" }];
}

type Params = Promise<{ id: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const a = await getAssociation((await params).id);
  return a ? { title: `${a.nom} · Donnons Ensemble`, description: a.description } : {};
}

export default async function AssociationPage({ params }: { params: Params }) {
  const a = await getAssociation((await params).id);
  if (!a) notFound();

  const groups = [
    { title: "Causes", items: a.causes },
    { title: "Valeurs", items: a.valeurs },
    { title: "Façon d'agir", items: a.action ? [a.action] : [] },
  ].filter((g) => g.items.length > 0);

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        {a.estExemple && <DemoBadge />}
        <h1 className="text-3xl font-semibold text-foret">{a.nom}</h1>
        {a.commune && <p className="text-encre/70">{a.commune}</p>}
      </header>

      {a.description && <p className="max-w-2xl text-lg">{a.description}</p>}

      <section className="grid gap-4 sm:grid-cols-3">
        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-encre/70">{g.title}</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {g.items.map((item) => (
                <li key={item} className="rounded-full bg-sauge-clair px-2.5 py-0.5 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-sable bg-white p-6">
        <DonateButton association={a} />
        <p className="mt-3 text-sm text-encre/70">
          Vous serez redirigé vers sa page de don ({a.plateformeDon || "site de l'association"}). Donnons Ensemble ne
          perçoit rien sur votre don.
        </p>
        <p className="mt-2 text-sm text-encre/70">
          Reçu fiscal et réduction d'impôt : renseignez-vous auprès de l'association, Donnons Ensemble ne peut pas le
          garantir.
        </p>
      </section>

      {(a.siteWeb || a.nomOfficiel) && (
        <section className="space-y-1 text-sm">
          {a.nomOfficiel && <p>Nom officiel : {a.nomOfficiel}</p>}
          {a.siteWeb && (
            <p>
              Site :{" "}
              <a href={a.siteWeb} className="text-foret underline" rel="noopener noreferrer" target="_blank">
                {a.siteWeb}
              </a>
            </p>
          )}
        </section>
      )}
    </article>
  );
}
