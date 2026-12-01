# Lancer et publier Donnons Ensemble

Version « Décembre » : le site lit la liste des associations dans le Google Sheet
**Donnons Ensemble — Associations** (onglet `Associations`). Il n'y a pas de base de données.
Le site est publié sur **GitHub Pages** : ce sont des pages fixes, reconstruites automatiquement toutes les heures.

## Mettre le site en ligne sur GitHub Pages (une seule fois)

### 1. Publier l'onglet « Associations » du tableur

1. Dans le Google Sheet : menu **Fichier → Partager → Publier sur le Web**.
2. Première liste : l'onglet **Associations** (et non « Document entier »).
3. Seconde liste : **Valeurs séparées par des virgules (.csv)**.
4. **Publier**, confirmer, puis copier l'adresse affichée.

Seul l'onglet `Associations` devient public. Les onglets `Suivi` et `Listes` restent privés.

### 2. Rendre le dépôt public

GitHub Pages gratuit ne fonctionne qu'avec un dépôt public. Le dépôt ne contient aucun mot de passe.

**Settings → General → tout en bas, Danger Zone → Change repository visibility → Make public.**

### 3. Donner l'adresse du tableur à GitHub

**Settings → Secrets and variables → Actions → onglet Variables → New repository variable**

- Name : `SHEET_CSV_URL`
- Value : l'adresse copiée à l'étape 1

Sans cette variable, la publication s'arrête volontairement (pour ne jamais mettre en ligne les associations fictives).

### 4. Activer GitHub Pages

**Settings → Pages → Build and deployment → Source : GitHub Actions.**

### 5. Ajouter la publication automatique

GitHub n'autorise pas les outils extérieurs à créer ce fichier : il faut le créer à la main, une seule fois.

1. Ouvrir le fichier `docs/publication/publier-site.yml` du dépôt, cliquer sur l'icône **Copy raw file**.
2. Revenir à l'accueil du dépôt : **Add file → Create new file**.
3. Nom du fichier : `.github/workflows/publier-site.yml` (les `/` créent les dossiers tout seuls).
4. Coller le contenu, puis **Commit changes… → Commit changes**.

### 6. Vérifier la première publication

L'ajout du fichier lance automatiquement une première publication. Dans l'onglet **Actions**, attendre la coche
verte de « Publier le site » (2 à 3 minutes). Le site est alors en ligne à l'adresse affichée dans
**Settings → Pages** (par défaut : `https://fabienmarie.github.io/engagement/`).

## Mettre à jour le site

- **Modifier une association** : modifier le tableur. Le site est reconstruit **toutes les heures**.
  Pour aller plus vite : **Actions → Publier le site → Run workflow**.
- **Modifier le code** : chaque modification envoyée sur la branche `main` republie le site.
- Si une publication échoue (tableur inaccessible, erreur dans le code), **la version déjà en ligne reste affichée**.
  Le détail de l'erreur est visible dans l'onglet **Actions**.

## Une ligne du tableur apparaît sur le site seulement si

- la colonne `publie` vaut **Oui** ;
- `id` et `nom_affiche` sont remplis ;
- `lien_don` commence par `https://` ;
- `statut_actif` ne vaut pas « Fermée ».

## Les pages du site

| Page | Adresse |
|---|---|
| Accueil | `/` |
| Questionnaire | `/decouvrir/` |
| Résultats (les réponses sont dans l'adresse, le classement se calcule dans le navigateur) | `/resultats/` |
| Annuaire, avec filtre par cause | `/associations/` |
| Fiche d'une association | `/associations/<id>/` (exemple : `/associations/001/`) |
| Méthode, confidentialité, mentions légales | `/methode/` |

## Nom de domaine personnalisé (facultatif)

Dans **Settings → Pages → Custom domain**, saisir le domaine (par exemple `donnonsensemble.fr`), puis suivre les
instructions de GitHub pour le réglage DNS chez le bureau d'enregistrement. Rien à changer dans le code :
la publication détecte le domaine et adapte les adresses toute seule.

## Travailler en local (facultatif)

Prérequis : Node.js 20 ou plus (`node -v`).

```bash
npm install --ignore-scripts
npm run dev
```

Puis ouvrir http://localhost:3000. Sans configuration, le site affiche les associations **fictives** de
`apps/web/data/associations-exemple.csv`. Pour voir le vrai tableur, créer `apps/web/.env.local` à partir de
`apps/web/.env.example` et y coller l'adresse CSV après `SHEET_CSV_URL=`.

## Avant l'annonce publique

- Compléter les mentions légales dans `apps/web/app/(public)/methode/page.tsx` (éditeur, contact).
- Supprimer les lignes `[Exemple]` du tableur.

## Et la base de données ?

Le paquet `packages/db` (Prisma / SQLite) reste dans le dépôt pour la version suivante (imports automatiques,
back-office). Le site de décembre ne l'utilise pas.
