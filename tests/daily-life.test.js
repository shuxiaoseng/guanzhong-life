import assert from 'node:assert/strict'
import test from 'node:test'
import { lifeChances } from '../src/data/life-config.js'
import { dailyChoiceAt, dailyEntryOn, dailyLifeOn, isLightDailyResult } from '../src/daily-life.js'
import { illnessPercentAt, randomFor } from '../src/event-chances.js'
import { gameReducer, getLife, lifeKey, loadGame, saveGame, successChance } from '../src/game.js'
import { eventsAtAge } from '../src/life-events.js'
import { calendarDay, firstDayOfAge, lifeDate, withBirthday } from '../src/life-date.js'
import { getPeriod } from '../src/data/eras.js'
import { resolveOrigin } from '../src/origins.js'
import { matches } from '../src/story-events.js'
import { lastOrdinaryOpportunity, lastStoryDecision } from '../src/ordinary-opportunities.js'

function createLife({ seed = 7, dynasty = 'tang', period = 'kaiyuan', family = 'T11', birthDay = 0, age = 0, at, rules = {} } = {}) {
  let game = gameReducer({ active: null, runs: {} }, { type: 'birth', dynasty, period, category: 'any', family, seed })
  const route = lifeKey(game.active)
  const save = game.runs[route]
  const era = withBirthday(getPeriod(dynasty, period), birthDay)
  game.runs[route] = {
    ...save, birthDay, dailyFrom: birthDay, age, day: at ?? firstDayOfAge(era, age), born: true,
    chances: [{ fromAge: 0, rules: { ...lifeChances, ordinaryOpportunities: undefined, history: {}, milestones: {}, roleEvents: {}, dailyChoices: {},
      seriousIllness: [{ fromAge: 0, percent: 0 }], sideJob: { ...lifeChances.sideJob, percent: 0 },
      wartime: { ...lifeChances.wartime, globalImpactPercent: 0 }, environment: null, ...rules } }],
  }
  return game
}

const stateOf = game => getLife(game).state
const act = (game, type, more = {}) => gameReducer(game, {
  type, route: lifeKey(game.active), event: stateOf(game).event?.id, day: stateOf(game).day, ...more,
})
const advance = game => act(game, 'advance')
const skip = game => act(game, 'skip')
const choose = (game, option) => act(game, 'choose', { option })
const review = game => act(game, 'review')

function goToDay(game, day) {
  while (stateOf(game).day < day) {
    const next = advance(game)
    assert.notEqual(next, game, stateOf(game).event?.title)
    game = next
  }
  return game
}

function reload(game) {
  let persisted
  saveGame(game, { setItem: (_key, value) => { persisted = value } })
  return loadGame({ getItem: () => persisted })
}

function scheduledDay(seed, era, age, event) {
  const from = firstDayOfAge(era, age)
  const length = firstDayOfAge(era, age + 1) - from
  return from + Math.floor(randomFor(seed, `event-day:${event}:${era.year + age}`) * length)
}

test('leap days advance date without changing age until the new year', () => {
  const era = { year: 736 }
  assert.deepEqual([58, 59, 60, 365, 366].map(day => {
    const { age, month, dayOfMonth } = lifeDate(era, day)
    return [age, month, dayOfMonth]
  }), [[0, 2, 28], [0, 2, 29], [0, 3, 1], [0, 12, 31], [1, 1, 1]])
})

test('new births draw a day within the chosen year and keep it across reloads', () => {
  for (const dynasty of ['tang', 'ming']) {
    const period = dynasty === 'tang' ? 'kaiyuan' : 'wanli@1600'
    const action = { type: 'birth', dynasty, period, category: 'any' }
    const empty = { active: null, runs: {} }
    const a = gameReducer(empty, { ...action, seed: 1 })
    const b = gameReducer(a, { ...action, seed: 2, replace: true })
    const state = stateOf(a)
    assert.equal(state.year, getPeriod(dynasty, period).year)
    assert.equal(state.age, 0)
    assert.notEqual(state.day, stateOf(b).day)
    assert(state.day > 0 && state.day < state.yearLength)
    assert.equal(stateOf(reload(a)).absoluteDay, state.absoluteDay)
    assert.equal(stateOf(act(a, 'grow')).absoluteDay, state.absoluteDay)
  }

  const leapDay = 59
  const seed = Array.from({ length: 2048 }, (_, seed) => seed)
    .find(seed => Math.floor(randomFor(seed, 'birth-day') * 366) === leapDay)
  const born = gameReducer({ active: null, runs: {} }, { type: 'birth', dynasty: 'tang', period: 'kaiyuan', category: 'any', seed })
  const { period, state } = getLife(born)
  assert.deepEqual([state.month, state.dayOfMonth], [2, 29])
  const dates = [[737, 2, 27, 0], [737, 2, 28, 1], [740, 2, 28, 3], [740, 2, 29, 4]]
  for (const [year, month, day, age] of dates) {
    assert.equal(lifeDate(period, calendarDay(year, month, day) - calendarDay(period.year)).age, age)
  }
})

test('a personal milestone can cross January 1 without repeating or losing its save history', () => {
  const game = createLife({ seed: 2, birthDay: 281, age: 26, rules: { milestones: { household: 100 } } })
  const { period } = getLife(game)
  const startOfNextYear = calendarDay(763) - calendarDay(period.year)
  const newYear = lifeDate(period, startOfNextYear)
  assert.equal(newYear.age, 26)
  const milestone = skip(game)
  const { event, age, year, day } = stateOf(milestone)
  assert.deepEqual([event.id, age, year], ['household@762', 26, 763])
  assert(day >= startOfNextYear)
  const selected = choose(milestone, 'leave')
  assert.equal(stateOf(reload(selected)).pending?.event.absoluteDay, event.absoluteDay)
  assert.equal(stateOf(reload(selected)).journal.filter(entry => entry.event.id.startsWith('household@')).length, 1)
})

