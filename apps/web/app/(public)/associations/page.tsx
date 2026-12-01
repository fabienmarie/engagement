import { AssociationsBrowser } from "@/components/associations-browser";
import { getAssociations } from "@/lib/sheet";
import { MAIN_CAUSES, mainCauseSlugs } from "@/lib/taxonomy";

export const metadata = { title: "Les associations · Donnons Ensemble" };

export default async function AssociationsPage() {
  const associations = (await getAssociations()).map((a) => ({ ...a, mainCauses: mainCauseSlugs(a) }));
  // On n'affiche que les filtres qui ont au moins une association
  const causes = MAIN_CAUSES.filter((c) => associations.some((a) => a.mainCauses.includes(c.slug)));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-foret">Les associations</h1>
        <p className="mt-2">Chaque association a été vérifiée, et son lien de don a été testé.</p>
      </header>
      <AssociationsBrowser associations={associations} causes={causes} />
    </div>
  );
}
