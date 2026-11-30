import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceClock, createInitialState, deserializeState, migrateState, relationshipRoster, SCHEMA_VERSION, serializeState, setAge, stageForAge, validateState } from '../game/model.js'
import { applyEffects } from '../game/events.js'

test('initial state keeps registration and legal status separate', () => {
  const state = createInitialState({ seed: 7, year: 755, place: '关中', legalStatus: '良人' })
  assert.equal(state.schemaVersion, SCHEMA_VERSION)
  assert.equal(state.character.age, 0)
  assert.equal(state.character.stage, 'infant')
  assert.equal(state.household.registration.householdId, 'h-father')
  assert.equal(state.household.registration.status, 'registered')
  assert.equal(state.household.registration.basis, 'father-household-game-default')
  assert.equal(state.household.legalStatus, '良人')
  assert.deepEqual(validateState(state), [])
})

test('old saves get an alive flag and keep their role after the id migration', () => {
  const state = createInitialState({ seed: 4 })
  delete state.character.alive
  delete state.character.death
  state.character.role = '低阶文官'
  const migrated = migrateState(state)
  assert.equal(migrated.character.alive, true)
  assert.equal(migrated.character.death, null)
  assert.equal(migrated.character.role, 'official')
})

test('save text round-trips the complete state', () => {
  const state = setAge(createInitialState({ seed: 9, year: 755 }), 18)
  state.objects.kiln = { id: 'kiln', kind: 'kiln', condition: 'new', tags: ['potter'] }
  state.obligations.order = { id: 'order', kind: 'order', status: 'open', amount: 3 }
  const restored = deserializeState(serializeState(state))
  assert.equal(restored.character.age, 18)
  assert.equal(restored.character.role, 'farmer')
  assert.equal(restored.objects.kiln.condition, 'new')
  assert.equal(restored.obligations.order.amount, 3)
})

test('six stages are derived from age and clock advances the year', () => {
  assert.equal(stageForAge(0).id, 'infant')
  assert.equal(stageForAge(4).id, 'child')
  assert.equal(stageForAge(10).id, 'youth')
  assert.equal(stageForAge(20).id, 'young')
  assert.equal(stageForAge(40).id, 'middle')
  assert.equal(stageForAge(70).id, 'elder')
  const next = advanceClock({ day: 0, year: 755, month: 1, dayOfMonth: 1, season: 'spring' }, 60)
  assert.equal(next.year, 755)
  assert.equal(next.month, 3)
  assert.equal(next.day, 60)
})

test('invalid save reports field problems instead of silently loading', () => {
  assert.throws(() => deserializeState('{"schemaVersion":1}'))
  assert.ok(validateState({}).length > 0)
})

test('relationships stay a short known roster inside the ties attribute', () => {
  const state = createInitialState({ seed: 3, year: 755 })
  assert.equal(state.character.energy, 100)
  assert.equal(state.character.reputation, 30)
  assert.equal(state.character.stats.craft, 0)
  assert.deepEqual(relationshipRoster(state).map(person => person.id), ['father', 'mother'])
  const withNeighbor = applyEffects(state, [{ type: 'person', id: 'neighbor', value: { trust: 55, facts: { helped: true } } }])
  assert.deepEqual(relationshipRoster(withNeighbor).map(person => person.id), ['father', 'mother', 'neighbor'])
  assert.equal(withNeighbor.people.neighbor.known, true)
})

test('older saves receive the new household/character fields instead of failing', () => {
  const state = createInitialState({ seed: 4, year: 755 })
  delete state.character.energy
  delete state.character.reputation
  delete state.character.stats.craft
  delete state.household.partnerId
  delete state.household.children
  const restored = deserializeState(JSON.stringify(state))
  assert.equal(restored.character.energy, 100)
  assert.equal(restored.character.reputation, 30)
  assert.equal(restored.character.stats.craft, 0)
  assert.equal(restored.household.partnerId, null)
  assert.deepEqual(restored.household.children, [])
})
