import type { Association } from "@/lib/sheet";

/** Lien direct vers la page de don de l'association : aucun intermédiaire, aucune commission. */
export function DonateButton({ association, size = "md" }: { association: Association; size?: "md" | "sm" }) {
  const padding = size === "sm" ? "px-4 py-2 text-sm" : "px-6 py-3";
  return (
    <a
      href={association.lienDon}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-block rounded-full bg-foret font-medium text-creme hover:bg-foret-fonce ${padding}`}
    >
      Faire un don
      <span className="sr-only"> à {association.nom} (nouvel onglet)</span>
    </a>
  );
}
