import Link from "next/link";
import type { ReactNode } from "react";
import type { Association } from "@/lib/sheet";
import { DemoBadge } from "./demo-badge";

export function AssociationCard({ association: a, children }: { association: Association; children?: ReactNode }) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-sable bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-semibold">
          <Link href={`/associations/${a.id}/`} className="hover:text-foret hover:underline">
            {a.nom}
          </Link>
        </h2>
        {a.estExemple && <DemoBadge />}
      </div>
      {a.commune && <p className="mt-1 text-sm text-encre/70">{a.commune}</p>}
      {a.description && <p className="mt-3 line-clamp-3 text-sm">{a.description}</p>}
      {a.causes.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Causes">
          {a.causes.map((c) => (
            <li key={c} className="rounded-full bg-sauge-clair px-2.5 py-0.5 text-xs">
              {c}
            </li>
          ))}
        </ul>
      )}
      {children && <div className="mt-auto pt-4">{children}</div>}
    </article>
  );
}
