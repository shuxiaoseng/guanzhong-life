import assert from 'node:assert/strict'
import test from 'node:test'
import { careerProgressionAt } from '../src/data/events/career-progression.js'
import { adultCareerLabels } from '../src/data/events/adult-careers.js'
import { milestonesAt } from '../src/data/events/milestones.js'
import { lifeChances } from '../src/data/life-config.js'

const state = (role, completed = new Map(), stats = {}) => ({
  role, military: false, place: '关中', rules: lifeChances, completed,
  stats: { means: 30, learning: 70, ties: 55, health: 60, force: 40, intellect: 60, ...stats },
})
const date = (age, day) => ({ age, day, year: 1600, month: 1, absoluteDay: day })
const family = { id: 'M31', place: '关中' }

test('Ming school and county ladders open review and promotion', () => {
  const school = state('教谕', new Map([['career-first-duty', { day: 1000, age: 32 }]]))
  let events = careerProgressionAt('ming', family, date(40, 2000), school)
  assert(events.some(event => event.id === 'career-review-教谕'))

  school.completed.set('career-review-教谕', { day: 2000, age: 40, option: 'merit' })
  events = careerProgressionAt('ming', family, date(41, 2500), school)
  const promotion = events.find(event => event.id === 'career-promotion-教谕')
  assert(promotion)
  assert(promotion.options.some(option => option.id === 'promote-学正'))
  assert(promotion.options.some(option => option.id === 'promote-知县'))

  const low = state('低阶文官', new Map([['career-appointment', { day: 1000, age: 30 }]]))
  assert(careerProgressionAt('ming', family, date(40, 2000), low).some(event => event.id === 'career-review-低阶文官'))
  low.completed.set('career-review-低阶文官', { day: 2000, age: 40, option: 'merit' })
  assert(careerProgressionAt('ming', family, date(41, 2500), low)
    .find(event => event.id === 'career-promotion-低阶文官').options.some(option => option.id === 'promote-主簿'))
})

test('Tang county ladder and 幕府 ladder have separate stages', () => {
  const county = state('低阶文官', new Map([['career-appointment', { day: 1000, age: 30 }]]))
  county.completed.set('career-review-低阶文官', { day: 2000, age: 40, option: 'merit' })
  const countyPromotion = careerProgressionAt('tang', family, date(41, 2500), county)
    .find(event => event.id === 'career-promotion-低阶文官')
  assert(countyPromotion.options.some(option => option.id === 'promote-县尉'))

  const secretary = state('幕府书手', new Map([['tang-career-review', { day: 1000, age: 30, option: 'stay-secretary' }]]))
  assert(careerProgressionAt('tang', family, date(40, 2000), secretary).some(event => event.id === 'career-review-幕府书手'))
  secretary.completed.set('career-review-幕府书手', { day: 2000, age: 40, option: 'merit' })
  assert(careerProgressionAt('tang', family, date(41, 2500), secretary)
    .find(event => event.id === 'career-promotion-幕府书手').options.some(option => option.id === 'promote-掌书记'))
})

test('retirement applies to every role, and labels show it', () => {
  const doctor = state('医者', new Map([['career-first-duty', { day: 1000, age: 30 }]]))
  const retired = careerProgressionAt('ming', family, date(66, 5000), doctor)
  assert(retired.some(event => event.id === 'career-retire'))
  doctor.completed.set('career-retired', { day: 5000, age: 66 })
  assert(adultCareerLabels(family, doctor).includes('已收手'))
})


test('soldiers get an old-age discharge instead of the civil retirement', () => {
  const soldier = { ...state('军士'), military: true }
  const event = milestonesAt('ming', family, 60, 1660, soldier).find(item => item.id === 'military-retire')
  assert(event)
  const retire = event.options.find(option => option.id === 'retire')
  assert.equal(retire.military, false)
  assert.equal(retire.role, '乡里雇工')
  assert(retire.completes.includes('career-retired'))
})
