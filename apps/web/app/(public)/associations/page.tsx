import Link from "next/link";
import { prisma, TagKind, Visibility } from "@donnons-ensemble/db";
import { DemoBadge } from "@/components/demo-badge";
import { associationName } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AssociationsPage() {
  // Seules les associations éligibles (don vérifié) sont listées
  const associations = await prisma.association.findMany({
    where: { visibility: Visibility.LISTED },
    orderBy: { legalName: "asc" },
    include: { tags: { where: { tag: { kind: TagKind.CAUSE } }, include: { tag: true } } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-foret">Associations</h1>
      <ul className="grid gap-4 sm:grid-cols-2">
        {associations.map((a) => (
          <li key={a.id}>
            <Link
              href={`/associations/${a.slug}`}
              className="block h-full rounded-2xl border border-sable bg-white p-5 hover:border-foret"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-semibold">{associationName(a)}</h2>
                {a.isDemo && <DemoBadge />}
              </div>
              {a.city && <p className="mt-1 text-sm text-encre/70">{a.city}</p>}
              {a.purpose && <p className="mt-3 text-sm">{a.purpose}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                {a.tags.map(({ tag }) => (
                  <span key={tag.id} className="rounded-full bg-sauge-clair px-2.5 py-0.5 text-xs">
                    {tag.label}
                  </span>
                ))}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
