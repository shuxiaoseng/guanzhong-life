import assert from 'node:assert/strict'
import test from 'node:test'
import { careerProgressionAt } from '../src/data/events/career-progression.js'
import { adultCareerLabels } from '../src/data/events/adult-careers.js'
import { milestonesAt } from '../src/data/events/milestones.js'
import { lifeChances } from '../src/data/life-config.js'
import { gameReducer, getLife, lifeKey, loadGame } from '../src/game.js'
import { firstDayOfAge, lifeDate } from '../src/life-date.js'
import { roleEventsAt } from '../src/story-events.js'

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

const stateOf = game => getLife(game).state
const eventKeyOf = game => stateOf(game).event?.id.split('@')[0]
const reload = game => loadGame({ getItem: () => JSON.stringify(game) })

function act(game, type, option) {
  const { day, event } = stateOf(game)
  const result = gameReducer(game, { type, route: lifeKey(game.active), day, event: event?.id, option })
  assert.notEqual(result, game, `${type}: ${event?.id ?? day}`)
  return result
}

function newCareer(dynasty, periodId, role, age, roleEvents = {}) {
  const game = gameReducer({ active: null, runs: {} }, {
    type: 'birth', dynasty, period: periodId, category: 'any', seed: 7,
  })
  const { period, state } = getLife(game)
  const entry = lifeDate(period, firstDayOfAge(period, 30))
  const id = `test-appointment@${entry.year}`
  const option = { id: 'take', role, outcome: '到任。', effects: {}, completes: ['career-appointment'] }
  Object.assign(game.runs[lifeKey(game.active)], {
    day: firstDayOfAge(period, age) + 2, age, born: true, reviewed: 1,
    decisions: [{ age: entry.age, day: entry.day, event: id, option: option.id,
      scene: { ...entry, id, title: '到任', place: state.place, options: [option], authored: true } }],
    chances: [{ fromAge: 0, rules: { ...lifeChances, history: {}, milestones: {}, roleEvents, dailyChoices: {},
      banditry: null, environment: null, wartime: null, seriousIllness: [], sideJob: { ...lifeChances.sideJob, percent: 0 } } }],
  })
  return game
}

function reach(game, wanted) {
  for (let steps = 0; steps < 100; steps++) {
    const { event, pending, finished } = stateOf(game)
    assert(!finished, wanted)
    if (pending) game = act(game, 'review')
    else if (!event) game = act(game, 'skip')
    else if (event.id.startsWith(`${wanted}@`)) return game
    else {
      const option = event.options.find(item => !item.role && !item.place) ?? event.options[0]
      game = act(game, 'choose', option.id)
    }
  }
  assert.fail(`Did not reach ${wanted}`)
}

test('both dynasties can promote twice, including from saves with the old promotion markers', () => {
  const cases = [
    ['ming', 'wanli@1600', '低阶文官', '主簿', '县丞'],
    ['tang', 'kaiyuan', '幕府书手', '掌书记', '判官'],
  ]
  for (const [dynasty, period, firstRole, secondRole, thirdRole] of cases) {
    let game = newCareer(dynasty, period, firstRole, 32)
    game = act(reach(game, `career-review-${firstRole}`), 'choose', 'merit')
    game = act(reach(game, `career-promotion-${firstRole}`), 'choose', `promote-${secondRole}`)
    const appointed = stateOf(game).day
    const oldGame = JSON.parse(JSON.stringify(game))
    const oldDecision = oldGame.runs[lifeKey(oldGame.active)].decisions.at(-1)
    oldDecision.scene.options[0].completes = [`career-promoted-${firstRole}`, `career-promoted-${secondRole}`]

    for (const save of [game, oldGame]) {
      let promoted = reload(save)
      assert.equal(stateOf(promoted).role, secondRole)
      assert.equal(stateOf(promoted).roleSince.day, appointed)
      promoted = reach(promoted, `career-review-${secondRole}`)
      const reviewed = stateOf(promoted).day
      assert.equal(reviewed - appointed, 365)
      promoted = reload(act(promoted, 'choose', 'merit'))
      promoted = reach(promoted, `career-promotion-${secondRole}`)
      assert.equal(stateOf(promoted).day - reviewed, 180)
      const finished = stateOf(reload(act(promoted, 'choose', `promote-${thirdRole}`)))
      assert.equal(finished.role, thirdRole)
      assert.equal(finished.roleSince.day, reviewed + 180)
    }
  }
})

test('retirement survives reload, excludes active duty and reopens after an extension', () => {
  const game = reach(newCareer('ming', 'wanli@1600', '教授', 65, { 'professor-lecture': 100 }), 'career-retire')
  const before = stateOf(game)
  const exactDates = status => ({ ...status, age: 65, year: 1665 })
  const eligible = status => roleEventsAt({ dynasty: 'ming', family: getLife(game).family, age: 65, year: 1665, status }, 7)
  assert(eligible(before).some(event => event.id === 'professor-lecture'))

  const retired = stateOf(reload(act(game, 'choose', 'retire')))
  assert(adultCareerLabels(family, retired).includes('已致仕'))
  assert.equal(retired.role, '教授')
  assert(!eligible(retired).some(event => event.id === 'professor-lecture'))
  assert.deepEqual(careerProgressionAt('ming', family, exactDates(retired), retired), [])

  let extended = reload(act(game, 'choose', 'continue'))
  assert(eligible(stateOf(extended)).some(event => event.id === 'professor-lecture'))
  extended = reach(extended, 'career-retire-follow-up')
  assert.equal(eventKeyOf(extended), 'career-retire-follow-up')
  assert.equal(stateOf(extended).day - before.day, 730)
  const ended = stateOf(reload(act(extended, 'choose', 'retire')))
  assert(adultCareerLabels(family, ended).includes('已致仕'))
  assert.equal(ended.journal.at(-1).event.id.split('@')[0], 'career-retire-follow-up')
})

test('a retired shopkeeper still handles the previously agreed repayment', () => {
  const completed = new Map([
    ['career-retired', { role: '店主', age: 65, day: 23732 }],
    ['shop-credit', { option: 'lend', age: 64, place: '关中' }],
  ])
  const status = state('店主', completed)
  status.rules = { ...lifeChances, roleEvents: { 'shop-credit-due': 100, 'shop-inventory': 100 } }
  const ids = roleEventsAt({ dynasty: 'ming', family, age: 65, year: 1630, status }, 7).map(event => event.id)
  assert.deepEqual(ids, ['shop-credit-due'])
})
