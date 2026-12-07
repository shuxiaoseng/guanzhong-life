import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance, advanceToNextEvent, choose, createGame, eligibleEvents, openNextEvent,
} from '../game/engine.js'
import { availableOptions, childAgeOf, childAgesOf, matches, resolveEvent } from '../game/events.js'
import { deserializeState, MAX_AGE, setAge, stageForAge } from '../game/model.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)
const has = (state, eventId) => eligibleEvents(state).some(item => item.event.id === eventId)

const adult = ({ age = 30, children = 0, role = 'farmer', seed = 1 } = {}) => {
  let state = setAge(createGame({ seed, year: 750, roleId: role }), age)
  state.world.flags.child = children > 0
  if (children > 0) {
    state.household.children = ['child']
    state.household.childBirthYear = state.clock.year - children
  }
  return state
}

test('添子效果写入真实出生年，旧档与无子女状态都能安全推算', () => {
  const wed = adult({ age: 25 })
  wed.world.flags.married = true
  const born = step(wed, 'common-child', 'care')
  assert.equal(born.household.childBirthYear, born.clock.year)
  assert.equal(childAgeOf(born), 0)

  const grown = advance(born, 9 * 360)
  assert.equal(childAgeOf(grown), 9)
  assert.equal(matches({ minChildAge: 6, maxChildAge: 14 }, grown), true)
  assert.equal(matches({ minChildAge: 10, maxChildAge: 14 }, grown), false)

  const childless = adult({ age: 35 })
  assert.equal(childAgeOf(childless), null)
  assert.equal(matches({ minChildAge: 0 }, childless), false)

  const legacy = structuredClone(born)
  delete legacy.household.childBirthYear
  const restored = deserializeState(JSON.stringify(legacy))
  assert.equal(restored.household.childBirthYear, restored.character.birthYear + 24)
  assert.equal(childAgeOf(restored), restored.character.age - 24)
})

test('父母已故或角色年过三十时，催促选项被过滤，文案切到自筹版本', () => {
  const event = getEvent('study-prefectural-prep')
  const young = adult({ age: 25 })
  assert.ok(availableOptions(event, young).some(option => option.id === 'family'))

  const older = structuredClone(young)
  older.character.age = 35
  assert.equal(availableOptions(event, older).some(option => option.id === 'family'), false)

  const orphan = structuredClone(young)
  orphan.people.father = { ...orphan.people.father, dead: true }
  orphan.people.mother = { ...orphan.people.mother, dead: true }
  assert.equal(availableOptions(event, orphan).some(option => option.id === 'family'), false)

  const exam = getEvent('farmer-exam-vs-harvest')
  const withParents = resolveEvent(exam, young).text
  assert.match(withParents, /父亲在仓门前/)
  const withoutParents = resolveEvent(exam, orphan).text
  assert.doesNotMatch(withoutParents, /父亲|母亲/)
  assert.match(withoutParents, /自己算了一下午/)
})

test('783 与 792 未育时不再出现“带孩子”字样，有子女时才切回', () => {
  const cases = [
    { id: 'story-jingyuan-783', childless: adult({ age: 20 }), year: 783, place: '关中' },
    { id: 'story-flood-792', childless: adult({ age: 20 }), year: 792, place: '江南' },
    { id: 'farmer-jingyuan-rumor', childless: adult({ age: 20 }), year: 783, place: '关中' },
    { id: 'farmer-flood-relief-792', childless: adult({ age: 20 }), year: 792, place: '江南' },
  ]
  for (const item of cases) {
    const event = getEvent(item.id)
    const childless = structuredClone(item.childless)
    childless.clock.year = item.year
    childless.world.year = item.year
    childless.world.place = item.place
    const resolved = resolveEvent(event, childless)
    const visible = [resolved.text, ...resolved.options.flatMap(option => [option.title, option.outcome])]
    assert.ok(visible.every(text => !text.includes('带孩子')), `${item.id} 未育时不能写带孩子`)

    const withChild = structuredClone(childless)
    withChild.world.flags.child = true
    withChild.household.children = ['child']
    withChild.household.childBirthYear = withChild.clock.year - 4
    const withChildText = resolveEvent(event, withChild).options.map(option => option.title).join('')
    assert.match(withChildText, /带孩子/, `${item.id} 有子女时应保留带孩子版本`)
  }
})

