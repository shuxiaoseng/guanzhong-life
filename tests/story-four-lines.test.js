import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

function walk(line, seed) {
  let state = createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer' })
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-farmer-birth')
  state = step(state, 'story-farmer-birth', 'remember')

  state = setAge(state, 5)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-farmer-child')
  state = step(state, 'story-farmer-child', line)
  assert.equal(state.story.line, line)

  const visited = []
  for (let guard = 0; guard < 300 && !state.story.done; guard += 1) {
    if (state.pending) return { state, visited, error: `left pending ${state.pending.eventId}` }
    state = openNextEvent(state)
    if (!state.pending) {
      state = advance(state, 360)
      continue
    }
    const event = getEvent(state.pending.eventId)
    visited.push(event.id)
    const options = availableOptions(event, state)
    assert.ok(options.length, `${line}: no options at ${event.id} age ${state.character.age}`)
    state = choose(state, event.id, options[0].id)
  }
  return { state, visited }
}

for (const line of ['water', 'ox', 'grain', 'study']) {
  test(`the ${line} storyline walks from birth to its old-age close`, () => {
    const { state, visited } = walk(line, 501)
    assert.equal(state.story.done, true)
    assert.equal(state.story.scene, null)
    assert.ok(visited.length >= 6, `${line} only visited ${visited.length}`)
    const storyVisited = visited.filter(id => id.startsWith('story-'))
    assert.equal(state.story.history.length, storyVisited.length + 2)
    assert.ok(state.journal.length >= storyVisited.length)
  })
}
