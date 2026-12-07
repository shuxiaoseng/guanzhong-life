import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents, storyGapSummary } from '../game/engine.js'
import { availableOptions, matches, resolveEvent, validateEvent } from '../game/events.js'
import { events, getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { setAge } from '../game/model.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)
const textLength = text => Array.from(text).length
const slash = text => text.includes('/')

const adult = (role = 'farmer', age = 35, year = 755, season = null) => {
  const state = setAge(createGame({ seed: 401, year, roleId: role }), age)
  if (season) {
    state.world.season = season
    state.clock.season = season
  }
  return state
}
const dead = (role = 'farmer', flags = {}, age = 70) => {
  const state = adult(role, age, 800, 'winter')
  state.character.alive = false
  state.character.death = { reason: 'age', year: 800, age, place: state.world.place, season: 'winter' }
  state.world.flags = { ...state.world.flags, ...flags }
  return state
}
const withChild = (state, childAge = 2) => {
  state.household.children = ['child']
  state.household.childBirthYear = state.clock.year - childAge
  state.world.flags.child = true
  state.people.child = { id: 'child', name: '孩子', role: '幼儿', known: true, trust: 60 }
  return state
}
const withSpouse = (state, name = '王氏') => {
  state.world.flags.married = true
  state.household.partnerId = 'spouse'
  state.people.spouse = { id: 'spouse', name, role: '良人', known: true, trust: 60 }
  return state
}

const lifeIds = [
  'life-birth-register', 'life-village-she', 'life-cold-food-grave', 'life-spouse-companion',
  'life-parent-illness', 'life-harmonious-purchase', 'life-fled-neighbor-bao', 'life-two-tax-commute',
  'life-spouse-loss',
]

test('the nine life scenes are registered with sources and playable 90-150 character text', () => {
  for (const id of lifeIds) {
    const event = getEvent(id)
    assert.ok(event, `${id} should be registered`)
    assert.deepEqual(validateEvent(event), [])
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${id} basis`)
    assert.ok(event.source?.title && event.source?.quote, `${id} source`)
    assert.ok(event.historyNote && event.historyNote.length > 20, `${id} history note`)
    for (const role of ['farmer', 'potter', 'teacher', 'official']) {
      const state = adult(role, 35, 800, 'autumn')
      const resolved = resolveEvent(event, state)
      const length = textLength(resolved.text)
      assert.ok(length >= 90 && length <= 150, `${id} ${role} text length ${length}`)
      assert.ok(!slash(resolved.text), `${id} ${role} slash`)
      for (const option of resolved.options) {
        assert.ok(!slash(option.title), `${id} ${option.id} title slash`)
        assert.ok(!slash(option.outcome), `${id} ${option.id} outcome slash`)
      }
    }
  }
})

test('birth register writes the yellow-mouth child into the hand record', () => {
  const state = withChild(adult('farmer', 26), 2)
  const event = getEvent('life-birth-register')
  assert.equal(matches(event.requires, state), true)
  assert.deepEqual(availableOptions(event, state).map(option => option.id), ['milk-name', 'formal-name'])

  const milk = step(state, event.id, 'milk-name')
  assert.equal(milk.world.flags['child-registered-huang'], true)
  assert.equal(milk.character.stats.ties, state.character.stats.ties + 1)
  assert.equal(milk.character.reputation, state.character.reputation + 1)

  const formal = step(state, event.id, 'formal-name')
  assert.equal(formal.world.flags['child-registered-huang'], true)
  assert.equal(formal.world.flags['child-named-formal'], true)
  assert.equal(formal.household.resources.money, state.household.resources.money - 1)

  const tooOld = withChild(adult('farmer', 30), 4)
  assert.equal(matches(event.requires, tooOld), false)
})

test('spring and autumn village she shares meat and seats the old', () => {
  const state = adult('farmer', 20, 755, 'spring')
  const event = getEvent('life-village-she')
  assert.equal(matches(event.requires, state), true)

  const join = step(state, event.id, 'join')
  assert.equal(join.world.flags['joined-village-she'], true)
  assert.equal(join.household.resources.money, state.household.resources.money - 1)
  assert.equal(join.household.resources.food, state.household.resources.food + 1)
  assert.equal(join.character.stats.ties, state.character.stats.ties + 3)

  const help = step(state, event.id, 'help-kitchen')
  assert.equal(help.world.flags['joined-village-she'], true)
  assert.equal(help.character.stats.ties, state.character.stats.ties + 2)
})

test('cold food grave sweeping remembers the dead without music', () => {
  const state = adult('farmer', 45, 755, 'spring')
  state.world.flags['parent-mourned'] = true
  const event = getEvent('life-cold-food-grave')
  assert.equal(matches(event.requires, state), true)

  const swept = step(state, event.id, 'sweep')
  assert.equal(swept.world.flags['cold-food-swept'], true)
  assert.equal(swept.household.resources.food, state.household.resources.food - 1)
  assert.equal(swept.character.reputation, state.character.reputation + 1)

  const willow = step(state, event.id, 'willow')
  assert.equal(willow.world.flags['cold-food-swept'], true)
  assert.equal(willow.character.health, Math.min(100, state.character.health + 1))
})

test('spouse illness on the kang tests money, care and delay', () => {
  const state = withSpouse(adult('farmer', 40, 755, 'winter'))
  const event = getEvent('life-spouse-companion')
  assert.equal(matches(event.requires, state), true)

  const doctor = step(state, event.id, 'doctor')
  assert.equal(doctor.world.flags['spouse-cared-illness'], true)
  assert.equal(doctor.people.spouse.trust, 78)
  assert.equal(doctor.household.resources.money, state.household.resources.money - 2)

  const care = step(state, event.id, 'care')
  assert.equal(care.world.flags['spouse-shared-hardship'], true)
  assert.equal(care.people.spouse.trust, 74)

  const work = step(state, event.id, 'work')
  assert.equal(work.world.flags['spouse-delayed-care'], true)
  assert.equal(work.people.spouse.trust, 52)
  assert.equal(work.character.reputation, state.character.reputation - 1)
})

test('a parent illness schedules the funeral ninety days later', () => {
  const state = adult('farmer', 30)
  const event = getEvent('life-parent-illness')
  assert.equal(matches(event.requires, state), true)

  const bedside = step(state, event.id, 'bedside')
  assert.equal(bedside.world.flags['parent-tended-bedside'], true)
  assert.ok(bedside.scheduled.some(item => item.eventId === 'common-mourning' && item.dueDay === state.clock.day + 90))
  assert.equal(bedside.household.resources.money, state.household.resources.money - 1)

  const work = step(state, event.id, 'work')
  assert.equal(work.world.flags['parent-tended-work'], true)
  assert.ok(work.scheduled.some(item => item.eventId === 'common-mourning'))

  const noParent = adult('farmer', 30)
  noParent.people.father.dead = true
  noParent.people.mother.dead = true
  assert.equal(matches(event.requires, noParent), false)
})

test('county purchase takes grain or money and leaves a white slip', () => {
  const state = adult('farmer', 30)
  state.household.resources.food = 4
  const event = getEvent('life-harmonious-purchase')
  assert.equal(matches(event.requires, state), true)

  const grain = step(state, event.id, 'accept-grain')
  assert.equal(grain.world.flags['suffered-heshi'], true)
  assert.equal(grain.household.resources.food, state.household.resources.food - 2)
  assert.equal(grain.character.reputation, state.character.reputation + 1)

  const moneyState = adult('farmer', 30)
  moneyState.household.resources.food = 0
  moneyState.household.resources.money = 5
  const money = step(moneyState, event.id, 'accept-money')
  assert.equal(money.world.flags['suffered-heshi'], true)
  assert.equal(money.household.resources.money, moneyState.household.resources.money - 2)

  const argument = adult('farmer', 30)
  argument.character.stats.learning = 45
  const argued = step(argument, event.id, 'argue')
  assert.equal(argued.world.flags['argued-heshi'], true)
  assert.equal(argued.character.stats.ties, argument.character.stats.ties + 2)

  const potterText = resolveEvent(event, adult('potter', 30)).text
  assert.match(potterText, /砖瓦器物/)
})

test('a fled neighbour leaves a cold stove and a five-household tax burden', () => {
  const state = adult('farmer', 30, 760, 'summer')
  state.household.resources.money = 4
  const event = getEvent('life-fled-neighbor-bao')
  assert.equal(matches(event.requires, state), true)

  const cover = step(state, event.id, 'cover')
  assert.equal(cover.world.flags['bao-covered-fled'], true)
  assert.equal(cover.household.resources.money, state.household.resources.money - 2)
  assert.equal(cover.character.stats.ties, state.character.stats.ties + 4)
  assert.equal(cover.character.reputation, state.character.reputation + 3)

  const reportState = adult('farmer', 30, 760, 'autumn')
  reportState.character.stats.learning = 40
  const report = step(reportState, event.id, 'report')
  assert.equal(report.world.flags['bao-reported-fled'], true)
  assert.equal(report.character.stats.ties, reportState.character.stats.ties + 2)

  const refuse = step(state, event.id, 'refuse')
  assert.equal(refuse.world.flags['bao-refused-fled'], true)
  assert.equal(refuse.character.stats.ties, state.character.stats.ties - 2)
})

test('two-tax coin scarcity begins in 781 and can be paid in grain or goods', () => {
  const event = getEvent('life-two-tax-commute')
  const before = adult('farmer', 30, 780, 'autumn')
  before.world.flags['two-tax'] = true
  assert.equal(matches(event.requires, before), false)

  const state = adult('farmer', 30, 781, 'autumn')
  state.world.flags['two-tax'] = true
  state.household.resources.food = 4
  assert.equal(matches(event.requires, state), true)

  const grain = step(state, event.id, 'sell-grain')
  assert.equal(grain.world.flags['two-tax-commuted-pain'], true)
  assert.equal(grain.household.resources.food, state.household.resources.food - 2)

  const goods = step(state, event.id, 'pledge-goods')
  assert.equal(goods.world.flags['two-tax-commuted-pain'], true)
  assert.equal(goods.household.resources.money, state.household.resources.money - 1)

  const potterText = resolveEvent(event, adult('potter', 40, 790, 'autumn')).text
  assert.match(potterText, /新器/)
})

test('commoner mourning requires a living parent and succeeds the household', () => {
  const state = adult('farmer', 35)
  state.household.resources.money = 4
  const event = getEvent('common-mourning')
  assert.equal(matches(event.requires, state), true)
  assert.equal(step(state, event.id, 'observe').world.flags['household-succeeded'], true)

  const buried = step(state, event.id, 'observe')
  assert.equal(buried.people.father.dead, true)
  assert.equal(buried.world.flags['mourning'], true)
  assert.equal(buried.world.flags['parent-mourned'], true)
  assert.equal(buried.world.flags['household-succeeded'], true)
  assert.equal(buried.household.resources.money, state.household.resources.money - 2)
  assert.ok(buried.scheduled.some(item => item.eventId === 'common-mourning-end'))

  const helped = step(state, event.id, 'bao-help')
  assert.equal(helped.world.flags['mourning-helped-by-bao'], true)
  assert.equal(helped.world.flags['household-succeeded'], true)
  assert.equal(helped.character.stats.ties, state.character.stats.ties + 3)

  const rushed = step(state, event.id, 'rush')
  assert.equal(rushed.world.flags['household-succeeded'], true)
  assert.equal(rushed.character.reputation, state.character.reputation - 1)

  const noParents = adult('farmer', 35)
  noParents.people.father.dead = true
  noParents.people.mother.dead = true
  assert.equal(matches(event.requires, noParents), false)

  const elder = adult('farmer', 65)
  assert.equal(matches(event.requires, elder), true)
})

test('official mourning and exam notice respect living parents and office status', () => {
  const state = adult('official', 40)
  state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 2, since: 0 }
  assert.equal(matches(getEvent('official-mourning').requires, state), true)

  const noParent = structuredClone(state)
  noParent.people.father.dead = true
  noParent.people.mother.dead = true
  assert.equal(matches(getEvent('official-mourning').requires, noParent), false)

  const exam = getEvent('common-exam-notice')
  state.character.stats.learning = 60
  state.world.flags['office-entry'] = true
  assert.equal(matches(exam.requires, state), false)
  const retired = structuredClone(state)
  retired.world.flags['office-entry'] = false
  retired.character.office.status = 'retired'
  assert.equal(matches(exam.requires, retired), false)
  const student = adult('teacher', 25)
  student.character.stats.learning = 60
  student.character.exam.stage = 'none'
  assert.equal(matches(exam.requires, student), true)
})

test('official transfer climbs from county defender to magistrate and evaluations accumulate', () => {
  const state = adult('official', 40, 800)
  state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 3, since: 0 }
  state.world.flags['office-grade-reset'] = true
  state.world.flags['office-grade-9'] = true

  const county = step(state, 'official-transfer', 'promote')
  assert.equal(county.character.office.title, '县丞')
  assert.equal(county.character.office.grade, 8)
  assert.equal(county.world.flags['office-grade-8'], true)

  county.character.office.evaluations = 3
  const assistant = step(county, 'official-transfer', 'promote-8')
  assert.equal(assistant.character.office.title, '主簿')
  assert.equal(assistant.character.office.grade, 7)
  assert.equal(assistant.world.flags['office-grade-7'], true)

  assistant.character.office.evaluations = 3
  const magistrate = step(assistant, 'official-transfer', 'promote-7')
  assert.equal(magistrate.character.office.title, '县令')
  assert.equal(magistrate.character.office.grade, 6)

  magistrate.character.office.merit = 2
  const evaluated = step(magistrate, 'official-evaluation', 'accept-mid')
  assert.equal(evaluated.world.flags['had-evaluation'], true)
  assert.equal(evaluated.character.office.evaluations, 1)
  assert.equal(evaluated.journal.filter(entry => entry.eventId === 'official-evaluation').length, 1)
})

test('a former law-office official does not skip a grade after returning to service', () => {
  const state = adult('official', 40, 800)
  state.character.office = { status: 'serving', title: '司法参军', rank: '从八品下', grade: 8, merit: 0, evaluations: 3, since: 0 }
  state.world.flags['study-story-office-law'] = true

  const assistant = step(state, 'official-transfer', 'promote-8')
  assert.equal(assistant.character.office.title, '主簿')
  assert.equal(assistant.character.office.grade, 7)

  // 守制起复回到从九品下后，旧的“书线入官”旗标不能让他再跳一级。
  const returned = step(assistant, 'official-return', 'return')
  assert.equal(returned.character.office.grade, 9)
  returned.character.office.evaluations = 3
  const back = step(returned, 'official-transfer', 'promote')
  assert.equal(back.character.office.title, '县丞')
  assert.equal(back.character.office.grade, 8)
})

test('the drought relief main choice happens once in a lifetime', () => {
  assert.equal(getEvent('common-drought-relief').maxPerLife, 1)
})

test('a deferred wrongful case can be filed one last time two years later', () => {
  const state = adult('farmer', 35)
  state.character.record = ['wrongful-conviction']
  state.character.stats.learning = 60
  state.household.resources.money = 5
  const event = getEvent('common-record-reopen-case')
  assert.equal(event.maxPerLife, 2)
  assert.equal(event.cooldownDays, 720)
  assert.equal(matches(event.requires, state), true)

  const waited = step(state, event.id, 'wait')
  assert.equal(waited.world.flags['wrongful-reopen-waited'], true)
  assert.equal(waited.character.record.includes('wrongful-conviction'), true)

  const later = structuredClone(waited)
  later.clock.day += 721
  later.eventState.counts[event.id] = 1
  later.eventState.lastDay[event.id] = state.clock.day
  assert.equal(eligibleEvents(later).some(item => item.event.id === event.id), true)

  const reopened = step(later, event.id, 'petition')
  assert.deepEqual(reopened.character.record, [])
  assert.equal(reopened.world.flags['wrongful-exonerated'], true)
  assert.equal(matches(event.requires, reopened), false)
})

test('the old friend is either escorted to the spirit hall or mourned from home', () => {
  const state = adult('farmer', 60)
  const went = step(state, 'elder-old-friend', 'go')
  assert.equal(went.world.flags['old-friend-gone'], true)
  assert.equal(went.world.flags['old-friend-attended'], true)
  assert.equal(Boolean(went.world.flags['old-friend-mourned-home']), false)

  const sat = step(state, 'elder-old-friend', 'sit')
  assert.equal(sat.world.flags['old-friend-gone'], true)
  assert.equal(sat.world.flags['old-friend-mourned-home'], true)
  assert.equal(Boolean(sat.world.flags['old-friend-attended']), false)

  const attendedEnding = lifeEnding(dead('farmer', { 'old-friend-gone': true, 'old-friend-attended': true }))
  assert.ok(attendedEnding.facts.filter(([key]) => key === '旧事').some(([, value]) => value.includes('灵前送了一程')))
  const homeEnding = lifeEnding(dead('farmer', { 'old-friend-gone': true, 'old-friend-mourned-home': true }))
  assert.ok(homeEnding.facts.filter(([key]) => key === '旧事').some(([, value]) => value.includes('唢呐')))
})

test('ending counts real evaluations from the journal and kiln firings without repair stops', () => {
  const official = dead('official', {}, 70)
  official.character.office = { status: 'retired', title: '县令', rank: '从七品下', grade: 6, evaluations: 1, merit: 0 }
  official.journal = [
    ...official.journal,
    ...Array.from({ length: 4 }, () => ({ eventId: 'official-evaluation', optionId: 'accept-mid' })),
  ]
  const officialEnding = lifeEnding(official)
  assert.equal(officialEnding.facts.find(([key]) => key === '历任考课')[1], '4 次')

  const potter = dead('potter', {}, 70)
  potter.eventState.counts['potter-firing'] = 5
  potter.journal = [
    ...potter.journal,
    { eventId: 'potter-firing', optionId: 'fire' },
    { eventId: 'potter-firing', optionId: 'repair' },
    { eventId: 'potter-firing', optionId: 'fire' },
  ]
  const potterEnding = lifeEnding(potter)
  assert.equal(potterEnding.facts.find(([key]) => key === '烧窑')[1], '2 窑')
})

test('every flag combination keeps the closing text between 90 and 160 characters without slashes', () => {
  const flagNames = [
    'household-succeeded', 'parent-mourned', 'spouse-cared-illness', 'spouse-shared-hardship',
    'joined-village-she', 'cold-food-swept', 'argued-heshi', 'suffered-heshi',
    'bao-covered-fled', 'bao-reported-fled', 'two-tax-commuted-pain', 'old-friend-attended', 'widowed',
  ]
  for (const role of ['farmer', 'potter', 'teacher', 'official', 'soldier']) {
    for (let mask = 0; mask < (1 << flagNames.length); mask += 1) {
      const state = dead(role, {}, 72)
      for (let index = 0; index < flagNames.length; index += 1) {
        if (mask & (1 << index)) state.world.flags[flagNames[index]] = true
      }
      if (role === 'official') {
        state.character.office = { status: 'retired', title: '县令', rank: '从七品下', grade: 6, evaluations: 2, merit: 0 }
      }
      if (mask % 3 === 0) withSpouse(state)
      if (mask % 5 === 0) withChild(state, 30)
      const ending = lifeEnding(state)
      const length = textLength(ending.text)
      assert.ok(length >= 90 && length <= 160, `${role} mask ${mask} length ${length}: ${ending.text}`)
      assert.ok(!slash(ending.text), `${role} mask ${mask} slash: ${ending.text}`)
    }
  }
})

test('new life events are reachable from the common pool under their own conditions and vary by seed', () => {
  const seen = new Set()
  const perSeed = []
  for (let seed = 1; seed <= 30; seed += 1) {
    const state = setAge(createGame({ seed, year: 800, roleId: 'farmer' }), 35)
    state.world.season = 'autumn'
    state.clock.season = 'autumn'
    withSpouse(state)
    state.world.flags['two-tax'] = true
    state.world.flags['parent-mourned'] = true
    state.world.flags['child'] = true
    state.household.childBirthYear = 799
    state.household.children = ['child']
    const ids = eligibleEvents(state).map(item => item.event.id).filter(id => id.startsWith('life-'))
    for (const id of ids) seen.add(id)
    perSeed.push(ids.length)
  }
  assert.ok(seen.has('life-village-she'))
  assert.ok(seen.has('life-two-tax-commute'))
  assert.ok(seen.has('life-birth-register'))
  assert.ok(seen.has('life-harmonious-purchase'))
  assert.ok(seen.has('life-fled-neighbor-bao'))
  assert.ok(new Set(perSeed).size > 1, 'chancePerLife should vary eligible life events across seeds')
  for (const id of lifeIds) {
    const event = getEvent(id)
    assert.ok(event.chancePerLife > 0 && event.chancePerLife < 1, `${id} should have chancePerLife in (0, 1)`)
  }
})

test('a spouse lost in later life changes the closing and marks the partner dead', () => {
  const state = withSpouse(adult('farmer', 58, 800, 'winter'))
  const event = getEvent('life-spouse-loss')
  assert.equal(matches(event.requires, state), true)
  assert.ok(availableOptions(event, state).some(option => option.id === 'bury'))

  const buried = step(state, event.id, 'bury')
  assert.equal(buried.world.flags['widowed'], true)
  assert.equal(buried.people.spouse.dead, true)
  assert.equal(buried.world.flags['spouse-buried-neighbors'], true)
  assert.equal(buried.character.stats.ties, state.character.stats.ties + 3)

  const ended = withSpouse(dead('farmer', { widowed: true }, 74), '配偶')
  const ending = lifeEnding(ended)
  assert.match(ending.text, /老伴先走/)
  assert.doesNotMatch(ending.text, /一直陪你/)
  assert.match(ending.facts.find(([key]) => key === '伴侣')[1], /已故/)

  const noSpouse = adult('farmer', 58, 800, 'winter')
  assert.equal(matches(event.requires, noSpouse), false)
})

test('mid-life story choices echo in the closing facts', () => {
  const cases = [
    ['water-rights-filed', '递过状'],
    ['water-blocked', '堵了上游'],
    ['water-yielded', '让了一步'],
    ['ox-cared-to-end', '没有卖它'],
    ['ox-sold-old', '卖给屠户'],
    ['ox-shared-calf', '合养了一头小牛'],
    ['granary-repaired', '仓房塌了一角'],
    ['grain-split-household', '仓里的粮分了一份'],
    ['grain-sold-high', '卖了一半'],
    ['study-story-child-county', '送进了县学'],
    ['study-story-child-village', '留在村塾半读'],
    ['study-story-child-field-late', '先顾了田'],
    ['potter-crack-repaired', '停火补窑'],
    ['potter-crack-ignored', '带裂赶单'],
    ['potter-corvee', '应下官差砖瓦'],
    ['potter-sold-low-grade', '压成下贾'],
    ['potter-sorted-grade', '上贾成色'],
    ['potter-coarse-ware', '改烧粗器'],
    ['water-dry-guard', '渠口守了几天'],
    ['water-dry-well', '挖了一口井'],
    ['water-dry-left', '锁门去县里找活'],
    ['ox-calf-sold', '小牛卖了'],
    ['ox-fodder-borrowed', '借了两捆'],
    ['ox-fodder-cut', '多割了一季草'],
    ['grain-property-divided', '只分产不分户'],
    ['grain-household-together', '仍在一口锅里吃饭'],
    ['grain-field-leased', '租给族里人种'],
    ['study-story-exam-funded', '凑了盘缠'],
    ['study-story-exam-delayed', '先顾了秋收'],
    ['study-story-exam-stopped', '先把日子过稳'],
  ]
  for (const [flag, phrase] of cases) {
    const role = flag.startsWith('potter-') ? 'potter' : 'farmer'
    const ending = lifeEnding(dead(role, { [flag]: true }, 70))
    assert.ok(ending.facts.some(([, text]) => typeof text === 'string' && text.includes(phrase)), `${flag} should echo in facts`)
  }
})

test('multi-child and infant mortality update household children and ending faithfully', () => {
  const state = withChild(withSpouse(adult('farmer', 28, 767, 'spring')), 2)
  const second = getEvent('common-second-child')
  assert.equal(matches(second.requires, state), true)
  const twoKids = step(state, second.id, 'care')
  assert.deepEqual(twoKids.household.children, ['child', 'child-2'])
  assert.equal(twoKids.household.childBirthYear, state.household.childBirthYear)
  assert.equal(twoKids.world.flags['multi-child'], true)

  const loss = getEvent('common-child-loss')
  assert.equal(matches(loss.requires, twoKids), true)
  const afterLoss = step(twoKids, loss.id, 'bury')
  assert.deepEqual(afterLoss.household.children, ['child'])
  assert.equal(afterLoss.world.flags.child, true)
  assert.equal(afterLoss.world.flags['child-lost'], true)
  assert.equal(afterLoss.people['child-2'].dead, true)

  const onlyLoss = step(state, loss.id, 'alone')
  assert.deepEqual(onlyLoss.household.children, [])
  assert.equal(onlyLoss.world.flags.child, false)
  assert.equal(onlyLoss.household.childBirthYear, null)
  assert.equal(onlyLoss.world.flags['child-lost'], true)

  const ended = dead('farmer', { 'child-lost': true }, 72)
  withSpouse(ended)
  const ending = lifeEnding(ended)
  assert.ok(textLength(ending.text) >= 90 && textLength(ending.text) <= 160)
  assert.ok(!slash(ending.text))
  assert.match(ending.facts.find(([key]) => key === '子女')[1], /幼子夭折/)
})

test('storyGapSummary bridges multi-year gaps between story acts using real journal events', () => {
  const state = adult('farmer', 35, 774, 'spring')
  state.story = {
    line: 'water',
    scene: 'story-water-rights',
    history: [{ scene: 'story-water-middle', title: '修渠', optionId: 'join', option: '出工修渠', outcome: '渠修好了。', year: 764, age: 25 }],
  }
  state.world.public = [{ id: 'pub-770', year: 770, title: '关中旱象' }]
  state.journal = [
    { year: 764, eventId: 'story-water-middle', title: '修渠', outcome: '渠修好了。' },
    { year: 766, eventId: 'common-marriage', title: '议婚', outcome: '成了亲。' },
    { year: 769, eventId: 'farmer-harvest', title: '秋收', outcome: '收了粟。' },
  ]
  const summary = storyGapSummary(state, getEvent('story-water-rights'))
  assert.match(summary, /距上一回「修渠」已过 10 年/)
  assert.match(summary, /关中旱象/)
  assert.match(summary, /家里成了亲/)
  assert.ok(!slash(summary))

  // Short gaps (< 5 years) and non-story events produce no gap banner.
  state.clock.year = 767
  assert.equal(storyGapSummary(state, getEvent('story-water-rights')), '')
  state.clock.year = 774
  assert.equal(storyGapSummary(state, getEvent('farmer-sow')), '')

  // 没有可用的日记事件时，用家户/产业兜底，而不是只剩一句“春去秋来”。
  const quiet = adult('farmer', 35, 774, 'spring')
  quiet.story = {
    line: 'water',
    scene: 'story-water-rights',
    history: [{ scene: 'story-water-middle', title: '修渠', optionId: 'join', option: '出工修渠', outcome: '渠修好了。', year: 764, age: 25 }],
  }
  quiet.journal = []
  quiet.household.children = ['child']
  assert.match(storyGapSummary(quiet, getEvent('story-water-rights')), /孩子一年年长高/)
})