test('孩子成长事件按真实子女年龄开合，幼儿退烧与启蒙识字不会落到成年子女身上', () => {
  const at = (age, childAge, season = 'spring') => {
    const state = adult({ age, children: childAge })
    state.world.flags['child-seed-pouch'] = true
    state.world.flags.child = true
    state.world.season = season
    state.clock.season = season
    return state
  }

  const toddler = at(30, 5)
  assert.equal(has(toddler, 'farmer-child-fever'), true)
  assert.equal(has(toddler, 'farmer-child-school'), false)
  assert.equal(has(toddler, 'farmer-child-supper'), false)
  assert.equal(has(toddler, 'farmer-child-row'), false)

  const pupil = at(35, 10)
  assert.equal(has(pupil, 'farmer-child-fever'), false)
  assert.equal(has(pupil, 'farmer-child-school'), true)
  assert.equal(has(pupil, 'farmer-child-row'), true)
  assert.equal(has(at(35, 10, 'autumn'), 'farmer-child-supper'), true)

  const grown = at(60, 36)
  assert.equal(has(grown, 'farmer-child-fever'), false)
  assert.equal(has(grown, 'farmer-child-school'), false)
  assert.equal(has(grown, 'farmer-child-supper'), false)
  assert.equal(has(grown, 'farmer-child-row'), false)
})

test('四十五岁以后不再抽到初学、州县试、省试、初婚与初生事件', () => {
  const state = adult({ age: 50, children: 26 })
  const forbidden = [
    'study-school', 'study-classics', 'study-rival', 'common-adult-study',
    'study-prefectural-prep', 'farmer-exam-vs-harvest',
    'common-exam-notice', 'common-exam-pass', 'common-exam-fail',
    'common-exam-capital', 'common-exam-waiting', 'common-office-entry',
    'common-exam-final-pass', 'common-exam-final-fail', 'study-capital', 'study-after-fail',
    'common-marriage', 'story-family-marriage', 'common-child', 'story-family-child',
  ]
  for (const id of forbidden) {
    assert.equal(matches(getEvent(id).requires, state), false, `${id} should reject age 50`)
  }
})

test('六十岁以后不再抽到幼儿照护、绿林入伙劫掠与重体力跑腿', () => {
  const state = adult({ age: 60, children: 36 })
  const forbidden = [
    'farmer-child-fever', 'farmer-child-school', 'farmer-child-supper', 'farmer-child-row',
    'bandit-initiation', 'bandit-raid', 'outlaw-road',
    'common-county-trip', 'wrongful-warehouse-favor', 'wrongful-broken-box', 'common-pass',
    'farmer-broken-plough', 'farmer-ox-loan', 'potter-kiln-build',
  ]
  for (const id of forbidden) {
    assert.equal(matches(getEvent(id).requires, state), false, `${id} should reject age 60`)
  }
})