test('fast forward preserves each daily draw and stops on the same day as single stepping', () => {
  const start = createLife({ rules: { seriousIllness: [{ fromAge: 0, percent: 100 }] } })
  const jumped = skip(start)
  let stepped = start
  while (stateOf(stepped).day < stateOf(jumped).day) stepped = advance(stepped)
  assert.deepEqual(jumped, stepped)
  assert.equal(stateOf(jumped).event.id.split('@')[0], 'illness')
  const log = stateOf(jumped).recent
  assert.equal(log.length, 7)
  assert(log.every((entry, index) => !index || entry.text !== log[index - 1].text))
  const history = stateOf(jumped).dailyHistory
  assert.equal(history.length, 14)
  assert.deepEqual(stateOf(reload(jumped)).dailyHistory, history)
  assert.equal(advance(jumped), jumped)
})

test('skip crosses quiet years and stops at the first choice even when it is tomorrow', () => {
  const period = getPeriod('tang', 'kaiyuan')
  const day = scheduledDay(7, period, 8, 'childhood')
  const rules = { milestones: { childhood: 100 } }
  const later = skip(createLife({ rules }))
  assert.equal(stateOf(later).day, day)
  assert.equal(stateOf(later).event.id, 'childhood@744')
  const near = createLife({ age: lifeDate(period, day - 1).age, at: day - 1, rules })
  assert.deepEqual(skip(near), advance(near))
  assert.equal(stateOf(skip(near)).event.id, 'childhood@744')
})

test('daily pool uses family, occupation, and attributes', () => {
  const family = { group: 'trade' }
  const draw = status => [7, 11, 23, 41].flatMap(seed => Array.from({ length: 75 }, (_, day) => dailyLifeOn(seed,
    { day, age: 26, month: 5 }, { family, status })))
  const ordinary = draw({ stats: { health: 65, means: 50 }, role: '店主' })
  assert(ordinary.some(line => line.includes('铺面正常经营')))
  assert(ordinary.some(line => line.includes('核对件数')))
  assert(!ordinary.some(line => line.includes('仍乏')))
  const hurt = draw({ stats: { health: 20, means: 50 }, role: '店主' })
  assert(hurt.some(line => line.includes('仍乏')))
})

test('a single caregiver has fourteen actions and recent actions stay out of the draw', () => {
  const context = { family: { group: 'rural' }, status: { rules: lifeChances,
    origin: { care: ['mother'], people: { mother: { label: '母亲' } } } } }
  const recent = []
  const seen = new Set()
  for (let day = 100; day < 190; day++) {
    const entry = dailyEntryOn(7, { age: 1, day }, context, recent)
    assert(!recent.slice(-7).some(item => item.dailyId === entry.dailyId))
    assert.match(entry.text, /母亲/)
    seen.add(entry.dailyId)
    recent.push({ ...entry, day })
    if (recent.length > 14) recent.shift()
  }
  assert.equal(seen.size, 14)
})

test('a wording variant shares its scene cooldown with the already-seen version', () => {
  const context = { family: { group: 'trade' }, status: { rules: lifeChances, role: '店主', stats: {} } }
  const date = { age: 30, day: 100, month: 5 }
  const history = [{ day: 96, text: '铺面正常经营，你在打烊前对清了今日的账。' }]
  for (let seed = 0; seed < 100; seed++) {
    assert.notEqual(dailyEntryOn(seed, date, context, history).dailyId, 'shop-closing-account')
  }
})

test('an ordinary choice needs the right role and waits out its cooldown after use', () => {
  const rules = { dailyChoices: { 'daily-shop-end': 100 } }
  const date = { age: 23, day: 8500 }
  const status = { rules, role: '店主', completed: new Map() }
  const context = { family: { group: 'trade' }, status }
  assert.equal(dailyChoiceAt(7, date, context).id, 'daily-shop-end@8500')
  status.role = '行商'
  assert.equal(dailyChoiceAt(7, date, context), null)
  status.role = '店主'
  status.completed.set('daily-shop-end', { day: 8101 })
  assert.equal(dailyChoiceAt(7, date, context), null)
  assert.equal(dailyChoiceAt(7, { ...date, day: 8501 }, context).id, 'daily-shop-end@8501')
})

test('repeat cooldown leaves first-time daily choices and earned follow-ups available', () => {
  const date = { age: 25, day: 9000, month: 5 }
  const completed = new Map([['daily-shop-end', { day: 8510 }]])
  const rules = { ...lifeChances, dailyChoices: { 'daily-shop-end': 100, 'daily-market-strength': 100 } }
  const context = { family: { group: 'trade' }, status: { rules, completed, role: '店主', military: false, place: '关中', stats: { health: 60 } } }
  assert.equal(dailyChoiceAt(7, date, context).id, 'daily-market-strength@9000')
  assert.equal(dailyChoiceAt(7, { ...date, day: 9001 }, context).id, 'daily-market-strength@9001')
  completed.set('daily-market-strength', { day: 8992 })
  completed.set('daily-market-strength-won', { day: 8992, place: '关中' })
  rules.dailyChoices['daily-market-hauling'] = 100
  assert.equal(dailyChoiceAt(7, { ...date, day: 8999 }, context).id, 'daily-market-hauling@8999')
})

