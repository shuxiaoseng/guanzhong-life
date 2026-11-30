import test from 'node:test'
import assert from 'node:assert/strict'
import { examCapability, lawAction, marketCapability, marriageCapability, passCapability } from '../game/law.js'
import { availableOptions, matches } from '../game/events.js'
import { events } from '../game/event-library.js'
import { createGame } from '../game/engine.js'
import { setAge } from '../game/model.js'

const state = (legalStatus, extra = {}) => setAge(createGame({ seed: 1, year: 755, legalStatus, ...extra }), 20)

test('exam is allowed for commoners, prohibited for servile statuses, pending for unclear ones', () => {
  assert.equal(examCapability(state('良人')).result, 'allowed')
  for (const status of ['官奴婢', '私奴婢', '部曲', '客女']) {
    assert.equal(examCapability(state(status)).result, 'prohibited')
  }
  assert.equal(examCapability(state('官户')).result, 'pending')
  assert.equal(examCapability(state('杂户')).result, 'pending')
})

test('marriage is conservative and never turns pending into allowed', () => {
  assert.equal(marriageCapability(state('良人'), '良人').result, 'allowed')
  assert.equal(marriageCapability(state('良人'), '太常音声人').result, 'allowed')
  assert.equal(marriageCapability(state('良人'), '官户').result, 'prohibited')
  assert.equal(marriageCapability(state('官户'), '良人').result, 'prohibited')
  assert.equal(marriageCapability(state('良人'), '私奴婢').result, 'prohibited')
  assert.equal(marriageCapability(state('部曲'), '良人').result, 'pending')
  assert.equal(marriageCapability(state('良人'), '客女').result, 'prohibited')
  assert.equal(marriageCapability(state('官奴婢'), '官奴婢').result, 'pending')
  assert.equal(marriageCapability(state('官户'), '官户').result, 'allowed')
  assert.equal(marriageCapability(state('太常音声人'), '官户').result, 'prohibited')
  assert.equal(marriageCapability(state('太常音声人'), '杂户').result, 'prohibited')
  assert.equal(marriageCapability(state('良人'), '部曲').result, 'pending')
})

test('pass and market are allowed for commoners and pending for dependent statuses', () => {
  assert.equal(passCapability(state('良人')).result, 'allowed')
  assert.equal(passCapability(state('私奴婢')).result, 'pending')
  assert.equal(marketCapability(state('良人')).result, 'allowed')
  assert.equal(marketCapability(state('部曲')).result, 'pending')
  assert.equal(lawAction(state('良人'), 'unknown-action').result, 'pending')
})

test('law conditions filter event options without silently allowing pending', () => {
  const marketDay = events.find(event => event.id === 'common-market-day')
  const commoner = state('良人', { roleId: 'potter' })
  const servile = state('私奴婢', { roleId: 'potter' })
  assert.ok(availableOptions(marketDay, commoner).some(option => option.id === 'sell-craft'))
  assert.ok(!availableOptions(marketDay, servile).some(option => option.id === 'sell-craft'))
  assert.equal(matches({ law: { action: 'market', result: 'allowed' } }, commoner), true)
  assert.equal(matches({ law: { action: 'market', result: 'allowed' } }, servile), false)
  assert.equal(matches({ law: { action: 'market', result: 'pending' } }, servile), true)
})
