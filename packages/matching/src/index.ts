import type { Answers, Candidate, Category, Config, MatchResult, Neighbors, Reason, Weights } from './types.ts'
export * from './types.ts'

/** Part minimale de causes en commun pour parler d'affinité directe. */
const CAUSE_MIN = 0.4

export const DEFAULT_CONFIG: Config = {
  weights: { values: 0.3, causes: 0.25, actions: 0.2, proximity: 0.15, discovery: 0.1 },
  directThreshold: 0.45,
  maxDistanceKm: 50,
}

/** Similarité de Jaccard pondérée entre deux ensembles de tags. Retourne aussi les tags en commun. */
export function weightedJaccard(
  a: Record<string, number>,
  b: Record<string, number>,
  neighbors: Neighbors = {},
): { sim: number; shared: string[] } {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  let num = 0
  let den = 0
  const shared: string[] = []
  for (const k of keys) {
    const x = a[k] ?? 0
    // un tag voisin compte partiellement (affinité croisée)
    let y = b[k] ?? 0
    if (y === 0 && x > 0) {
      for (const [n, w] of Object.entries(neighbors[k] ?? {})) y = Math.max(y, (b[n] ?? 0) * w)
    }
    num += Math.min(x, y)
    den += Math.max(x, y)
    if (x > 0 && y > 0) shared.push(k)
  }
  return { sim: den === 0 ? 0 : num / den, shared }
}

export function proximityScore(distanceKm: number | null | undefined, maxKm: number): number | null {
  if (distanceKm == null) return null
  return Math.max(0, 1 - distanceKm / maxKm)
}

/** Bonus de découverte : plus l'association est discrète, plus il est élevé. Null si notoriété inconnue. */
export function discoveryScore(notoriety: number | null): number | null {
  return notoriety == null ? null : 1 - Math.min(1, Math.max(0, notoriety))
}

/**
 * Calcule le score d'une association. Une dimension à laquelle la personne n'a pas répondu
 * (ou dont la donnée manque) n'entre pas dans le calcul : son poids est redistribué.
 */
export function scoreCandidate(
  answers: Answers,
  c: Candidate,
  neighbors: Neighbors,
  cfg: Config = DEFAULT_CONFIG,
): MatchResult {
  const parts: { dim: keyof Weights; s: number; tags: string[] }[] = []
  const add = (dim: keyof Weights, given: Record<string, number> | undefined, own: Record<string, number>, useNeighbors: boolean) => {
    if (!given || Object.keys(given).length === 0) return
    const { sim, shared } = weightedJaccard(given, own, useNeighbors ? neighbors : {})
    parts.push({ dim, s: sim, tags: shared })
  }
  add('causes', answers.causes, c.causes, true)
  add('values', answers.values, c.values, false)
  add('actions', answers.actions, c.actions, false)

  const prox = proximityScore(answers.distanceKm, cfg.maxDistanceKm)
  if (prox !== null) parts.push({ dim: 'proximity', s: prox, tags: [] })

  const disc = answers.wantsDiscovery ? discoveryScore(c.notoriety) : null
  if (disc !== null) parts.push({ dim: 'discovery', s: disc, tags: [] })

  const totalW = parts.reduce((t, p) => t + cfg.weights[p.dim], 0)
  const reasons: Reason[] = parts.map((p) => ({
    dimension: p.dim,
    contribution: totalW === 0 ? 0 : (cfg.weights[p.dim] * p.s) / totalW,
    tags: p.tags,
  }))
  const score = reasons.reduce((t, r) => t + r.contribution, 0)

  const sCauses = parts.find((p) => p.dim === 'causes')?.s ?? 0
  const sDisc = parts.find((p) => p.dim === 'discovery')?.s ?? 0
  // DIRECT : cause clairement partagée et score suffisant.
  // DISCOVERY : association discrète dont les causes ne recoupent pas (ou peu) celles choisies.
  // CROSSED : le reste (causes voisines, valeurs ou façons d'agir communes).
  const category: Category =
    score >= cfg.directThreshold && sCauses >= CAUSE_MIN ? 'DIRECT' : sDisc >= 0.7 && sCauses < CAUSE_MIN && score > 0 ? 'DISCOVERY' : 'CROSSED'

  return { id: c.id, score, category, reasons: reasons.sort((a, b) => b.contribution - a.contribution) }
}

/** Classe les candidates. Aucun paramètre de paiement ou de mise en avant n'existe. */
export function rank(answers: Answers, candidates: Candidate[], neighbors: Neighbors, cfg: Config = DEFAULT_CONFIG): MatchResult[] {
  return candidates
    .map((c) => scoreCandidate(answers, c, neighbors, cfg))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
}
