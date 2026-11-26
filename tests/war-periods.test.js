import assert from 'node:assert/strict'
import test from 'node:test'
import { campaigns } from '../src/data/campaigns.js'
import { historySoFar } from '../src/data/calendar.js'
import { lifeChances } from '../src/data/life-config.js'
import { bannerAt, transitionArt } from '../src/data/period-art.js'
import { warAt, warsSoFar } from '../src/data/war-periods.js'
import { calendarDay, lifeDate, withBirthday } from '../src/life-date.js'
import { eventsAtAge } from '../src/life-events.js'
import { yearlyEventIds } from '../src/event-chances.js'
import { gameReducer, getLife, lifeKey, loadGame } from '../src/game.js'
import { globalWarImpact } from '../src/data/events/wartime.js'
import { warImpactPercent } from '../src/war-exposure.js'
import { banditryPercent } from '../src/data/events/banditry.js'

const period = { year: 736 }
const on = (year, month, day) => lifeDate(period, calendarDay(year, month, day) - calendarDay(period.year))

test('war starts and ends on the configured days and regional phases can end sooner', () => {
  assert.equal(warAt('tang', on(755, 12, 15), '关中'), null)
  assert.equal(warAt('tang', on(755, 12, 16), '关中').id, 'an-shi')
  assert(warAt('tang', on(757, 10, 31), '关中').local)
  assert.equal(warAt('tang', on(757, 11, 1), '关中').local, undefined)
  assert(warAt('tang', on(763, 2, 17), '洛阳').local)
  assert.equal(warAt('tang', on(763, 2, 18), '洛阳'), null)
  assert.equal(warsSoFar('tang', on(764, 1, 1))[0].id, 'an-shi')
  assert(!historySoFar('tang', on(755, 12, 15)).some(event => event.id === 'tang-755'))
})

test('people with different birthdays encounter the same wartime and disaster dates at different ages', () => {
  const late = withBirthday(period, calendarDay(period.year, 12, 25) - calendarDay(period.year))
  const day = calendarDay(756, 12, 1) - calendarDay(period.year)
  const rules = { ...lifeChances, history: {}, milestones: {}, roleEvents: {}, seriousIllness: [] }
  const status = { rules, stats: { health: 70 }, completed: new Map(), parents: [], place: '河西' }
  for (const [birthday, age] of [[period, 20], [late, 19]]) {
    const date = lifeDate(birthday, day)
    assert.equal(date.age, age)
    assert.equal(warAt('tang', date, status.place).id, 'an-shi')
    const events = eventsAtAge('tang', birthday, { place: status.place, group: 'trade' }, age, status, 7, date)
    const quake = events.find(event => event.id === 'tang-quake-756@756')
    assert.equal(quake?.absoluteDay, calendarDay(756, 12, 1))
  }
})

test('front, recruitment and supply events require an active war in the current region', () => {
  const rules = {
    ...lifeChances, roleEvents: {}, milestones: {}, history: {}, seriousIllness: [],
    military: { fromAge: 17, throughAge: 100, percent: 100 },
    wartime: { ...lifeChances.wartime, recruitPercent: 100, disruptionPercent: 100 },
  }
  function events(date, place, military) {
    const status = { rules, stats: { health: 70 }, completed: new Map(), parents: [], place, military }
    return eventsAtAge('tang', period, { place, group: 'trade' }, date.age, status, 7, date).map(event => event.id)
  }
  assert(events(on(756, 12, 31), '关中', true).includes('front@756'))
  assert(events(on(756, 12, 31), '关中', false).includes('wartime-recruit@756'))
  assert(events(on(756, 12, 31), '关中', false).includes('wartime-supplies@756'))
  assert(!events(on(755, 12, 31), '关中', true).includes('front@755'))
  assert(!events(on(755, 12, 31), '关中', false).includes('wartime-recruit@755'))
  assert(!events(on(755, 12, 31), '江南', true).includes('front@755'))
  assert(!events(on(754, 12, 31), '关中', true).includes('front@754'))
  assert(!events(on(763, 2, 18), '洛阳', true).includes('front@763'))
})

