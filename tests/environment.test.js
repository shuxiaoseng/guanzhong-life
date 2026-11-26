import assert from 'node:assert/strict'
import test from 'node:test'
import { lifeChances } from '../src/data/life-config.js'
import { environmentsAt, householdAffected } from '../src/data/environment.js'
import { historySoFar } from '../src/data/calendar.js'
import { historicalDisasters } from '../src/data/historical-disasters.js'
import { gameReducer, getLife, lifeKey, loadGame } from '../src/game.js'
import { calendarDay, lifeDate } from '../src/life-date.js'
import { eventsAtAge, outcomeFor, waterIncidentKey } from '../src/life-events.js'
import { environmentScene } from '../src/data/events/environment.js'

const config = lifeChances.environment
const forced = kind => ({ ...config.hazards[kind], percent: 100, months: [6, 6],
  days: 3, severeDays: 3, severePercent: 100 })

function fixture(hazards, losses = config.losses, seed = 7, age = 24) {
  let game = gameReducer({ active: null, runs: {} }, { type: 'birth',
    dynasty: 'tang', period: 'kaiyuan', category: 'any', family: 'T04', seed })
  const route = lifeKey(game.active)
  const { period } = getLife(game)
  const rules = {
    ...lifeChances,
    history: {}, milestones: {}, roleEvents: {}, dailyChoices: {}, seriousIllness: [],
    wartime: { globalImpactPercent: 0 },
    sideJob: { ...lifeChances.sideJob, percent: 0 },
    accident: { ...lifeChances.accident, road: { fromAge: 12, percent: 0 } },
    environment: { ...config, useHistoricalCalendar: false, regions: {}, hazards, losses },
  }
  Object.assign(game.runs[route], {
    born: true, age, day: calendarDay(period.year + age) - calendarDay(period.year),
    chances: [{ fromAge: 0, rules }],
  })
  const state = () => getLife(game).state
  function act(type, option) {
    const { day, event } = state()
    const next = gameReducer(game, { type, route, day, event: event?.id, option })
    assert(next !== game, event?.title)
    game = next
  }
  return { state, act, save: () => game }
}

test('regional disaster calendar is shared across seeds and exists only during its interval', () => {
  const scenario = { flood: forced('flood') }
  const a = fixture(scenario, config.losses, 7)
  const b = fixture(scenario, config.losses, 80)
  a.act('skip')
  b.act('skip')
  assert.equal(a.state().day, b.state().day)
  const env = a.state().event.environment
  assert.equal(env.kind, 'flood')
  assert.equal(a.state().place, '江南')
  const rules = a.state().rules.environment
  const date = a.state()
  assert(!environmentsAt('tang', { ...date, absoluteDay: env.from - 1 }, '江南', rules).length)
  assert(!environmentsAt('tang', { ...date, absoluteDay: env.through + 1 }, '江南', rules).length)
})

test('recorded earthquakes appear in their historical period and region without random disasters', () => {
  const date = (year, month, day) => ({ year, absoluteDay: calendarDay(year, month, day) })
  const shock = date(1556, 1, 23)
  assert.equal(environmentsAt('ming', shock, '关中', config)[0]?.id, 'ming-quake-1556')
  assert.deepEqual(environmentsAt('ming', shock, '江南', config), [])
  assert.deepEqual(environmentsAt('ming', date(1556, 1, 22), '关中', config), [])
  assert.deepEqual(environmentsAt('ming', date(1557, 1, 23), '关中', config), [])
  const archive = historySoFar('ming', { ...shock, rules: lifeChances })
  assert.match(archive.find(event => event.id === 'ming-quake-1556').source.title, /明史/)
  assert(!historySoFar('ming', { ...date(1556, 1, 22), rules: lifeChances })
    .some(event => event.id === 'ming-quake-1556'))
})

test('a recorded drought and the ensuing famine affect the same households across year boundaries', () => {
  const at = (year, month, day) => environmentsAt('ming', {
    year, absoluteDay: calendarDay(year, month, day),
  }, '北方', config)
  const [drought] = at(1640, 6, 1)
  const [famine] = at(1641, 2, 1)
  assert.equal(drought.id, 'ming-drought-1640')
  assert.equal(famine.id, 'ming-famine-1640')
  assert.equal(famine.afterDrought, true)
  const results = Array.from({ length: 20 }, (_, seed) => {
    const affected = householdAffected(drought, config, seed)
    assert.equal(householdAffected(famine, config, seed), affected)
    return affected
  })
  assert(results.some(Boolean) && results.some(affected => !affected))
})

