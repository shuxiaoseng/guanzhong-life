import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

test('an adult potter can reach the final exam and enter office', () => {
  const state = setAge(createGame({ seed: 95, year: 760, roleId: 'potter' }), 30)
  state.character.stats.learning = 70
  state.character.exam = { track: 'mingjing', stage: 'passed', attempts: 1, result: 'pass' }
  state.world.flags['exam-passed'] = true
  state.world.flags['office-seeking'] = true
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'common-office-entry'))
  const entered = step(state, 'common-office-entry', 'take')
  assert.equal(entered.character.role, 'official')
  assert.equal(entered.character.office.status, 'serving')
})

test('a teacher has real daily events after transferring', () => {
  const state = setAge(createGame({ seed: 96, year: 760, roleId: 'teacher' }), 35)
  const ids = eligibleEvents(state).map(item => item.event.id)
  assert.ok(ids.some(id => id.startsWith('teacher-')))
})
