import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const adult = (seed = 121) => setAge(createGame({ seed, year: 755, roleId: 'farmer' }), 25)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

test('the market toll introduces 王五 and 周老六', () => {
  let state = step(adult(121), 'wrongful-market-toll', 'pay')
  assert.equal(state.household.resources.money, 3)
  assert.equal(state.world.flags['wrongful-toll-seen'], true)
  assert.equal(state.people.clerk.name, '王五')
  assert.equal(state.people.clerk.role, '差役')
  assert.equal(state.people.clerk.facts.paidToll, true)
  assert.equal(state.people.neighbor.name, '周老六')
  assert.ok(state.scheduled.some(item => item.eventId === 'wrongful-warehouse-favor'))
})

test('speaking up earns a witness but makes 王五 hostile', () => {
  const state = step(adult(122), 'wrongful-market-toll', 'speak')
  assert.equal(state.people.clerk.facts.grudge, true)
  assert.equal(state.people.neighbor.facts.helped, true)
  assert.equal(state.people.neighbor.trust, 60)
  assert.ok(state.scheduled.some(item => item.eventId === 'wrongful-warehouse-favor'))
})

test('walking away closes the thick arc and leaves the thin event available', () => {
  const state = adult(123)
  state.world.location = 'market'
  const left = step(state, 'wrongful-market-toll', 'leave')
  assert.equal(left.world.flags['wrongful-toll-missed'], true)
  assert.equal(left.scheduled.some(item => item.eventId === 'wrongful-warehouse-favor'), false)
  left.world.location = 'market'
  assert.ok(!eligibleEvents(left).some(item => item.event.id === 'market-toll-entry'))
  assert.ok(eligibleEvents(left).some(item => item.event.id === 'common-official-property'))
})

test('the warehouse favor creates a receipt and a date line', () => {
  let state = step(adult(124), 'wrongful-market-toll', 'pay')
  state = step(state, 'wrongful-warehouse-favor', 'accept')
  assert.equal(state.objects.receipt.kind, 'document')
  assert.equal(state.people.shopkeeper.name, '赵三')
  assert.equal(state.people.shopkeeper.facts.trusted, true)
  assert.ok(state.scheduled.some(item => item.eventId === 'wrongful-broken-box'))
})

test('receipt plus witness gets a clean exit with no record', () => {
  let state = step(adult(125), 'wrongful-market-toll', 'speak')
  state = step(state, 'wrongful-warehouse-favor', 'ask')
  state = step(state, 'wrongful-broken-box', 'both')
  assert.equal(state.world.flags['wrongful-evidence-both'], true)
  assert.equal(state.world.flags['official-case'], true)

  state = step(state, 'common-magistrate-hearing', 'clear-both')
  assert.equal(state.world.flags['wrongful-cleared'], true)
  assert.equal(state.people.scribe.name, '李书吏')
  assert.deepEqual(state.character.record, [])
  assert.ok(state.scheduled.some(item => item.eventId === 'wrongful-after-clear'))

  state = step(state, 'wrongful-after-clear', 'home')
  assert.equal(state.world.flags['returned-home'], true)
  assert.deepEqual(state.character.record, [])
})

test('refusing the favor leaves the case with no receipt', () => {
  let state = step(adult(126), 'wrongful-market-toll', 'pay')
  state = step(state, 'wrongful-warehouse-favor', 'refuse')
  assert.equal(state.objects.receipt, undefined)
  assert.equal(state.world.flags['wrongful-favor-refused'], true)

  const options = availableOptions(getEvent('wrongful-broken-box'), state).map(option => option.id)
  assert.ok(!options.includes('receipt'))
  assert.ok(!options.includes('both'))
  assert.ok(options.includes('argue'))
  assert.ok(options.includes('pay'))
})

