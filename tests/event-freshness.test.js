import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, pickEvent } from '../game/engine.js'
import { resolveEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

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


test('常常出现的夜读与歇工按次数轮换文案', () => {
  const base = setAge(createGame({ seed: 7, year: 739, roleId: 'farmer' }), 40)
  const withCount = (id, n) => ({ ...base, eventState: { ...base.eventState, counts: { [id]: n } } })
  const texts = [1, 2, 3].map(n => resolveEvent(getEvent('common-study'), withCount('common-study', n)).text)
  assert.equal(new Set(texts).size, 3)
  const outcomes = [1, 2, 3].map(n => resolveEvent(getEvent('common-study'), withCount('common-study', n)).options.find(option => option.id === 'study').outcome)
  assert.equal(new Set(outcomes).size, 3)
  const rests = [1, 2, 3].map(n => resolveEvent(getEvent('common-rest'), withCount('common-rest', n)).options.find(option => option.id === 'rest').outcome)
  assert.equal(new Set(rests).size, 3)
  for (const id of [
    'common-exam-notice', 'common-settle-old-debt', 'farmer-winter-work', 'common-war-shortage',
    'farmer-sow', 'farmer-irrigation', 'farmer-harvest',
    'potter-wedge', 'potter-form', 'potter-firing', 'potter-order', 'potter-clay', 'potter-kiln-repair', 'potter-fuel',
  ]) {
    const variants = [1, 2, 3].map(n => resolveEvent(getEvent(id), withCount(id, n)).text)
    assert.equal(new Set(variants).size, 3, `${id} should rotate three texts`)
  }
})
