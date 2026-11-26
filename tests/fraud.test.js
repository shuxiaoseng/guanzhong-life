import assert from 'node:assert/strict'
import test from 'node:test'
import { dailyChoices } from '../src/data/events/daily-choices.js'

test('fraud and repair choices teach intellect and unlock by stats', () => {
  const fraud = dailyChoices.find(event => event.id === 'daily-fraud')
  assert(fraud)
  const buy = fraud.options.find(option => option.id === 'buy')
  assert.equal(buy.effects.intellect, 2)
  const check = fraud.options.find(option => option.id === 'check')
  assert(check.success)
  assert.equal(check.success.failure.effects.intellect, 2)
  const expose = fraud.options.find(option => option.id === 'expose')
  assert.equal(expose.when.minStats.intellect, 55)
  assert.equal(fraud.options.find(option => option.id === 'refuse').when, undefined)

  const repair = dailyChoices.find(event => event.id === 'daily-broken-tool')
  assert(repair)
  const fix = repair.options.find(option => option.id === 'fix')
  assert.equal(fix.effects.intellect, 1)
  assert(fix.success)
  const overhaul = repair.options.find(option => option.id === 'overhaul')
  assert.equal(overhaul.when.minStats.force, 55)
  assert.equal(overhaul.effects.intellect, 2)
})
