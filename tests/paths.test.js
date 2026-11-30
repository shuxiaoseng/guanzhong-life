import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const teen = (seed = 111) => setAge(createGame({ seed, year: 755, roleId: 'farmer' }), 14)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

test('the crossroads appears at fourteen and closes after a path is chosen', () => {
  const state = teen()
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'common-life-crossroads'))
  const chosen = step(state, 'common-life-crossroads', 'stay')
  assert.equal(chosen.world.flags['path-chosen'], true)
  assert.equal(chosen.world.flags['path-stay'], true)
  assert.ok(!eligibleEvents(chosen).some(item => item.event.id === 'common-life-crossroads'))
})

test('the study path charges money and leads to a school entry', () => {
  let state = step(teen(112), 'common-life-crossroads', 'study')
  assert.equal(state.household.resources.money, 4)
  assert.equal(state.world.flags['path-study'], true)
  assert.ok(state.scheduled.some(item => item.eventId === 'study-school'))

  state = step(state, 'study-school', 'pay')
  assert.equal(state.character.stats.learning, 28)
  assert.equal(state.character.study.stage, 'school')
  assert.equal(state.world.flags['study-schooled'], true)
  assert.equal(state.household.resources.money, 2)
})

test('the county path can lead to the official-property case', () => {
  let state = step(teen(113), 'common-life-crossroads', 'county')
  assert.equal(state.world.flags['path-county'], true)
  assert.ok(state.scheduled.some(item => item.eventId === 'common-county-trip'))

  state = step(state, 'common-county-trip', 'delivery')
  assert.equal(state.household.resources.money, 5)
  assert.ok(state.scheduled.some(item => item.eventId === 'common-official-property'))
})

test('the county path can lead to the false-accusation case', () => {
  let state = step(teen(114), 'common-life-crossroads', 'county')
  state = step(state, 'common-county-trip', 'watch')
  assert.equal(state.world.flags['official-case'], true)
  assert.equal(state.world.flags.framed, true)
  assert.ok(state.scheduled.some(item => item.eventId === 'common-false-accusation'))
  const options = availableOptions(getEvent('common-false-accusation'), state).map(option => option.id)
  assert.ok(options.includes('resist'))
})
