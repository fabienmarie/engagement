import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { demoAssociations, neighbors } from './demo-data.ts'
import { answersFromSelection, rankForSelection } from '../../matching/src/selection.ts'
import type { Questionnaire } from '../../matching/src/selection.ts'

const read = (f: string) => JSON.parse(readFileSync(new URL(`../../taxonomy/${f}`, import.meta.url), 'utf8'))
const taxo = read('taxonomy.json')
const q: Questionnaire = read('questionnaire.json')

const known = new Set<string>([
  ...taxo.causes.flatMap((c: any) => [c.slug, ...c.children.map((x: any) => x.slug)]),
  ...taxo.values.map((x: any) => x.slug),
  ...taxo.actions.map((x: any) => x.slug),
])

test('toutes les associations de démonstration sont fictives et sans vraie adresse de don', () => {
  for (const a of demoAssociations) {
    assert.equal(a.isDemo, true)
    assert.match(a.donationUrl, /^https:\/\/example\.org\//)
  }
})

test('les tags des associations existent dans la taxonomie', () => {
  for (const a of demoAssociations) {
    for (const t of [...Object.keys(a.causes), ...Object.keys(a.values), ...Object.keys(a.actions)]) {
      assert.ok(known.has(t), `${a.id} : tag inconnu ${t}`)
    }
  }
})

test('les tags du questionnaire existent dans la taxonomie', () => {
  for (const s of q.steps) for (const o of s.options) for (const t of o.tags ?? []) assert.ok(known.has(t), `${s.id}/${o.id} : ${t}`)
})

test('les voisinages relient des causes connues', () => {
  for (const [a, m] of Object.entries(neighbors)) for (const b of Object.keys(m)) assert.ok(known.has(a) && known.has(b))
})

test('« Partout en France » est ignoré tant qu\'il est indisponible', () => {
  const { radiusKm } = answersFromSelection(q, { lieu: ['france'] })
  assert.equal(radiusKm, null)
})

test('sans aucune réponse, rien n\'est proposé (tout est facultatif)', () => {
  assert.deepEqual(rankForSelection(q, {}, demoAssociations, neighbors), [])
})

test('choisir l\'éducation place une association d\'éducation en tête', () => {
  const r = rankForSelection(q, { causes: ['education'] }, demoAssociations, neighbors)
  assert.ok(['demo-relais-jeunes', 'demo-ecoles-vignoble'].includes(r[0].id))
})

test('un choix de lieu restreint favorise les associations proches', () => {
  const near = rankForSelection(q, { causes: ['alimentation'], lieu: ['quartier'] }, demoAssociations, neighbors)
  const far = rankForSelection(q, { causes: ['alimentation'] }, demoAssociations, neighbors)
  const f = (rs: typeof near) => rs.find((x) => x.id === 'demo-fermes')!.score
  assert.ok(f(near) < f(far))
})
