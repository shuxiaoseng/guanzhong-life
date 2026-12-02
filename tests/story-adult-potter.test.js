import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, openNextEvent } from '../game/engine.js'
import { MAX_AGE, setAge } from '../game/model.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'

const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

function walk(make) {
  let state = make()
  const seen = []
  for (let guard = 0; guard < 240 && !state.story.done; guard++) {
    state = openNextEvent(state)
    if (!state.pending) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    const event = getEvent(state.pending.eventId)
    seen.push(event.id)
    const options = availableOptions(event, state)
    assert.ok(options.length, `${event.id} has no options`)
    state = choose(state, event.id, options[0].id)
  }
  return { state, seen }
}

test('an adult start gets a short story instead of the random pool', () => {
  const { state, seen } = walk(() => setAge(createGame({ seed: 71, year: 755, roleId: 'farmer', story: 'adult' }), 16))
  assert.equal(seen[0], 'story-adult-start')
  assert.ok(seen.includes('story-adult-year'))
  assert.ok(seen.includes('story-adult-crossroads'))
  assert.ok(seen.includes('story-adult-end'))
  assert.equal(state.story.done, true)
})

test('a potter gets a short kiln story from birth to old age', () => {
  const { state, seen } = walk(() => createGame({ seed: 72, year: 739, roleId: 'potter', story: 'potter' }))
  assert.equal(seen[0], 'story-potter-birth')
  assert.ok(seen.includes('story-potter-child'))
  assert.ok(seen.includes('story-potter-teen'))
  assert.ok(seen.includes('story-potter-adult'))
  assert.ok(seen.includes('story-potter-old'))
  assert.equal(state.story.done, true)
})

test('the potter story has a real middle and old-age choice', () => {
  let state = createGame({ seed: 73, year: 739, roleId: 'potter', story: 'potter' })
  state = step(state, 'story-potter-adult', 'apprentice')
  assert.equal(state.world.flags['potter-apprentice'], true)
  const old = step(state, 'story-potter-old', 'hand')
  assert.equal(old.world.flags['potter-story-handed'], true)
  assert.equal(old.story.done, true)
})