// 30 局完整人生的触发日志：每一条都要在角色年龄、阶段与子女年龄的合理区间内。
const MODES = [
  { id: 'farmer-story', make: seed => createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer', survival: true }) },
  { id: 'farmer-adult', make: seed => setAge(createGame({ seed, year: 755, roleId: 'farmer', story: 'adult', survival: true }), 16) },
  { id: 'potter', make: seed => createGame({ seed, year: 739, roleId: 'potter', story: 'potter', survival: true }) },
]

const goalPreference = (event, options, state) => {
  const money = state.household.resources.money
  if (event.id === 'common-exam-notice') {
    return money >= 2 && state.character.stats.learning >= 60
      ? ['mingjing', 'jinshi', 'mingfa', 'shu', 'suan', 'defer']
      : ['defer']
  }
  if (event.id === 'common-exam-capital') {
    return money >= 1 && state.character.stats.learning >= 65 ? ['attempt', 'defer'] : ['defer']
  }
  if (event.id === 'common-exam-waiting') return ['seek', 'teach', 'study']
  if (event.id === 'study-prefectural-prep') {
    return options.some(option => option.id === 'recommend')
      ? ['recommend', 'self', 'work', 'defer', 'quit-clerk']
      : ['self', 'work', 'defer', 'quit-clerk']
  }
  if (event.id === 'study-after-fail') return ['retry-prefectural', 'retry-capital', 'teach', 'clerk', 'home']
  if (event.id === 'study-rival') return ['spar', 'hide', 'ghost']
  if (event.id === 'common-study' || event.id === 'common-adult-study') {
    return money < 2 ? ['work', 'night', 'study', 'book', 'teacher'] : ['night', 'study', 'book', 'teacher', 'work']
  }
  return ['night', 'study', 'mingjing', 'jinshi', 'accept', 'attempt', 'take']
}

const ageRules = {
  'study-window': [8, 14],
  'study-borrow': [12, 22],
  'common-life-crossroads': [14, 20],
  'study-school': [14, 26],
  'study-classics': [15, 28],
  'study-rival': [16, 32],
  'common-adult-study': [16, 32],
  'common-study': [12, 40],
  'study-prefectural-prep': [18, 38],
  'farmer-exam-vs-harvest': [18, 38],
  'common-exam-notice': [18, 38],
  'common-exam-pass': [18, 38],
  'common-exam-fail': [18, 38],
  'study-capital': [19, 42],
  'common-exam-capital': [19, 42],
  'common-exam-final-pass': [19, 42],
  'common-exam-final-fail': [19, 42],
  'study-after-fail': [19, 42],
  'common-exam-waiting': [20, 46],
  'common-office-entry': [20, 46],
  'common-marriage': [18, 36],
  'story-family-marriage': [18, 36],
  'common-child': [19, 40],
  'story-family-child': [19, 40],
  'common-county-trip': [0, 50],
  'wrongful-warehouse-favor': [0, 50],
  'wrongful-broken-box': [0, 50],
  'common-pass': [0, 50],
  'outlaw-road': [18, 48],
  'bandit-initiation': [18, 48],
  'bandit-raid': [18, 48],
  'farmer-broken-plough': [0, 55],
  'farmer-ox-loan': [0, 55],
  'potter-kiln-build': [0, 55],
  'farmer-winter-work': [16, 59],
  'common-rain': [8, 59],
  'elder-child-marriage': [40, 65],
  'elder-grandchild': [52, 85],
  'elder-old-friend': [55, 85],
  'elder-will-ledger': [60, 85],
  'elder-winter-hearth': [63, 85],
  'elder-spring-eaves': [66, 85],
  'elder-frail-winter': [60, 85],
  'elder-lamp-low': [60, 85],
  'elder-seventy-banquet': [70, 85],
  'elder-eighty-sun': [77, 85],
}

const childAgeRules = {
  'farmer-child-fever': [0, 8],
  'farmer-child-school': [6, 14],
  'farmer-child-supper': [7, 16],
  'farmer-child-row': [7, 16],
  'elder-child-marriage': [18, 99],
}

const earlyStudy = new Set([
  'study-school', 'study-classics', 'study-rival', 'common-adult-study',
  'study-prefectural-prep', 'farmer-exam-vs-harvest',
  'common-exam-notice', 'common-exam-pass', 'common-exam-fail',
  'common-exam-capital', 'common-exam-final-pass', 'common-exam-final-fail',
  'common-exam-waiting', 'common-office-entry', 'study-capital', 'study-after-fail',
  'common-marriage', 'story-family-marriage', 'common-child', 'story-family-child',
])

const lateForbidden = new Set([
  'farmer-child-fever', 'farmer-child-school', 'farmer-child-supper', 'farmer-child-row',
  'bandit-initiation', 'bandit-raid', 'common-county-trip',
  'wrongful-warehouse-favor', 'wrongful-broken-box', 'common-pass',
  'farmer-broken-plough', 'farmer-ox-loan', 'potter-kiln-build',
])

function auditLife(seed, mode, useGoal) {
  let state = mode.make(seed)
  const log = []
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
    log.push({
      event,
      age: state.character.age,
      stage: stageForAge(state.character.age).id,
      childAge: childAgeOf(state),
      childAges: childAgesOf(state),
      requiresOk: matches(event.requires, state),
      optionIds: options.map(option => option.id),
    })
    const preferred = useGoal ? goalPreference(event, options, state) : []
    const chosen = preferred.map(id => options.find(option => option.id === id)).find(Boolean) ?? options[0]
    state = choose(state, event.id, chosen.id)
    state = openNextEvent(state)
    if (!state.pending && state.character.alive) state = openNextEvent(advanceToNextEvent(state, undefined, MAX_AGE))
  }
  return log
}

