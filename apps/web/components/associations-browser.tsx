"use client";

import { useState } from "react";
import type { Association } from "@/lib/sheet";
import { AssociationCard } from "./association-card";
import { DonateButton } from "./donate-button";

type Listed = Association & { mainCauses: string[] };

/** Annuaire avec filtre par grande cause (le filtre s'applique dans le navigateur). */
export function AssociationsBrowser({
  associations,
  causes,
}: {
  associations: Listed[];
  causes: { slug: string; label: string }[];
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const shown = selected ? associations.filter((a) => a.mainCauses.includes(selected)) : associations;

  const chip = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm ${active ? "border-foret bg-foret text-creme" : "border-sable bg-white hover:border-foret"}`;

  return (
    <>
      <div role="group" aria-label="Filtrer par cause" className="flex flex-wrap gap-2">
        <button type="button" className={chip(!selected)} aria-pressed={!selected} onClick={() => setSelected(null)}>
          Toutes
        </button>
        {causes.map((c) => (
          <button
            key={c.slug}
            type="button"
            className={chip(selected === c.slug)}
            aria-pressed={selected === c.slug}
            onClick={() => setSelected(c.slug)}
          >
            {c.label}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        {shown.length} association{shown.length > 1 ? "s" : ""} affichée{shown.length > 1 ? "s" : ""}
      </p>

      {shown.length === 0 ? (
        <p>Aucune association pour cette cause pour le moment.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {shown.map((a) => (
            <li key={a.id}>
              <AssociationCard association={a}>
                <DonateButton association={a} size="sm" />
              </AssociationCard>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
