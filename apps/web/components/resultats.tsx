"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { rank, type Answers, type Category, type Reason } from "@donnons-ensemble/matching";
import { distanceKm, NANTES } from "@/lib/geo";
import { chosenOptions, STEPS, type SearchParams } from "@/lib/questionnaire";
import type { Association } from "@/lib/sheet";
import { LABELS, toCandidate } from "@/lib/taxonomy";
import { AssociationCard } from "./association-card";
import { DonateButton } from "./donate-button";

const MAX_RESULTS = 6;

const CATEGORY_LABELS: Record<Category, string> = {
  DIRECT: "Affinité directe",
  CROSSED: "Affinité croisée",
  DISCOVERY: "À découvrir",
};

/** Phrase lisible pour une raison du classement. */
function reasonText(r: Reason): string | null {
  if (r.tags.length === 0) return null;
  const list = (prefix: string) => r.tags.map((t) => LABELS[`${prefix}${t}`] ?? t).join(", ");
  if (r.dimension === "causes") return `Une cause qui vous tient à cœur : ${list("")}`;
  if (r.dimension === "values") return `Une valeur partagée : ${list("valeur:")}`;
  if (r.dimension === "actions") return `Elle agit comme vous l'aimez : ${list("action:")}`;
  return null;
}

/** Les réponses sont lues dans l'adresse de la page : rien n'est envoyé ni enregistré. */
function readParams(search: URLSearchParams): SearchParams {
  const params: SearchParams = {};
  for (const key of new Set(search.keys())) params[key] = search.getAll(key);
  return params;
}

export function Resultats({ associations: all }: { associations: Association[] }) {
  const params = readParams(useSearchParams());
  const answers: Answers = {};
  const weights = (tags: string[], w: number, into: Record<string, number> = {}) => {
    for (const t of tags) into[t] = Math.max(into[t] ?? 0, w);
    return into;
  };
  let radiusKm: number | undefined;

  for (const step of STEPS) {
    const options = chosenOptions(step, params);
    if (options.length === 0) continue;
    const tags = options.flatMap((o) => o.tags ?? []);
    if (step.dimension === "CAUSES") answers.causes = weights(tags, 1, answers.causes);
    if (step.dimension === "VALUES") answers.values = weights(tags, 1);
    if (step.dimension === "ACTIONS") answers.actions = weights(tags, 1);
    if (step.dimension === "TERRITORY") radiusKm = options[0].radiusKm;
    if (step.dimension === "DISCOVERY") {
      if (tags.length > 0) answers.causes = weights(tags, 0.5, answers.causes);
      if (options.some((o) => o.discovery)) answers.wantsDiscovery = true;
    }
  }

  const hasAnswer = Boolean(answers.causes || answers.values || answers.actions);

  // Lieu : filtre par distance au centre de Nantes. Une association sans coordonnées reste proposée.
  const associations =
    radiusKm === undefined
      ? all
      : all.filter(
          (a) =>
            a.latitude === null ||
            a.longitude === null ||
            distanceKm(NANTES, { latitude: a.latitude, longitude: a.longitude }) <= (radiusKm as number),
        );

  const byId = new Map(associations.map((a) => [a.id, a]));
  const results = hasAnswer ? rank(answers, associations.map(toCandidate), {}).slice(0, MAX_RESULTS) : [];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-semibold text-foret">Vos associations</h1>
        <p className="mt-2">
          Classées selon vos réponses, sans aucune mise en avant payante.{" "}
          <Link href="/methode/" className="text-foret underline">
            Comment ça marche ?
          </Link>
        </p>
      </header>

      {!hasAnswer ? (
        <p>
          Choisissez au moins une cause, une valeur ou une façon d'agir pour recevoir des suggestions.{" "}
          <Link href="/decouvrir/" className="text-foret underline">
            Retour au questionnaire
          </Link>
        </p>
      ) : results.length === 0 ? (
        <p>
          Aucune association ne correspond encore à vos réponses.{" "}
          <Link href="/associations/" className="text-foret underline">
            Voir toutes les associations
          </Link>
        </p>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2">
          {results.map((r) => {
            const a = byId.get(r.id);
            if (!a) return null;
            const reasons = r.reasons.map(reasonText).filter((t): t is string => t !== null);
            return (
              <li key={r.id}>
                <AssociationCard association={a}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-foret">{CATEGORY_LABELS[r.category]}</p>
                  {reasons.length > 0 && (
                    <ul className="mt-2 space-y-1 text-sm">
                      {reasons.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-4">
                    <DonateButton association={a} size="sm" />
                  </div>
                </AssociationCard>
              </li>
            );
          })}
        </ol>
      )}

      <p className="flex flex-wrap gap-4 text-sm">
        <Link href="/decouvrir/" className="text-foret underline">
          Modifier mes réponses
        </Link>
        <Link href="/associations/" className="text-foret underline">
          Voir toutes les associations
        </Link>
      </p>
    </div>
  );
}
