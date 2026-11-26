// Donnons Ensemble — seed de développement (SQLite)
//
// Contenu :
//   - territoires du lancement (France → Pays de la Loire → Loire-Atlantique → Nantes Métropole → communes)
//   - taxonomie (causes, valeurs, actions, publics) et relations entre causes voisines
//   - questionnaire (questions, options, correspondance options → tags)
//   - configuration de matching v1
//   - associations FICTIVES, toutes marquées isDemo = true et préfixées « [Démo] »
//
// Règles respectées :
//   - aucun numéro RNA ou SIREN inventé (null pour les associations fictives)
//   - URLs sur example.org (domaine réservé, ne pointe vers aucune vraie association)
//   - visibilité calculée : LISTED seulement si l'association est ACTIVE et a un lien de don VERIFIED
//
// Lancement : npx prisma migrate dev && npx prisma db seed
// Le seed est rejouable : il supprime d'abord les données de démonstration et le questionnaire.

import {
  PrismaClient,
  TagKind,
  TerritoryLevel,
  AssociationStatus,
  Visibility,
  DataLayer,
  Reliability,
  DonationVerificationStatus,
  Dimension,
  AdminRole,
} from "@prisma/client";

const prisma = new PrismaClient();

// ───────────── Territoires ─────────────

type TerritoryDef = {
  level: TerritoryLevel;
  code: string;
  name: string;
  parent?: string; // code du parent
  isLaunch?: boolean;
  center?: [number, number]; // [lat, lng] approximatif
};

const TERRITORIES: TerritoryDef[] = [
  { level: TerritoryLevel.FRANCE, code: "FR", name: "France" },
  { level: TerritoryLevel.REGION, code: "52", name: "Pays de la Loire", parent: "FR" },
  { level: TerritoryLevel.DEPARTEMENT, code: "44", name: "Loire-Atlantique", parent: "52", isLaunch: true, center: [47.35, -1.75] },
  { level: TerritoryLevel.EPCI, code: "244400404", name: "Nantes Métropole", parent: "44", isLaunch: true, center: [47.2184, -1.5536] },
  { level: TerritoryLevel.COMMUNE, code: "44109", name: "Nantes", parent: "244400404", center: [47.2184, -1.5536] },
  { level: TerritoryLevel.COMMUNE, code: "44143", name: "Rezé", parent: "244400404", center: [47.1833, -1.55] },
  { level: TerritoryLevel.COMMUNE, code: "44162", name: "Saint-Herblain", parent: "244400404", center: [47.2122, -1.6497] },
  { level: TerritoryLevel.COMMUNE, code: "44184", name: "Saint-Nazaire", parent: "44", center: [47.2735, -2.2138] },
];

async function seedTerritories() {
  const ids = new Map<string, string>();
  for (const t of TERRITORIES) {
    const data = {
      name: t.name,
      isLaunch: t.isLaunch ?? false,
      centerLat: t.center?.[0] ?? null,
      centerLng: t.center?.[1] ?? null,
      parentId: t.parent ? ids.get(t.parent) ?? null : null,
    };
    const row = await prisma.territory.upsert({
      where: { level_code: { level: t.level, code: t.code } },
      update: data,
      create: { level: t.level, code: t.code, ...data },
    });
    ids.set(t.code, row.id);
  }
  return ids;
}

// ───────────── Taxonomie ─────────────

type TagDef = { kind: TagKind; slug: string; label: string; parent?: string; icon?: string };

