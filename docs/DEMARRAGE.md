# Lancer Donnons Ensemble en local

## Prérequis (une seule fois)

- Node.js 20 ou plus (LTS recommandée) : vérifier avec `node -v`
- Git : vérifier avec `git --version`

## Installation

Depuis la racine du dépôt :

```bash
npm install
```

Cela installe l'application web et le paquet base de données, et génère le client Prisma.

## Configuration

Créer les deux fichiers `.env` à partir des modèles (Windows : `copy` au lieu de `cp`) :

```bash
cp packages/db/.env.example packages/db/.env
cp apps/web/.env.example apps/web/.env
```

Les deux pointent vers la même base SQLite : `packages/db/dev.db`.

## Créer la base et charger les données de démonstration

```bash
npm run db:migrate    # demande un nom la première fois : taper init
npm run db:seed
```

Résultat attendu : « Seed terminé : 6 associations listées, 3 masquées (toutes fictives). »

## Lancer le site

```bash
npm run dev
```

Puis ouvrir http://localhost:3000.

| Page | Adresse |
|---|---|
| Accueil | `/` |
| Questionnaire (affichage seul pour l'instant) | `/decouvrir` |
| Liste des associations | `/associations` |
| Fiche | `/associations/<slug>` |

Les liens de don des associations fictives pointent vers example.org : le navigateur affichera une erreur après la redirection, c'est normal.

## Commandes utiles

| Commande | Effet |
|---|---|
| `npm run db:studio` | Ouvre l'explorateur de données sur http://localhost:5555 |
| `npm run db:reset` | Efface la base, la recrée et relance le seed |
| `npm run db:migrate` | Applique une modification du schéma |