test('30 局实跑日志：年龄、阶段、子女年龄均落在合理区间，晚年事件自然出现', () => {
  const logs = Array.from({ length: 30 }, (_, index) => {
    const mode = MODES[index % MODES.length]
    return auditLife(1000 + index, mode, index % 2 === 0)
  })
  const records = logs.flat()
  assert.ok(records.length > 2500, '30 局应留下足够多的触发记录')

  const elderSeen = new Set()
  for (const record of records) {
    const { event, age, stage, childAge, childAges, optionIds } = record
    const label = `${event.id}@${age}`
    if (ageRules[event.id]) {
      const [min, max] = ageRules[event.id]
      assert.ok(age >= min && age <= max, `${label} 角色年龄越界 ${min}-${max}`)
    }
    if (childAgeRules[event.id]) {
      const [min, max] = childAgeRules[event.id]
      assert.ok(childAges.length > 0, `${label} 应有子女`)
      assert.ok(childAges.some(age => age >= min && age <= max), `${label} 子女年龄越界 ${min}-${max}，实际 ${childAges}`)
    }
    const requires = event.requires ?? {}
    if (requires.ageMin != null) assert.ok(age >= requires.ageMin, `${label} 低于事件 ageMin`)
    if (requires.ageMax != null) assert.ok(age <= requires.ageMax, `${label} 高于事件 ageMax`)
    if (requires.minChildAge != null) assert.ok(childAges.some(age => age >= requires.minChildAge), `${label} 低于事件 minChildAge`)
    if (requires.maxChildAge != null) assert.ok(childAges.some(age => age <= requires.maxChildAge), `${label} 高于事件 maxChildAge`)
    if (event.stages) assert.ok(event.stages.includes(stage), `${label} 阶段 ${stage} 不在 ${event.stages.join(',')}`)
    assert.equal(record.requiresOk, true, `${label} 触发条件在日志当年不成立`)
    if (age > 45) assert.equal(earlyStudy.has(event.id), false, `${label} 45 岁以后仍抽到青壮年学婚事件`)
    if (age >= 60) assert.equal(lateForbidden.has(event.id), false, `${label} 60 岁以后仍抽到幼儿或重体力事件`)
    if (event.id === 'outlaw-road' && age > 48) {
      assert.equal(optionIds.some(id => ['join', 'raid'].includes(id)), false, `${label} 年长逃亡仍可入伙劫掠`)
    }
    if (event.id.startsWith('elder-')) elderSeen.add(event.id)
  }

  for (const id of ['elder-child-marriage', 'elder-grandchild', 'elder-old-friend', 'elder-will-ledger']) {
    assert.ok(elderSeen.has(id), `30 局中应自然遇到 ${id}`)
  }
})

test('晚年四幕都只发生一次，并把回响写进结局', () => {
  for (const id of ['elder-grandchild', 'elder-old-friend', 'elder-will-ledger']) {
    const event = getEvent(id)
    assert.equal(event.maxPerLife, 1, `${id} should happen once`)
    assert.ok(event.priority >= 48, `${id} should not be buried under daily events`)
  }
  // 多子家庭里，每个孩子都可能成家；这一场可以按子女人数重复。
  assert.ok(getEvent('elder-child-marriage').maxPerLife >= 2)
  assert.ok(getEvent('elder-child-marriage').priority >= 48)

  const state = adult({ age: 70, children: 46 })
  state.world.flags['child-married'] = true
  state.world.flags.grandchild = true
  state.world.flags['old-friend-gone'] = true
  state.world.flags['elder-settled-house'] = true
  state.character.alive = false
  state.character.death = { reason: 'age', year: state.clock.year, age: 70, place: state.world.place, season: 'winter' }
  const ending = lifeEnding(state)
  const facts = ending.facts.map(([, value]) => value).join('')
  assert.match(facts, /备下礼钱/)
  assert.match(facts, /孙辈/)
  assert.match(facts, /老邻故人/)
  assert.match(facts, /字据/)
})