test('recorded disasters become sourced personal choices only for affected local households', () => {
  const drought = historicalDisasters.ming.find(record => record.id === 'ming-drought-1640')
  const period = { year: 1628 }
  const date = lifeDate(period, drought.from - calendarDay(period.year))
  const family = { group: 'rural' }
  const status = {
    rules: { ...lifeChances, environment: { ...config, householdPercent: 0 } },
    stats: { means: 38, health: 75 }, place: '北方', completed: new Map(), parents: [],
  }
  const events = () => eventsAtAge('ming', period, family, date.age, status, 7, date)
  assert(!events().some(event => event.environment))
  status.rules.environment.householdPercent = 100
  const scene = events().find(event => event.environment)
  assert.equal(scene.scheduleDay, drought.from)
  assert.equal(scene.source, drought.source)
  status.place = '东南'
  assert(!events().some(event => event.environment))
})

test('severe drought reduces a farming household harvest, then can bring on famine', () => {
  const { state, act } = fixture({
    drought: forced('drought'),
    famine: { ...forced('famine'), percent: 0, afterDroughtPercent: 100, lagDays: 2 },
  })
  act('skip')
  const first = state().event.environment
  const means = state().stats.means
  act('choose', 'save')
  assert.equal(state().stats.means, means)
  act('review')
  act('skip')
  assert.equal(state().absoluteDay, first.through)
  act('choose', 'reserve')
  assert.match(state().pending.option.outcome, /颗粒无收/)
  assert.equal(state().stats.means, means - Math.round(means * 0.68))
  act('review')
  act('skip')
  assert.equal(state().event.environment.afterDrought, true)
  assert.equal(state().absoluteDay, first.through + 3)
  act('choose', 'ration')
  assert.equal(state().pending.change.health, -13)
})

test('a household with no money must borrow grain or ration it', () => {
  const famine = { kind: 'famine', id: 'environment-famine', severe: true }
  const family = { group: 'rural' }
  const poor = { stats: { means: 0 }, rules: { environment: config } }
  const wealthy = { ...poor, stats: { means: 30 } }
  assert.deepEqual(environmentScene(famine, family, 20, poor).options.map(option => option.id), ['borrow', 'ration'])
  assert.deepEqual(environmentScene(famine, family, 20, wealthy).options.map(option => option.id), ['buy', 'ration'])
  const localWar = { ...wealthy, rules: { ...wealthy.rules, wartime: {} }, war: { local: {} } }
  assert(environmentScene(famine, family, 20, localWar).options[0].effects.means
    < environmentScene(famine, family, 20, wealthy).options[0].effects.means)
})

test('severe flood removes most household resources and opens an aftermath choice', () => {
  const { state, act } = fixture({ flood: forced('flood') })
  act('skip')
  const means = state().stats.means
  act('choose', 'evacuate')
  assert.equal(state().stats.means, means - Math.round(means * 0.95))
  act('review')
  act('skip')
  assert.equal(state().event.title, '暂住处只能挤几天')
})

test('a flood at age three stays in the save and blocks personal water disasters until age 25', () => {
  const { state, act, save } = fixture({ flood: forced('flood') }, config.losses, 7, 3)
  act('skip')
  assert.equal(state().age, 3)
  act('choose', 'evacuate')
  act('review')
  act('skip')
  act('choose', 'share')
  act('review')
  act('skip')
  act('choose', 'repair')
  act('review')
  const oldSave = JSON.parse(JSON.stringify(save()))
  delete oldSave.runs[lifeKey(oldSave.active)].chances[0].rules.waterIncidents
  const loaded = loadGame({ getItem: () => JSON.stringify(oldSave) })
  assert.equal(getLife(loaded).state.completed.get(waterIncidentKey).age, 3)
  assert.equal(loaded.runs[lifeKey(loaded.active)].chances.at(-1).fromAge, 4)
  act('skip')
  assert.equal(state().event.environment.kind, 'flood')
  assert.equal(state().age, 25)
})