const TAGS: TagDef[] = [
  // Causes
  { kind: TagKind.CAUSE, slug: "environnement", label: "Environnement", icon: "leaf" },
  { kind: TagKind.CAUSE, slug: "biodiversite", label: "Biodiversité", parent: "environnement" },
  { kind: TagKind.CAUSE, slug: "mobilite-douce", label: "Mobilité douce", parent: "environnement" },
  { kind: TagKind.CAUSE, slug: "solidarite", label: "Solidarité", icon: "hands" },
  { kind: TagKind.CAUSE, slug: "aide-alimentaire", label: "Aide alimentaire", parent: "solidarite" },
  { kind: TagKind.CAUSE, slug: "lien-social", label: "Lien social", parent: "solidarite" },
  { kind: TagKind.CAUSE, slug: "education", label: "Éducation", icon: "book" },
  { kind: TagKind.CAUSE, slug: "soutien-scolaire", label: "Soutien scolaire", parent: "education" },
  { kind: TagKind.CAUSE, slug: "culture", label: "Culture", icon: "mask" },
  { kind: TagKind.CAUSE, slug: "sport", label: "Sport", icon: "ball" },
  { kind: TagKind.CAUSE, slug: "animaux", label: "Protection animale", icon: "paw" },
  { kind: TagKind.CAUSE, slug: "sante", label: "Santé", icon: "heart" },

  // Valeurs
  { kind: TagKind.VALUE, slug: "entraide", label: "Entraide" },
  { kind: TagKind.VALUE, slug: "ecologie", label: "Écologie" },
  { kind: TagKind.VALUE, slug: "egalite-des-chances", label: "Égalité des chances" },
  { kind: TagKind.VALUE, slug: "proximite", label: "Proximité" },
  { kind: TagKind.VALUE, slug: "inclusion", label: "Inclusion" },
  { kind: TagKind.VALUE, slug: "transmission", label: "Transmission" },

  // Actions
  { kind: TagKind.ACTION, slug: "aide-directe", label: "Aide directe sur le terrain" },
  { kind: TagKind.ACTION, slug: "sensibilisation", label: "Sensibilisation" },
  { kind: TagKind.ACTION, slug: "accompagnement", label: "Accompagnement individuel" },
  { kind: TagKind.ACTION, slug: "plaidoyer", label: "Plaidoyer" },
  { kind: TagKind.ACTION, slug: "activites-collectives", label: "Activités collectives" },

  // Publics
  { kind: TagKind.PUBLIC, slug: "jeunes", label: "Enfants et jeunes" },
  { kind: TagKind.PUBLIC, slug: "seniors", label: "Personnes âgées" },
  { kind: TagKind.PUBLIC, slug: "familles", label: "Familles" },
  { kind: TagKind.PUBLIC, slug: "personnes-precaires", label: "Personnes en situation de précarité" },
  { kind: TagKind.PUBLIC, slug: "personnes-handicap", label: "Personnes en situation de handicap" },
  { kind: TagKind.PUBLIC, slug: "tout-public", label: "Tout public" },
];

// Causes voisines, pour l'affinité croisée
const TAG_RELATIONS: [string, string, number][] = [
  ["CAUSE:environnement", "CAUSE:sante", 0.4],
  ["CAUSE:solidarite", "CAUSE:sante", 0.5],
  ["CAUSE:education", "CAUSE:culture", 0.6],
  ["CAUSE:sport", "CAUSE:sante", 0.6],
  ["CAUSE:lien-social", "CAUSE:culture", 0.5],
  ["CAUSE:aide-alimentaire", "CAUSE:biodiversite", 0.3],
];

const key = (kind: TagKind, slug: string) => `${kind}:${slug}`;

async function seedTags() {
  const ids = new Map<string, string>();
  for (const t of TAGS) {
    const row = await prisma.tag.upsert({
      where: { kind_slug: { kind: t.kind, slug: t.slug } },
      update: { label: t.label, icon: t.icon ?? null },
      create: { kind: t.kind, slug: t.slug, label: t.label, icon: t.icon ?? null },
    });
    ids.set(key(t.kind, t.slug), row.id);
  }
  // Deuxième passe : rattachement aux parents
  for (const t of TAGS) {
    const parentId = t.parent ? ids.get(key(t.kind, t.parent)) ?? null : null;
    await prisma.tag.update({ where: { id: ids.get(key(t.kind, t.slug))! }, data: { parentId } });
  }
  // Relations symétriques
  for (const [a, b, weight] of TAG_RELATIONS) {
    const fromId = ids.get(a)!;
    const toId = ids.get(b)!;
    for (const [f, to] of [[fromId, toId], [toId, fromId]]) {
      await prisma.tagRelation.upsert({
        where: { fromId_toId: { fromId: f, toId: to } },
        update: { weight },
        create: { fromId: f, toId: to, weight },
      });
    }
  }
  return ids;
}

// ───────────── Questionnaire ─────────────
// Le choix du territoire passe par un sélecteur dédié (table Territory), pas par une question à tags.

type OptionDef = { label: string; icon?: string; tags: [TagKind, string, number?][] };
type QuestionDef = { dimension: Dimension; title: string; help?: string; multiple?: boolean; options: OptionDef[] };

