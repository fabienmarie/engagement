import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Source des données : l'onglet « Associations » du Google Sheet, publié sur le web au format CSV.
 * Le tableur est lu au moment de la construction du site (toutes les heures sur GitHub Pages).
 * - SHEET_CSV_URL renseignée : le site lit le tableur.
 * - SHEET_CSV_URL absente (développement) : le site lit data/associations-exemple.csv (associations fictives).
 */

export interface Association {
  id: string;
  nom: string;
  description: string;
  causes: string[]; // libellés, tels qu'écrits dans le tableur
  valeurs: string[];
  action: string;
  commune: string;
  lienDon: string;
  plateformeDon: string;
  siteWeb: string;
  nomOfficiel: string;
  latitude: number | null;
  longitude: number | null;
  /** Ligne d'exemple ([Exemple] en début de nom) : affichée avec un badge. */
  estExemple: boolean;
}

/** Lecteur CSV minimal : gère les guillemets, les virgules et les retours à la ligne dans une cellule. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function toNumber(value: string | undefined): number | null {
  if (!value) return null;
  const n = Number(value.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

/** Transforme le CSV en associations publiables. Une ligne n'est retenue que si elle est complète. */
export function rowsToAssociations(rows: string[][]): Association[] {
  const [header, ...lines] = rows;
  if (!header) return [];
  const col = (name: string) => header.findIndex((h) => h.trim() === name);
  const idx = {
    id: col("id"),
    publie: col("publie"),
    nom: col("nom_affiche"),
    description: col("description_courte"),
    cause1: col("cause_principale"),
    cause2: col("cause_secondaire"),
    valeur1: col("valeur_1"),
    valeur2: col("valeur_2"),
    action: col("action"),
    commune: col("commune"),
    lienDon: col("lien_don"),
    plateforme: col("plateforme_don"),
    siteWeb: col("site_web"),
    nomOfficiel: col("nom_officiel"),
    latitude: col("latitude"),
    longitude: col("longitude"),
    statut: col("statut_actif"),
  };
  const get = (line: string[], i: number) => (i >= 0 ? (line[i] ?? "").trim() : "");

  const associations: Association[] = [];
  for (const line of lines) {
    const id = get(line, idx.id);
    const nom = get(line, idx.nom);
    const lienDon = get(line, idx.lienDon);
    // Règles de publication : « Oui », un nom, un lien de don en https, pas d'association fermée
    if (!id || !nom) continue;
    if (get(line, idx.publie).toLowerCase() !== "oui") continue;
    if (!lienDon.startsWith("https://")) continue;
    if (get(line, idx.statut).toLowerCase() === "fermée") continue;

    const siteWeb = get(line, idx.siteWeb);
    associations.push({
      id,
      nom: nom.replace(/^\[Exemple\]\s*/, ""),
      description: get(line, idx.description),
      causes: [get(line, idx.cause1), get(line, idx.cause2)].filter(Boolean),
      valeurs: [get(line, idx.valeur1), get(line, idx.valeur2)].filter(Boolean),
      action: get(line, idx.action),
      commune: get(line, idx.commune),
      lienDon,
      plateformeDon: get(line, idx.plateforme),
      siteWeb: siteWeb.startsWith("https://") || siteWeb.startsWith("http://") ? siteWeb : "",
      nomOfficiel: get(line, idx.nomOfficiel),
      latitude: toNumber(get(line, idx.latitude)),
      longitude: toNumber(get(line, idx.longitude)),
      estExemple: nom.startsWith("[Exemple]"),
    });
  }
  return associations.sort((a, b) => a.nom.localeCompare(b.nom, "fr"));
}

async function loadCsv(): Promise<string> {
  const url = process.env.SHEET_CSV_URL;
  if (url) {
    const res = await fetch(url);
    // En cas d'erreur, la construction échoue : la version déjà en ligne reste affichée
    if (!res.ok) throw new Error(`Lecture du tableur impossible (HTTP ${res.status}). Vérifier SHEET_CSV_URL.`);
    return res.text();
  }
  // Sur GitHub, on refuse de publier les associations fictives par erreur
  if (process.env.GITHUB_ACTIONS === "true") {
    throw new Error(
      "SHEET_CSV_URL manquante : ajouter la variable dans Settings > Secrets and variables > Actions > Variables.",
    );
  }
  return readFile(path.join(process.cwd(), "data", "associations-exemple.csv"), "utf8");
}

// Une seule lecture du tableur par construction du site : toutes les pages voient les mêmes données
let cache: Promise<Association[]> | undefined;

export function getAssociations(): Promise<Association[]> {
  cache ??= loadCsv().then((csv) => rowsToAssociations(parseCsv(csv)));
  return cache;
}

export async function getAssociation(id: string): Promise<Association | undefined> {
  return (await getAssociations()).find((a) => a.id === id);
}
