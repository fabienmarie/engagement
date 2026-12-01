import taxonomy from "@donnons-ensemble/taxonomy/taxonomy.json";
import questionnaire from "@donnons-ensemble/taxonomy/questionnaire.json";
import type { Candidate } from "@donnons-ensemble/matching";
import type { Association } from "./sheet";

export { questionnaire };

interface TagInfo {
  slug: string;
  parent?: string;
}

const norm = (s: string) => s.trim().toLowerCase();

// Libellé du tableur → tag (les libellés de l'onglet « Listes » sont ceux de la taxonomie)
const causeByLabel = new Map<string, TagInfo>();
for (const c of taxonomy.causes) {
  causeByLabel.set(norm(c.label), { slug: c.slug });
  for (const child of c.children ?? []) causeByLabel.set(norm(child.label), { slug: child.slug, parent: c.slug });
}
const valueByLabel = new Map(taxonomy.values.map((v) => [norm(v.label), v.slug]));
const actionByLabel = new Map(taxonomy.actions.map((a) => [norm(a.label), a.slug]));

// Tag → libellé, pour expliquer les résultats
export const LABELS: Record<string, string> = {};
for (const c of taxonomy.causes) {
  LABELS[c.slug] = c.label;
  for (const child of c.children ?? []) LABELS[child.slug] = child.label;
}
for (const v of taxonomy.values) LABELS[`valeur:${v.slug}`] = v.label;
for (const a of taxonomy.actions) LABELS[`action:${a.slug}`] = a.label;

/** Grandes causes (premier niveau), pour les filtres de l'annuaire. */
export const MAIN_CAUSES = taxonomy.causes.map((c) => ({ slug: c.slug, label: c.label }));

/** Grande cause d'une association (slugs de premier niveau), quel que soit le niveau choisi dans le tableur. */
export function mainCauseSlugs(a: Association): string[] {
  const slugs = new Set<string>();
  for (const label of a.causes) {
    const info = causeByLabel.get(norm(label));
    if (info) slugs.add(info.parent ?? info.slug);
  }
  return [...slugs];
}

/**
 * Convertit une association du tableur en candidate pour le moteur de recommandation.
 * Une sous-cause (ex. « Biodiversité ») rattache aussi l'association à sa grande cause.
 * La cause principale pèse plus que la cause secondaire.
 */
export function toCandidate(a: Association): Candidate {
  const causes: Record<string, number> = {};
  a.causes.forEach((label, i) => {
    const info = causeByLabel.get(norm(label));
    if (!info) return;
    const w = i === 0 ? 1 : 0.6;
    causes[info.slug] = Math.max(causes[info.slug] ?? 0, w);
    if (info.parent) causes[info.parent] = Math.max(causes[info.parent] ?? 0, w);
  });

  const values: Record<string, number> = {};
  for (const label of a.valeurs) {
    const slug = valueByLabel.get(norm(label));
    if (slug) values[slug] = 1;
  }

  const actions: Record<string, number> = {};
  const action = actionByLabel.get(norm(a.action));
  if (action) actions[action] = 1;

  // Notoriété inconnue : le bonus « découverte » ne s'applique pas (jamais alimenté par un paiement)
  return { id: a.id, name: a.nom, causes, values, actions, notoriety: null };
}
