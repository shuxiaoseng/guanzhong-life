import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions, applyEffects, matches, resolveEvent, validateEvent } from '../game/events.js'
import { eventsById, getEvent, roleProfile } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { settleYear } from '../game/survival.js'
import { setAge } from '../game/model.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)
const textLength = text => Array.from(text).length
const slash = text => /[\/／]/.test(text)
const banned = text => /算盘|银子/.test(text)

const farmer = (age = 30, year = 749, seed = 701) =>
  setAge(createGame({ seed, year, roleId: 'farmer' }), age)

const elite = (roleId, age = 30, year = 749, seed = 702) =>
  setAge(createGame({ seed, year, roleId }), age)

const dead = (role = 'farmer', flags = {}, age = 70) => {
  const state = setAge(createGame({ seed: 703, year: 800, roleId: role }), age)
  state.character.alive = false
  state.character.death = { reason: 'age', year: 800, age, place: state.world.place, season: 'winter' }
  state.world.flags = { ...state.world.flags, ...flags }
  if (role === 'official') {
    state.character.office = { status: 'retired', title: '县令', rank: '从七品下', grade: 6, evaluations: 3, merit: 0 }
  }
  return state
}

const newEventIds = [
  'common-debt-collector',
  'common-famine-shortage',
  'common-county-reputation',
  'common-prefectural-recommendation',
  'common-scholar-gathering',
]

