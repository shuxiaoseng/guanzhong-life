import test from 'node:test'
import assert from 'node:assert/strict'
import { createInitialState, deserializeState, MAX_AGE } from '../game/model.js'
import { advance, advanceToNextEvent, choose, createGame, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import {
  dailyHash,
  dailyVignettes,
  formatYearHouseholdLine,
  pickDailyVignette,
} from '../game/content/daily-life.js'

const CATEGORIES = ['livelihood', 'curfew-medical', 'family-neighbor', 'seasonal-home']
const CATEGORY_MINIMUM = {
  livelihood: 12,
  'curfew-medical': 10,
  'family-neighbor': 14,
  'seasonal-home': 8,
}
const TIERS = ['commoner', 'elite']
const SEASONS = ['spring', 'summer', 'autumn', 'winter']
const BASES = ['historical', 'inference', 'fiction']
const FORBIDDEN = [
  '算盘', '银子', '银两', '银', '棉布', '棉花', '棉衣', '棉被', '棉',
  '玉米', '番薯', '红薯', '土豆', '花生', '西红柿', '辣椒', '烟草', '烟袋',
  '火柴', '洋火', '肥皂', '玻璃', '钟表',
]
const PARENT_IDS = ['daily-father-basket', 'daily-mother-peas']
const SPOUSE_IDS = ['daily-spouse-soup', 'daily-spouse-ledger', 'daily-spouse-summer']
const CHILD_TODDLER_IDS = ['daily-child-toddler', 'daily-child-peddler']
const CHILD_YOUTH_IDS = ['daily-child-market', 'daily-child-chores']
const CHILD_ADULT_IDS = ['daily-child-adult']
const SALT_POST_ID = 'daily-salt-pickle-post758'
const SALT_PRE_ID = 'daily-salt-pickle-pre758'
const COMMONER_ELITE_IDS = [
  'daily-charcoal-elite', 'daily-elite-rent-silk', 'daily-curfew-elite',
  'daily-doctor-elite', 'daily-elite-neighbor', 'daily-garden-prune',
]
const ELITE_COMMONER_IDS = [
  'daily-thatch-roof', 'daily-firewood', 'daily-neighbor-fire',
  'daily-neighbor-roof', 'daily-neighbor-sun', 'daily-hemp-shoes',
  'daily-father-basket', 'daily-wall-mud',
]

function makeState({ seed = 1, year = 760, season = 'autumn', role = 'farmer', age = 40 } = {}) {
  const state = createInitialState({ seed, year, roleId: role })
  state.clock.year = year
  state.clock.season = season
  state.world.season = season
  state.character.age = age
  state.character.birthYear = year - age
  state.people.father.dead = false
  state.people.mother.dead = false
  state.world.flags = {}
  return state
}

function addSpouse(state, { dead = false } = {}) {
  state.household.partnerId = 'spouse'
  state.people.spouse = { id: 'spouse', name: '配偶', known: true, trust: 60, dead }
  return state
}

function addChild(state, age) {
  const id = 'child'
  state.household.children = [id]
  state.household.childBirthYear = state.clock.year - age
  state.people[id] = {
    id,
    name: '孩子',
    known: true,
    trust: 60,
    birthYear: state.clock.year - age,
    dead: false,
  }
  return state
}

function byId(id) {
  return dailyVignettes.find(vignette => vignette.id === id)
}

function pickMany(state, { years = 760, seeds = 200, usedIds = new Set() } = {}) {
  const ids = new Set()
  for (let seed = 1; seed <= seeds; seed++) {
    state.seed = seed
    const picked = pickDailyVignette(state, years, usedIds)
    if (picked) ids.add(picked.id)
  }
  return ids
}

test('daily vignette library covers all four categories with enough entries', () => {
  assert.ok(dailyVignettes.length >= 44, `expected 44+, got ${dailyVignettes.length}`)
  const ids = new Set()
  const texts = new Set()
  const counts = Object.fromEntries(CATEGORIES.map(category => [category, 0]))
  for (const vignette of dailyVignettes) {
    assert.ok(!ids.has(vignette.id), `duplicate id ${vignette.id}`)
    ids.add(vignette.id)
    assert.ok(CATEGORIES.includes(vignette.category), `${vignette.id} category`)
    counts[vignette.category] += 1
    assert.ok(BASES.includes(vignette.basis), `${vignette.id} basis`)
    assert.ok(vignette.source && typeof vignette.source === 'object', `${vignette.id} source`)
    assert.ok(vignette.source.title && vignette.source.title.includes('《'), `${vignette.id} source title`)
    assert.ok(vignette.source.quote && [...vignette.source.quote].length >= 8, `${vignette.id} source quote`)
    assert.ok(!vignette.source.quote.includes('长引文见原文'), `${vignette.id} quote must be real text`)
    assert.ok(/^https?:\/\//.test(vignette.source.url), `${vignette.id} source url`)
    assert.ok(vignette.historyNote && [...vignette.historyNote].length >= 30, `${vignette.id} historyNote`)
    assert.ok(!vignette.historyNote.includes('/'), `${vignette.id} historyNote slash`)
    assert.ok(Array.isArray(vignette.tiers) && vignette.tiers.length, `${vignette.id} tiers`)
    assert.ok(vignette.tiers.every(tier => TIERS.includes(tier)), `${vignette.id} tier value`)
    assert.ok(typeof vignette.when === 'function', `${vignette.id} when`)
    assert.ok(typeof vignette.text === 'function', `${vignette.id} text`)
    if (vignette.seasons) {
      assert.ok(Array.isArray(vignette.seasons) && vignette.seasons.length, `${vignette.id} seasons`)
      assert.ok(vignette.seasons.every(season => SEASONS.includes(season)), `${vignette.id} season value`)
    }
    const text = vignette.text(makeState())
    assert.ok(!texts.has(text), `${vignette.id} duplicate text`)
    texts.add(text)
  }
  for (const category of CATEGORIES) {
    assert.ok(counts[category] >= CATEGORY_MINIMUM[category], `${category} ${counts[category]}`)
  }
})

test('every vignette text is 45 to 85 characters with no slash, newline or anachronism', () => {
  for (const vignette of dailyVignettes) {
    const state = makeState()
    const before = structuredClone(state)
    vignette.when(state)
    const text = vignette.text(state)
    assert.deepEqual(state, before, `${vignette.id} when and text must be pure`)
    const length = [...text].length
    assert.ok(length >= 45 && length <= 85, `${vignette.id} text length ${length}`)
    assert.ok(!text.includes('/'), `${vignette.id} slash`)
    assert.ok(!text.includes('／'), `${vignette.id} fullwidth slash`)
    assert.ok(!text.includes('\\'), `${vignette.id} backslash`)
    assert.ok(!/[\r\n]/.test(text), `${vignette.id} newline`)
    for (const word of FORBIDDEN) {
      assert.ok(!text.includes(word), `${vignette.id} contains ${word}`)
      assert.ok(!vignette.historyNote.includes(word), `${vignette.id} note contains ${word}`)
    }
  }
})

test('the independent daily hash is deterministic and does not touch the event RNG', () => {
  assert.equal(dailyHash(42, 760), dailyHash(42, 760))
  assert.notEqual(dailyHash(42, 760), dailyHash(43, 760))
  assert.notEqual(dailyHash(42, 760), dailyHash(42, 761))
  assert.ok(Number.isInteger(dailyHash(42, 760)))
  assert.ok(dailyHash(42, 760) >= 0)
})

test('parent vignettes never appear after the relevant parent has died', () => {
  for (const id of PARENT_IDS) {
    const vignette = byId(id)
    const bothDead = makeState()
    bothDead.people.father.dead = true
    bothDead.people.mother.dead = true
    assert.equal(vignette.when(bothDead), false, `${id} both dead`)
  }
  const fatherDead = makeState()
  fatherDead.people.father.dead = true
  assert.equal(byId('daily-father-basket').when(fatherDead), false)
  assert.equal(byId('daily-mother-peas').when(fatherDead), true)

  const motherDead = makeState()
  motherDead.people.mother.dead = true
  assert.equal(byId('daily-mother-peas').when(motherDead), false)
  assert.equal(byId('daily-father-basket').when(motherDead), true)

  const bothDead = makeState()
  bothDead.people.father.dead = true
  bothDead.people.mother.dead = true
  const picked = pickMany(bothDead)
  for (const id of PARENT_IDS) assert.ok(!picked.has(id), `${id} must not be picked when both parents are dead`)
})

test('spouse vignettes require a living registered partner and no widow flag', () => {
  const noPartner = makeState()
  for (const id of SPOUSE_IDS) assert.equal(byId(id).when(noPartner), false, `${id} no partner`)

  const deadPartner = addSpouse(makeState(), { dead: true })
  for (const id of SPOUSE_IDS) assert.equal(byId(id).when(deadPartner), false, `${id} dead partner`)

  const widowed = addSpouse(makeState())
  widowed.world.flags.widowed = true
  for (const id of SPOUSE_IDS) assert.equal(byId(id).when(widowed), false, `${id} widowed`)

  const living = addSpouse(makeState())
  for (const id of SPOUSE_IDS) assert.equal(byId(id).when(living), true, `${id} living partner`)

  const picked = pickMany(noPartner)
  for (const id of SPOUSE_IDS) assert.ok(!picked.has(id), `${id} must not be picked without a partner`)
})

test('child vignettes follow the real child age bands and never appear without a living child', () => {
  const noChild = makeState()
  for (const id of [...CHILD_TODDLER_IDS, ...CHILD_YOUTH_IDS, ...CHILD_ADULT_IDS]) {
    assert.equal(byId(id).when(noChild), false, `${id} no child`)
  }
  const picked = pickMany(noChild)
  for (const id of [...CHILD_TODDLER_IDS, ...CHILD_YOUTH_IDS, ...CHILD_ADULT_IDS]) {
    assert.ok(!picked.has(id), `${id} must not be picked without a child`)
  }

  const toddler = addChild(makeState(), 3)
  for (const id of CHILD_TODDLER_IDS) assert.equal(byId(id).when(toddler), true, `${id} age 3`)
  for (const id of [...CHILD_YOUTH_IDS, ...CHILD_ADULT_IDS]) assert.equal(byId(id).when(toddler), false, `${id} age 3`)

  const youth = addChild(makeState(), 10)
  for (const id of CHILD_YOUTH_IDS) assert.equal(byId(id).when(youth), true, `${id} age 10`)
  for (const id of [...CHILD_TODDLER_IDS, ...CHILD_ADULT_IDS]) assert.equal(byId(id).when(youth), false, `${id} age 10`)

  const adult = addChild(makeState(), 16)
  for (const id of CHILD_ADULT_IDS) assert.equal(byId(id).when(adult), true, `${id} age 16`)
  for (const id of [...CHILD_TODDLER_IDS, ...CHILD_YOUTH_IDS]) assert.equal(byId(id).when(adult), false, `${id} age 16`)

  const infant = addChild(makeState(), 1)
  for (const id of [...CHILD_TODDLER_IDS, ...CHILD_YOUTH_IDS, ...CHILD_ADULT_IDS]) {
    assert.equal(byId(id).when(infant), false, `${id} age 1`)
  }

  const tooOldForYoungBands = addChild(makeState(), 70)
  for (const id of [...CHILD_TODDLER_IDS, ...CHILD_YOUTH_IDS]) {
    assert.equal(byId(id).when(tooOldForYoungBands), false, `${id} age 70`)
  }
  for (const id of CHILD_ADULT_IDS) {
    assert.equal(byId(id).when(tooOldForYoungBands), true, `${id} age 70 is still an adult child`)
  }

  const deadChild = addChild(makeState(), 3)
  deadChild.people.child.dead = true
  for (const id of CHILD_TODDLER_IDS) assert.equal(byId(id).when(deadChild), false, `${id} dead child`)
})

test('the salt monopoly boundary sits at 758 and never leaks earlier', () => {
  const before = makeState({ year: 757, season: 'winter' })
  const after = makeState({ year: 758, season: 'winter' })
  assert.equal(byId(SALT_PRE_ID).when(before), true)
  assert.equal(byId(SALT_PRE_ID).when(after), false)
  assert.equal(byId(SALT_POST_ID).when(before), false)
  assert.equal(byId(SALT_POST_ID).when(after), true)

  const earlyPicks = pickMany(before, { years: 757, seeds: 300 })
  assert.ok(!earlyPicks.has(SALT_POST_ID), 'post-758 salt vignette must not appear in 757')

  const candidates = dailyVignettes.filter(vignette => vignette.tiers.includes('commoner')
    && (!vignette.seasons || vignette.seasons.includes('winter'))
    && vignette.when(after))
  const used = new Set(candidates.filter(vignette => vignette.id !== SALT_POST_ID).map(vignette => vignette.id))
  const picked = pickDailyVignette(after, 758, used)
  assert.equal(picked?.id, SALT_POST_ID, 'post-758 salt vignette is reachable from 758')
})

test('commoner and elite households stay in their own tier', () => {
  const commonerRoles = ['farmer', 'potter', 'teacher', 'soldier']
  const eliteRoles = ['wealthy', 'gentry', 'official']
  const commonerPicked = new Set()
  const elitePicked = new Set()
  for (const season of SEASONS) {
    for (const role of commonerRoles) {
      const state = makeState({ season, role })
      const picked = pickDailyVignette(state, 760)
      assert.ok(picked, `${role} ${season} should have a vignette`)
      for (let seed = 1; seed <= 100; seed++) {
        state.seed = seed
        const view = pickDailyVignette(state, 760)
        if (view) commonerPicked.add(view.id)
      }
    }
    for (const role of eliteRoles) {
      const state = makeState({ season, role })
      const picked = pickDailyVignette(state, 760)
      assert.ok(picked, `${role} ${season} should have a vignette`)
      for (let seed = 1; seed <= 100; seed++) {
        state.seed = seed
        const view = pickDailyVignette(state, 760)
        if (view) elitePicked.add(view.id)
      }
    }
  }
  for (const id of COMMONER_ELITE_IDS) assert.ok(!commonerPicked.has(id), `commoner must not get ${id}`)
  for (const id of ELITE_COMMONER_IDS) assert.ok(!elitePicked.has(id), `elite must not get ${id}`)
  assert.ok(commonerPicked.size >= 20, `commoner coverage ${commonerPicked.size}`)
  assert.ok(elitePicked.size >= 10, `elite coverage ${elitePicked.size}`)
})

test('formatYearHouseholdLine writes natural 28 to 60 character year-end lines for six settlements', () => {
  const state = makeState({ year: 760, role: 'farmer' })
  const cases = [
    ['丰收', { flags: ['收成好'] }, '收'],
    ['大旱', { flags: ['关辅大旱，只收一点残粮'] }, '旱'],
    ['缺粮', { flags: ['缺粮 2 份，伤身'] }, '粮'],
    ['清偿旧欠', { flags: ['清偿旧欠 3 份'] }, '旧'],
    ['欠税', { flags: ['欠税 4 份'] }, '欠'],
    ['门户亏空', { flags: ['门户用度亏空 2 份'] }, '税'],
    ['冬病', { flags: ['病了一冬'] }, '病'],
    ['窑烟伤肺', { flags: ['窑烟伤肺'] }, '病'],
    ['平顺', { flags: [] }, '这一年'],
  ]
  for (const [name, note, keyword] of cases) {
    const line = formatYearHouseholdLine(state, { year: 760, food: 6, money: 3, ...note })
    const length = [...line].length
    assert.ok(length >= 28 && length <= 60, `${name} length ${length}`)
    assert.ok(line.includes(keyword), `${name} should mention ${keyword}: ${line}`)
    assert.ok(!line.includes('/'), `${name} slash`)
    for (const word of FORBIDDEN) assert.ok(!line.includes(word), `${name} contains ${word}`)
  }
})

test('peaceful year-end lines rotate three ways per identity', () => {
  for (const role of ['farmer', 'potter', 'wealthy', 'gentry', 'official', 'soldier', 'teacher']) {
    const state = makeState({ year: 760, role })
    const lines = new Set()
    for (const year of [760, 761, 762]) {
      const line = formatYearHouseholdLine(state, { year, flags: [], food: 5, money: 3 })
      const length = [...line].length
      assert.ok(length >= 28 && length <= 60, `${role} year ${year} length ${length}`)
      lines.add(line)
    }
    assert.equal(lines.size, 3, `${role} should rotate three peaceful lines`)
  }
})

test('hardship flags take priority over a good harvest in the year-end line', () => {
  const state = makeState({ year: 760, role: 'farmer' })
  const drought = formatYearHouseholdLine(state, { year: 760, flags: ['收成好', '关辅大旱，只收一点残粮'] })
  assert.ok(drought.includes('旱'))
  const debt = formatYearHouseholdLine(state, { year: 760, flags: ['收成好', '欠税 3 份'] })
  assert.ok(debt.includes('欠'))
})

test('pickDailyVignette is pure, deterministic and never writes pending or journal', () => {
  const state = addChild(addSpouse(makeState({ seed: 7, year: 760, season: 'winter' })), 5)
  state.pending = null
  state.journal = []
  const before = structuredClone(state)
  const first = pickDailyVignette(state, 760)
  const second = pickDailyVignette(state, 760)
  assert.deepEqual(state, before, 'pick must not mutate state')
  assert.equal(state.pending, null)
  assert.equal(state.journal.length, 0)
  assert.deepEqual(first, second, 'same seed and year should be deterministic')
  assert.deepEqual(Object.keys(first).sort(), [
    'age', 'basis', 'category', 'historyNote', 'id', 'season', 'text', 'year',
  ])
  assert.equal(first.year, 760)
  assert.equal(first.age, state.character.age)
  assert.equal(first.season, 'winter')
  assert.ok([...first.text].length >= 45)

  const usedIds = new Set([first.id])
  const usedSnapshot = new Set(usedIds)
  const next = pickDailyVignette(state, 760, usedIds)
  assert.ok(next && next.id !== first.id, 'used id should be skipped when another candidate exists')
  assert.deepEqual(usedIds, usedSnapshot, 'usedIds must not be mutated')
  assert.deepEqual(state, before, 'pick must remain pure after usedIds call')

  assert.equal(pickDailyVignette(null, 760), null)
  assert.equal(pickDailyVignette(state, Number.NaN), null)
  const fallback = makeState({ seed: 3, year: 760, season: 'summer' })
  delete fallback.clock.season
  const view = pickDailyVignette(fallback, 760)
  assert.equal(view.season, 'autumn')
})

test('every role and season still resolves to at least one safe vignette', () => {
  for (const role of ['farmer', 'potter', 'teacher', 'soldier', 'wealthy', 'gentry', 'official']) {
    for (const season of SEASONS) {
      const state = makeState({ role, season })
      const view = pickDailyVignette(state, 760)
      assert.ok(view, `${role} ${season} should resolve`)
    }
  }
})

test('engine records ambient daily vignettes and year lines across seasons without adding decisions', () => {
  let state = createGame({ seed: 1000, year: 739, roleId: 'farmer', story: 'farmer', survival: true })
  let clicks = 0
  for (let guard = 0; guard < 900 && state.character.alive; guard += 1) {
    state = openNextEvent(state)
    if (!state.pending) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    const event = getEvent(state.pending.eventId)
    const options = availableOptions(event, state)
    if (!options.length) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    state = choose(state, event.id, options[0].id)
    clicks += 1
  }
  assert.equal(state.journal.filter(entry => entry.eventId !== 'life-end').length, clicks, 'daily vignettes must never enter journal decisions')
  assert.ok((state.world.dailyLogs?.length ?? 0) >= 40, 'a full life should accumulate rich annual daily logs')
  const loggedSeasons = new Set(state.world.dailyLogs.map(entry => entry.season))
  assert.equal(loggedSeasons.size, 4, 'annual daily logs should cover all four seasons')
  assert.ok(state.world.dailyLogs.some(entry => entry.yearLine && entry.yearLine.length >= 28), 'settled years should record household yearLine')

  // Old save migration adds dailyLogs and recentDaily cleanly.
  const legacy = createInitialState({ seed: 9, year: 755 })
  delete legacy.world.dailyLogs
  delete legacy.world.recentDaily
  const migrated = deserializeState(JSON.stringify(legacy))
  assert.deepEqual(migrated.world.dailyLogs, [])
  assert.equal(migrated.world.recentDaily, null)
  const afterYear = advance(migrated, 4 * 360)
  assert.ok(afterYear.world.recentDaily?.text)
})
