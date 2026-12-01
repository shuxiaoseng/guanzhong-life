import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const adult = (seed = 161) => setAge(createGame({ seed, year: 755, roleId: 'farmer' }), 20)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

test('the market entry moves the character from home to market', () => {
  const state = adult(161)
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'common-go-market'))
  const market = step(state, 'common-go-market', 'go')
  assert.equal(market.world.location, 'market')
  assert.ok(!eligibleEvents(market).some(item => item.event.id === 'common-go-market'))
  assert.ok(eligibleEvents(market).some(item => item.event.id === 'common-market-day'))
  const opened = openNextEvent(market)
  assert.equal(opened.pending.eventId, 'common-market-day')
})

test('market-day can return home or go through the county gate placeholder', () => {
  let state = adult(162)
  state.world.location = 'market'
  const home = step(state, 'common-market-day', 'home-exit')
  assert.equal(home.world.location, 'home')

  const county = step(state, 'common-market-day', 'county-exit')
  assert.equal(county.world.location, 'county-gate')
  const gate = openNextEvent(county)
  assert.equal(gate.pending.eventId, 'market-county-gate')
  const back = step(gate, 'market-county-gate', 'home')
  assert.equal(back.world.location, 'home')
})

test('record and money change which market scene is available', () => {
  const state = adult(163)
  state.world.location = 'market'
  const ids = eligibleEvents(state).map(item => item.event.id)
  assert.ok(ids.includes('common-market-day'))
  assert.ok(!ids.includes('common-record-bad-deal'))

  const marked = { ...state, character: { ...state.character, record: ['wrongful-conviction'] } }
  assert.ok(eligibleEvents(marked).some(item => item.event.id === 'common-record-bad-deal'))

  const funded = { ...state, household: { ...state.household, resources: { ...state.household.resources, money: 7 } } }
  assert.ok(eligibleEvents(funded).some(item => item.event.id === 'common-market-contract'))
})

test('the rain scene is a market fallback that can send the player home', () => {
  const state = setAge(adult(164), 12)
  state.world.location = 'market'
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'market-rain'))
  const home = step(state, 'market-rain', 'home')
  assert.equal(home.world.location, 'home')
  const waited = step(state, 'market-rain', 'wait')
  assert.equal(waited.world.location, 'home')
  assert.equal(waited.pending, null)
})

test('market-only events do not appear at home', () => {
  const state = adult(165)
  const ids = eligibleEvents(state).map(item => item.event.id)
  assert.ok(!ids.includes('common-market-day'))
  assert.ok(!ids.includes('common-official-property'))
  assert.ok(!ids.includes('market-rain'))
})

test('ordinary visits in an old save do not consume the adult closing scene', () => {
  const teen = setAge(adult(), 16)
  teen.eventState.counts['common-go-market'] = 30
  teen.eventState.counts['common-market-day'] = 4
  assert.ok(eligibleEvents(teen).some(item => item.event.id === 'common-go-market'))
  teen.world.location = 'market'
  assert.equal(openNextEvent(teen).pending.eventId, 'common-market-day')
  assert.ok(!eligibleEvents(teen).some(item => item.event.id === 'market-toll-entry'))
  const grown = setAge(teen, 18)
  assert.ok(eligibleEvents(grown).some(item => item.event.id === 'market-toll-entry'))
  const left = step(grown, 'market-toll-entry', 'leave')
  assert.equal(left.world.location, 'home')
  assert.equal(left.world.flags['wrongful-toll-missed'], true)
  left.world.location = 'market'
  assert.ok(!eligibleEvents(left).some(item => item.event.id === 'market-toll-entry'))
})

test('market shopping, scheduled stories and rain are picked in context', () => {
  const state = adult()
  state.character.record = ['wrongful-conviction']
  assert.ok(!eligibleEvents(state).some(item => item.event.id === 'common-record-bad-deal'))
  state.world.location = 'market'
  assert.equal(openNextEvent(state).pending.eventId, 'common-record-bad-deal')
  state.world.flags['neighbor-helped'] = true
  state.scheduled.push({ eventId: 'common-neighbor-thanks', dueDay: 0 })
  assert.equal(openNextEvent(state).pending.eventId, 'common-neighbor-thanks')
  const child = setAge(state, 10)
  child.scheduled = []
  child.eventState.counts['market-rain'] = 20
  const rain = openNextEvent(child)
  assert.equal(rain.pending.eventId, 'market-rain')
  const waited = choose(rain, 'market-rain', 'wait')
  assert.equal(waited.pending, null)
  assert.equal(waited.world.location, 'home')
})

test('an existing official case blocks both new case openings at the market', () => {
  const state = adult()
  state.world.location = 'market'
  state.world.flags['official-case'] = true
  const ids = eligibleEvents(state).map(item => item.event.id)
  assert.ok(!ids.includes('common-official-property'))
  assert.ok(!ids.includes('market-toll-entry'))
})