const QUESTIONS: QuestionDef[] = [
  {
    dimension: Dimension.CAUSES,
    title: "Quelles causes vous tiennent à cœur ?",
    help: "Choisissez-en autant que vous voulez, ou passez cette question.",
    options: [
      { label: "L'environnement et la nature", icon: "leaf", tags: [[TagKind.CAUSE, "environnement"]] },
      { label: "La solidarité et la lutte contre la précarité", icon: "hands", tags: [[TagKind.CAUSE, "solidarite"]] },
      { label: "L'éducation et la réussite des jeunes", icon: "book", tags: [[TagKind.CAUSE, "education"]] },
      { label: "La culture et les arts", icon: "mask", tags: [[TagKind.CAUSE, "culture"]] },
      { label: "Le sport pour tous", icon: "ball", tags: [[TagKind.CAUSE, "sport"]] },
      { label: "La protection des animaux", icon: "paw", tags: [[TagKind.CAUSE, "animaux"]] },
      { label: "La santé", icon: "heart", tags: [[TagKind.CAUSE, "sante"]] },
    ],
  },
  {
    dimension: Dimension.VALUES,
    title: "Quelles valeurs comptent le plus pour vous ?",
    options: [
      { label: "S'entraider entre voisins", tags: [[TagKind.VALUE, "entraide"], [TagKind.VALUE, "proximite", 0.5]] },
      { label: "Préserver la planète", tags: [[TagKind.VALUE, "ecologie"]] },
      { label: "Donner les mêmes chances à chacun", tags: [[TagKind.VALUE, "egalite-des-chances"]] },
      { label: "N'exclure personne", tags: [[TagKind.VALUE, "inclusion"]] },
      { label: "Transmettre des savoirs", tags: [[TagKind.VALUE, "transmission"]] },
    ],
  },
  {
    dimension: Dimension.ACTIONS,
    title: "Quel type d'action voulez-vous soutenir ?",
    options: [
      { label: "Une aide concrète, sur le terrain", tags: [[TagKind.ACTION, "aide-directe"]] },
      { label: "Accompagner les personnes une à une", tags: [[TagKind.ACTION, "accompagnement"]] },
      { label: "Faire changer les regards", tags: [[TagKind.ACTION, "sensibilisation"]] },
      { label: "Faire évoluer les règles", tags: [[TagKind.ACTION, "plaidoyer"]] },
      { label: "Créer des moments collectifs", tags: [[TagKind.ACTION, "activites-collectives"]] },
    ],
  },
  {
    dimension: Dimension.PUBLICS,
    title: "Qui souhaitez-vous aider en priorité ?",
    options: [
      { label: "Les enfants et les jeunes", tags: [[TagKind.PUBLIC, "jeunes"]] },
      { label: "Les personnes âgées", tags: [[TagKind.PUBLIC, "seniors"]] },
      { label: "Les familles", tags: [[TagKind.PUBLIC, "familles"]] },
      { label: "Les personnes en précarité", tags: [[TagKind.PUBLIC, "personnes-precaires"]] },
      { label: "Les personnes en situation de handicap", tags: [[TagKind.PUBLIC, "personnes-handicap"]] },
      { label: "Peu importe, tout le monde", tags: [[TagKind.PUBLIC, "tout-public"]] },
    ],
  },
];

async function seedQuestionnaire(tagIds: Map<string, string>) {
  // Données de dev : on repart d'un questionnaire propre (les réponses de test sont supprimées)
  await prisma.answer.deleteMany();
  await prisma.question.deleteMany(); // cascade sur options et correspondances

  for (const [qi, q] of QUESTIONS.entries()) {
    await prisma.question.create({
      data: {
        dimension: q.dimension,
        position: qi + 1,
        title: q.title,
        help: q.help ?? null,
        multiple: q.multiple ?? true,
        options: {
          create: q.options.map((o, oi) => ({
            label: o.label,
            icon: o.icon ?? null,
            position: oi + 1,
            tags: {
              create: o.tags.map(([kind, slug, weight]) => ({
                tagId: tagIds.get(key(kind, slug))!,
                weight: weight ?? 1,
              })),
            },
          })),
        },
      },
    });
  }
}

// ───────────── Matching ─────────────

async function seedMatchingConfig() {
  await prisma.matchingConfig.upsert({
    where: { version: 1 },
    update: {},
    create: { version: 1, active: true }, // poids par défaut du schéma
  });
}

// ───────────── Sources ─────────────