test('neighborhood flooding and water-route danger share the regional flood cooldown', () => {
  const period = { year: 736 }
  const year = 751
  const date = lifeDate(period, calendarDay(year, 12, 31) - calendarDay(period.year))
  const family = { group: 'rural', tag: 'water' }
  const rules = {
    ...lifeChances, history: {}, milestones: {}, roleEvents: { 'neighbor-flood': 100 },
    accident: { ...lifeChances.accident, water: { fromAge: 12, percent: 100 } },
  }
  const state = { rules, stats: { means: 38, health: 60 }, completed: new Map(), parents: [],
    place: '江南', military: false, environments: [] }
  const ids = () => eventsAtAge('tang', period, family, date.age, state, 7, date).map(event => event.id)
  assert(ids().includes('neighbor-flood@751'))
  assert(ids().includes('accident@751'))
  state.completed.set(waterIncidentKey, { age: 3 })
  assert(!ids().includes('neighbor-flood@751'))
  assert(!ids().includes('accident@751'))
})

test('earthquake can remove a living relative and persist the resulting farewell', () => {
  const { state, act, save } = fixture({ earthquake: forced('earthquake') },
    { ...config.losses, earthquake: { ...config.losses.earthquake, familyLossPercent: [100, 100], shelterRiskMultiplier: 0 } })
  act('skip')
  const initial = state()
  assert.equal(initial.event.options[0].familyRiskPercent, 0)
  const unharmed = outcomeFor(initial.event.options[0], initial, initial.event, 7)
  assert.equal(unharmed.lostRelative, undefined)
  assert.equal(unharmed.episodeStart.node, 'repair')
  const amongFamily = outcomeFor(initial.event.options[1],
    { parents: [], child: true }, initial.event, 7)
  assert.equal(amongFamily.child, false)
  assert.equal(amongFamily.lostRelative, '孩子')

  act('choose', 'search')
  const name = state().pending.option.lostRelative
  assert(initial.parents.includes(name))
  assert(!state().parents.includes(name))
  assert(state().completed.has(`bereavement-${name}`))
  assert.equal(state().death, null)
  assert.deepEqual(state().familyLosses, [name])
  const loaded = loadGame({ getItem: () => JSON.stringify(save()) })
  assert.deepEqual(getLife(loaded).state.familyLosses, [name])
  assert.equal(getLife(loaded).state.episode.node, 'farewell')
  act('review')
  act('skip')
  assert.equal(state().event.title, '亲友来帮着料理后事')
})

function famineJourney(age = 24) {
  const run = fixture({
    drought: forced('drought'),
    famine: { ...forced('famine'), percent: 0, afterDroughtPercent: 100, lagDays: 2 },
  }, config.losses, 7, age)
  const { state, act } = run
  const choose = option => {
    act('choose', option)
    act('review')
    act('skip')
  }
  act('skip')
  choose('save')
  choose('reserve')
  assert.match(state().event.dilemma, /粮价也跟着涨了/)
  choose('ration')
  assert.equal(state().event.title, '家里断了粮，只得出门')
  const departureDay = state().day
  choose('depart')
  assert.equal(state().day, departureDay + 10)
  return run
}

test('the famine journey crosses an active war and gives distinct kin and work destinations', () => {
  for (const [decision, place, travelDays, lastChoice, role] of [
    ['seek-kin', '内陆', 9, 'stay-with-kin', null],
    ['detour', '东南', 12, 'take-work', '雇工'],
  ]) {
    const { state, act, save } = famineJourney()
    assert.equal(state().event.title, '逃荒途中撞上战乱')
    assert.equal(state().place, '江南')
    assert.equal(state().event.place, '洛阳')
    assert.equal(state().event.war.id, 'an-shi')
    const rerouteDay = state().day
    act('choose', decision)
    assert.equal(state().place, '洛阳')
    const restored = loadGame({ getItem: () => JSON.stringify(save()) })
    assert.equal(getLife(restored).state.episode.travel.destination, place)
    act('review')
    act('skip')
    assert.equal(state().day, rerouteDay + travelDays)
    assert.equal(state().event.place, place)
    act('choose', lastChoice)
    assert.equal(state().place, place)
    assert.equal(state().role, role)
    assert(!state().episodes.length)
  }
})

test('the same famine route can reach its original destination outside the war years', () => {
  const { state, act } = famineJourney(17)
  assert.equal(state().event.title, '到了途中约好的歇脚处')
  assert.equal(state().event.war, undefined)
  act('choose', 'continue')
  act('review')
  act('skip')
  assert.equal(state().event.title, '到北方重新找营生')
  act('choose', 'take-work')
  assert.equal(state().place, '北方')
  assert.equal(state().role, '雇工')
})