test('a mild illness needs thirty continuous days of low health and respects illness recovery', () => {
  const rules = { ...lifeChances, dailyChoices: { 'daily-take-a-break': 100 } }
  const date = { age: 18, day: 300, month: 5 }
  const status = { rules, stats: { health: 30 }, completed: new Map(), healthHistory: [{ day: 270, health: 30 }] }
  const context = { family: { group: 'rural' }, status }
  const check = (changes = {}) => dailyChoiceAt(7, { ...date, ...changes }, context)
  assert.equal(check({ age: 7 }), null)
  assert.equal(check({ day: 299 }), null)
  assert.equal(check().id, 'daily-take-a-break@300')
  status.stats.health = 85
  assert.equal(check(), null)
  status.stats.health = 30
  status.healthHistory.push({ day: 275, health: 37 }, { day: 276, health: 30 })
  assert.equal(check(), null)
  assert(check({ day: 306 }))
  status.episodes = [{ kind: 'illness' }]
  assert.equal(check({ day: 306 }), null)
  status.episodes = []
  status.completed.set('illness-recovery', { day: 290 })
  assert.equal(check({ day: 319 }), null)
  assert(check({ day: 320 }))
  status.completed.set('daily-take-a-break', { day: 320 })
  status.completed.set('mild-illness-handled', { day: 320 })
  assert.equal(check({ day: 620 }), null)
  status.healthHistory.push({ day: 540, health: 42 }, { day: 590, health: 30 })
  assert.equal(check({ day: 619 }), null)
  assert(check({ day: 620 }))
})

test('ordinary daily scenes share one monthly draw and replay the same choice', () => {
  const seed = 5
  const year = getPeriod('tang', 'kaiyuan').year + 16
  const month = 5
  const absolute = calendarDay(year, month)
  const day = absolute - calendarDay(year - 16)
    + Math.floor(randomFor(seed, `ordinary-daily-day:${year}:${month}`) * 31)
  const rules = {
    ordinaryOpportunities: { ...lifeChances.ordinaryOpportunities, roleYear: [], dailyMonth: [{ fromAge: 0, percent: 100 }] },
    dailyChoices: { 'daily-market-strength': 100, 'daily-well-neighbor': 100 },
  }
  const start = createLife({ seed, age: 16, at: day - 1, rules })
  assert.equal(stateOf(start).event, null)
  const walked = advance(start)
  const jumped = skip(start)
  assert.equal(stateOf(jumped).day, day)
  assert.equal(stateOf(reload(jumped)).event.id, stateOf(walked).event.id)
  assert.equal(stateOf(jumped).event.ordinaryOpportunity, true)
  const result = choose(jumped, stateOf(jumped).event.options[0].id)
  const replay = stateOf(reload(result))
  assert.equal(replay.completed.get(lastOrdinaryOpportunity).day, day)
  assert.equal(replay.pending.option.id, stateOf(result).pending.option.id)
  assert.equal(stateOf(review(result)).event, null)

  const { family, state } = getLife(jumped)
  const expanded = { ...state, rules: { ...state.rules, dailyChoices: { ...rules.dailyChoices, 'daily-muddy-cart': 100 } } }
  assert.ok(dailyChoiceAt(seed, state, { family, status: expanded })?.ordinaryOpportunity)
  for (const [key, blockedDay] of [[lastOrdinaryOpportunity, day - 20], [lastStoryDecision, day]]) {
    const completed = new Map(expanded.completed)
    completed.set(key, { day: blockedDay })
    assert.equal(dailyChoiceAt(seed, state, { family, status: { ...expanded, completed } }), null)
  }
})

test('light daily results can review and skip in one step while consequential choices keep their report', () => {
  const rules = dailyChoices => ({
    ordinaryOpportunities: { ...lifeChances.ordinaryOpportunities, roleYear: [], dailyMonth: [{ fromAge: 0, percent: 100 }] },
    dailyChoices,
  })
  const start = createLife({ age: 11, rules: rules({ 'daily-kiln-watch': 100 }) })
  const choice = skip(start)
  assert.match(stateOf(choice).event.id, /^daily-kiln-watch@/)
  const result = reload(choose(choice, stateOf(choice).event.options[0].id))
  assert(isLightDailyResult(stateOf(result).pending))
  const next = reload(act(result, 'review-and-skip'))
  assert.deepEqual(stateOf(next).journal, stateOf(result).journal)
  assert.equal(stateOf(next).pending, null)
  assert.equal(stateOf(next).day, stateOf(skip(review(result))).day)
  assert.equal(stateOf(next).event.id, stateOf(skip(review(result))).event.id)

  const withRisk = skip(createLife({ age: 16, rules: rules({ 'daily-fraud': 100 }) }))
  assert.match(stateOf(withRisk).event.id, /^daily-fraud@/)
  const fullReport = choose(withRisk, 'buy')
  assert(!isLightDailyResult(stateOf(reload(fullReport)).pending))
  assert.equal(act(fullReport, 'review-and-skip'), fullReport)
})

