import test from 'node:test'
import assert from 'node:assert/strict'
import { applyEffects, matches } from '../game/events.js'
import { checkDeath, choose, createGame, currentEvent, eligibleEvents } from '../game/engine.js'
import { createInitialState, migrateState, setAge } from '../game/model.js'
import { roleProfiles } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'

const adult = (roleId = 'farmer') => setAge(createGame({ seed: 51, year: 755, roleId }), 20)

test('new state starts free, without a record, and old saves get the same defaults', () => {
  const state = createInitialState({ seed: 1 })
  assert.equal(state.character.custody, 'free')
  assert.equal(state.character.custodyPlace, null)
  assert.equal(state.character.wanted, 0)
  assert.deepEqual(state.character.record, [])

  const old = createInitialState({ seed: 2 })
  delete old.character.custody
  delete old.character.custodyPlace
  delete old.character.wanted
  delete old.character.record
  const migrated = migrateState(old)
  assert.equal(migrated.character.custody, 'free')
  assert.equal(migrated.character.wanted, 0)
  assert.deepEqual(migrated.character.record, [])
})

test('custody, wanted, record, traits and reputation can all gate events', () => {
  let state = applyEffects(adult(), [
    { type: 'custody', value: 'prison', place: '县狱' },
    { type: 'wanted', delta: 2 },
    { type: 'record', id: 'wrongful-conviction' },
    { type: 'trait', id: 'hardened' },
  ])
  assert.equal(state.character.custody, 'prison')
  assert.equal(state.character.custodyPlace, '县狱')
  assert.equal(state.character.wanted, 2)
  assert.deepEqual(state.character.record, ['wrongful-conviction'])

  assert.ok(matches({ custody: 'prison' }, state))
  assert.ok(!matches({ custody: 'free' }, state))
  assert.ok(matches({ notCustody: 'free' }, state))
  assert.ok(matches({ minWanted: 1, maxWanted: 3 }, state))
  assert.ok(matches({ record: 'wrongful-conviction' }, state))
  assert.ok(!matches({ notRecord: 'wrongful-conviction' }, state))
  assert.ok(matches({ trait: 'hardened' }, state))
  assert.ok(!matches({ notTrait: 'hardened' }, state))
  assert.ok(matches({ minReputation: 30 }, state))
  assert.ok(!matches({ minReputation: 31 }, state))
  assert.ok(matches({ minStat: { force: 40, craft: 0 } }, state))

  state = applyEffects(state, [
    { type: 'custody', value: 'free' },
    { type: 'wanted', delta: -2 },
  ])
  assert.equal(state.character.custody, 'free')
  assert.equal(state.character.custodyPlace, null)
  assert.equal(state.character.wanted, 0)
})

test('normal work stops in custody and only tagged events appear', () => {
  const state = adult()
  const prison = { ...state, character: { ...state.character, custody: 'prison' } }
  assert.ok(eligibleEvents(prison).every(item => item.event.custody != null))
  assert.equal(currentEvent({ ...prison, pending: { eventId: 'farmer-sow', openedDay: 0 } }), null)
  assert.equal(choose({ ...prison, pending: { eventId: 'farmer-sow', openedDay: 0 } }, 'farmer-sow', 'millet'), null)

  const normalEvent = {
    id: 'test-normal', stages: ['young'], priority: 10, weight: 1,
    title: '寻常事', text: '寻常事', options: [{ id: 'go', title: '去', outcome: '去了' }],
  }
  const prisonEvent = {
    id: 'test-prison', custody: 'prison', stages: ['young'], priority: 10, weight: 1,
    title: '狱中事', text: '狱中事', options: [{ id: 'wait', title: '等', outcome: '等了' }],
  }
  const events = [normalEvent, prisonEvent]
  const library = {
    events,
    roleProfiles,
    getEvent: id => events.find(event => event.id === id) ?? null,
  }

  assert.deepEqual(eligibleEvents(state, { library }).map(item => item.event.id), ['test-normal'])
  assert.deepEqual(eligibleEvents(prison, { library }).map(item => item.event.id), ['test-prison'])
})

test('a life ended in custody records the case, wanted level and place', () => {
  const state = adult()
  state.character.custody = 'prison'
  state.character.custodyPlace = '县狱'
  state.character.wanted = 2
  state.character.record = ['wrongful-conviction']
  state.character.health = 0

  const dead = checkDeath(state)
  const ending = lifeEnding(dead)
  assert.equal(ending.title, '狱中病故')
  assert.equal(ending.facts.find(([key]) => key === '境况')[1], '在狱 · 县狱')
  assert.equal(ending.facts.find(([key]) => key === '通缉')[1], '2 级')
  assert.equal(ending.facts.find(([key]) => key === '案底')[1], '冤狱')
})
