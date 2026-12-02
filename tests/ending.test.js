import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { deserializeState, MAX_AGE, setAge } from '../game/model.js'
import { lifeEnding } from '../game/ending.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })

test('fatal illness ends the life and writes one closing entry', () => {
  const state = setAge(createGame({ seed: 1, year: 755, roleId: 'potter' }), 20)
  state.character.health = 1
  const dead = choose(pending(state, 'potter-firing'), 'potter-firing', 'fire')

  assert.equal(dead.character.alive, false)
  assert.equal(dead.character.death.reason, 'illness')
  assert.equal(dead.pending, null)
  assert.equal(dead.journal.at(-1).eventId, 'life-end')
  assert.equal(dead.journal.filter(entry => entry.eventId === 'life-end').length, 1)

  const ending = lifeEnding(dead)
  assert.equal(ending.title, '伤病没有再起来')
  assert.ok(ending.facts.some(([key]) => key === '享年'))

  assert.deepEqual(eligibleEvents(dead), [])
  assert.equal(choose(dead, 'potter-firing', 'fire'), null)
  assert.equal(openNextEvent(dead).pending, null)

  const restored = deserializeState(JSON.stringify(dead))
  assert.equal(restored.character.alive, false)
  assert.equal(restored.character.death.reason, 'illness')
})

test('a life ends at the age limit and stops advancing', () => {
  const state = setAge(createGame({ seed: 2, year: 755 }), 20)
  const before = advance(state, 360 * (MAX_AGE - 21))
  assert.equal(before.character.age, MAX_AGE - 1)
  assert.equal(before.character.alive, true)

  const dead = advance(before, 360)
  assert.equal(dead.character.age, MAX_AGE)
  assert.equal(dead.character.alive, false)
  assert.equal(dead.character.death.reason, 'age')
  assert.equal(dead.character.death.year, 755 + (MAX_AGE - 20))

  const ending = lifeEnding(dead)
  assert.equal(ending.title, '寿终')
  assert.ok(ending.text.includes(`${MAX_AGE} 岁`))
  assert.equal(ending.facts.find(([key]) => key === '卒年')[1], `公元 ${755 + (MAX_AGE - 20)} 年 · 春`)

  const after = advance(dead, 360)
  assert.equal(after.clock.day, dead.clock.day)
  assert.equal(after.journal.length, dead.journal.length)
})

test('lifeEnding is only produced for a finished life', () => {
  const state = setAge(createGame({ seed: 3, year: 755 }), 20)
  assert.equal(lifeEnding(state), null)
})