test('expanded monthly choices cover childhood, ordinary work and camp life', () => {
  const cases = [
    { age: 10, group: 'service', role: null, military: false, minimum: 6 },
    { age: 30, group: 'service', role: '雇工', military: false, minimum: 13 },
    { age: 30, group: 'rural', role: '农人', military: false, minimum: 16 },
    { age: 30, group: 'trade', role: '店主', military: false, minimum: 16 },
    { age: 30, group: 'military', role: '军士', military: true, minimum: 5 },
  ]
  for (const dynasty of ['tang', 'ming']) {
    const year = dynasty === 'tang' ? 746 : 1590
    for (const { age, group, role, military, minimum } of cases) {
      const family = { group }
      const status = { role, military, place: '关中', completed: new Map(), rules: lifeChances,
        stats: { health: 60, force: 45, intellect: 45, ties: 45 } }
      const month = 7
      const start = calendarDay(year, month)
      const outcomes = new Set()
      for (let seed = 0; seed < 4096; seed++) {
        const day = Math.floor(randomFor(seed, `ordinary-daily-day:${year}:${month}`) * 31)
        const event = dailyChoiceAt(seed, { year, month, age, day, absoluteDay: start + day }, { dynasty, family, status })
        if (event) {
          assert.equal(event.ordinaryOpportunity, true)
          outcomes.add(event.id.split('@')[0])
        }
      }
      assert(outcomes.size >= minimum, `${dynasty}/${role ?? age}: ${outcomes.size}`)
      if (military) assert([...outcomes].every(id => id.startsWith('daily-camp-')))
    }
  }
})

test('taking extra change survives fast forward and save replay without granting public trust', () => {
  const seed = 5
  const age = 16
  const year = getPeriod('tang', 'kaiyuan').year + age
  const month = 5
  const day = calendarDay(year, month) - calendarDay(year - age)
    + Math.floor(randomFor(seed, `ordinary-daily-day:${year}:${month}`) * 31)
  const rules = {
    ordinaryOpportunities: { ...lifeChances.ordinaryOpportunities, roleYear: [], dailyMonth: [{ fromAge: 0, percent: 100 }] },
    dailyChoices: { 'daily-extra-change': lifeChances.dailyChoices['daily-extra-change'] },
  }
  const start = createLife({ seed, age, at: day - 1, rules })
  const atChoice = skip(start)
  assert.deepEqual(atChoice, advance(start))
  assert.equal(stateOf(atChoice).event.id, `daily-extra-change@${day}`)
  const keep = stateOf(reload(choose(atChoice, 'keep')))
  const giveBack = stateOf(reload(choose(atChoice, 'return')))
  assert(keep.stats.means > giveBack.stats.means)
  assert.equal(keep.stats.ties, giveBack.stats.ties)
  assert.deepEqual(keep.disposition.evidence.profit.seen, ['daily-extra-change'])
  assert.equal(keep.disposition.active.profit, undefined)
  assert.equal(giveBack.disposition.evidence.profit, undefined)
})

test('an earned invitation takes precedence over the yearly pool and does not spend its cooldown', () => {
  const seed = 5
  const age = 24
  const era = getPeriod('tang', 'kaiyuan')
  const from = firstDayOfAge(era, age)
  const length = firstDayOfAge(era, age + 1) - from
  const day = from + Math.floor(randomFor(seed, `ordinary-role-day:${age}`) * length)
  const rules = {
    ordinaryOpportunities: { ...lifeChances.ordinaryOpportunities, roleYear: [{ fromAge: 0, percent: 100 }], dailyMonth: [] },
    dailyChoices: { 'daily-market-hauling': 100 },
    sideJob: { ...lifeChances.sideJob, percent: 100 },
  }
  const game = createLife({ seed, age, at: day, rules })
  const { family, state } = getLife(game)
  assert.equal(state.event.id, `ordinary@${era.year + age}`)
  const route = lifeKey(game.active)
  const earlier = (id, previousDay, completes) => {
    const date = lifeDate(era, previousDay)
    const option = { id: 'done', title: '已办完', outcome: '事情已有结果。', effects: {}, completes }
    return { age: date.age, day: date.day, event: id, option: option.id,
      scene: { ...date, id, title: '先前的差事', place: family.place, options: [option], authored: true, dailyChoice: true } }
  }
  game.runs[route].decisions = [
    earlier(`daily-market-strength@${day - 7}`, day - 7, ['daily-market-strength-won']),
    earlier(`daily-shop-end@${day - 1}`, day - 1, []),
  ]
  game.runs[route].reviewed = 2
  assert.equal(stateOf(game).event.id, `daily-market-hauling@${day}`)
  const taken = reload(choose(game, 'accept'))
  assert.equal(stateOf(taken).completed.get(lastOrdinaryOpportunity), undefined)
  assert.equal(stateOf(review(taken)).event, null)
})

test('a required milestone wins a collision without reserving the ordinary gap', () => {
  const age = 34
  const era = getPeriod('tang', 'kaiyuan')
  const from = firstDayOfAge(era, age)
  const length = firstDayOfAge(era, age + 1) - from
  const dateFor = (seed, key) => from + Math.floor(randomFor(seed, key) * length)
  const milestoneKey = `event-day:family-path:${era.year + age}`
  const roleKey = `ordinary-role-day:${age}`
  const seed = Array.from({ length: 4096 }, (_, index) => index)
    .find(value => dateFor(value, roleKey) === dateFor(value, milestoneKey))
  assert.ok(Number.isInteger(seed))
  const day = dateFor(seed, roleKey)
  const ordinaryOpportunities = { ...lifeChances.ordinaryOpportunities,
    roleYear: [{ fromAge: 0, percent: 100 }], dailyMonth: [] }
  const rules = { ordinaryOpportunities, sideJob: { ...lifeChances.sideJob, percent: 100 } }
  const start = createLife({ seed, age, at: day, rules })
  assert.match(stateOf(start).event.id, /^ordinary@/)
  const collision = createLife({ seed, age, at: day, rules: { ...rules, milestones: { 'family-path': 100 } } })
  assert.match(stateOf(collision).event.id, /^family-path@/)
  const processed = reload(choose(collision, stateOf(collision).event.options[0].id))
  assert.equal(stateOf(processed).completed.get(lastOrdinaryOpportunity), undefined)
  assert.equal(stateOf(review(processed)).event, null)
})

