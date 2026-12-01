import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const live = (overrides = {}) => {
  const state = setAge(createGame({ seed: 71, year: 750, roleId: overrides.role ?? 'farmer', survival: true }), 40)
  Object.assign(state.household.resources, overrides.resources ?? {})
  if (overrides.health != null) state.character.health = overrides.health
  return state
}

test('a year now consumes food and pays tax', () => {
  const state = live({ resources: { food: 5, money: 3, debt: 0 } })
  const next = advance(state, 360)
  assert.ok(next.world.lastSettlement)
  assert.ok(next.household.resources.food < 5 || next.household.resources.money < 3)
  assert.equal(next.world.lastSettlement.year, 751)
})

test('an empty household can starve and die before seventy', () => {
  const state = live({ role: 'potter', resources: { food: 0, money: 0, debt: 0 }, health: 1 })
  const next = advance(state, 360)
  assert.equal(next.character.alive, false)
  assert.equal(next.character.death.reason, 'illness')
})

test('unpaid tax becomes debt and costs health', () => {
  const state = live({ resources: { food: 5, money: 0, debt: 0 }, health: 50 })
  const next = advance(state, 360)
  assert.ok(next.household.resources.debt >= 1)
  assert.ok(next.character.health < 50)
})

test('survival off leaves the old test economy untouched', () => {
  const state = setAge(createGame({ seed: 72, year: 750, roleId: 'farmer' }), 40)
  state.household.resources.food = 0
  state.household.resources.money = 0
  const next = advance(state, 360)
  assert.equal(next.character.health, state.character.health)
  assert.equal(next.household.resources.debt, 0)
})

test('six ordinary farmer lives do not all end at seventy', () => {
  const endings = []
  for (let seed = 1; seed <= 6; seed++) {
    let state = createGame({ seed, year: 739, roleId: 'farmer', survival: true })
    for (let guard = 0; guard < 700 && state.character.alive; guard++) {
      state = openNextEvent(state)
      if (!state.pending) {
        state = advance(state, 360)
        continue
      }
      const event = getEvent(state.pending.eventId)
      const options = availableOptions(event, state)
      if (!options.length) {
        state = advance(state, 360)
        continue
      }
      state = choose(state, event.id, options[0].id)
    }
    endings.push(state.character.alive ? 'alive' : state.character.death.reason)
  }
  assert.ok(endings.some(reason => reason === 'illness'))
})
