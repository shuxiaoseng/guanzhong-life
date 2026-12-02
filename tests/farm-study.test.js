import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'
import { lifeEnding } from '../game/ending.js'

const farmer = (seed = 1, age = 12) => setAge(createGame({ seed, year: 750, roleId: 'farmer' }), age)
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)
const has = (state, id) => eligibleEvents(state).some(item => item.event.id === id)

test('the farm study bridge only appears after the child has met study', () => {
  let state = farmer(301, 12)
  assert.equal(has(state, 'farmer-study-vs-field'), false)
  state.world.flags['study-window-seen'] = true
  assert.equal(has(state, 'farmer-study-vs-field'), true)

  const read = step(state, 'farmer-study-vs-field', 'read')
  assert.equal(read.world.flags['morning-reader'], true)
  const field = step(state, 'farmer-study-vs-field', 'field')
  assert.equal(field.world.flags['field-first'], true)
})

test('harvest can delay the exam without erasing the study line', () => {
  const state = farmer(302, 18)
  state.world.flags['path-study'] = true
  state.character.study.stage = 'classics'
  state.world.season = 'autumn'
  state.clock.season = 'autumn'
  assert.equal(has(state, 'farmer-exam-vs-harvest'), true)

  const deferred = step(state, 'farmer-exam-vs-harvest', 'harvest-first')
  assert.equal(deferred.world.flags['exam-deferred'], true)
  assert.equal(deferred.character.study.stage, 'classics')

  const exam = step(state, 'farmer-exam-vs-harvest', 'exam-first')
  assert.equal(exam.world.flags['exam-first'], true)
  assert.equal(exam.character.study.stage, 'classics')
})

test('dropping out schedules a farmer return scene that keeps the farm role', () => {
  let state = farmer(303, 16)
  state.world.flags['path-study'] = true
  state.character.study.stage = 'school'
  const dropped = step(state, 'study-classics', 'drop')
  assert.equal(dropped.character.study.stage, 'dropped')
  assert.ok(dropped.scheduled.some(item => item.eventId === 'farmer-return-from-study'))

  const returned = step(dropped, 'farmer-return-from-study', 'teach-village')
  assert.equal(returned.character.role, 'farmer')
  assert.equal(returned.character.study.stage, 'done')
  assert.equal(returned.world.flags['village-teacher'], true)
})

test('a farmer can send a child to school and the ending remembers it', () => {
  const state = farmer(304, 30)
  state.world.flags['child'] = true
  state.household.children = ['child']
  state.household.childBirthYear = state.clock.year - 6
  state.eventState.lastDay['common-child'] = state.clock.day - 6 * 360
  assert.equal(has(state, 'farmer-child-school'), true)
  const schooled = step(state, 'farmer-child-school', 'school')
  assert.equal(schooled.world.flags['child-schooled'], true)
  assert.equal(schooled.people.child.facts.schooled, true)

  schooled.character.alive = false
  schooled.character.death = { reason: 'age', year: 760, age: 70, place: state.world.place, season: 'winter' }
  assert.match(lifeEnding(schooled).text, /认得字/)
})