test('mild illness is reachable by fast forward, and free rest and work replay with distinct effects', () => {
  const age = 17
  const currentDay = firstDayOfAge(getPeriod('tang', 'kaiyuan'), age) + 34
  const seed = Array.from({ length: 100 }, (_, index) => index).find(value =>
    randomFor(value, `daily-choice:daily-take-a-break:${currentDay - 1}`) >= 0.1
    && randomFor(value, `daily-choice:daily-take-a-break:${currentDay}`) < 0.1)
  const start = createLife({ age, seed, at: currentDay, rules: { dailyChoices: { 'daily-take-a-break': 10 } } })
  const route = lifeKey(start.active)
  const run = start.runs[route]
  const { family } = getLife(start)
  const origin = run.origin ?? resolveOrigin(family, 'tang', 'kaiyuan', seed)
  start.runs[route] = { ...run, origin: { ...origin, initial: { ...origin.initial, health: 30, means: 0 } } }
  const before = { ...start, runs: { [route]: { ...start.runs[route], chances: [{ fromAge: 0, rules: {
    ...run.chances[0].rules, mildIllness: undefined, dailyChoices: { 'daily-take-a-break': 0 },
  } }] } } }
  assert(!stateOf(reload(before)).event?.id.startsWith('daily-take-a-break@'))
  assert.equal(stateOf(start).event.title, '身子不爽利，歇还是撑')
  for (const [option, direction] of [['rest', 1], ['work', -1]]) {
    const chosen = choose(start, option)
    const state = stateOf(reload(chosen))
    assert.equal(state.day, currentDay)
    assert.equal(Math.sign(state.pending.change.health), direction)
    assert.equal(state.pending.change.means > 0, option === 'work')
    assert.equal(state.death, null)
    assert(!stateOf(advance(review(chosen))).event?.id.startsWith('daily-take-a-break@'))
  }
  const oneDayBefore = { ...start, runs: { [route]: { ...start.runs[route], day: currentDay - 1 } } }
  assert.equal(stateOf(oneDayBefore).event, null)
  assert.deepEqual(skip(oneDayBefore), advance(oneDayBefore))
})

test('the scheduled illness draw responds to health once and skips the recovery window', () => {
  const age = 31
  const era = withBirthday(getPeriod('tang', 'kaiyuan'), 179)
  const seed = Array.from({ length: 1000 }, (_, value) => value)
    .find(value => randomFor(value, `event:illness:${age}`) >= 0.011 && randomFor(value, `event:illness:${age}`) < 0.020)
  const day = scheduledDay(seed, era, age, 'illness')
  const game = createLife({ age, at: day, seed, birthDay: 179, rules: { seriousIllness: lifeChances.seriousIllness } })
  const { campaign, period, family, state } = getLife(game)
  const route = lifeKey(game.active)
  const testHealth = health => {
    const run = game.runs[route]
    const origin = run.origin ?? resolveOrigin(family, campaign.id, game.active.period, seed)
    return { ...game, runs: { [route]: { ...run, origin: { ...origin, initial: { ...origin.initial, health } } } } }
  }
  const healthy = testHealth(85)
  assert(!stateOf(healthy).event?.id.startsWith('illness@'))
  assert.match(stateOf(testHealth(30)).event.id, /^illness@/)
  const adjusted = lifeChances.illnessHealth
  assert.equal(illnessPercentAt(age, lifeChances.seriousIllness, 60, adjusted), 1.5)
  assert.equal(illnessPercentAt(age, lifeChances.seriousIllness, 30, adjusted).toFixed(2), '2.10')
  assert.equal(illnessPercentAt(age, lifeChances.seriousIllness, 85, adjusted).toFixed(2), '1.05')
  const checks = (offset, daysSinceRecovery) => {
    const date = lifeDate(period, day + offset)
    const completed = daysSinceRecovery === undefined ? new Map() : new Map([['illness-recovery', { day: day - daysSinceRecovery }]])
    return eventsAtAge(campaign.id, period, family, date.age, { ...state, completed, stats: { ...state.stats, health: 30 } }, seed, date)
      .some(event => event.id.startsWith('illness@'))
  }
  assert(!checks(-1))
  assert(!checks(1))
  assert(!checks(0, 29))
  assert(checks(0, 30))
})

