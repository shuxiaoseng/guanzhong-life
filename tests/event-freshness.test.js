import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, pickEvent } from '../game/engine.js'

const option = [{ id: 'go', title: '过一日', outcome: '日子过去。', effects: [] }]
const event = (id, family, weight = 5) => ({ id, family, title: id, text: '寻常一日。', options: option, weight, priority: 10 })
const state = () => {
  const s = createGame({ seed: 7, year: 750, roleId: 'farmer' })
  s.world.location = 'home'
  return s
}
const library = (...events) => ({ library: { events, roleProfiles: { farmer: { dailyEvents: events.map(item => item.id) } } } })

test('a recently seen daily event gives way to a fresh one', () => {
  const a = event('common-a', 'market')
  const b = event('common-b', 'weather')
  const s = state()
  s.journal = [{ eventId: 'common-a', title: 'a', outcome: 'a' }]
  assert.equal(pickEvent(s, library(a, b)).id, 'common-b')
})

test('a recent family gives way to a different family when possible', () => {
  const a = event('common-a', 'market')
  const b = event('common-b', 'weather')
  const prior = event('common-prior', 'market')
  const s = state()
  s.journal = [{ eventId: 'common-prior', title: 'prior', outcome: 'prior' }]
  assert.equal(pickEvent(s, library(a, b, prior)).id, 'common-b')
})

test('the only candidate is still offered instead of returning nothing', () => {
  const a = event('common-a', 'market')
  const s = state()
  s.journal = [{ eventId: 'common-a', title: 'a', outcome: 'a' }]
  assert.equal(pickEvent(s, library(a)).id, 'common-a')
})
