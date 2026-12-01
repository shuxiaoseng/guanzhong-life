import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions, validateEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { roleProfile } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const teacher = (seed = 81) => {
  const state = setAge(createGame({ seed, year: 760, roleId: 'teacher', survival: false }), 35)
  state.character.role = 'teacher'
  return state
}
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

test('the teacher identity has its own repeatable events', () => {
  const profile = roleProfile('teacher')
  assert.ok(profile.dailyEvents.length >= 4)
  for (const id of profile.dailyEvents) {
    assert.ok(getEvent(id), id)
    assert.deepEqual(validateEvent(getEvent(id)), [])
  }
  const state = teacher()
  const ids = eligibleEvents(state).map(item => item.event.id)
  assert.ok(ids.some(id => id.startsWith('teacher-')))
})

test('a teacher can waive tuition or take grain instead', () => {
  const state = teacher()
  const options = availableOptions(getEvent('teacher-tuition'), state).map(option => option.id)
  assert.ok(options.includes('waive'))
  assert.ok(options.includes('grain'))
  const kind = step(state, 'teacher-tuition', 'waive')
  assert.equal(kind.world.flags['teacher-kind'], true)
})
