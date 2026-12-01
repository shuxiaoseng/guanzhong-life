import test from 'node:test'
import assert from 'node:assert/strict'
import { optionHints } from '../game/hints.js'
import { events } from '../game/content/index.js'

test('option hints turn effects into vague costs without numbers', () => {
  const hints = optionHints({
    effects: [
      { type: 'resource', key: 'money', delta: -2 },
      { type: 'health', delta: -1 },
      { type: 'stat', key: 'ties', delta: -1 },
    ],
  })
  assert.deepEqual(hints, ['要花钱', '伤身', '伤人情'])
  assert.ok(hints.every(hint => !/\d/.test(hint)))
})

test('requirements and obligations also produce hints', () => {
  const hints = optionHints({
    requires: { minResource: { money: 2 }, relation: { id: 'neighbor', minTrust: 50 } },
    effects: [{ type: 'obligation', kind: 'favor', id: 'x' }],
  })
  assert.ok(hints.includes('要本钱'))
  assert.ok(hints.includes('要用熟人'))
  assert.ok(hints.includes('欠人情'))
})

test('every authored option has at most three non-numeric hints', () => {
  for (const event of events) {
    for (const option of event.options ?? []) {
      const hints = optionHints(option)
      assert.ok(hints.length <= 3, `${event.id}/${option.id}`)
      assert.equal(new Set(hints).size, hints.length, `${event.id}/${option.id} duplicate hint`)
      for (const hint of hints) assert.ok(!/\d/.test(hint), `${event.id}/${option.id}: ${hint}`)
    }
  }
})
