import assert from 'node:assert/strict'
import test from 'node:test'
import { historyByDynasty, historySoFar } from '../src/data/calendar.js'
import { lifeChances } from '../src/data/life-config.js'
import { expandedHistoryChances } from '../src/data/history/chances.js'
import { historicalScene } from '../src/data/events/historical.js'
import { episodes } from '../src/data/events/episodes.js'
import { eventsAtAge } from '../src/life-events.js'
import { calendarDay, lifeDate } from '../src/life-date.js'
import { gameReducer, getLife, lifeKey, loadGame } from '../src/game.js'

const newRecords = Object.values(historyByDynasty).flat().filter(record => record.theme)

test('new history entries have a matching probability, dated source, and working cross-day branches', () => {
  assert.equal(newRecords.length, 47)
  const allIds = Object.values(historyByDynasty).flat().map(record => record.id)
  assert.equal(new Set(allIds).size, allIds.length)
  assert.equal(Object.keys(expandedHistoryChances).length, newRecords.length)
  for (const record of newRecords) {
    assert(record.from >= calendarDay(record.year))
    assert(record.through < calendarDay(record.year + 1))
    assert(record.through >= record.from)
    assert.match(record.source.url, /^https:\/\//)
    assert(!record.source.title.includes('undefined'))
    assert(lifeChances.history[record.id])
    for (const age of [8, 25]) {
      const event = historicalScene(record, { eraId: '' }, age, { place: record.regions[0], rules: lifeChances })
      assert(event.dilemma)
      assert(event.options.length >= 2)
      const definition = episodes[event.episodeKind]
      assert(definition)
      assert(event.options.every(option => definition.start[option.id]))
      assert.equal(event.scheduleFrom, record.from)
    }
  }
})

test('geometry opportunities follow both family background and current occupation, within their historical year', () => {
  const period = { year: 1580 }
  const record = newRecords.find(record => record.id === 'ming-geometry-1607')
  const rules = {
    ...lifeChances, milestones: {}, history: { [record.id]: { near: 100, far: 0 } },
    roleEvents: {}, dailyChoices: {}, seriousIllness: [], banditry: null,
    wartime: { globalImpactPercent: 0 },
  }
  const status = { rules, stats: { health: 75, means: 35 }, parents: [], completed: new Map(), place: '江南', role: '农人' }
  const family = { group: 'rural' }
  const hasOpportunity = year => {
    const date = lifeDate(period, calendarDay(year, 12, 31) - calendarDay(period.year))
    return eventsAtAge('ming', period, family, date.age, status, 7, date).some(event => event.id.startsWith(record.id))
  }
  assert(!hasOpportunity(1607))
  status.role = '读书人'
  assert(hasOpportunity(1607))
  assert(!hasOpportunity(1606))
  assert(!hasOpportunity(1608))
  status.place = '西南'
  assert(!hasOpportunity(1607))
  const archive = historySoFar('ming', { year: 1607, absoluteDay: calendarDay(1607, 12, 31), rules })
  assert(archive.some(event => event.id === record.id))
})

test('new political news cannot arrive before its configured historical window', () => {
  const record = newRecords.find(record => record.id === 'tang-xuanwu-626')
  const period = { year: 618 }
  const status = {
    rules: { ...lifeChances, milestones: {}, history: { [record.id]: { near: 100, far: 100 } }, roleEvents: {},
      seriousIllness: [], banditry: null },
    stats: { means: 38, health: 75 }, place: '关中', parents: [], completed: new Map(),
  }
  const date = day => lifeDate(period, day - calendarDay(period.year))
  const early = date(record.from - 1)
  const later = date(record.through)
  const events = day => eventsAtAge('tang', period, { group: 'rural' }, day.age, status, 7, day)
  assert(!events(early).some(event => event.id.startsWith(record.id)))
  assert(events(later).some(event => event.id.startsWith(record.id)))
  assert(!historySoFar('tang', { ...early, rules: status.rules }).some(event => event.id === record.id))
})

test('a historical household tax decision continues through the normal game and saves with its source', () => {
  let game = gameReducer({ active: null, runs: {} }, { type: 'birth',
    dynasty: 'ming', period: 'jiajing', category: 'any', family: 'M01', seed: 7 })
  const route = lifeKey(game.active)
  const { period } = getLife(game)
  const record = newRecords.find(record => record.id === 'ming-single-whip-1581')
  const rules = {
    ...lifeChances, milestones: {}, history: { [record.id]: { near: 100, far: 0 } },
    roleEvents: {}, dailyChoices: {}, seriousIllness: [], banditry: null,
    parentLoss: { father: { fromAge: 200 }, mother: { fromAge: 200 } },
    wartime: { globalImpactPercent: 0 },
    sideJob: { ...lifeChances.sideJob, percent: 0 },
    accident: { ...lifeChances.accident, road: { fromAge: 200, percent: 0 } },
  }
  Object.assign(game.runs[route], { born: true, age: 1581 - period.year,
    day: calendarDay(1581) - calendarDay(period.year), chances: [{ fromAge: 0, rules }] })
  function act(type, option) {
    const { state } = getLife(game)
    const next = gameReducer(game, { type, route, day: state.day, event: state.event?.id, option })
    assert.notEqual(next, game)
    game = next
  }
  act('skip')
  assert.equal(getLife(game).state.event.title, '一条鞭法推广')
  act('choose', 'share')
  const firstDay = getLife(game).state.day
  const loaded = loadGame({ getItem: () => JSON.stringify(game) })
  assert.equal(getLife(loaded).state.episode.kind, 'history-work')
  assert.equal(getLife(loaded).state.pending.event.source.url, record.source.url)
  act('review')
  act('skip')
  assert.equal(getLife(game).state.day, firstDay + 5)
  act('choose', 'together')
  assert.equal(getLife(game).state.episodes.length, 0)
})
