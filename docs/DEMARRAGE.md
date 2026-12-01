# Lancer Donnons Ensemble

Version « Décembre » : le site lit la liste des associations dans le Google Sheet
**Donnons Ensemble — Associations** (onglet `Associations`). Il n'y a pas de base de données à installer.

## Prérequis (une seule fois)

- Node.js 20 ou plus (LTS recommandée) : vérifier avec `node -v`
- Git : vérifier avec `git --version`

## Installation

Depuis la racine du dépôt :

```bash
npm install
```

## Lancer le site en local

```bash
npm run dev
```

Puis ouvrir http://localhost:3000.

Sans configuration, le site affiche les associations **fictives** du fichier
`apps/web/data/associations-exemple.csv`. C'est normal : cela permet de travailler sans toucher au vrai tableur.

## Brancher le vrai tableur

### 1. Publier l'onglet « Associations » (une seule fois)

Dans le Google Sheet :

1. Menu **Fichier → Partager → Publier sur le Web**.
2. Dans la première liste, choisir l'onglet **Associations** (et non « Document entier »).
3. Dans la seconde liste, choisir **Valeurs séparées par des virgules (.csv)**.
4. Cliquer sur **Publier**, confirmer, puis copier l'adresse affichée.

Seul l'onglet `Associations` devient public. Les onglets `Suivi` (contacts, notes) et `Listes` restent privés.

### 2. Donner l'adresse au site

Créer le fichier `apps/web/.env.local` (Windows : `copy` au lieu de `cp`) :

```bash
cp apps/web/.env.example apps/web/.env.local
```

Puis coller l'adresse copiée après `SHEET_CSV_URL=` dans ce fichier, et relancer `npm run dev`.

Sur l'hébergeur, la même adresse se renseigne dans les « variables d'environnement » du projet, sous le nom
`SHEET_CSV_URL`.

## Ce que le site affiche

Une ligne du tableur apparaît sur le site seulement si :

- la colonne `publie` vaut **Oui** ;
- `id` et `nom_affiche` sont remplis ;
- `lien_don` commence par `https://` ;
- `statut_actif` ne vaut pas « Fermée ».

Après une modification du tableur, le site se met à jour en **5 minutes environ** (le temps que Google
republie le CSV, puis que le site relise le tableur).

| Page | Adresse |
|---|---|
| Accueil | `/` |
| Questionnaire | `/decouvrir` |
| Résultats (les réponses sont dans l'adresse) | `/resultats` |
| Annuaire, avec filtre par cause | `/associations` |
| Fiche d'une association | `/associations/<id>` (exemple : `/associations/001`) |
| Méthode, confidentialité, mentions légales | `/methode` |

## Avant la mise en ligne

- Compléter les mentions légales dans `apps/web/app/(public)/methode/page.tsx` (éditeur, hébergeur, contact).
- Supprimer les lignes `[Exemple]` du tableur.

## Et la base de données ?

Le paquet `packages/db` (Prisma / SQLite) reste dans le dépôt pour la version suivante (imports automatiques,
back-office). Le site de décembre ne l'utilise plus.