test('an old pending illness keeps its rules across reload and the next age activates new rules', () => {
  const age = 17
  const era = getPeriod('tang', 'kaiyuan')
  const at = firstDayOfAge(era, age + 1) - 1
  let game = createLife({ age, at, rules: { illnessHealth: undefined, dailyVariety: undefined, everydayLifeExpansion: undefined,
    seriousIllness: [{ fromAge: 0, percent: 100 }] } })
  assert.match(stateOf(game).event.id, /^illness@/)
  game = choose(game, 'home')
  const before = stateOf(game)
  game = reload(game)
  assert.deepEqual(stateOf(game).pending, before.pending)
  assert.equal(stateOf(game).rules.illnessHealth, undefined)
  assert.equal(stateOf(game).rules.ordinaryOpportunities, undefined)
  assert.equal(stateOf(game).rules.everydayLifeExpansion, undefined)
  assert.equal(stateOf(game).rules.dailyChoices['daily-extra-change'], undefined)
  game = advance(review(game))
  assert.equal(stateOf(game).age, age + 1)
  assert.deepEqual(stateOf(game).rules.illnessHealth, lifeChances.illnessHealth)
  assert.deepEqual(stateOf(game).rules.ordinaryOpportunities, lifeChances.ordinaryOpportunities)
  assert.equal(stateOf(game).episode.kind, 'illness')
  assert.equal(stateOf(game).rules.dailyVariety, true)
  assert.equal(stateOf(game).rules.everydayLifeExpansion, true)
  assert.equal(stateOf(game).rules.dailyChoices['daily-extra-change'], lifeChances.dailyChoices['daily-extra-change'])
})

test('the same market and muddy cart rolls distinguish strength, with viable alternatives', () => {
  const day = firstDayOfAge(getPeriod('tang', 'kaiyuan'), 16) + 130
  const cases = [
    ['daily-market-strength', 'compete', 'light-work', /一袋米/, /一点工钱/],
    ['daily-muddy-cart', 'push', 'unload', /收市前/, /市集已经散了/],
  ]
  for (const [id, option, alternative, strongText, weakText] of cases) {
    const seed = Array.from({ length: 50 }, (_, index) => index)
      .find(value => {
        const roll = randomFor(value, `outcome:${id}@${day}`)
        return roll >= 0.50 && roll < 0.65
      })
    const runAtStrength = force => {
      const game = createLife({ age: 16, at: day, seed, rules: { dailyChoices: { [id]: 100 } } })
      game.runs[lifeKey(game.active)].traits.force = force
      return game
    }
    const strong = runAtStrength(70)
    const weak = runAtStrength(29)
    const chance = game => {
      const state = stateOf(game)
      assert.equal(state.event.id, `${id}@${day}`)
      assert(state.event.options.some(item => item.id === alternative))
      return successChance(state.event.options.find(item => item.id === option), state)
    }
    assert(chance(strong) > chance(weak))
    const success = choose(strong, option)
    const failure = choose(weak, option)
    assert.match(stateOf(success).pending.option.outcome, strongText)
    assert.match(stateOf(failure).pending.option.outcome, weakText)
    assert.equal(stateOf(reload(success)).pending.option.outcome, stateOf(success).pending.option.outcome)
    assert.equal(stateOf(choose(weak, alternative)).pending.option.id, alternative)
    if (option === 'compete') {
      assert(stateOf(success).pending.change.means > stateOf(failure).pending.change.means)
      assert(stateOf(success).completed.has('daily-market-strength-won'))
      assert(!stateOf(failure).completed.has('daily-market-strength-won'))
    }
  }
})

test('well mediation requires a real local acquaintance and pays off without another choice', () => {
  const rules = { dailyChoices: { 'daily-well-neighbor': 100, 'daily-well-dispute': 100 } }
  const game = createLife({ age: 16, seed: 5, rules: { ...rules, dailyChoices: { 'daily-well-neighbor': 100 } } })
  const route = lifeKey(game.active)
  const met = review(choose(game, 'return'))
  const { day, place } = stateOf(met)
  const nextDay = day + lifeChances.dailyChoiceMinGap
  const changes = { ...met.runs[route], day: nextDay }
  changes.chances = [{ fromAge: 0, rules: { ...changes.chances[0].rules, ...rules } }]
  const atWell = { ...met, runs: { [route]: changes } }
  const state = stateOf(atWell)
  assert.equal(state.event.id, `daily-well-dispute@${nextDay}`)
  const ask = state.event.options.find(option => option.id === 'ask-neighbor')
  assert(ask)
  assert(successChance(ask, { ...state, stats: { ...state.stats, ties: 73 } })
    > successChance(ask, { ...state, stats: { ...state.stats, ties: 24 } }))
  const stranger = { ...state, place: `${place}以外`, stats: { ...state.stats, ties: 95 } }
  const strangerEvent = dailyChoiceAt(5, state, { family: getLife(atWell).family, status: stranger })
  assert(!strangerEvent.options.some(option => option.id === 'ask-neighbor'))
  const completed = new Map(state.completed)
  completed.set('last-move', { day: state.day - 1, place: '江南' })
  const { family } = getLife(atWell)
  const returned = { ...state, completed, rules: { ...state.rules, ordinaryOpportunities: lifeChances.ordinaryOpportunities } }
  assert.ok(matches(ask.when, { family, status: returned, day: state.day }))
  assert.ok(!matches(ask.when, { family, status: { ...returned, place: stranger.place }, day: state.day }))
  const settled = review(choose(atWell, 'ask-both'))
  const echo = goToDay(settled, nextDay + 3)
  assert.equal(stateOf(echo).event, null)
  assert.match(stateOf(echo).daily, /该你先提水/)
  assert.equal(stateOf(reload(echo)).daily, stateOf(echo).daily)
  assert.doesNotMatch(stateOf(advance(echo)).daily, /该你先提水/)
})

