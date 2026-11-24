// Démonstration exécutable : node --experimental-strip-types packages/matching/demo.ts
import { readFileSync } from 'node:fs'
import { demoAssociations, neighbors } from '../db/seed/demo-data.ts'
import { rankForSelection } from './src/selection.ts'
import type { Questionnaire } from './src/selection.ts'

const q: Questionnaire = JSON.parse(readFileSync(new URL('../taxonomy/questionnaire.json', import.meta.url), 'utf8'))
const selection = { causes: ['environnement', 'education'], valeurs: ['solidarite', 'ecologie'], actions: ['aide', 'accompagner'], lieu: ['metropole'], decouverte: ['petite'] }
const byId = new Map(demoAssociations.map((a) => [a.id, a]))
for (const r of rankForSelection(q, selection, demoAssociations, neighbors)) {
  const a = byId.get(r.id)!
  console.log(`${String(Math.round(r.score * 100)).padStart(3)} %  ${r.category.padEnd(9)} ${a.name} (${a.city})  ${r.reasons.map((x) => x.dimension + ':' + Math.round(x.contribution * 100)).join(' ')}`)
}