test('Chang’an direct exposure follows the local phase and entering a theatre uses its own start date', () => {
  const date = on(756, 7, 1)
  const local = warAt('tang', date, '关中')
  assert(!warAt('tang', on(755, 12, 31), '关中').local)
  assert(local.local)
  assert(!warAt('tang', on(755, 12, 31), '江南').local)
  const status = { rules: lifeChances, completed: new Map(), place: '关中' }
  const family = { group: 'rural' }
  const distant = warAt('tang', date, '江南')
  assert.equal(warImpactPercent(local, status, family), 55)
  assert.equal(warImpactPercent(distant, status, family), 4)
  const seen = []
  for (let seed = 0; seed < 100; seed++) {
    const event = globalWarImpact(local, status, family, date.age, seed)
    if (event) seen.push(event)
  }
  assert(seen.length > 0 && seen.length < 100)
  assert(seen.every(event => event.scheduleDay >= local.local.from))
  assert(warAt('tang', on(763, 11, 15), '关中').local)
  assert(!warAt('tang', on(763, 11, 15), '江南').local)
  assert(warAt('tang', on(784, 1, 1), '关中').local)
})

test('travel, current location, famine and local disorder change robbery risk with an eight-year gap', () => {
  const family = { group: 'rural' }
  const status = { rules: lifeChances, completed: new Map(), place: '关中', role: '农人' }
  const home = banditryPercent(family, 30, status, null)
  status.place = '河西'
  assert(banditryPercent(family, 30, status, null) > home)
  status.role = '行商'
  const travel = banditryPercent(family, 30, status, null)
  assert(travel > home)
  const local = warAt('tang', on(756, 12, 31), '河西')
  const remote = warAt('tang', on(756, 12, 31), '江南')
  assert(banditryPercent(family, 30, status, local) > banditryPercent(family, 30, status, remote))
  status.environments = [{ kind: 'famine' }]
  assert(banditryPercent(family, 30, status, local) > travel * 4)
  status.completed.set('road-bandits', { age: 25 })
  assert.equal(banditryPercent(family, 30, status, local), 0)
  assert(banditryPercent(family, 33, status, local) > 0)
  assert.equal(banditryPercent(family, 11, status, local), 0)
  status.military = true
  assert.equal(banditryPercent(family, 33, status, local), 0)
})

test('bandit choices continue across days and survive save reloads with a new cooldown', () => {
  for (const [option, settlement] of [['pay', 'returning'], ['escape', 'returning'], ['fight', 'shelter']]) {
    let game = gameReducer({ active: null, runs: {} }, { type: 'birth',
      dynasty: 'tang', period: 'kaiyuan', category: 'any', family: 'T18', seed: 7 })
    const route = lifeKey(game.active)
    const date = on(760, 1, 1)
    const rules = {
      ...lifeChances, history: {}, milestones: {}, roleEvents: {}, dailyChoices: {}, seriousIllness: [],
      wartime: { globalImpactPercent: 0 },
      sideJob: { ...lifeChances.sideJob, percent: 0 },
      accident: { ...lifeChances.accident, road: { fromAge: 12, percent: 0 } },
      banditry: { ...lifeChances.banditry, percent: { settled: 100, traveller: 100 }, maximumPercent: 100 },
    }
    Object.assign(game.runs[route], { birthDay: 0, dailyFrom: 0, born: true, age: date.age, day: date.day, chances: [{ fromAge: 0, rules }] })
    const act = (type, option) => {
      const { state } = getLife(game)
      const next = gameReducer(game, { type, route, event: state.event?.id, day: state.day, option })
      assert.notEqual(next, game)
      game = next
    }
    act('skip')
    assert.equal(getLife(game).state.event.id, 'road-bandits@760')
    act('choose', option)
    assert.equal(getLife(game).state.episode.node, settlement)
    const loaded = loadGame({ getItem: () => JSON.stringify(game) })
    assert.equal(getLife(loaded).state.episode.node, settlement)
    assert.equal(getLife(loaded).state.completed.get('road-bandits').age, date.age)
    act('review')
    act('skip')
    assert(getLife(game).state.event.id.startsWith('episode-banditry-'))
    act('choose', option === 'fight' ? 'account' : 'together')
    if (option !== 'fight') assert.equal(getLife(game).state.episodes.length, 0)
  }
})