test('illness pauses on the third and fifth days, and replay keeps the recovery branch', () => {
  let game = skip(createLife({ rules: {
    seriousIllness: [{ fromAge: 0, percent: 100 }],
    outcomes: { ...lifeChances.outcomes, illnessAtHome: { death: 0, lasting: 100 } },
    deathAdjustment: { ...lifeChances.deathAdjustment, capPercent: 0 },
  } }))
  const start = stateOf(game).day
  game = review(choose(game, 'home'))
  assert.equal(stateOf(game).progress.elapsed, 1)
  assert.deepEqual(skip(game), goToDay(game, start + 2))
  assert.equal(stateOf(skip(game)).event.title, '病到第三日')
  game = advance(game)
  assert.equal(stateOf(game).progress.elapsed, 2)
  assert.deepEqual(reload(reload(game)), reload(game))
  assert(stateOf(game).daily)
  assert.equal(stateOf(reload(game)).daily, stateOf(game).daily)
  game = advance(game)
  assert.equal(stateOf(game).event.title, '病到第三日')
  game = review(choose(game, 'rest'))
  game = advance(game)
  assert.equal(stateOf(game).progress.elapsed, 4)
  game = advance(game)
  assert.equal(stateOf(game).day, start + 4)
  assert.equal(stateOf(game).event.title, '第五日看病势')
  game = review(choose(game, 'check'))
  assert.equal(stateOf(game).episode.node, 'convalesce')
  while (stateOf(game).day < start + 11) game = advance(game)
  assert.equal(stateOf(game).event.title, '病后还得慢慢来')
  assert.equal(stateOf(reload(game)).event.title, '病后还得慢慢来')
})

test('fatal illness ends on the verdict day and reload keeps the date of death', () => {
  let game = skip(createLife({ rules: {
    seriousIllness: [{ fromAge: 0, percent: 100 }],
    outcomes: { ...lifeChances.outcomes, illnessAtHome: { death: 100, lasting: 0 } },
    deathAdjustment: { ...lifeChances.deathAdjustment, capPercent: 100 },
  } }))
  const onset = stateOf(game).day
  game = advance(advance(review(choose(game, 'home'))))
  game = advance(advance(review(choose(game, 'work'))))
  game = review(choose(game, 'check'))
  assert(stateOf(game).finished)
  assert.equal(stateOf(game).death.cause, '病重离世')
  assert.equal(stateOf(reload(game)).day, onset + 4)
  assert.equal(advance(game), game)
})

test('legacy exam result is delayed and opens separate passed and failed scenes', () => {
  const dynasty = 'ming'
  const period = 'yongle'
  const family = 'M31'
  const era = getPeriod(dynasty, period)
  const examAge = [21, 22, 23].find(age => (era.year + age - 4) % 3 === 0)
  for (const percent of [0, 100]) {
    let game = createLife({ dynasty, period, family, rules: {
      educationPolicies: null,
      milestones: { childhood: 100, livelihood: 100, mingFirstExam: 100 },
      exam: { ming: { minPercent: percent, maxPercent: percent, learningOffset: 45 } },
    } })
    for (const [age, id, option] of [[8, 'childhood', 'learn'], [16, 'livelihood', 'school'], [examAge, `exam-${examAge}`, 'attempt']]) {
      const day = scheduledDay(7, era, age, id)
      const run = game.runs[lifeKey(game.active)]
      Object.assign(run, { age, day })
      assert.equal(stateOf(game).event.id.split('@')[0], id)
      game = review(choose(game, option))
      if (id === 'livelihood') {
        game = review(choose(goToDay(game, day + 3), 'ask'))
        game = review(choose(goToDay(game, day + 8), 'agree'))
      }
    }
    const start = stateOf(game).day
    assert.equal(stateOf(game).role, '读书人')
    game = advance(advance(game))
    game = review(choose(game, 'study'))
    game = advance(advance(game))
    game = review(choose(game, 'steady'))
    while (stateOf(game).day < start + 8) game = advance(game)
    assert.equal(stateOf(game).event.title, '放榜这一日')
    game = choose(game, 'read')
    assert.equal(stateOf(game).role, percent ? '举人' : '读书人')
    assert.equal(stateOf(game).episode.node, percent ? 'passed' : 'failed')
    assert.equal(stateOf(reload(game)).pending.option.episodeResult, percent ? 'passed' : 'failed')
  }
})

test('historical encounters retain their recorded year and relocation branches continue on later days', () => {
  const era = getPeriod('tang', 'kaiyuan')
  const age = 756 - era.year
  const game = skip(createLife({ age, rules: {
    history: { 'tang-756': { near: 100, far: 100 } },
    wartime: { recruitPercent: 0, disruptionPercent: 0 },
  } }))
  const event = stateOf(game).event
  assert.equal(event.year, 756)
  assert(event.month > 7 || (event.month === 7 && event.dayOfMonth >= 20))
  let travel = review(choose(game, 'move'))
  assert.equal(stateOf(travel).place, '关中')
  travel = advance(advance(travel))
  travel = review(choose(travel, 'market'))
  travel = advance(advance(travel))
  travel = choose(travel, 'hire')
  assert.equal(stateOf(travel).role, '雇工')
  assert.equal(stateOf(travel).place, '江南')
})

test('an annual save retains its pending report and switches to daily on the next day', () => {
  const game = createLife({ age: 8, rules: { milestones: { childhood: 100 } } })
  const run = game.runs[lifeKey(game.active)]
  delete run.birthDay
  delete run.day
  delete run.dailyFrom
  run.decisions = [{ age: 8, event: 'childhood@744', option: 'learn' }]
  const daily = reload(game)
  assert.equal(stateOf(daily).pending.option.id, 'learn')
  const next = advance(review(daily))
  assert.equal(stateOf(next).day, stateOf(daily).day + 1)
  assert.equal(stateOf(next).dayOfMonth, 2)
  assert(stateOf(next).daily)
})

