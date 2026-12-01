import Link from "next/link";
import { getAssociations } from "@/lib/sheet";

export const revalidate = 300; // secondes, comme REVALIDATE_SECONDS

const PROMISES = [
  { title: "Aucun compte à créer", text: "Vos réponses ne sont ni enregistrées ni transmises : elles restent dans l'adresse de la page." },
  { title: "Des suggestions expliquées", text: "Pour chaque association, vous voyez pourquoi elle vous est proposée." },
  { title: "Votre don va à l'association", text: "Vous donnez sur sa propre page de don, sans intermédiaire ni commission." },
];

export default async function HomePage() {
  const count = (await getAssociations()).length;

  return (
    <div className="space-y-10">
      <section className="rounded-3xl bg-foret px-6 py-12 text-creme sm:px-10">
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">
          Trouvez une association près de chez vous qui vous ressemble.
        </h1>
        <p className="mt-4 max-w-xl text-sauge-clair">
          Répondez à quelques questions, découvrez des associations de Nantes et de Loire-Atlantique, puis soutenez-les
          directement.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/decouvrir" className="rounded-full bg-creme px-5 py-3 font-medium text-foret hover:bg-sable">
            Trouver mon association
          </Link>
          <Link href="/associations" className="rounded-full border border-sauge px-5 py-3 font-medium hover:bg-foret-fonce">
            Voir les {count} associations
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {PROMISES.map((p) => (
          <div key={p.title} className="rounded-2xl border border-sable bg-white p-5">
            <h2 className="font-semibold text-foret">{p.title}</h2>
            <p className="mt-2 text-sm">{p.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
