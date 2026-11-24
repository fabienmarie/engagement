// DONNÉES DE DÉMONSTRATION : associations FICTIVES, jamais importées en production.
// Aucune adresse de don réelle : le domaine example.org est réservé et ne mène nulle part.
import type { PlaceAwareCandidate, Neighbors } from '../../matching/src/index.ts'

export interface DemoAssociation extends PlaceAwareCandidate {
  slug: string
  city: string
  isDemo: true
  donationUrl: string
}

const donation = (slug: string) => `https://example.org/demonstration/don/${slug}`

export const demoAssociations: DemoAssociation[] = [
  { id: 'demo-jardins-estuaire', slug: 'les-jardins-de-l-estuaire', name: "Les Jardins de l'Estuaire", city: 'Nantes', distanceKm: 0, notoriety: 0.3, isDemo: true, donationUrl: donation('jardins-estuaire'),
    causes: { 'environnement-vivant': 1, 'culture-lien-social': 0.7 }, values: { ecologie: 1, cooperation: 0.8, solidarite: 0.5 }, actions: { evenements: 0.8, sensibilisation: 0.6, 'aide-directe': 0.3 } },
  { id: 'demo-relais-jeunes', slug: 'atelier-relais-jeunes', name: 'Atelier Relais Jeunes', city: 'Rezé', distanceKm: 4, notoriety: 0.2, isDemo: true, donationUrl: donation('relais-jeunes'),
    causes: { 'education-jeunesse': 1, 'insertion-entrepreneuriat': 0.6 }, values: { transmission: 1, solidarite: 0.6 }, actions: { accompagnement: 1, 'aide-directe': 0.5 } },
  { id: 'demo-ecoles-vignoble', slug: 'planete-ecoles-du-vignoble', name: 'Planète Écoles du Vignoble', city: 'Vertou', distanceKm: 10, notoriety: 0.25, isDemo: true, donationUrl: donation('ecoles-vignoble'),
    causes: { 'education-jeunesse': 0.8, 'environnement-vivant': 0.8 }, values: { ecologie: 0.8, transmission: 0.8 }, actions: { sensibilisation: 1, evenements: 0.4 } },
  { id: 'demo-cantine', slug: 'la-cantine-du-quartier', name: 'La Cantine du Quartier', city: 'Saint-Herblain', distanceKm: 7, notoriety: 0.35, isDemo: true, donationUrl: donation('cantine'),
    causes: { 'solidarite-precarite': 1, 'alimentation-agriculture': 0.8 }, values: { solidarite: 1, cooperation: 0.5 }, actions: { 'aide-directe': 1, evenements: 0.4 } },
  { id: 'demo-mobilite', slug: 'mobilite-pour-tous-44', name: 'Mobilité Pour Tous 44', city: 'Orvault', distanceKm: 9, notoriety: 0.3, isDemo: true, donationUrl: donation('mobilite'),
    causes: { 'inclusion-egalite': 1 }, values: { egalite: 1, 'liberte-autonomie': 0.8 }, actions: { accompagnement: 0.8, plaidoyer: 0.5 } },
  { id: 'demo-repair', slug: 'collectif-repair-loire', name: 'Collectif Repair Loire', city: 'Saint-Sébastien-sur-Loire', distanceKm: 6, notoriety: 0.15, isDemo: true, donationUrl: donation('repair'),
    causes: { 'environnement-vivant': 0.8, 'insertion-entrepreneuriat': 0.8 }, values: { ecologie: 0.8, cooperation: 0.8 }, actions: { accompagnement: 0.6, sensibilisation: 0.5 } },
  { id: 'demo-bibliotheques', slug: 'les-bibliotheques-roulantes', name: 'Les Bibliothèques Roulantes', city: 'Carquefou', distanceKm: 11, notoriety: 0.05, isDemo: true, donationUrl: donation('bibliotheques'),
    causes: { 'culture-lien-social': 1, 'education-jeunesse': 0.6 }, values: { transmission: 1 }, actions: { evenements: 0.8, sensibilisation: 0.5 } },
  { id: 'demo-fermes', slug: 'fermes-en-transition-44', name: 'Fermes en Transition 44', city: 'Loire-Atlantique', distanceKm: 40, notoriety: 0.1, isDemo: true, donationUrl: donation('fermes'),
    causes: { 'alimentation-agriculture': 1, 'insertion-entrepreneuriat': 0.6, 'environnement-vivant': 0.5 }, values: { ecologie: 1, cooperation: 0.7 }, actions: { accompagnement: 0.7, sensibilisation: 0.4 } },
  { id: 'demo-voix-libres', slug: 'atelier-voix-libres', name: 'Atelier Voix Libres', city: 'Nantes', distanceKm: 0, notoriety: 0.08, isDemo: true, donationUrl: donation('voix-libres'),
    causes: { 'culture-lien-social': 1, 'inclusion-egalite': 0.6 }, values: { egalite: 0.8, 'liberte-autonomie': 0.8 }, actions: { evenements: 1, plaidoyer: 0.4 } }
]

/** Voisinage entre familles de causes (affinité croisée). Symétrique. */
const pairs: [string, string, number][] = [
  ['environnement-vivant', 'alimentation-agriculture', 0.5],
  ['solidarite-precarite', 'alimentation-agriculture', 0.5],
  ['solidarite-precarite', 'inclusion-egalite', 0.5],
  ['solidarite-precarite', 'insertion-entrepreneuriat', 0.4],
  ['education-jeunesse', 'culture-lien-social', 0.4],
  ['education-jeunesse', 'insertion-entrepreneuriat', 0.4],
  ['inclusion-egalite', 'culture-lien-social', 0.3],
  ['environnement-vivant', 'insertion-entrepreneuriat', 0.3]
]
export const neighbors: Neighbors = {}
for (const [a, b, w] of pairs) {
  ;(neighbors[a] ??= {})[b] = w
  ;(neighbors[b] ??= {})[a] = w
}