test('new hardship and high-tier events carry sources and playable 90-150 character text', () => {
  const sample = farmer(36, 790)
  sample.character.reputation = 70
  sample.character.stats.learning = 80
  for (const id of newEventIds) {
    const event = getEvent(id)
    assert.ok(event, `${id} should be registered`)
    assert.deepEqual(validateEvent(event), [], id)
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${id} basis`)
    assert.ok(event.source?.title && event.source?.quote, `${id} source`)
    assert.ok(event.historyNote && event.historyNote.length >= 30, `${id} historyNote`)
    const resolved = resolveEvent(event, sample)
    const length = textLength(resolved.text)
    assert.ok(length >= 90 && length <= 150, `${id} text length ${length}`)
    for (const value of [resolved.title, resolved.text, ...resolved.options.flatMap(option => [option.title, option.outcome])]) {
      assert.ok(!slash(value), `${id} has slash: ${value}`)
      assert.ok(!banned(value), `${id} has anachronism: ${value}`)
    }
  }
})

test('common-study stops at 84 and the market counting option stops at 80', () => {
  const study = getEvent('common-study')
  const count = getEvent('common-market-day').options.find(option => option.id === 'count-stock')
  assert.equal(study.requires.maxStat.learning, 84)
  assert.equal(count.requires.maxStat.learning, 80)

  const state = farmer(25)
  state.character.stats.learning = 85
  state.character.interests = ['点数记账']
  assert.equal(matches(study.requires, state), false)
  assert.equal(matches(count.requires, state), false)
  state.character.stats.learning = 84
  assert.equal(matches(study.requires, state), true)
  state.character.stats.learning = 80
  assert.equal(matches(count.requires, state), true)
})

test('high households pay annual upkeep but keep their own cost scale', () => {
  assert.equal(roleProfile('wealthy').annualUpkeep, 11)
  assert.equal(roleProfile('gentry').annualUpkeep, 13)
  assert.equal(roleProfile('wealthy').costScale, 3)
  assert.equal(roleProfile('gentry').costScale, 3)

  const rich = elite('wealthy')
  rich.survival = true
  const richYear = settleYear(rich, 750)
  assert.equal(richYear.household.resources.money, 32)
  assert.equal(richYear.household.resources.food, 12)
  assert.equal(richYear.world.lastSettlement.tax, 9)

  const officialHouse = elite('gentry')
  officialHouse.survival = true
  const officialYear = settleYear(officialHouse, 750)
  assert.equal(officialYear.household.resources.money, 37)
  assert.equal(officialYear.household.resources.food, 12)

  for (const [role, spent] of [['farmer', 8], ['wealthy', 4], ['gentry', 4], ['teacher', 7]]) {
    const state = setAge(createGame({ seed: 704, year: 760, roleId: role }), 30)
    state.household.resources.money = 10
    const after = step(state, 'common-mourning', 'observe')
    assert.equal(after.household.resources.money, spent, role)
    assert.equal(after.world.flags['succession-mode'], 'solemn')
  }
})

test('elite children keep origin and ending hooks after turning teacher or official', () => {
  for (const origin of ['wealthy', 'gentry']) {
    const teacherState = elite(origin, 30)
    teacherState.character.exam = { track: 'jinshi', stage: 'passed', attempts: 1, result: 'pass' }
    teacherState.character.reputation = 70
    const taught = step(teacherState, 'common-exam-waiting', 'teach')
    assert.equal(taught.character.role, 'teacher')
    assert.equal(taught.character.originRole, origin)
    taught.world.season = 'autumn'
    taught.clock.season = 'autumn'
    const originDaily = origin === 'wealthy' ? 'wealthy-rent-collect' : 'gentry-literary-gathering'
    const pool = eligibleEvents(taught).map(item => item.event.id)
    assert.ok(!pool.includes(originDaily), `${origin} switches cleanly off ${originDaily}`)
    assert.ok(pool.includes('teacher-tuition'), `${origin} draws teacher daily`)

    const officialState = elite(origin, 30)
    officialState.character.exam = { track: 'jinshi', stage: 'passed', attempts: 1, result: 'pass' }
    officialState.world.flags['office-seeking'] = true
    const entered = step(officialState, 'common-office-entry', 'take')
    assert.equal(entered.character.role, 'official')
    assert.equal(entered.character.originRole, origin)
    assert.equal(entered.character.office.status, 'serving')
    entered.world.season = 'autumn'
    entered.clock.season = 'autumn'
    const officialPool = eligibleEvents(entered).map(item => item.event.id)
    assert.ok(!officialPool.includes(originDaily), `${origin} official switches cleanly off ${originDaily}`)
    assert.ok(officialPool.includes('official-duties'), `${origin} official draws official daily`)
  }

  const wealthyTeacher = dead('wealthy', {}, 70)
  wealthyTeacher.character.role = 'teacher'
  const teacherEnding = lifeEnding(wealthyTeacher)
  assert.match(teacherEnding.text, /田庄富室/)
  assert.match(teacherEnding.text, /教书授徒/)
  assert.ok(teacherEnding.facts.some(([key, value]) => key === '田庄' && value === '旧庄仍在'))
  assert.ok(teacherEnding.facts.some(([key]) => key === '教席'))

  const gentryOfficial = dead('gentry', {}, 70)
  gentryOfficial.character.role = 'official'
  gentryOfficial.character.office = { status: 'retired', title: '县令', rank: '从七品下', grade: 6, evaluations: 3, merit: 0 }
  const officialEnding = lifeEnding(gentryOfficial)
  assert.match(officialEnding.text, /官宦人家/)
  assert.match(officialEnding.text, /入官/)
  assert.ok(officialEnding.facts.some(([key]) => key === '门第'))
  assert.ok(officialEnding.facts.some(([key]) => key === '历任考课'))
  assert.ok(officialEnding.facts.some(([key]) => key === '教席') === false)
})

test('debt is repaid from cash and a large arrears schedules the collector', () => {
  const repaying = farmer(30)
  repaying.survival = true
  repaying.household.resources.money = 20
  repaying.household.resources.food = 6
  repaying.household.resources.debt = 5
  const repaid = settleYear(repaying, 750)
  assert.equal(repaid.household.resources.money, 14)
  assert.equal(repaid.household.resources.debt, 0)
  assert.ok(repaid.world.lastSettlement.flags.includes('清偿旧欠 5 份'))

  const arrears = farmer(30)
  arrears.survival = true
  arrears.household.resources.money = 0
  arrears.household.resources.food = 6
  arrears.household.resources.debt = 30
  const pressured = settleYear(arrears, 750)
  assert.ok(pressured.household.resources.debt >= 30)
  assert.ok(pressured.scheduled.some(item => item.eventId === 'common-debt-collector'))
  assert.equal(pressured.scheduled.find(item => item.eventId === 'common-debt-collector').dueDay, 30)
})

test('the collector takes cash or a pledge, and a pledge lowers the next harvest', () => {
  const collector = getEvent('common-debt-collector')
  assert.equal(collector.priority, 62)
  assert.equal(collector.cooldownDays, 120)
  assert.equal(collector.maxPerLife, 6)

  const farmerState = farmer(35)
  farmerState.household.resources.debt = 12
  farmerState.household.resources.money = 4
  assert.equal(matches(collector.requires, farmerState), true)
  assert.deepEqual(availableOptions(collector, farmerState).map(option => option.id), ['rollover', 'cash', 'mortgage', 'endure'])

  const rollover = step(farmerState, collector.id, 'rollover')
  assert.equal(rollover.household.resources.debt, 13)
  assert.equal(rollover.character.health, farmerState.character.health)
  assert.equal(rollover.objects.field.condition, 'in-hand')

  const cash = step(farmerState, collector.id, 'cash')
  assert.equal(cash.household.resources.money, 1)
  assert.equal(cash.household.resources.debt, 8)

  const pledged = step(farmerState, collector.id, 'mortgage')
  assert.equal(pledged.objects.field.condition, 'mortgaged')
  assert.equal(pledged.household.resources.debt, 4)

  const endured = step(farmerState, collector.id, 'endure')
  assert.equal(endured.character.health, farmerState.character.health - 5)
  assert.equal(endured.character.reputation, farmerState.character.reputation - 2)
  assert.equal(endured.household.resources.debt, 10)

  const rich = elite('wealthy', 35)
  rich.household.resources.debt = 12
  rich.household.resources.money = 10
  const richCash = step(rich, collector.id, 'cash')
  assert.equal(richCash.household.resources.money, 7, 'rawMoney should bypass the elite cost scale')
  const richPledge = step(rich, collector.id, 'mortgage')
  assert.equal(richPledge.objects.estate.condition, 'mortgaged')
  assert.equal(richPledge.objects.shop.condition, 'new')
  assert.equal(richPledge.household.resources.debt, 4)

  const serving = farmer(35)
  serving.household.resources.debt = 12
  serving.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 0 }
  assert.equal(matches(collector.requires, serving), false)

  const control = farmer(30, 749, 705)
  control.survival = true
  control.household.resources.money = 10
  control.household.resources.food = 5
  control.household.resources.debt = 12
  const pledgedYear = farmer(30, 749, 705)
  pledgedYear.survival = true
  pledgedYear.household.resources.money = 10
  pledgedYear.household.resources.food = 5
  pledgedYear.household.resources.debt = 12
  pledgedYear.objects.field.condition = 'mortgaged'
  const controlAfter = settleYear(control, 750)
  const pledgedAfter = settleYear(pledgedYear, 750)
  assert.ok(pledgedAfter.household.resources.food < controlAfter.household.resources.food)
  assert.ok(pledgedAfter.household.resources.debt <= controlAfter.household.resources.debt)
})

test('famine shortage appears only in disaster years with an empty granary and offers four costly choices', () => {
  const famine = getEvent('common-famine-shortage')
  assert.equal(famine.priority, 68)
  assert.equal(famine.cooldownDays, 180)
  assert.equal(famine.maxPerLife, 4)

  for (const flag of ['war-an-shi', 'drought-790', 'locust-784', 'flood-792']) {
    const state = farmer(36, 790)
    state.household.resources.food = 1
    state.world.flags[flag] = true
    assert.equal(matches(famine.requires, state), true, flag)
    assert.deepEqual(availableOptions(famine, state).map(option => option.id), ['borrow', 'pawn', 'chaff', 'kin'])
  }

  const normal = farmer(36, 790)
  normal.household.resources.food = 1
  assert.equal(matches(famine.requires, normal), false, 'needs a disaster flag')
  const fed = farmer(36, 790)
  fed.household.resources.food = 3
  fed.world.flags['drought-790'] = true
  assert.equal(matches(famine.requires, fed), false, 'needs an empty granary')

  const base = farmer(36, 790)
  base.household.resources.food = 1
  base.world.flags['drought-790'] = true

  const borrowed = step(base, famine.id, 'borrow')
  assert.equal(borrowed.household.resources.food, 3)
  assert.equal(borrowed.household.resources.debt, 3)
  assert.equal(borrowed.world.flags['famine-borrowed'], true)

  const pawned = step(base, famine.id, 'pawn')
  assert.equal(pawned.objects.field.condition, 'mortgaged')
  assert.equal(pawned.household.resources.food, 3)
  assert.equal(pawned.household.resources.money, base.household.resources.money + 1)

  const chaff = step(base, famine.id, 'chaff')
  assert.equal(chaff.character.health, base.character.health - 6)
  assert.equal(chaff.household.resources.food, 2)

  const moved = step(base, famine.id, 'kin')
  assert.equal(moved.household.resources.money, base.household.resources.money - 1)
  assert.equal(moved.character.stats.ties, base.character.stats.ties - 2)
  assert.equal(moved.world.flags['famine-moved'], true)
})

test('learning and reputation gains soften at 80 and 70, while fame above 60 needs upkeep', () => {
  const learning = (start, delta) => {
    const state = farmer(30)
    state.character.stats.learning = start
    return applyEffects(state, [{ type: 'stat', key: 'learning', delta }]).character.stats.learning
  }
  assert.equal(learning(80, 10), 90)
  assert.equal(learning(90, 10), 95)
  assert.equal(learning(95, 10), 98)
  assert.equal(learning(100, 10), 100)

  const reputation = (start, delta) => {
    const state = farmer(30)
    state.character.reputation = start
    return applyEffects(state, [{ type: 'reputation', delta }]).character.reputation
  }
  assert.equal(reputation(70, 10), 80)
  assert.equal(reputation(90, 10), 93)
  assert.equal(reputation(99, 10), 100)
  assert.equal(reputation(100, 10), 100)

  const maintained = farmer(30)
  maintained.survival = true
  maintained.character.reputation = 75
  maintained.world.flags['reputation-gained-this-year'] = true
  assert.equal(settleYear(maintained, 750).character.reputation, 75)

  const neglected = farmer(30)
  neglected.survival = true
  neglected.character.reputation = 75
  assert.equal(settleYear(neglected, 750).character.reputation, 74)
})

test('high-tier events unlock at 60 fame, 70 learning and 75 learning', () => {
  const county = getEvent('common-county-reputation')
  assert.equal(county.requires.minReputation, 60)
  const countyLow = farmer(36)
  countyLow.character.reputation = 59
  assert.equal(matches(county.requires, countyLow), false)
  countyLow.character.reputation = 60
  assert.equal(matches(county.requires, countyLow), true)
  assert.ok(eligibleEvents(countyLow).some(item => item.event.id === 'common-county-reputation'))
  assert.deepEqual(availableOptions(county, countyLow).map(option => option.id), ['mediate', 'decline'])
  const mediated = step(countyLow, county.id, 'mediate')
  assert.equal(mediated.character.reputation, 62)
  assert.equal(mediated.character.stats.ties, countyLow.character.stats.ties + 3)

  const recommendation = getEvent('common-prefectural-recommendation')
  const candidate = (age, learning, reputation, office = null) => {
    const state = farmer(age)
    state.character.stats.learning = learning
    state.character.reputation = reputation
    if (office) state.character.office = office
    return state
  }
  assert.equal(matches(recommendation.requires, candidate(23, 70, 60)), false)
  assert.equal(matches(recommendation.requires, candidate(24, 70, 60)), true)
  assert.equal(matches(recommendation.requires, candidate(52, 70, 60)), true)
  assert.equal(matches(recommendation.requires, candidate(53, 70, 60)), false)
  assert.equal(matches(recommendation.requires, candidate(30, 69, 60)), false)
  assert.equal(matches(recommendation.requires, candidate(30, 70, 59)), false)
  assert.equal(matches(recommendation.requires, candidate(30, 70, 60, { status: 'serving' })), false)
  assert.ok(eligibleEvents(candidate(30, 70, 60)).some(item => item.event.id === 'common-prefectural-recommendation'))

  const acceptedFrom = candidate(30, 70, 60)
  const accepted = step(acceptedFrom, recommendation.id, 'accept')
  assert.equal(accepted.character.role, 'official')
  assert.equal(accepted.character.office.status, 'serving')
  assert.equal(accepted.world.flags['office-entry'], true)
  assert.ok(accepted.scheduled.some(item => item.eventId === 'official-evaluation'))

  const declinedFrom = candidate(30, 70, 60)
  const declined = step(declinedFrom, recommendation.id, 'decline')
  assert.equal(declined.character.role, 'farmer')
  assert.equal(declined.world.flags['declined-recommendation'], true)

  const gathering = getEvent('common-scholar-gathering')
  const scholar = (learning, reputation) => {
    const state = farmer(30)
    state.character.stats.learning = learning
    state.character.reputation = reputation
    return state
  }
  assert.equal(matches(gathering.requires, scholar(74, 50)), false)
  assert.equal(matches(gathering.requires, scholar(75, 49)), false)
  assert.equal(matches(gathering.requires, scholar(75, 50)), true)
  assert.ok(eligibleEvents(scholar(75, 50)).some(item => item.event.id === 'common-scholar-gathering'))
  const gatheringState = scholar(75, 50)
  gatheringState.household.resources.money = 1
  assert.deepEqual(availableOptions(gathering, gatheringState).map(option => option.id), ['present', 'compile'])
  const presented = step(gatheringState, gathering.id, 'present')
  assert.equal(presented.world.flags['scholar-gathering-presented'], true)
  const compiled = step(gatheringState, gathering.id, 'compile')
  assert.equal(compiled.world.flags['scholar-gathering-compiled'], true)
})

test('every evaluation merit still leaves exactly three reaction options', () => {
  const evaluation = getEvent('official-evaluation')
  for (const merit of [-2, 0, 1, 2, 3, 4, 7, 12]) {
    const state = farmer(35)
    state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit, evaluations: 0 }
    const ids = availableOptions(evaluation, state).map(option => option.id)
    assert.equal(ids.length, 3, `merit ${merit}: ${ids.join(',')}`)
    assert.ok(ids.includes('request-review'), `merit ${merit} request-review`)
    assert.ok(ids.includes('share-blame'), `merit ${merit} share-blame`)
  }
})

test('requesting a review or sharing blame resets merit and schedules the next evaluation', () => {
  const evaluation = getEvent('official-evaluation')
  for (const optionId of ['request-review', 'share-blame']) {
    for (const merit of [0, 2, 5]) {
      const state = farmer(35)
      state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit, evaluations: 2 }
      const after = step(state, evaluation.id, optionId)
      assert.equal(after.character.office.merit, 0, `${optionId} merit ${merit}`)
      assert.equal(after.character.office.evaluations, 3, `${optionId} merit ${merit}`)
      assert.equal(after.world.flags['had-evaluation'], true)
      assert.equal(after.scheduled.find(item => item.eventId === 'official-evaluation').dueDay, state.clock.day + 360)
      if (optionId === 'request-review') {
        assert.equal(after.character.reputation, state.character.reputation + 1)
        assert.equal(after.character.stats.ties, state.character.stats.ties + 1)
        assert.equal(after.household.resources.money, Math.max(0, state.household.resources.money - 1))
      } else {
        assert.equal(after.world.flags['official-shared-blame'], true)
        assert.equal(after.character.reputation, Math.max(0, state.character.reputation - 1))
        assert.equal(after.character.stats.ties, state.character.stats.ties + 3)
      }
    }
  }
})

test('mourning choices stamp distinct succession modes for the closing', () => {
  const expected = { observe: 'solemn', 'bao-help': 'bao', rush: 'rush' }
  for (const [optionId, mode] of Object.entries(expected)) {
    const state = farmer(35)
    state.household.resources.money = 5
    const after = step(state, 'common-mourning', optionId)
    assert.equal(after.world.flags['succession-mode'], mode, optionId)
    assert.equal(after.world.flags['household-succeeded'], true, optionId)
  }
})

test('succession and widowhood keep their own closing sentences inside 90-160 characters', () => {
  const withFatherGone = mode => {
    const state = farmer(70)
    state.world.flags['household-succeeded'] = true
    state.world.flags['succession-mode'] = mode
    state.people.father.dead = true
    state.character.alive = false
    state.character.death = { reason: 'age', year: 800, age: 70, place: state.world.place, season: 'winter' }
    return lifeEnding(state)
  }
  const solemn = withFatherGone('solemn')
  const bao = withFatherGone('bao')
  const rush = withFatherGone('rush')
  assert.match(solemn.text, /承了户名/)
  assert.match(bao.text, /四邻五保/)
  assert.match(rush.text, /墓前/)
  assert.equal(new Set([solemn.text, bao.text, rush.text]).size, 3)

  const widow = flag => {
    const state = dead('farmer', { widowed: true, married: true, [flag]: true }, 70)
    state.household.partnerId = 'spouse'
    state.people.spouse = { id: 'spouse', name: '王氏', known: true, trust: 60, dead: true }
    return lifeEnding(state)
  }
  const tended = widow('spouse-tended-end')
  const neighbors = widow('spouse-buried-neighbors')
  const alone = widow('spouse-buried-alone')
  assert.match(tended.text, /药炉/)
  assert.match(neighbors.text, /四邻/)
  assert.match(alone.text, /一个人/)
  assert.equal(new Set([tended.text, neighbors.text, alone.text]).size, 3)

  const roles = ['farmer', 'potter', 'teacher', 'official', 'soldier']
  const modes = [null, 'solemn', 'bao', 'rush']
  const widowFlags = [null, 'spouse-tended-end', 'spouse-buried-neighbors', 'spouse-buried-alone']
  for (const role of roles) {
    for (const mode of modes) {
      for (const widowFlag of widowFlags) {
        const flags = { 'household-succeeded': true }
        if (mode) flags['succession-mode'] = mode
        if (widowFlag) flags[widowFlag] = true
        const state = dead(role, flags, 72)
        if (widowFlag) {
          state.world.flags.widowed = true
          state.household.partnerId = 'spouse'
          state.people.spouse = { id: 'spouse', name: '配偶', known: true, trust: 60, dead: true }
        }
        const ending = lifeEnding(state)
        const length = textLength(ending.text)
        assert.ok(length >= 90 && length <= 160, `${role} ${mode} ${widowFlag} length ${length}`)
        assert.ok(!slash(ending.text), `${role} ${mode} ${widowFlag} slash`)
        assert.ok(!banned(ending.text), `${role} ${mode} ${widowFlag} anachronism`)
      }
    }
  }
})
