# Donnons Ensemble

Plateforme web de découverte affinitaire d'associations et d'initiatives locales : l'utilisateur exprime ses valeurs et ses envies d'engagement, reçoit des recommandations expliquées, puis est redirigé vers la page de don en ligne vérifiée de l'association de son choix.

> « Les bonnes personnes, les bonnes causes, les bonnes rencontres. »

## Principes

- **Aucune charge pour les associations** : pas de compte, pas de saisie. Les données viennent de sources publiques (RNA, API Association, Sirene, JOAFE, sites officiels).
- **Don en ligne vérifié obligatoire** pour être référencé. Aucune URL de don n'est inventée ; seuls les liens au statut `VERIFIED` activent le bouton « Soutenir cette association ».
- **Pas de compte utilisateur obligatoire**, questionnaire facultatif et modifiable, aucune donnée sensible déduite.
- **Matching explicable**, pondérations paramétrables, aucune recommandation sponsorisée.
- **Territoire paramétrable** : lancement Nantes Métropole / Loire-Atlantique, extension France prévue.

## État du projet

| Étape | Statut |
|---|---|
| 1. Architecture et modèle de données | Faite (voir `docs/ARCHITECTURE.md`, `packages/db/schema.prisma`) |
| 2. Design | Fait (maquettes du parcours complet, publiées à part) |
| 3. Développement | En cours : moteur de matching, taxonomie, questionnaire en données et associations fictives faits ; interface Next.js et base de données à faire |
| 4. Données (imports RNA / Sirene) | À faire |
| 5. Tests | En cours : 19 tests sur le matching et les données de démonstration |

Les associations de démonstration (`packages/db/seed/demo-data.ts`) sont toutes fictives, avec une adresse de don factice sur `example.org`. Elles ne doivent jamais être importées en production.

## Lancer les tests et la démonstration

Node 22.6 ou plus récent, sans installation de dépendances :

```
node --experimental-strip-types --test packages/matching/test/matching.test.ts packages/db/seed/demo-data.test.ts
node --experimental-strip-types packages/matching/demo.ts
```

## Stack prévue

Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL + PostGIS, Prisma, hébergement européen.

## Documentation

- [Architecture technique](docs/ARCHITECTURE.md)
- [Modèle de données](packages/db/schema.prisma)
