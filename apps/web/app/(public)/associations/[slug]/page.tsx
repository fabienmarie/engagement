import { notFound } from "next/navigation";
import { prisma, DonationVerificationStatus, EventType, TagKind, Visibility } from "@donnons-ensemble/db";
import { DemoBadge } from "@/components/demo-badge";
import { associationName, TAG_KIND_LABELS } from "@/lib/format";

export const dynamic = "force-dynamic";

const KIND_ORDER = [TagKind.CAUSE, TagKind.VALUE, TagKind.ACTION, TagKind.PUBLIC];

export default async function AssociationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = await prisma.association.findUnique({
    where: { slug },
    include: {
      tags: { include: { tag: true } },
      donationLinks: { where: { donation_verification_status: DonationVerificationStatus.VERIFIED } },
    },
  });

  if (!a || a.visibility !== Visibility.LISTED) notFound();

  await prisma.event.create({ data: { type: EventType.ASSOCIATION_VIEWED, associationId: a.id } });

  const donation = a.donationLinks[0];

  return (
    <article className="space-y-8">
      <header className="space-y-2">
        {a.isDemo && <DemoBadge />}
        <h1 className="text-3xl font-semibold text-foret">{associationName(a)}</h1>
        {a.city && <p className="text-encre/70">{a.city}</p>}
      </header>

      {a.description && <p className="max-w-2xl text-lg">{a.description}</p>}

      {a.purpose && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-encre/70">Objet officiel</h2>
          <p className="mt-1 max-w-2xl">{a.purpose}</p>
        </section>
      )}

      <section className="grid gap-4 sm:grid-cols-2">
        {KIND_ORDER.map((kind) => {
          const tags = a.tags.filter((t) => t.tag.kind === kind);
          if (tags.length === 0) return null;
          return (
            <div key={kind}>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-encre/70">{TAG_KIND_LABELS[kind]}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                {tags.map(({ tag }) => (
                  <span key={tag.id} className="rounded-full bg-sauge-clair px-2.5 py-0.5 text-sm">
                    {tag.label}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </section>

      <section className="rounded-2xl border border-sable bg-white p-6">
        {donation ? (
          <>
            <a
              href={`/go/${donation.id}`}
              className="inline-block rounded-full bg-foret px-6 py-3 font-medium text-creme hover:bg-foret-fonce"
            >
              Soutenir cette association
            </a>
            <p className="mt-3 text-sm text-encre/70">
              Vous serez redirigé vers sa page de don ({donation.donation_provider ?? "site de l'association"}).
            </p>
          </>
        ) : (
          <p className="text-sm">Aucun lien de don vérifié pour le moment.</p>
        )}
        {a.taxReceiptNote && <p className="mt-3 text-sm text-encre/70">{a.taxReceiptNote}</p>}
      </section>

      {a.websiteUrl && (
        <p className="text-sm">
          Site :{" "}
          <a href={a.websiteUrl} className="text-foret underline" rel="noopener noreferrer" target="_blank">
            {a.websiteUrl}
          </a>
        </p>
      )}
    </article>
  );
}
