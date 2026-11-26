import assert from 'node:assert/strict'
import test from 'node:test'
import { eraNamesAt, isSharedYear } from '../src/data/eras.js'

test('shared years are detected and labelled with both era names', () => {
  assert.equal(isSharedYear('tang', 666), true)
  assert.equal(isSharedYear('tang', 665), false)
  assert.equal(isSharedYear('tang', 712), true)
  assert.equal(isSharedYear('ming', 1620), true)
  assert.equal(eraNamesAt('tang', 666), '麟德三年／乾封元年')
  assert.equal(eraNamesAt('tang', 657), '显庆二年')
  assert.equal(eraNamesAt('ming', 1447), '正统十二年')
})
