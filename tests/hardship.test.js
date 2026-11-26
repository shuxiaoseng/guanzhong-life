import assert from 'node:assert/strict'
import test from 'node:test'
import { hardshipAt, birthHardship } from '../src/hardship.js'
import { lifeChances } from '../src/data/life-config.js'
import { getPeriod } from '../src/data/eras.js'
import { calendarDay, withBirthday } from '../src/life-date.js'
import { deathChance } from '../src/life-events.js'
import { milestonesAt } from '../src/data/events/milestones.js'

const date = (year, month, day) => ({ year, absoluteDay: calendarDay(year, month, day) })

test('famine and local war raise early childhood risk', () => {
  const normal = hardshipAt('tang', date(640, 5, 1), '关中', lifeChances)
  assert.equal(normal.factor, 1)
  assert.deepEqual(normal.labels, [])

  const famine = hardshipAt('tang', date(628, 5, 1), '关中', lifeChances)
  assert.equal(famine.factor, 2.2)
  assert(famine.labels.includes('饥荒'))

  const war = hardshipAt('tang', date(756, 8, 1), '关中', lifeChances)
  assert(war.factor >= 1.8)
  assert(war.labels.includes('战乱'))

  const far = hardshipAt('tang', date(756, 8, 1), '江南', lifeChances)
  assert.equal(far.factor, 1)
})

test('a birth before the 628 famine still carries childhood risk', () => {
  const period = withBirthday(getPeriod('tang', 'zhenguan'), calendarDay(627, 1, 15) - calendarDay(627, 1, 1))
  const run = { chances: [{ fromAge: 0, rules: lifeChances }] }
  const hardship = birthHardship('tang', period, { place: '关中' }, run)
  assert.equal(hardship.factor, 2.2)
  assert.equal(hardship.firstAge, 1)
  assert(hardship.labels.includes('饥荒'))
})

test('childhood risk adds to illness death chance only before five', () => {
  const risk = { cause: '病重离世', death: 4, adjustment: lifeChances.deathAdjustment }
  const base = deathChance({ risk }, { stats: { health: 60 }, age: 1 })
  const hard = deathChance({ risk }, { stats: { health: 60 }, age: 1, childhoodRisk: 1.8 })
  assert(hard > base)
  const adult = deathChance({ risk }, { stats: { health: 60 }, age: 30 })
  assert.equal(deathChance({ risk }, { stats: { health: 60 }, age: 30, childhoodRisk: 1.8 }), adult)
})


test('the infant hardship event only appears for hardship births', () => {
  const family = { father: '父亲', mother: '母亲', group: 'rural' }
  const hard = {
    rules: lifeChances, hardship: { firstAge: 1, factor: 2.2, labels: ['饥荒'] },
  }
  const events = milestonesAt('tang', family, 1, 628, hard)
  const event = events.find(item => item.id === 'hardship-infant')
  assert(event)
  assert.equal(event.options.length, 3)
  assert(event.options.every(option => option.risk?.cause === '幼年夭折'))
  const normal = milestonesAt('tang', family, 1, 640, {
    rules: lifeChances, hardship: { firstAge: null, factor: 1, labels: [] },
  })
  assert(!normal.some(item => item.id === 'hardship-infant'))
})