async function seedSources() {
  const sources = [
    { code: "rna", name: "Répertoire national des associations", baseUrl: "https://www.data.gouv.fr" },
    { code: "sirene", name: "Base Sirene (Insee)", baseUrl: "https://www.sirene.fr" },
    { code: "api_asso", name: "API Association", baseUrl: "https://entreprise.api.gouv.fr" },
    { code: "joafe", name: "Journal officiel des associations", baseUrl: "https://www.journal-officiel.gouv.fr" },
    { code: "bano", name: "Base Adresse Nationale", baseUrl: "https://adresse.data.gouv.fr" },
    { code: "website", name: "Site officiel de l'association", baseUrl: null },
    { code: "demo", name: "Données de démonstration (fictives)", baseUrl: null },
  ];
  const ids = new Map<string, string>();
  for (const s of sources) {
    const row = await prisma.source.upsert({
      where: { code: s.code },
      update: { name: s.name, baseUrl: s.baseUrl },
      create: s,
    });
    ids.set(s.code, row.id);
  }
  return ids;
}

// ───────────── Associations fictives ─────────────

type DemoAssociation = {
  slug: string;
  name: string;
  purpose: string;
  description: string;
  commune: string; // code INSEE
  city: string;
  postalCode: string;
  coords: [number, number];
  notoriety: number;
  status: AssociationStatus;
  tags: [TagKind, string, number?][];
  donation: { status: DonationVerificationStatus; provider: string } | null;
};

