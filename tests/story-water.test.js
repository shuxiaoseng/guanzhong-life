import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const storyGame = (seed = 401) => {
  const state = createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer' })
  state.story.interrupts = ['story-war-755','story-tax-780','story-jingyuan-783','story-locust-784','story-drought-790','story-flood-792','story-family-marriage','story-family-child']
  return openNextEvent(state)
}
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

test('a farmer story starts at birth, not in the general event pool', () => {
  const born = storyGame()
  assert.equal(born.pending.eventId, 'story-farmer-birth')
  assert.equal(born.story.line, null)
  assert.equal(born.story.scene, 'story-farmer-birth')

  const normal = createGame({ seed: 402, year: 750, roleId: 'farmer' })
  assert.equal(normal.story.scene, null)
  assert.ok(!eligibleEvents(normal).some(item => item.event.id.startsWith('story-water-')))
})

test('the water line carries choices forward into the ox and harvest scenes', () => {
  let state = step(storyGame(403), 'story-farmer-birth', 'remember')
  assert.equal(state.story.scene, 'story-farmer-child')

  state = setAge(state, 6)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-farmer-child')
  state = step(state, 'story-farmer-child', 'water')
  assert.equal(state.story.line, 'water')
  assert.equal(state.story.scene, 'story-water-child')

  state = setAge(state, 6)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-child')
  state = step(state, 'story-water-child', 'water')
  assert.equal(state.story.history.length, 3)

  state = setAge(state, 12)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-sick')
  state = step(state, 'story-water-sick', 'neighbor')

  state = setAge(state, 13)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-neighbor')
  state = step(state, 'story-water-neighbor', 'owe')
  assert.equal(state.world.flags['neighbor-water-debt'], true)

  state = setAge(state, 16)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-ox')
  const options = availableOptions(getEvent('story-water-ox'), state).map(option => option.id)
  assert.ok(options.includes('borrow'))
  state = step(state, 'story-water-ox', 'borrow')

  state = setAge(state, 19)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-harvest')
  state = step(state, 'story-water-harvest', 'return')
  assert.equal(state.pending, null)

  state = setAge(state, 22)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-end')
  state = step(state, 'story-water-end', 'stay')
  assert.equal(state.story.scene, 'story-water-middle')

  state = setAge(state, 30)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-middle')
  state = step(state, 'story-water-middle', 'repair')
  assert.equal(state.story.scene, 'story-water-rights')
  state = setAge(state, 38)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-rights')
  state = step(state, 'story-water-rights', 'block')
  assert.equal(state.world.flags['water-blocked'], true)
  assert.equal(state.story.scene, 'story-water-dry')
  state = setAge(state, 42)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-dry')
  state = step(state, 'story-water-dry', 'guard')
  assert.equal(state.world.flags['water-dry-guard'], true)
  state = setAge(state, 55)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-old')
  state.household.children = ['child']
  state = step(state, 'story-water-old', 'hand')
  assert.equal(state.story.done, true)
  assert.equal(state.story.scene, null)
  assert.equal(state.world.flags['water-line-handed'], true)
  assert.match(state.journal.map(entry => entry.outcome).join(' '), /渠口/)
})

test('a different water choice produces a different next scene and different ox options', () => {
  let state = step(storyGame(404), 'story-farmer-birth', 'remember')
  state = setAge(state, 6)
  state = openNextEvent(state)
  state = step(state, 'story-farmer-child', 'water')
  state = setAge(state, 6)
  state = openNextEvent(state)
  state = step(state, 'story-water-child', 'water')
  state = setAge(state, 12)
  state = openNextEvent(state)
  state = step(state, 'story-water-sick', 'night')
  state = setAge(state, 13)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-water-night')
  state = step(state, 'story-water-night', 'endure')

  state = setAge(state, 16)
  state = openNextEvent(state)
  const options = availableOptions(getEvent('story-water-ox'), state).map(option => option.id)
  assert.ok(!options.includes('borrow'), 'no neighbor debt, no borrowed ox')
  assert.ok(options.includes('self'))
})
