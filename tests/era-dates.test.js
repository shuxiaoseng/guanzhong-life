import assert from 'node:assert/strict'
import test from 'node:test'
import { eraAt } from '../src/era-at.js'
import { calendarDay } from '../src/life-date.js'

const day = (year, month, date) => calendarDay(year, month, date)
const name = (dynasty, ...date) => eraAt(dynasty, day(...date))?.name ?? null

test('the era follows the actual date, not the Gregorian year', () => {
  assert.equal(name('tang', 627, 1, 3), '武德九年')
  assert.equal(name('tang', 627, 11, 3), '贞观元年')
  assert.equal(name('tang', 666, 1, 20), '麟德二年')
  assert.equal(name('tang', 666, 12, 23), '乾封元年')
  assert.equal(name('ming', 1368, 1, 1), null)
  assert.equal(name('ming', 1368, 2, 1), '洪武元年')
  assert.equal(name('ming', 1644, 12, 1), null)
  assert.equal(name('tang', 907, 10, 25), null)
})

test('the western calendar year is not assumed to equal the era year', () => {
  assert.equal(name('tang', 712, 3, 1), '太极元年')
  assert.equal(name('tang', 712, 10, 1), '先天元年')
  assert.equal(name('ming', 1402, 8, 1), '洪武三十五年')
  assert.equal(name('ming', 1620, 9, 1), '泰昌元年')
})
