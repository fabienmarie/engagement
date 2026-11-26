import { TagKind } from "@donnons-ensemble/db";

// Le préfixe « [Démo] » est remplacé à l'affichage par un badge « Exemple fictif »
export function associationName(a: { displayName: string | null; legalName: string }): string {
  return (a.displayName ?? a.legalName).replace(/^\[Démo\]\s*/, "");
}

export const TAG_KIND_LABELS: Record<TagKind, string> = {
  [TagKind.CAUSE]: "Causes",
  [TagKind.VALUE]: "Valeurs",
  [TagKind.ACTION]: "Actions",
  [TagKind.PUBLIC]: "Publics",
};
