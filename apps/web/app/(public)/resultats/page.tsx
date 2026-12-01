import { Suspense } from "react";
import { Resultats } from "@/components/resultats";
import { getAssociations } from "@/lib/sheet";

export const metadata = { title: "Vos associations · Donnons Ensemble" };

// La liste des associations est intégrée à la page ; le classement se calcule dans le navigateur du visiteur.
export default async function ResultatsPage() {
  const associations = await getAssociations();
  return (
    <Suspense fallback={<p>Calcul de vos suggestions…</p>}>
      <Resultats associations={associations} />
    </Suspense>
  );
}