test('an unsafe journey can leave an injury that has its own recovery decision', () => {
  const era = getPeriod('tang', 'kaiyuan')
  const age = 20
  const day = scheduledDay(7, era, age, 'accident')
  let game = createLife({ age, at: day, rules: {
    accident: { ...lifeChances.accident, road: { fromAge: 12, percent: 100 } },
    outcomes: { ...lifeChances.outcomes, roadAccident: { death: 0, lasting: 100 } },
    deathAdjustment: { ...lifeChances.deathAdjustment, capPercent: 0 },
  } })
  assert.equal(stateOf(game).event.id, 'accident@756')
  game = review(choose(game, 'go'))
  assert.equal(stateOf(game).episode.node, 'road')
  game = review(choose(goToDay(game, day + 2), 'rest'))
  game = choose(goToDay(game, day + 3), 'hear')
  assert.equal(stateOf(game).pending.option.episodeResult, 'lasting')
  assert.equal(stateOf(game).episode.node, 'recover')
  game = goToDay(review(reload(game)), day + 9)
  assert.equal(stateOf(game).event.title, '这桩伤还没养好')
})

test('draft and war stories resolve military status and risk on different dates', () => {
  const era = getPeriod('tang', 'kaiyuan')
  const age = 755 - era.year
  let game = skip(createLife({ age, rules: {
    history: { 'tang-755': { near: 100, far: 100 } },
    wartime: { recruitPercent: 0, disruptionPercent: 0 },
    military: { fromAge: 17, throughAge: 60, percent: 100 },
    outcomes: { ...lifeChances.outcomes, militaryDuty: { death: 100, lasting: 0 } },
    deathAdjustment: { ...lifeChances.deathAdjustment, capPercent: 100 },
  } }))
  const { day, month, dayOfMonth } = stateOf(game)
  assert.equal(month, 12)
  assert(dayOfMonth >= 16)
  game = review(choose(game, 'enlist'))
  assert.equal(stateOf(game).military, false)
  game = review(choose(goToDay(game, day + 2), 'letter'))
  game = review(choose(goToDay(game, day + 5), 'answer'))
  assert(stateOf(game).military)
  if (!stateOf(game).event) game = skip(game)
  assert.match(stateOf(game).event.id, /^front@/)
  const deployed = stateOf(game).day
  game = review(choose(game, 'duty'))
  assert.equal(stateOf(game).death, null)
  game = review(choose(goToDay(game, deployed + 3), 'write'))
  game = review(choose(goToDay(game, deployed + 8), 'account'))
  assert.equal(stateOf(game).death.cause, '战场阵亡')
  assert.equal(stateOf(game).day, deployed + 8)
})

test('two overlapping plots keep their own choices and reload separates their schedules', () => {
  const era = getPeriod('tang', 'kaiyuan')
  const age = 30
  const seed = Array.from({ length: 5000 }, (_, value) => value).find(value =>
    scheduledDay(value, era, age, 'bereavement-父亲') === scheduledDay(value, era, age, 'illness') + 1)
  const onset = scheduledDay(seed, era, age, 'illness')
  let game = createLife({ seed, age, at: onset, rules: {
    seriousIllness: [{ fromAge: 0, percent: 100 }],
    parentLoss: {
      father: { fromAge: 30, startPercent: 100, perYear: 0, maxPercent: 100 },
      mother: { fromAge: 99, startPercent: 0, perYear: 0, maxPercent: 0 },
    },
  } })
  assert.equal(stateOf(game).event.title, '一场大病')
  game = advance(review(choose(game, 'home')))
  assert.equal(stateOf(game).event.title, '父亲去世')
  game = review(choose(game, 'send'))
  assert.deepEqual(stateOf(reload(game)).episodes.map(episode => episode.node), ['rest', 'message'])
  game = review(choose(advance(game), 'rest'))
  assert.deepEqual(stateOf(game).episodes.map(episode => episode.node), ['verdict', 'message'])
})

test('natural death at the age limit still allows the farewell days', () => {
  const age = 103
  let game = createLife({ age })
  const day = stateOf(game).day
  game = review(choose(game, 'farewell'))
  assert(!stateOf(game).finished)
  game = review(choose(goToDay(game, day + 2), 'words'))
  game = goToDay(game, day + 4)
  assert.equal(stateOf(reload(game)).event.title, '家人守过最后一夜')
  game = review(choose(game, 'say-goodbye'))
  assert.equal(stateOf(game).death.cause, '年老离世')
  assert.equal(stateOf(reload(game)).day, day + 4)
})

test('opening a shop takes several days and applies the chosen financing path', () => {
  const era = getPeriod('tang', 'kaiyuan')
  const age = 16
  const day = scheduledDay(7, era, age, 'livelihood')
  for (const [midway, final, title] of [
    ['credit', 'pay', '开门那日，货主也来了'],
    ['small', 'welcome', '铺子第一次开门'],
  ]) {
    let game = createLife({ age, at: day, rules: { milestones: { livelihood: 100 } } })
    game = choose(game, 'open-shop')
    assert.equal(stateOf(game).pending.change.learning, 0.7)
    game = review(game)
    assert.equal(stateOf(game).role, null)
    game = review(choose(goToDay(game, day + 3), midway))
    game = goToDay(reload(game), day + 8)
    assert.equal(stateOf(game).event.title, title)
    assert.equal(stateOf(game).role, null)
    game = review(choose(game, final))
    assert.equal(stateOf(game).role, '店主')
    assert.equal(stateOf(game).episodes.length, 0)
  }
})
