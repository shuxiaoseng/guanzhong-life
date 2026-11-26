import assert from 'node:assert/strict'
import test from 'node:test'
import { familiesFor } from '../src/data/calendar.js'
import { environmentScene } from '../src/data/events/environment.js'
import { lifeChances } from '../src/data/life-config.js'
import { tangOriginDailyChoices, tangOriginDailyScenes } from '../src/data/tang-origin-dailies.js'
import { dailyChoiceAt, dailyEntryOn } from '../src/daily-life.js'
import { randomFor } from '../src/event-chances.js'
import { gameReducer, getLife, lifeKey, loadGame, saveGame } from '../src/game.js'
import { calendarDay, lifeDate } from '../src/life-date.js'
import { getPeriod } from '../src/data/eras.js'
import { lifeRecap } from '../src/life-recap.js'
import { currentOrigin, resolveOrigin } from '../src/origins.js'
import { tangFloodWorkAt, tangOriginStoryAt } from '../src/tang-origin-life.js'

const families = new Map(familiesFor('tang', 'kaiyuan').map(family => [family.id, family]))
const samples = ['T10', 'T63', 'T23', 'T41', 'T52', 'T40', 'T75']

function context(id) {
  const family = resolveOrigin(families.get(id), 'tang', 'kaiyuan', 7)
  return { dynasty: 'tang', family, status: { role: null, place: family.place, origin: currentOrigin(family.origin),
    rules: lifeChances, stats: { health: 60, means: 40 }, completed: new Map(), episodes: [], military: false } }
}

test('each Tang sample follows its own events and only teaches work it actually took up', () => {
  const lateTitles = new Set()
  for (const id of samples) {
    const { family, status } = context(id)
    const stageAt = age => tangOriginStoryAt('tang', family, { age }, status)
    const childhood = stageAt(6)
    assert.equal(childhood.options.length, 2)
    status.completed.set(childhood.id, { option: 'take-part' })
    const youth = stageAt(19)
    assert(youth.dilemma.startsWith(childhood.options[0].outcome))
    status.completed.set(youth.id, { option: 'leave-it' })
    assert.equal(stageAt(35), null)
    const remembering = stageAt(58)
    assert.deepEqual(remembering.options.map(option => option.id), ['leave-it'])
    assert.equal(lifeRecap({ journal: [{ event: remembering, option: remembering.options[0] }] })[0].title, remembering.title)

    status.completed.set(youth.id, { option: 'take-part' })
    const middle = stageAt(35)
    status.completed.set(middle.id, { option: 'take-part' })
    const later = stageAt(58)
    lateTitles.add(later.title)
    assert.equal(later.options[0].id, 'take-part')
    status.place = '异地'
    assert.equal(stageAt(58).options[0].id, 'leave-it')
    assert.equal(tangOriginStoryAt('ming', family, { age: 6 }, status), null)
  }
  assert.equal(lateTitles.size, samples.length)
})

test('origin and learned trade tags feed the Tang daily pools without leaking to other families and dynasties', () => {
  const early = { age: 10, day: 123, month: 5 }
  const count = ctx => new Set(Array.from({ length: 512 }, (_, seed) => dailyEntryOn(seed, early, ctx, []).text))
  for (const id of samples) {
    const scene = tangOriginDailyScenes.find(item => item.when.families?.includes(id))
    assert(scene.text.some(line => count(context(id)).has(line)), id)
    assert(scene.text.every(line => !count({ ...context(id), dynasty: 'ming' }).has(line)), id)
  }
  const event = tangOriginDailyChoices.find(item => item.id === 'daily-origin-t23-offcut')
  const outsider = context('T40')
  const { status } = outsider
  status.rules = { ...lifeChances, dailyChoices: { [event.id]: 1 }, ordinaryOpportunities: {
    ...lifeChances.ordinaryOpportunities, dailyMonth: [{ fromAge: 0, percent: 100 }],
  } }
  const seed = 7
  const day = Math.floor(randomFor(seed, 'ordinary-daily-day:740:5') * 31)
  const date = { age: 20, day, year: 740, month: 5, absoluteDay: calendarDay(740, 5) + day }
  status.role = '匠人'
  assert.equal(dailyChoiceAt(seed, date, outsider), null)
  status.completed.set('origin-childhood', { lesson: { skill: 'wood' } })
  assert.equal(dailyChoiceAt(seed, date, outsider).title, event.title)
})

test('a shared flood leaves only current local work a follow-up and does not repeat the house loss', () => {
  const flood = { kind: 'flood', id: 'test-flood', severe: true, from: 100, through: 101 }
  for (const [id, role, work] of [['T10', '船工', 'ferry'], ['T40', '艺人', 'performance'], ['T40', '雇工', 'performance']]) {
    const { family, status } = context(id)
    status.role = role
    status.completed.set('origin-work-completed', { day: 70, place: status.place, work })
    const first = environmentScene(flood, family, 30, status)
    const facts = first.options[0].completes ?? []
    for (const fact of facts) status.completed.set(fact, { day: 100, place: status.place })
    const at = { day: 108, absoluteDay: 108 }
    const followup = tangFloodWorkAt(family, at, status)
    if (role === '雇工') {
      assert.equal(followup, null)
      continue
    }
    assert.equal(followup.id, `tang-flood-follow-up-${work}`)
    assert(followup.options.every(option => (option.effects.means ?? 0) === 0))
    assert.equal(tangFloodWorkAt(family, at, { ...status, place: '异地' }), null)
    status.completed.set(followup.id, { day: at.day })
    assert.equal(tangFloodWorkAt(family, at, status), null)
  }
})

test('a new family scene is identical after fast forward and keeps its selected outcome across save reload', () => {
  const seed = 7
  let game = gameReducer({ active: null, runs: {} }, { type: 'birth',
    dynasty: 'tang', period: 'kaiyuan', category: 'any', family: 'T40', seed })
  const route = lifeKey(game.active)
  const { family } = context('T40')
  const period = getPeriod('tang', 'kaiyuan')
  const rules = { ...lifeChances, history: {}, milestones: {}, roleEvents: {}, dailyChoices: {}, seriousIllness: [],
    environment: null }
  Object.assign(game.runs[route], {
    born: true, birthDay: 0, dailyFrom: 0, age: 6, day: calendarDay(period.year + 6) - calendarDay(period.year),
    origin: family, chances: [{ fromAge: 0, rules }],
  })
  const state = current => getLife(current).state
  const act = (current, type, option) => {
    const { event, day } = state(current)
    return gameReducer(current, { type, route, day, event: event?.id, option })
  }
  const jumped = act(game, 'skip')
  assert.match(state(jumped).event?.id, /^tang-origin-t40-childhood@/)
  while (state(game).day < state(jumped).day) {
    const next = act(game, 'advance')
    assert.notEqual(next, game)
    game = next
  }
  assert.deepEqual(jumped, game)
  const selected = act(jumped, 'choose', 'take-part')
  let serialized
  saveGame(selected, { setItem: (_key, value) => { serialized = value } })
  const replay = loadGame({ getItem: () => serialized })
  assert.equal(lifeDate(period, state(replay).day).age, 6)
  assert.equal(state(replay).pending.option.outcome, state(selected).pending.option.outcome)
})
