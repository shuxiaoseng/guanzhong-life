import test from 'node:test'
import assert from 'node:assert/strict'
import { events, roleProfiles } from '../game/event-library.js'
import { availableOptions, resolveEvent, validateEvent } from '../game/events.js'
import { advance, advanceUntilEvent, choose, createGame, eligibleEvents, openNextEvent, pickEvent } from '../game/engine.js'
import { setAge } from '../game/model.js'

function adult(roleId) {
  return setAge(createGame({ seed: 11, year: 755, roleId }), 20)
}

test('all first-round event templates pass the event schema', () => {
  const errors = events.flatMap(validateEvent)
  assert.deepEqual(errors, [])
  assert.ok(events.some(event => event.id === 'farmer-irrigation'))
  assert.ok(events.some(event => event.id === 'potter-firing'))
  assert.equal(roleProfiles.farmer.tags.includes('farm'), true)
  assert.equal(roleProfiles.potter.tags.includes('potter'), true)
})

test('farmer and potter share rain but get different available actions', () => {
  const rain = events.find(event => event.id === 'common-rain')
  const farmer = adult('farmer')
  const potter = adult('potter')
  assert.equal(resolveEvent(rain, farmer).text, '雨下个不停。田里要开沟，收回来的粮也怕捂坏。')
  assert.equal(resolveEvent(rain, potter).text, '雨下个不停。泥坯难干，窑里的火也不能随便点。')
  assert.ok(availableOptions(rain, farmer).some(option => option.id === 'drain'))
  assert.ok(!availableOptions(rain, farmer).some(option => option.id === 'cover'))
  assert.ok(availableOptions(rain, potter).some(option => option.id === 'cover'))
  assert.ok(!availableOptions(rain, potter).some(option => option.id === 'drain'))
})

test('a choice can schedule a later event and the same seed is deterministic', () => {
  let state = adult('farmer')
  state.pending = { eventId: 'common-neighbor-request', openedDay: state.clock.day }
  const helped = choose(state, 'common-neighbor-request', 'help')
  assert.equal(helped.household.resources.food, state.household.resources.food - 1)
  assert.equal(helped.world.flags['neighbor-helped'], true)
  assert.equal(helped.scheduled[0].eventId, 'common-neighbor-thanks')
  assert.equal(helped.pending, null)
  const later = advance(helped, 4)
  const opened = openNextEvent(later)
  assert.equal(opened.pending.eventId, 'common-neighbor-thanks')

  const a = pickEvent(adult('farmer'))
  const b = pickEvent(adult('farmer'))
  assert.equal(a.id, b.id)
})

test('a role event creates a persistent object and a follow-up', () => {
  let state = adult('potter')
  state.pending = { eventId: 'potter-firing', openedDay: state.clock.day }
  const fired = choose(state, 'potter-firing', 'fire')
  assert.equal(fired.objects.kiln.condition, 'firing')
  assert.equal(fired.world.flags['potter-fired'], true)
  assert.equal(fired.scheduled[0].eventId, 'potter-order')
  const later = advance(fired, 5)
  const opened = openNextEvent(later)
  assert.equal(opened.pending.eventId, 'potter-order')
})

test('a pending state survives serialization and can still choose', () => {
  let state = adult('farmer')
  state.pending = { eventId: 'common-market-day', openedDay: state.clock.day }
  const text = JSON.stringify(state)
  const restored = JSON.parse(text)
  const chosen = choose(restored, 'common-market-day', 'stay')
  assert.ok(chosen)
  assert.equal(chosen.pending, null)
  assert.ok(chosen.journal.length === 1)
})

test('advancing across a year keeps age and stage in sync', async () => {
  const { advance } = await import('../game/engine.js')
  const { setAge, stageForAge } = await import('../game/model.js')
  const state = setAge(createGame({ seed: 5, year: 755, roleId: 'farmer' }), 16)
  const next = advance(state, 360)
  assert.equal(next.clock.year, 756)
  assert.equal(next.character.age, 17)
  assert.equal(next.character.stage, stageForAge(17).id)
})


test('advanceUntilEvent stops on a real pending event without skipping the choice', () => {
  const state = adult('farmer')
  const next = advanceUntilEvent(state)
  assert.ok(next.pending)
  assert.ok(next.clock.day >= 1)
  assert.equal(next.journal.length, state.journal.length)
})
