import { DEFAULT_CONFIG, rank } from './index.ts'
import type { Answers, Candidate, Config, MatchResult, Neighbors } from './index.ts'

export interface QOption { id: string; label: string; tags?: string[]; radiusKm?: number; discovery?: boolean; disabled?: boolean }
export interface QStep { id: string; dimension: string; multiple: boolean; options: QOption[] }
export interface Questionnaire { steps: QStep[] }

/** Choix de la personne : pour chaque étape, les identifiants d'options cochés. Tout est facultatif. */
export type Selection = Partial<Record<string, string[]>>

export interface PlaceAwareCandidate extends Candidate {
  /** Distance approximative au centre du territoire de lancement, en km (null si inconnue). */
  distanceKm: number | null
}

const DIM: Record<string, 'causes' | 'values' | 'actions'> = { CAUSES: 'causes', VALUES: 'values', ACTIONS: 'actions' }

/** Transforme les cartes cochées en réponses utilisables par le moteur. Les options désactivées sont ignorées. */
export function answersFromSelection(q: Questionnaire, sel: Selection): { answers: Answers; radiusKm: number | null } {
  const answers: Answers = {}
  let radiusKm: number | null = null
  for (const step of q.steps) {
    const chosen = (sel[step.id] ?? [])
      .map((id) => step.options.find((o) => o.id === id))
      .filter((o): o is QOption => !!o && !o.disabled)
    if (chosen.length === 0) continue
    const dim = DIM[step.dimension]
    if (dim) {
      answers[dim] = Object.fromEntries(chosen.flatMap((o) => (o.tags ?? []).map((t) => [t, 1])))
    } else if (step.dimension === 'TERRITORY') {
      radiusKm = chosen[0].radiusKm ?? null
    } else if (step.dimension === 'DISCOVERY') {
      if (chosen.some((o) => o.discovery)) answers.wantsDiscovery = true
      // les choix qui désignent des causes complètent les causes déjà choisies
      const extra = chosen.flatMap((o) => o.tags ?? [])
      if (extra.length) answers.causes = { ...(answers.causes ?? {}), ...Object.fromEntries(extra.map((t) => [t, 1])) }
    }
  }
  return { answers, radiusKm }
}

export function rankForSelection(
  q: Questionnaire,
  sel: Selection,
  candidates: PlaceAwareCandidate[],
  neighbors: Neighbors,
  cfg: Config = DEFAULT_CONFIG,
): MatchResult[] {
  const { answers, radiusKm } = answersFromSelection(q, sel)
  const conf = radiusKm ? { ...cfg, maxDistanceKm: radiusKm } : cfg
  // sans choix de lieu, la proximité n'entre pas dans le calcul
  if (!radiusKm) return rank(answers, candidates, neighbors, conf)
  const results: MatchResult[] = []
  for (const c of candidates) {
    results.push(...rank({ ...answers, distanceKm: c.distanceKm }, [c], neighbors, conf))
  }
  return results.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
}