test('one piece of evidence gets a partial clean exit, but costs a little', () => {
  let state = step(adult(127), 'wrongful-market-toll', 'speak')
  state = step(state, 'wrongful-warehouse-favor', 'refuse')
  state = step(state, 'wrongful-broken-box', 'witness')
  assert.equal(state.world.flags['wrongful-evidence-witness'], true)
  assert.deepEqual(state.character.record, [])

  const before = state.household.resources.money
  state = step(state, 'common-magistrate-hearing', 'clear-partial')
  assert.equal(state.world.flags['wrongful-cleared-partial'], true)
  assert.equal(state.household.resources.money, before - 1)
  assert.deepEqual(state.character.record, [])
  assert.ok(state.scheduled.some(item => item.eventId === 'wrongful-after-clear'))
})

test('paying or fleeing at the broken box ends the arc without a hearing', () => {
  const paid = step(adult(128), 'wrongful-market-toll', 'speak')
  const paidAfter = step(paid, 'wrongful-broken-box', 'pay')
  assert.equal(paidAfter.world.flags['wrongful-paid'], true)
  assert.equal(paidAfter.scheduled.some(item => item.eventId === 'common-magistrate-hearing'), false)

  const fled = step(adult(129), 'wrongful-market-toll', 'speak')
  const fledAfter = step(fled, 'wrongful-broken-box', 'flee')
  assert.equal(fledAfter.character.custody, 'escape')
  assert.equal(fledAfter.character.wanted, 1)
  assert.ok(fledAfter.scheduled.some(item => item.eventId === 'outlaw-road'))
})

test('the thick arc hides the thin official-property entries', () => {
  const state = step(adult(130), 'wrongful-market-toll', 'pay')
  assert.ok(!eligibleEvents(state).some(item => item.event.id === 'common-official-property'))
  const options = availableOptions(getEvent('common-market-day'), state).map(option => option.id)
  assert.ok(!options.includes('watch-goods'))
  assert.ok(!options.includes('county-errand'))
  assert.ok(!options.includes('stay-toll'))
})


test('the five acts can be reached through the real schedule', () => {
  let state = adult(131)
  state.world.location = 'market'
  state = step(state, 'market-toll-entry', 'stay')
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'wrongful-market-toll')

  state = step(state, 'wrongful-market-toll', 'speak')
  state = advance(state, 40)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'wrongful-warehouse-favor')

  state = step(state, 'wrongful-warehouse-favor', 'ask')
  state = advance(state, 50)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'wrongful-broken-box')

  state = step(state, 'wrongful-broken-box', 'both')
  state = advance(state, 2)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'common-magistrate-hearing')

  state = step(state, 'common-magistrate-hearing', 'clear-both')
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'wrongful-after-clear')
})

test('speaking up makes the shopkeeper cautious, but asks for the seal date', () => {
  let state = step(adult(132), 'wrongful-market-toll', 'speak')
  let options = availableOptions(getEvent('wrongful-warehouse-favor'), state).map(option => option.id)
  assert.ok(!options.includes('accept'))
  assert.ok(options.includes('ask'))

  state = step(state, 'wrongful-warehouse-favor', 'ask')
  assert.equal(state.world.flags['wrongful-knows-seal'], true)
  options = availableOptions(getEvent('wrongful-broken-box'), state).map(option => option.id)
  assert.ok(options.includes('seal'))
  assert.ok(options.includes('receipt'))
})

test('the seal date is its own evidence path to a clean exit', () => {
  let state = step(adult(133), 'wrongful-market-toll', 'speak')
  state = step(state, 'wrongful-warehouse-favor', 'ask')
  state = step(state, 'wrongful-broken-box', 'seal')
  assert.equal(state.world.flags['wrongful-evidence-seal'], true)
  assert.equal(state.world.flags['official-case'], true)

  const options = availableOptions(getEvent('common-magistrate-hearing'), state).map(option => option.id)
  assert.ok(options.includes('clear-seal'))
  state = step(state, 'common-magistrate-hearing', 'clear-seal')
  assert.equal(state.world.flags['wrongful-cleared'], true)
  assert.deepEqual(state.character.record, [])
  assert.ok(state.scheduled.some(item => item.eventId === 'wrongful-after-clear'))
})
