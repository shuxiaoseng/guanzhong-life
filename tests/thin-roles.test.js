import assert from 'node:assert/strict'
import test from 'node:test'
import { roleEvents } from '../src/data/events/index.js'
import { lifeChances } from '../src/data/life-config.js'
import { dailyLife } from '../src/daily-life.js'

const ids = ['translate-commission', 'music-patron', 'join-group-choice', 'army-clerk-ledger', 'army-clerk-transfer',
  'medicine-apprentice', 'performer-troupe', 'print-shop', 'wood-trade', 'boat-owner', 'farmhand-foreman',
  'translate-dispute', 'translate-route', 'music-festival', 'music-teach', 'performer-patron', 'performer-rival',
  'outlaw-raid', 'outlaw-split', 'scribe-contract', 'scribe-petition']

test('thin roles have one follow-up event and role transitions', () => {
  for (const id of ids) {
    const event = roleEvents.find(item => item.id === id)
    assert(event, id)
    assert.equal(lifeChances.roleEvents[id], ['join-group-choice', 'army-clerk-transfer'].includes(id) ? 12 : 10)
    assert(event.options.length >= 2)
    assert(event.options.every(option => option.effects || option.role || option.completes))
  }
  const print = roleEvents.find(item => item.id === 'print-shop')
  assert(print.options.some(option => option.role === '店主'))
  const wood = roleEvents.find(item => item.id === 'wood-trade')
  assert(wood.options.some(option => option.role === '行商'))
  const music = roleEvents.find(item => item.id === 'music-patron')
  assert(music.options.some(option => option.role === '艺人'))
  const group = roleEvents.find(item => item.id === 'join-group-choice')
  assert.equal(group.unlessCompleted, 'family-levy-exit')
  const translate = roleEvents.find(item => item.id === 'translate-commission')
  assert(translate.options.some(option => option.role === '行商'))
  const army = roleEvents.find(item => item.id === 'army-clerk-transfer')
  assert(army.options.some(option => option.role === '主簿'))
  const route = roleEvents.find(item => item.id === 'translate-route')
  assert(route.options.some(option => option.role === '行商'))
  const raid = roleEvents.find(item => item.id === 'outlaw-raid')
  assert(raid.options.some(option => option.role === '雇工'))
})

test('new official roles fall back to the official daily pool', () => {
  for (const role of ['主簿', '县丞', '知县', '县令', '县尉', '掌书记', '判官', '侍御史']) {
    assert(dailyLife(7, 40, { role, military: false, child: false }).length > 0, role)
  }
})
