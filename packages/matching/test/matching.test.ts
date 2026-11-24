import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DEFAULT_CONFIG, rank, scoreCandidate, weightedJaccard } from '../src/index.ts'
import type { Candidate, Neighbors } from '../src/index.ts'

const neighbors: Neighbors = { 'education-populaire': { 'soutien-scolaire': 0.5 } }
const mk = (id: string, causes: Record<string, number>, notoriety: number | null = 0.5): Candidate => ({
  id, name: id, causes, values: {}, actions: {}, notoriety,
})

test('somme des poids par défaut = 1', () => {
  const w = Object.values(DEFAULT_CONFIG.weights).reduce((a, b) => a + b, 0)
  assert.ok(Math.abs(w - 1) < 1e-9)
})

test('jaccard pondéré : identique = 1, disjoint = 0', () => {
  assert.equal(weightedJaccard({ a: 1 }, { a: 1 }).sim, 1)
  assert.equal(weightedJaccard({ a: 1 }, { b: 1 }).sim, 0)
})

test('sans réponse, aucun résultat', () => {
  assert.deepEqual(rank({}, [mk('x', { a: 1 })], neighbors), [])
})

test('le poids d\'une dimension non répondue est redistribué', () => {
  const r = scoreCandidate({ causes: { a: 1 } }, mk('x', { a: 1 }), neighbors)
  assert.equal(r.score, 1)
  assert.equal(r.reasons.length, 1)
})

test('une cause voisine donne un score partiel (affinité croisée)', () => {
  const r = scoreCandidate({ causes: { 'education-populaire': 1 } }, mk('x', { 'soutien-scolaire': 1 }), neighbors)
  assert.ok(r.score > 0 && r.score < 1)
  assert.equal(r.category, 'CROSSED')
})

test('catégorie DIRECT quand causes et score sont élevés', () => {
  const r = scoreCandidate({ causes: { a: 1 } }, mk('x', { a: 1 }), neighbors)
  assert.equal(r.category, 'DIRECT')
})

test('découverte : association discrète favorisée seulement si demandé', () => {
  const quiet = mk('quiet', { a: 1 }, 0.05)
  const known = mk('known', { a: 1 }, 0.95)
  const off = rank({ causes: { a: 1 } }, [quiet, known], neighbors)
  assert.equal(off[0].score, off[1].score)
  const on = rank({ causes: { a: 1 }, wantsDiscovery: true }, [known, quiet], neighbors)
  assert.equal(on[0].id, 'quiet')
})

test('proximité : plus proche = meilleur score', () => {
  const near = scoreCandidate({ causes: { a: 1 }, distanceKm: 2 }, mk('n', { a: 1 }), neighbors)
  const far = scoreCandidate({ causes: { a: 1 }, distanceKm: 40 }, mk('f', { a: 1 }), neighbors)
  assert.ok(near.score > far.score)
})

test('les raisons sont fournies pour expliquer le résultat', () => {
  const r = scoreCandidate({ causes: { a: 1 } }, mk('x', { a: 1 }), neighbors)
  assert.deepEqual(r.reasons[0].tags, ['a'])
})

test('une association discrète sans cause commune est classée « À découvrir »', () => {
  const r = scoreCandidate({ causes: { a: 1 }, wantsDiscovery: true }, mk('d', { b: 1 }, 0.05), neighbors)
  assert.ok(r.score > 0)
  assert.equal(r.category, 'DISCOVERY')
})

test('une association sans rien en commun n\'est pas proposée', () => {
  assert.deepEqual(rank({ causes: { a: 1 } }, [mk('k', { b: 1 }, 0.99)], neighbors), [])
})
