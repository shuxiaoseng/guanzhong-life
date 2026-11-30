import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions, matches, resolveEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const adult = (seed = 91) => setAge(createGame({ seed, year: 755, roleId: 'farmer' }), 25)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)
const marked = (records = ['wrongful-conviction']) => {
  const state = adult()
  state.character.record = records
  return state
}

test('hasRecord only passes when the character actually has a record', () => {
  assert.ok(!matches({ hasRecord: true }, adult()))
  assert.ok(matches({ hasRecord: false }, adult()))
  assert.ok(matches({ hasRecord: true }, marked()))
  assert.ok(!matches({ hasRecord: false }, marked()))
})

test('stigma events only enter the pool after a record exists', () => {
  const clean = adult()
  assert.ok(!eligibleEvents(clean).some(item => item.event.id.startsWith('common-record-')))
  const dirty = marked()
  const ids = eligibleEvents(dirty).map(item => item.event.id)
  for (const id of ['common-record-whispers', 'common-record-bad-deal', 'common-record-work-refused', 'common-record-solidarity']) {
    assert.ok(ids.includes(id), id)
  }
})

test('record text changes with the kind of record', () => {
  const bandit = marked(['banditry'])
  assert.ok(resolveEvent(getEvent('common-record-whispers'), bandit).text.includes('山里'))
  const wrongful = marked(['wrongful-conviction'])
  assert.ok(resolveEvent(getEvent('common-record-whispers'), wrongful).text.includes('县狱'))
  const escaped = marked(['escape'])
  assert.ok(resolveEvent(getEvent('common-record-whispers'), escaped).text.includes('跑过'))
})

test('the bad deal can be swallowed or contested with ties or force', () => {
  const state = marked()
  const options = availableOptions(getEvent('common-record-bad-deal'), state).map(option => option.id)
  assert.ok(options.includes('accept'))
  assert.ok(options.includes('argue'))

  const accepted = step(state, 'common-record-bad-deal', 'accept')
  assert.equal(accepted.household.resources.money, 2)
  assert.equal(accepted.household.resources.food, 6)

  const argued = step(state, 'common-record-bad-deal', 'argue')
  assert.equal(argued.household.resources.food, 7)
  assert.ok(argued.world.flags['stood-ground'])
})

test('work can be taken at a lower wage or through a guarantor', () => {
  const state = marked()
  const options = availableOptions(getEvent('common-record-work-refused'), state).map(option => option.id)
  assert.ok(options.includes('low-wage'))
  assert.ok(options.includes('guarantor'))

  const low = step(state, 'common-record-work-refused', 'low-wage')
  assert.equal(low.household.resources.money, 5)
  assert.equal(low.character.health, 68)

  const guaranteed = step(state, 'common-record-work-refused', 'guarantor')
  assert.equal(guaranteed.household.resources.money, 6)
  assert.equal(guaranteed.world.flags['found-guarantor'], true)
})

test('kindness can be accepted without erasing the record', () => {
  const state = marked()
  const helped = step(state, 'common-record-solidarity', 'accept-help')
  assert.equal(helped.character.health, 71)
  assert.equal(helped.world.flags['neighbor-solidarity'], true)
  assert.deepEqual(helped.character.record, ['wrongful-conviction'])
})

test('a previous market confrontation is remembered by the merchant', () => {
  const state = marked()
  state.world.flags['stood-ground'] = true
  const options = availableOptions(getEvent('common-record-bad-deal'), state).map(option => option.id)
  assert.ok(options.includes('known'))
  const known = step(state, 'common-record-bad-deal', 'known')
  assert.equal(known.world.flags['market-name'], true)
  assert.equal(known.household.resources.food, 7)
})

test('a neighbour who once stood by you can help you find work', () => {
  const state = marked()
  state.world.flags['neighbor-solidarity'] = true
  const options = availableOptions(getEvent('common-record-work-refused'), state).map(option => option.id)
  assert.ok(options.includes('solidarity'))
  const helped = step(state, 'common-record-work-refused', 'solidarity')
  assert.equal(helped.world.flags['solidarity-work'], true)
  assert.equal(helped.household.resources.money, 6)
})
