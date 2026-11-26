import assert from 'node:assert/strict'
import test from 'node:test'
import { lifeChances } from '../src/data/life-config.js'
import { changedMetrics, limitStats, resolveEvent } from '../src/effects.js'
import { outcomeFor, successChance } from '../src/life-events.js'

test('positive growth slows near the ceiling and preserves real losses', () => {
  const { statGrowth } = lifeChances
  const gain = ties => resolveEvent({ ties }, {}, { effects: { ties: 10 } }, [], statGrowth)
  assert.equal(gain(45).change.ties, 1.8)
  assert(gain(85).change.ties > gain(96).change.ties)
  assert(gain(96).change.ties > 0)
  let ties = 45
  for (let i = 0; i < 150; i++) ties = gain(ties).stats.ties
  assert(ties < 100)
  assert.equal(resolveEvent({ ties }, {}, { effects: { ties: -7 } }, [], statGrowth).change.ties, -7)
  assert.equal(resolveEvent({ ties: 97 }, {}, { effects: { ties: 7 } }, []).stats.ties, 100)
  assert.deepEqual(limitStats({ ties: 100, health: 83 }, statGrowth), { ties: 99, health: 83 })
})

test('exam and negotiations use their configured attributes', () => {
  const exam = { exam: 'ming' }
  const state = { rules: lifeChances, stats: { learning: 55, intellect: 40, health: 60 } }
  assert.equal(successChance(exam, state), 48)
  assert.equal(successChance(exam, { ...state, stats: { learning: 80, intellect: 55, health: 60 } }), 66)
  assert.equal(successChance(exam, { ...state, stats: { ...state.stats, health: 40 } }), 43)
  const option = { success: { key: 'shop-rent-stay', failure: { outcome: '涨租', effects: { means: -13 } } },
    outcome: '旧租', effects: { means: -4 } }
  const event = { id: 'shop-rent@780' }
  assert.equal(successChance(option, { ...state, stats: { ties: 70, means: 45 } }), 60)
  for (const [percent, means] of [[0, -13], [100, -4]]) {
    const rules = { optionSuccess: { 'shop-rent-stay': { basePercent: percent, minPercent: percent, maxPercent: percent } } }
    assert.equal(outcomeFor(option, { ...state, rules }, event, 17).effects.means, means)
  }
})

test('small earned rewards remain visible while untouched stats stay out of the report', () => {
  const { statGrowth } = lifeChances
  const reward = ties => resolveEvent({ ties, health: 60 }, {}, { effects: { ties: 1 } }, [], statGrowth)
  assert.equal(reward(96.8).change.ties, 0.1)
  assert.equal(reward(98.95).change.ties, 0.05)
  assert.equal(reward(99).change.ties, 0)
  assert.deepEqual(changedMetrics(reward(96.8).change), ['ties'])
  assert.deepEqual(changedMetrics(reward(99).change), [])
})
