# Donnons Ensemble — Étape 1 : Architecture

## 1. Analyse du besoin (ce qui structure tout)

| Contrainte du brief | Conséquence technique |
|---|---|
| Aucune charge pour les associations | Pas de compte, pas de saisie : 100 % des données viennent de sources publiques, enrichies et vérifiées par Donnons Ensemble |
| Don en ligne obligatoire pour être listé | L'éligibilité est **calculée** (jamais saisie) : au moins un `DonationLink` au statut `VERIFIED` |
| « Ne jamais inventer » | Chaque champ garde sa provenance, sa date et sa fiabilité ; une valeur absente reste `null` |
| Matching explicable | Score = somme de contributions pondérées, chacune stockée et affichable ; pas de modèle opaque |
| Pas de sponsoring | Aucun champ « payant / partenaire » dans le moteur de scoring |
| Pas de compte utilisateur | Session anonyme (cookie opaque), TTL court, suppression en un clic |
| Territoire paramétrable | Table `Territory` (hiérarchie commune → département → région → France) ; le moteur reçoit un territoire en paramètre |

## 2. Choix techniques

- **Next.js 15 (App Router) + TypeScript + Tailwind** : SSR/ISR pour le SEO des fiches et des pages causes, un seul dépôt.
- **PostgreSQL + PostGIS** : distance et inclusion territoriale en SQL. Hébergement UE (Scaleway ou OVH recommandés, Postgres managé).
- **Prisma** pour le modèle et les migrations. PostGIS passe par des colonnes `Unsupported(...)` et du SQL brut (`$queryRaw`) pour les requêtes géo.
  Limite assumée : Drizzle gère PostGIS plus nativement ; si les requêtes géo se multiplient, la bascule est possible.
- **Séparation frontend/backend logique** dans un monorepo : l'UI n'appelle que des Route Handlers `/api/*` ; la logique métier vit dans des packages indépendants de Next.js (`packages/matching`, `packages/ingest`), donc réutilisables par une future API séparée ou une app mobile.
- **Jobs d'import** : scripts Node (CLI) lancés par cron/worker, avec une file simple (pg-boss, qui réutilise Postgres, pas de Redis au MVP).
- **Auth back-office** : Auth.js, comptes admin invités uniquement, 2FA, rôles (`ADMIN`, `EDITOR`), journal d'audit.
- **Observabilité** : logs JSON (pino), table `ImportRun`/`ImportLog`, Sentry (instance UE).
- **Analytics** : événements maison anonymes (table `Event`), sans cookie tiers, donc pas de bandeau de consentement nécessaire pour la mesure d'audience propre (à confirmer avec la CNIL / votre DPO).

## 3. Arborescence

```
engagement/
├─ apps/web/                      # Next.js
│  ├─ app/
│  │  ├─ (public)/page.tsx                 # Accueil
│  │  ├─ (public)/decouvrir/               # Questionnaire (étapes)
│  │  ├─ (public)/resultats/[sessionId]/   # Résultats + filtres
│  │  ├─ (public)/associations/[slug]/     # Fiche
│  │  ├─ (public)/causes/[slug]/           # Découvrir les causes
│  │  ├─ (public)/go/[donationLinkId]/     # Redirection tracée vers le don
│  │  ├─ (public)/confidentialite|methode/ # RGPD + transparence du matching
│  │  ├─ admin/                            # Back-office
│  │  └─ api/                              # Route Handlers
│  ├─ components/{ui,questionnaire,results,association,admin}/
│  └─ styles/tokens.css                    # identité visuelle
├─ packages/
│  ├─ db/            # schema.prisma, migrations, seeds
│  ├─ matching/      # scoring pur, testé unitairement
│  ├─ ingest/        # connecteurs RNA, Sirene, API Asso, JOAFE, crawler
│  │   ├─ sources/   # un connecteur par source
│  │   ├─ pipeline/  # normalize → dedupe → geocode → classify → detect-site → detect-donation
│  │   └─ verify/    # vérification périodique des liens de don
│  └─ taxonomy/      # causes, valeurs, actions, publics (JSON versionné)
└─ docs/
```

## 4. Modèle de données (voir `schema.prisma`)