test('the headline and art follow the current period and the chosen birth regime', () => {
  const [tang, ming] = campaigns
  assert.equal(bannerAt(tang, { year: 750 }).art, tang.art)
  assert.equal(bannerAt(ming, { year: 1600 }).art, ming.art)
  assert.equal(bannerAt(tang, { year: 700 }).art, transitionArt.wuzhou)
  assert.equal(bannerAt(tang, { year: 950 }).art, transitionArt.five)
  assert.equal(bannerAt(tang, { year: 960 }).art, transitionArt.song)
  assert.equal(bannerAt(ming, { year: 1645, place: '江南' }).art, transitionArt.nanming)
  assert.equal(bannerAt(ming, { year: 1645, place: '北方' }).art, transitionArt.qing)
  assert.equal(bannerAt(ming, { year: 1645, place: '北方' }, { year: 1645, regime: '南明' }).art, transitionArt.nanming)
  assert.equal(bannerAt(ming, { year: 1663 }).art, transitionArt.qing)
})

test('a family outside the theatre gets one war impact and carries it through to settlement', () => {
  const start = on(755, 12, 15)
  const started = on(755, 12, 16)
  const rules = {
    ...lifeChances, roleEvents: {}, milestones: {}, history: {}, dailyChoices: {}, seriousIllness: [],
    sideJob: { ...lifeChances.sideJob, percent: 0 },
    accident: { ...lifeChances.accident, road: { fromAge: 12, percent: 0 } },
    wartime: { ...lifeChances.wartime, globalImpactPercent: 100, indirectDelayDays: 1 },
  }
  let game = gameReducer({ active: null, runs: {} }, { type: 'birth',
    dynasty: 'tang', period: 'kaiyuan', category: 'any', family: 'T18', seed: 7 })
  const route = lifeKey(game.active)
  Object.assign(game.runs[route], { born: true, day: start.day, age: start.age, chances: [{ fromAge: 0, rules }] })
  const state = () => getLife(game).state
  function act(type, option) {
    const { day, event } = state()
    const next = gameReducer(game, { type, route, day, event: event?.id, option })
    assert.notEqual(next, game)
    game = next
  }

  assert.equal(state().war, null)
  assert.equal(state().event, null)
  act('skip')
  assert.equal(state().day, started.day)
  assert.equal(state().place, '江南')
  assert.equal(state().war.local, undefined)
  assert.equal(state().event.title, '战事扰了来往的买卖')
  assert.deepEqual(state().event.options.map(option => option.id), ['hold', 'aid'])
  act('choose', 'hold')
  act('review')
  act('skip')
  assert.equal(state().day, started.day + 3)
  act('choose', 'kin')
  act('review')
  act('skip')
  assert.equal(state().day, started.day + 9)
  act('choose', 'resume')
  assert.equal(state().pending.change.means, -2)
  const loaded = loadGame({ getItem: () => JSON.stringify(game) })
  assert.equal(getLife(loaded).state.pending.change.means, -2)
  act('review')
  const { age, ...later } = on(756, 4, 1)
  Object.assign(game.runs[route], { age, day: later.day })
  assert(!state().event?.id.startsWith('wartime-impact-an-shi'))
})

test('the same world clock changes non-combat work far from the theatre', () => {
  const beforeDate = on(755, 12, 15)
  const warDate = on(755, 12, 16)
  const rules = {
    ...lifeChances, seriousIllness: [],
    sideJob: { fromAge: 17, throughAge: 65, percent: 100 },
    wartime: { ...lifeChances.wartime, sideJobMultiplier: { local: 0, indirect: 0 } },
  }
  const state = { rules, stats: { health: 70 }, parents: [] }
  const family = { group: 'rural' }
  for (const place of ['江南', '关中']) {
    const before = yearlyEventIds(family, beforeDate.age, state, 7, warAt('tang', beforeDate, place))
    const ongoing = yearlyEventIds(family, warDate.age, state, 7, warAt('tang', warDate, place))
    assert(before.includes('ordinary'))
    assert(!ongoing.includes('ordinary'))
  }
})
