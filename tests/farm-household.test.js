import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, eligibleEvents, choose, advance, openNextEvent } from '../game/engine.js'
import { MAX_AGE, setAge } from '../game/model.js'
import { getEvent } from '../game/content/index.js'
import { availableOptions } from '../game/events.js'
import { lifeEnding } from '../game/ending.js'

const farmer = (seed = 1) => setAge(createGame({ year: 750, seed }), 28)
const has = (s, id) => eligibleEvents(s).some(item => item.event.id === id)
const options = (s, id) => availableOptions(getEvent(id), s).map(item => item.id)
const act = (s, id, choice) => choose({ ...s, pending: { eventId: id } }, id, choice)

test('two sales decisions produce different county contacts and old-age choices', () => {
  let s = farmer()
  assert.ok(!has(s, 'farmer-cart-work'))
  s = act(s, 'farmer-storage', 'sell')
  assert.ok(has(s, 'farmer-cart-work'))
  const road = act(s, 'farmer-cart-work', 'carry')
  const field = act(s, 'farmer-cart-work', 'field')
  assert.ok(!options(field, 'farmer-elder-handover').includes('county-friend'))
  assert.ok(options(road, 'farmer-elder-handover').includes('county-friend'))
  const end = advance(act(setAge(road, MAX_AGE - 1), 'farmer-elder-handover', 'county-friend'), 360)
  assert.match(lifeEnding(end).text, /捎你的车/)
})

test('child grows up before the shared supper and the adult cart return', () => {
  let s = act(farmer(), 'common-child', 'care')
  s.eventState.lastDay['common-child'] = 0
  s.world.season = 'autumn'
  assert.ok(!has(s, 'farmer-child-supper'))
  s = advance(s, 7 * 360 + 180)
  assert.ok(has(s, 'farmer-child-supper'))
  const seed = act(s, 'farmer-child-supper', 'seed')
  assert.ok(has(advance(seed, 180), 'farmer-child-row'))
  assert.ok(!options(s, 'farmer-child-supper').includes('cart'))
  s.world.flags['county-cart-contact'] = true
  const road = act(s, 'farmer-child-supper', 'cart')
  assert.ok(!options(road, 'farmer-elder-handover').includes('cart-child'))
  assert.ok(options(advance(road, 12 * 360), 'farmer-elder-handover').includes('cart-child'))
})

test('the recruit encounter varies by household and has a narrow historical window', () => {
  const exposure = new Set()
  for (let seed = 1; seed <= 24; seed++) {
    const s = farmer(seed)
    s.world.location = 'market'
    s.clock.year = 755
    s.clock.month = 11
    assert.ok(!has(s, 'farmer-capital-recruit'))
    s.world.flags['county-cart-contact'] = true
    exposure.add(has(s, 'farmer-capital-recruit'))
    assert.equal(has(s, 'farmer-capital-recruit'), has(JSON.parse(JSON.stringify(s)), 'farmer-capital-recruit'))
    s.clock.year = 790
    assert.ok(!has(s, 'farmer-capital-recruit'))
    s.world.location = 'home'
    assert.ok(!has(s, 'farmer-service-field'))
  }
  assert.equal(exposure.size, 2)
})

test('the granary door can reserve seed or lend grain, and the loan returns', () => {
  let state = act(farmer(), 'farmer-storage', 'seed-first')
  assert.equal(state.world.flags['seed-reserved'], true)
  assert.equal(state.household.resources.seed > 0, true)

  let lentState = farmer()
  lentState.world.season = 'autumn'
  lentState.clock.season = 'autumn'
  let lent = act(lentState, 'farmer-storage', 'lend')
  assert.equal(lent.world.flags['lent-harvest'], true)
  assert.ok(lent.scheduled.some(item => item.eventId === 'farmer-grain-return'))

  const returned = advance(lent, 181)
  const due = openNextEvent(returned)
  assert.equal(due.pending.eventId, 'farmer-grain-return')
  const opened = { ...due }
  const forgiven = act(opened, 'farmer-grain-return', 'forgive')
  assert.equal(forgiven.world.flags['grain-forgiven'], true)
  assert.match(lifeEnding(advance(setAge(forgiven, MAX_AGE - 1), 360)).text, /半袋粮|春耕|种粮/)
})
