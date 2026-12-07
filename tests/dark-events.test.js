import test from 'node:test'
import assert from 'node:assert/strict'
import { events } from '../game/event-library.js'
import { advance, choose, createGame, openNextEvent } from '../game/engine.js'
import { setAge } from '../game/model.js'

function adult(roleId = 'farmer') {
  return setAge(createGame({ seed: 21, year: 755, roleId }), 20)
}

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })

test('a found grain sack offers honest, self-serving and selling choices', () => {
  const event = events.find(item => item.id === 'common-found-grain')
  assert.deepEqual(event.options.map(option => option.id), ['return', 'keep', 'sell'])
  const kept = choose(pending(adult(), 'common-found-grain'), 'common-found-grain', 'keep')
  assert.equal(kept.household.resources.food, 8)
  assert.equal(kept.character.reputation, 27)
  assert.ok(kept.character.traits.includes('took-found-grain'))
  assert.equal(kept.world.flags['kept-found-grain'], true)
  assert.equal(kept.scheduled[0].eventId, 'common-grain-rumor')
  const later = advance(kept, 5)
  assert.equal(openNextEvent(later).pending.eventId, 'common-grain-rumor')
})

test('shortchanging a neighbour creates a delayed illness scene', () => {
  const state = pending(adult(), 'common-neighbor-request')
  const shorted = choose(state, 'common-neighbor-request', 'short')
  assert.equal(shorted.world.flags['neighbor-shortchanged'], true)
  assert.equal(shorted.people.neighbor.trust, 58)
  assert.equal(shorted.scheduled[0].eventId, 'common-neighbor-ill')
  const later = advance(shorted, 4)
  const opened = openNextEvent(later)
  assert.equal(opened.pending.eventId, 'common-neighbor-ill')
  const covered = choose(opened, 'common-neighbor-ill', 'cover')
  assert.equal(covered.household.resources.money, 1)
  assert.equal(covered.people.neighbor.facts.suspected, true)
})

test('a potter can pass off shoddy goods and face the buyer later', () => {
  let state = adult('potter')
  state.objects.kiln.condition = 'firing'
  const cheated = choose(pending(state, 'potter-shoddy-order'), 'potter-shoddy-order', 'mix')
  assert.equal(cheated.household.resources.money, state.household.resources.money + 3)
  assert.equal(cheated.character.reputation, 27)
  assert.equal(cheated.people.merchant.trust, 30)
  assert.ok(cheated.character.traits.includes('passed-off-shoddy'))
  assert.equal(cheated.scheduled[0].eventId, 'potter-buyer-complaint')
  const later = advance(cheated, 5)
  const opened = openNextEvent(later)
  assert.equal(opened.pending.eventId, 'potter-buyer-complaint')
  const refunded = choose(opened, 'potter-buyer-complaint', 'refund')
  assert.equal(refunded.people.merchant.trust, 50)
  assert.equal(refunded.character.reputation, 29)
})
