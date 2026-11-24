export type TagKind = 'CAUSE' | 'VALUE' | 'ACTION'
export type Category = 'DIRECT' | 'CROSSED' | 'DISCOVERY'

export interface Weights {
  values: number
  causes: number
  actions: number
  proximity: number
  discovery: number
}

export interface Config {
  weights: Weights
  /** Score global minimal pour la catégorie DIRECT. */
  directThreshold: number
  /** Distance (km) au-delà de laquelle la proximité vaut 0. */
  maxDistanceKm: number
}

/** Poids par slug de tag, pour chaque dimension. Une dimension absente = non répondue. */
export interface Answers {
  causes?: Record<string, number>
  values?: Record<string, number>
  actions?: Record<string, number>
  /** Distance en km entre le choix de lieu de la personne et l'association, si renseigné. */
  distanceKm?: number | null
  wantsDiscovery?: boolean
}

export interface Candidate {
  id: string
  name: string
  causes: Record<string, number>
  values: Record<string, number>
  actions: Record<string, number>
  /** 0..1, null si inconnue. Jamais alimenté par un paiement. */
  notoriety: number | null
}

/** Voisinage entre tags (affinité croisée), poids 0..1. */
export type Neighbors = Record<string, Record<string, number>>

export interface Reason {
  dimension: 'causes' | 'values' | 'actions' | 'proximity' | 'discovery'
  contribution: number
  tags: string[]
}

export interface MatchResult {
  id: string
  score: number
  category: Category
  reasons: Reason[]
}