Principes :
1. **Identité** : `Association` (clé : RNA `W…`, SIREN/SIRET quand dispo) — données administratives.
2. **Provenance champ par champ** : `FieldProvenance` (source, couche, date de collecte, dernière vérification, fiabilité). Quatre couches, comme demandé : `PUBLIC_ADMIN`, `PUBLISHED_BY_ASSOCIATION`, `ENRICHED`, `TEAM_VERIFIED`.
3. **Don** : `DonationLink` séparé (1-n) avec `donation_url`, `donation_provider`, `donation_url_verified`, `donation_last_checked`, `donation_verification_status` (`TO_VERIFY`, `VERIFIED`, `UNREACHABLE`, `OBSOLETE`, `UNCERTAIN_BENEFICIARY`). Seul `VERIFIED` alimente « Soutenir cette association ».
4. **Taxonomie** : `Tag` typé (`CAUSE`, `VALUE`, `ACTION`, `PUBLIC`), hiérarchique. `AssociationTag` porte un poids, une provenance et un statut de validation.
5. **Questionnaire** : questions et options en base (modifiables sans déploiement), chaque option mappée vers des tags avec un poids.
6. **Matching** : `MatchingConfig` versionnée (poids paramétrables). Le résultat stocke la décomposition du score (`reasons`).
7. **RGPD** : `Session` anonyme avec `expiresAt`, réponses liées à la session seulement. Aucune donnée sensible déduite.
8. **Qualité** : `ImportRun`, `DuplicateCandidate`, `Exclusion`, `AuditLog`.

## 5. Moteur de matching (conception)

```
score = Σ wᵢ · sᵢ        w = MatchingConfig (défaut : valeurs .30, causes .25, actions .20, proximité .15, découverte .10)

s_valeurs, s_causes, s_actions : similarité pondérée entre tags choisis et tags de l'association
                                 (Jaccard pondéré, tags parents comptés à 50 %)
s_proximité : décroissance selon la distance (PostGIS) ou l'appartenance au territoire choisi
s_découverte: bonus selon petite taille / faible notoriété (proxy : ancienneté de présence, absence
              d'autres signaux) — jamais selon un paiement
```

Catégories : **Affinité directe** (s_causes et s_valeurs au-dessus des seuils), **Affinité croisée** (causes voisines via le graphe de tags), **Découverte** (s_découverte élevé, score global suffisant). Chaque résultat renvoie `reasons[]` (« Vous avez choisi *Éducation* ; cette association agit auprès des *jeunes* »).
Les réponses sont facultatives : une dimension non renseignée voit son poids redistribué sur les autres.

## 6. Pipeline de données

1. **Import** RNA (export data.gouv) → `Association` brute + `FieldProvenance`.
2. **Enrichissement** Sirene / API Association (statut actif, adresse, effectifs si dispo), JOAFE (dissolution, changements).
3. **Nettoyage / dédoublonnage** : clé RNA puis SIREN, puis similarité nom + adresse → `DuplicateCandidate` pour revue humaine.
4. **Actif ?** radiée/dissoute exclue ; pas d'activité récente → `TO_VERIFY`.
5. **Géocodage** via la Base Adresse Nationale (API publique) → point PostGIS.
6. **Catégorisation** : objet social + code NAF/objet RNA → tags candidats (`ENRICHED`, non validés).
7. **Site web** : recherche depuis API Asso/Sirene ; sinon candidat à valider (jamais deviné).
8. **Don** : crawl du site officiel (liens « don », prestataires connus : HelloAsso, Don en ligne…, etc.) → `DonationLink` en `TO_VERIFY`. Vérification périodique (HTTP + contrôle du bénéficiaire) → `VERIFIED` / `UNREACHABLE` / `OBSOLETE` / `UNCERTAIN_BENEFICIARY`. Au MVP la validation du bénéficiaire passe par un humain dans le back-office.

## 7. Limites et risques à connaître

- **Mon environnement actuel n'a pas d'accès réseau pour installer des paquets** (npm/pip refusés) : je ne peux pas encore initialiser le projet Next.js ici. Je peux écrire tout le code source ; l'installation et les imports de données réels (RNA, Sirene) devront se faire sur votre machine ou en activant le réseau dans les réglages.
- **Détection des dons** : le crawl produit des *candidats*. Sans validation humaine, le taux d'erreur serait trop élevé pour afficher un lien actif. D'où le statut `TO_VERIFY` par défaut.
- **Catégorisation automatique** : approximative ; prévoir une revue admin sur les premiers centaines de structures.
- **Éligibilité fiscale** : non affirmée (reçus fiscaux, intérêt général). Mention explicite sur les fiches.
- **Légalité du crawl** : respecter robots.txt, rate limiting, user-agent identifié.
- **RGPD** : données de personnes physiques dans le RNA (dirigeants) non importées : minimisation.

## 8. Étape suivante proposée

2. **Design** : tokens (vert profond / sauge / blanc cassé / beige), typographie, maquettes des 5 pages + back-office, parcours mobile.
3. **Développement** par tranches verticales : (a) schéma + seed d'associations *fictives clairement étiquetées*, (b) questionnaire + matching, (c) résultats + fiche + redirection, (d) back-office, (e) imports.
