import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const adult = roleId => {
  const state = setAge(createGame({ seed: 91, year: 755, roleId }), 20)
  state.world.season = 'autumn'
  state.clock.season = 'autumn'
  return state
}
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

test('adult farmers and potters can start studying without the childhood story', () => {
  for (const roleId of ['farmer', 'potter']) {
    const state = adult(roleId)
    assert.ok(eligibleEvents(state).some(item => item.event.id === 'common-adult-study'))
    const studied = step(state, 'common-adult-study', 'night')
    assert.equal(studied.character.stats.learning, state.character.stats.learning + 5)
    assert.equal(studied.character.study.stage, 'curious')
  }
})

test('the final exam threshold is reachable by adult study', () => {
  const state = adult('potter')
  state.character.stats.learning = 70
  state.world.flags['exam-capital-registered'] = true
  const event = getEvent('common-exam-final-pass')
  assert.ok(availableOptions(event, state).length > 0)
})