const DEMO_ASSOCIATIONS: DemoAssociation[] = [
  {
    slug: "demo-jardins-partages-erdre",
    name: "[Démo] Les Jardins partagés de l'Erdre",
    purpose: "Créer et animer des jardins collectifs ouverts aux habitants du quartier.",
    description: "Association fictive. Jardins collectifs, ateliers de semis et compost partagé pour les familles du quartier.",
    commune: "44109", city: "Nantes", postalCode: "44000", coords: [47.2312, -1.5481],
    notoriety: 0.2, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "biodiversite"], [TagKind.VALUE, "ecologie"], [TagKind.VALUE, "proximite"], [TagKind.ACTION, "activites-collectives"], [TagKind.PUBLIC, "familles"]],
    donation: { status: DonationVerificationStatus.VERIFIED, provider: "Plateforme de don (démo)" },
  },
  {
    slug: "demo-coup-de-pouce-devoirs",
    name: "[Démo] Coup de pouce devoirs",
    purpose: "Proposer un accompagnement scolaire gratuit aux collégiens.",
    description: "Association fictive. Des bénévoles aident chaque soir des collégiens à faire leurs devoirs.",
    commune: "44143", city: "Rezé", postalCode: "44400", coords: [47.1851, -1.5523],
    notoriety: 0.15, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "soutien-scolaire"], [TagKind.VALUE, "egalite-des-chances"], [TagKind.VALUE, "transmission"], [TagKind.ACTION, "accompagnement"], [TagKind.PUBLIC, "jeunes"]],
    donation: { status: DonationVerificationStatus.VERIFIED, provider: "Site officiel (démo)" },
  },
  {
    slug: "demo-le-fil-solidaire",
    name: "[Démo] Le Fil solidaire",
    purpose: "Collecter et redistribuer des denrées alimentaires aux personnes en difficulté.",
    description: "Association fictive. Épicerie solidaire et distribution hebdomadaire de paniers.",
    commune: "44109", city: "Nantes", postalCode: "44100", coords: [47.2091, -1.5789],
    notoriety: 0.5, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "aide-alimentaire"], [TagKind.VALUE, "entraide"], [TagKind.ACTION, "aide-directe"], [TagKind.PUBLIC, "personnes-precaires"], [TagKind.PUBLIC, "familles", 0.5]],
    donation: { status: DonationVerificationStatus.VERIFIED, provider: "Plateforme de don (démo)" },
  },
  {
    slug: "demo-atelier-velo-herblinois",
    name: "[Démo] L'Atelier vélo herblinois",
    purpose: "Apprendre à réparer son vélo et promouvoir les déplacements à vélo.",
    description: "Association fictive. Atelier d'autoréparation et remise en selle pour tous les âges.",
    commune: "44162", city: "Saint-Herblain", postalCode: "44800", coords: [47.2148, -1.6412],
    notoriety: 0.1, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "mobilite-douce"], [TagKind.VALUE, "ecologie"], [TagKind.VALUE, "transmission", 0.5], [TagKind.ACTION, "activites-collectives"], [TagKind.PUBLIC, "tout-public"]],
    donation: { status: DonationVerificationStatus.VERIFIED, provider: "Plateforme de don (démo)" },
  },
  {
    slug: "demo-voix-des-aines",
    name: "[Démo] Voix des aînés",
    purpose: "Rompre l'isolement des personnes âgées par des visites et des appels réguliers.",
    description: "Association fictive. Visites à domicile, appels de convivialité et sorties collectives.",
    commune: "44184", city: "Saint-Nazaire", postalCode: "44600", coords: [47.2781, -2.2075],
    notoriety: 0.3, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "lien-social"], [TagKind.VALUE, "entraide"], [TagKind.ACTION, "accompagnement"], [TagKind.PUBLIC, "seniors"]],
    donation: { status: DonationVerificationStatus.VERIFIED, provider: "Site officiel (démo)" },
  },
  {
    slug: "demo-sport-pour-tous-44",
    name: "[Démo] Sport pour tous 44",
    purpose: "Rendre la pratique sportive accessible aux personnes en situation de handicap.",
    description: "Association fictive. Séances de sport adapté et sorties sportives partagées.",
    commune: "44109", city: "Nantes", postalCode: "44300", coords: [47.2402, -1.5203],
    notoriety: 0.35, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "sport"], [TagKind.VALUE, "inclusion"], [TagKind.ACTION, "activites-collectives"], [TagKind.PUBLIC, "personnes-handicap"]],
    donation: { status: DonationVerificationStatus.VERIFIED, provider: "Plateforme de don (démo)" },
  },
  // Cas non éligibles, pour tester la règle d'affichage
  {
    slug: "demo-theatre-en-partage",
    name: "[Démo] Théâtre en partage",
    purpose: "Organiser des ateliers de théâtre pour les jeunes des quartiers.",
    description: "Association fictive. Lien de don détecté mais pas encore vérifié : non listée.",
    commune: "44109", city: "Nantes", postalCode: "44200", coords: [47.2005, -1.5402],
    notoriety: 0.2, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "culture"], [TagKind.VALUE, "inclusion"], [TagKind.ACTION, "activites-collectives"], [TagKind.PUBLIC, "jeunes"]],
    donation: { status: DonationVerificationStatus.TO_VERIFY, provider: "Site officiel (démo)" },
  },
  {
    slug: "demo-refuge-quatre-pattes",
    name: "[Démo] Refuge des quatre pattes",
    purpose: "Recueillir et faire adopter des animaux abandonnés.",
    description: "Association fictive. Bénéficiaire de la page de don incertain : non listée.",
    commune: "44143", city: "Rezé", postalCode: "44400", coords: [47.1712, -1.5634],
    notoriety: 0.4, status: AssociationStatus.ACTIVE,
    tags: [[TagKind.CAUSE, "animaux"], [TagKind.VALUE, "entraide", 0.5], [TagKind.ACTION, "aide-directe"], [TagKind.PUBLIC, "tout-public"]],
    donation: { status: DonationVerificationStatus.UNCERTAIN_BENEFICIARY, provider: "Plateforme de don (démo)" },
  },
  {
    slug: "demo-ecole-des-sciences",
    name: "[Démo] L'École des petites sciences",
    purpose: "Faire découvrir les sciences aux enfants par l'expérimentation.",
    description: "Association fictive. Aucun lien de don trouvé : non listée.",
    commune: "44162", city: "Saint-Herblain", postalCode: "44800", coords: [47.2203, -1.6551],
    notoriety: 0.1, status: AssociationStatus.TO_VERIFY,
    tags: [[TagKind.CAUSE, "education"], [TagKind.VALUE, "transmission"], [TagKind.ACTION, "sensibilisation"], [TagKind.PUBLIC, "jeunes"]],
    donation: null,
  },
];

async function clearDemoAssociations() {
  const demo = await prisma.association.findMany({ where: { isDemo: true }, select: { id: true } });
  const ids = demo.map((a) => a.id);
  if (ids.length === 0) return;
  const links = await prisma.donationLink.findMany({ where: { associationId: { in: ids } }, select: { id: true } });
  await prisma.event.deleteMany({ where: { donationLinkId: { in: links.map((l) => l.id) } } });
  await prisma.matchResult.deleteMany({ where: { associationId: { in: ids } } });
  await prisma.duplicateCandidate.deleteMany({ where: { OR: [{ aId: { in: ids } }, { bId: { in: ids } }] } });
  await prisma.exclusion.deleteMany({ where: { associationId: { in: ids } } });
  await prisma.sourceRecord.updateMany({ where: { associationId: { in: ids } }, data: { associationId: null } });
  await prisma.association.deleteMany({ where: { id: { in: ids } } }); // cascade : tags, dons, provenance
}

async function seedDemoAssociations(
  territoryIds: Map<string, string>,
  tagIds: Map<string, string>,
  sourceIds: Map<string, string>,
  adminId: string,
) {
  await clearDemoAssociations();
  const now = new Date();
  const demoSource = sourceIds.get("demo")!;

  for (const a of DEMO_ASSOCIATIONS) {
    const website = `https://${a.slug}.example.org`;
    const verified = a.donation?.status === DonationVerificationStatus.VERIFIED;

    await prisma.association.create({
      data: {
        slug: a.slug,
        rnaId: null, // jamais inventé
        siren: null,
        legalName: a.name,
        displayName: a.name,
        legalForm: "Association loi 1901 (fictive)",
        purpose: a.purpose,
        description: a.description,
        websiteUrl: website,
        status: a.status,
        visibility: Visibility.HIDDEN, // recalculée plus bas
        isDemo: true,
        notoriety: a.notoriety,
        postalCode: a.postalCode,
        city: a.city,
        territoryId: territoryIds.get(a.commune) ?? null,
        latitude: a.coords[0],
        longitude: a.coords[1],
        taxReceiptNote: "Association fictive : aucun reçu fiscal.",
        tags: {
          create: a.tags.map(([kind, slug, weight]) => ({
            tagId: tagIds.get(key(kind, slug))!,
            weight: weight ?? 1,
            layer: DataLayer.TEAM_VERIFIED,
            validated: true,
          })),
        },
        donationLinks: a.donation
          ? {
              create: {
                donation_url: `https://dons.example.org/${a.slug}`,
                donation_provider: a.donation.provider,
                beneficiaryName: a.name,
                donation_url_verified: verified,
                donation_last_checked: a.donation.status === DonationVerificationStatus.TO_VERIFY ? null : now,
                donation_verification_status: a.donation.status,
                detectedBy: "admin",
                verifiedById: verified ? adminId : null,
              },
            }
          : undefined,
        provenance: {
          create: ["purpose", "description", "website_url", "location"].map((field) => ({
            field,
            sourceId: demoSource,
            layer: DataLayer.ENRICHED,
            reliability: Reliability.LOW,
            collectedAt: now,
          })),
        },
      },
    });
  }
}

// Règle d'éligibilité : LISTED si ACTIVE et au moins un lien de don VERIFIED.
// À déplacer ensuite dans packages/db (réutilisée par le back-office et la vérification des dons).
async function refreshVisibility() {
  const all = await prisma.association.findMany({
    select: {
      id: true,
      status: true,
      donationLinks: { where: { donation_verification_status: DonationVerificationStatus.VERIFIED }, select: { id: true } },
    },
  });
  for (const a of all) {
    const visibility =
      a.status === AssociationStatus.ACTIVE && a.donationLinks.length > 0 ? Visibility.LISTED : Visibility.HIDDEN;
    await prisma.association.update({ where: { id: a.id }, data: { visibility } });
  }
}

// ───────────── Administration ─────────────

async function seedAdmin() {
  return prisma.adminUser.upsert({
    where: { email: "admin@example.org" },
    update: {},
    create: { email: "admin@example.org", role: AdminRole.ADMIN }, // compte de dev, 2FA à configurer
  });
}

// ───────────── Exécution ─────────────

async function main() {
  const territoryIds = await seedTerritories();
  const tagIds = await seedTags();
  await seedQuestionnaire(tagIds);
  await seedMatchingConfig();
  const sourceIds = await seedSources();
  const admin = await seedAdmin();
  await seedDemoAssociations(territoryIds, tagIds, sourceIds, admin.id);
  await refreshVisibility();

  const listed = await prisma.association.count({ where: { visibility: Visibility.LISTED } });
  const hidden = await prisma.association.count({ where: { visibility: Visibility.HIDDEN } });
  console.log(`Seed terminé : ${listed} associations listées, ${hidden} masquées (toutes fictives).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
