import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, eligibleEvents } from '../game/engine.js'
import {
  applyEffects, availableOptions, matches, resolveEvent, validateEvent, valueFor,
} from '../game/events.js'
import { events, getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { examCapability } from '../game/law.js'
import { officeStatusLabels } from '../game/labels.js'
import { setAge } from '../game/model.js'

const adult = (role = 'farmer', seed = 201, age = 35) =>
  setAge(createGame({ seed, year: 755, roleId: role }), age)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

const deadState = (role = 'farmer', flags = {}, office = null, age = 70) => {
  const state = setAge(createGame({ seed: 202, year: 755, roleId: role }), age)
  state.character.alive = false
  state.character.death = { reason: 'age', year: state.clock.year, age, place: state.world.place, season: 'winter' }
  state.world.flags = { ...state.world.flags, ...flags }
  if (office) state.character.office = { ...state.character.office, ...office }
  return state
}

const slashPlaceholder = text => text.includes('/')

test('option titles and outcomes may be functions without breaking validation', () => {
  const event = {
    id: 'test-dynamic-title', title: '动态标题', text: '动态正文',
    options: [{
      id: 'go', days: 1,
      title: state => `去${state.character.role}`,
      outcome: state => `到了${state.character.role}`,
    }],
  }
  assert.deepEqual(validateEvent(event), [])
  const resolved = resolveEvent(event, adult('potter'))
  assert.equal(resolved.options[0].title, '去potter')
  assert.equal(resolved.options[0].outcome, '到了potter')
  assert.equal(valueFor(event.options[0].title, adult('farmer')), '去farmer')
})

test('resolved player-visible text has no draft slash placeholders', () => {
  const baseStates = ['farmer', 'potter', 'teacher', 'official'].flatMap(role => {
    const state = adult(role)
    if (role === 'official') {
      state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 2, since: 0 }
    }
    const variants = [state]
    for (const line of ['water', 'ox', 'grain', 'study', 'adult']) {
      const variant = structuredClone(state)
      variant.story.line = line
      variants.push(variant)
    }
    const marked = structuredClone(state)
    marked.character.record = ['wrongful-conviction']
    marked.character.stats.learning = 60
    marked.world.flags['wrongful-cleared'] = true
    marked.world.flags['wrongful-exonerated'] = true
    marked.world.flags['explained-record'] = true
    marked.world.flags['neighbor-solidarity'] = true
    marked.world.flags['amnestied'] = true
    marked.world.flags['official-retired'] = true
    marked.world.flags['potter-story-sold'] = true
    marked.world.flags['teacher-bookbox-given'] = true
    variants.push(marked)
    return variants
  })

  for (const state of baseStates) {
    for (const event of events) {
      const resolved = resolveEvent(event, state)
      const visible = [
        resolved.title, resolved.text,
        ...resolved.options.flatMap(option => [option.title, option.outcome]),
      ]
      for (const text of visible) {
        assert.equal(typeof text, 'string', `${event.id} should resolve to string`)
        assert.ok(!slashPlaceholder(text), `${event.id}: ${text}`)
      }
    }
  }
})

test('the closing life text is composed from origin, turning point, family and legacy', () => {
  const farmer = deadState('farmer', { 'war-served': true, 'county-friend-legacy': true })
  farmer.household.partnerId = 'spouse'
  farmer.people.spouse = { id: 'spouse', name: '王氏', known: true }
  farmer.household.children = ['child']
  const ending = lifeEnding(farmer)
  const length = Array.from(ending.text).length
  assert.ok(length >= 90 && length <= 160, `ending length ${length}`)
  assert.ok(ending.text.includes('70 岁'))
  assert.ok(ending.text.includes('兵灾'))
  assert.ok(ending.text.includes('王氏'))
  assert.ok(ending.text.includes(ending.facts.find(([key]) => key === '传下')[1].replace(/。$/, '')))
})

test('potter story endings do not keep an old kiln after the kiln is sold', () => {
  const sold = lifeEnding(deadState('potter', { 'potter-story-sold': true }))
  assert.ok(!sold.facts.find(([key]) => key === '传下')[1].includes('旧窑'))
  assert.equal(sold.facts.find(([key]) => key === '窑口')[1], '已卖')
  assert.ok(sold.text.includes('窑卖了'))

  const kept = lifeEnding(deadState('potter', { 'potter-story-kept': true, 'potter-kiln-fixed': true }))
  assert.ok(kept.facts.find(([key]) => key === '传下')[1].includes('最后一窑'))
})

test('official, teacher and wrongful endings get their own judgment and statistics', () => {
  const retired = lifeEnding(deadState('official', {
    'official-retired': true, 'official-farm-upright': true,
  }, { status: 'retired', title: '县尉', rank: '从九品下', grade: 9, evaluations: 6, merit: 0 }))
  assert.equal(retired.facts.find(([key]) => key === '仕途')[1], '已致仕')
  assert.equal(retired.facts.find(([key]) => key === '历任考课')[1], '6 次')
  assert.ok(retired.facts.find(([key]) => key === '官声')[1].includes('劝农'))
  assert.ok(retired.facts.find(([key]) => key === '传下')[1].includes('交印归乡'))

  const teacher = lifeEnding(deadState('teacher', { 'teacher-bookbox-given': true, 'teacher-county': true }))
  assert.equal(teacher.facts.find(([key]) => key === '书箱')[1], '留给村学')
  assert.ok(teacher.facts.find(([key]) => key === '传下')[1].includes('书箱'))

  const stained = deadState('farmer', { 'explained-record': true, 'neighbor-solidarity': true })
  stained.character.record = ['wrongful-conviction']
  const stainedEnding = lifeEnding(stained)
  assert.ok(stainedEnding.facts.find(([key]) => key === '传下')[1].includes('虽有旧痕'))

  const exonerated = deadState('farmer', { 'wrongful-exonerated': true })
  exonerated.character.record = ['wrongful-conviction']
  const exoneratedEnding = lifeEnding(exonerated)
  assert.equal(exoneratedEnding.facts.find(([key]) => key === '旧案')[1], '已昭雪')
  assert.ok(exoneratedEnding.facts.find(([key]) => key === '传下')[1].includes('昭雪'))
})

test('records for banditry, escape and wrongful conviction prohibit the exam', () => {
  for (const record of ['banditry', 'escape', 'wrongful-conviction']) {
    const state = adult()
    state.character.record = [record]
    const result = examCapability(state)
    assert.equal(result.result, 'prohibited', record)
    assert.equal(result.basis, 'inference')
    assert.ok(result.historyNote.includes('推演'), record)
  }
  assert.equal(examCapability(adult()).result, 'allowed')
})

test('an old wrongful case can be reopened, cleared and marked as exonerated', () => {
  const state = adult()
  state.character.record = ['wrongful-conviction']
  state.character.stats.learning = 60
  state.household.resources.money = 5
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'common-record-reopen-case'))
  const options = availableOptions(getEvent('common-record-reopen-case'), state).map(option => option.id)
  assert.ok(options.includes('petition'))

  const cleared = step(state, 'common-record-reopen-case', 'petition')
  assert.deepEqual(cleared.character.record, [])
  assert.equal(cleared.world.flags['wrongful-exonerated'], true)
  assert.equal(cleared.household.resources.money, 4)
})

test('clearRecord and obligation settlement are real effects', () => {
  const state = adult()
  state.character.record = ['wrongful-conviction', 'escape']
  const cleared = applyEffects(state, [{ type: 'clearRecord', id: 'wrongful-conviction' }])
  assert.deepEqual(cleared.character.record, ['escape'])

  const withDebt = applyEffects(state, [{
    type: 'obligation', id: 'old-debt', kind: 'grain-loan', creditor: 'neighbor',
    amount: 2, note: '旧债', dueDay: 90,
  }])
  const settled = applyEffects(withDebt, [{ type: 'obligation', settleFirst: true, status: 'settled' }])
  assert.equal(settled.obligations['old-debt'].status, 'settled')
  assert.equal(settled.obligations['old-debt'].settledDay, settled.clock.day)
})

test('the autumn debt event settles one open obligation and rewards the household', () => {
  let state = adult()
  state.household.resources.money = 5
  state.obligations['old-debt'] = {
    id: 'old-debt', kind: 'money-loan', status: 'open', creditor: 'neighbor',
    debtor: 'player', amount: 2, item: '', dueDay: 90, note: '旧债',
  }
  assert.ok(matches(getEvent('common-settle-old-debt').requires, state))
  const paid = step(state, 'common-settle-old-debt', 'money')
  assert.equal(paid.obligations['old-debt'].status, 'settled')
  assert.equal(paid.household.resources.money, 3)
  assert.equal(paid.world.flags['old-debt-settled'], true)
  assert.ok(paid.character.stats.ties > state.character.stats.ties)
})

test('serving officials are kept out of market stalls and forced labor scenes', () => {
  const state = adult('official')
  state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 1, since: 0 }
  state.world.location = 'market'
  let ids = eligibleEvents(state).map(item => item.event.id)
  for (const id of ['common-market-day', 'wrongful-market-toll', 'common-official-property', 'market-toll-entry', 'common-market-contract']) {
    assert.ok(!ids.includes(id), id)
  }

  state.world.flags['official-case'] = true
  ids = eligibleEvents(state).map(item => item.event.id)
  assert.ok(!ids.includes('common-false-accusation'))
})

test('the official late-life arc covers famine, favoritism and retirement', () => {
  const state = adult('official', 203, 40)
  state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 2, since: 0 }
  state.world.flags['drought-790'] = true
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'official-famine-collection'))
  const collected = step(state, 'official-famine-collection', 'collect')
  assert.equal(collected.world.flags['official-tax-harsh'], true)
  assert.equal(collected.character.office.merit, 3)

  const favor = step(state, 'official-favor-case', 'refuse')
  assert.equal(favor.world.flags['official-law-clear'], true)
  assert.equal(favor.people['powerful-house'].facts.grudge, true)

  const old = adult('official', 204, 58)
  old.character.office = { status: 'serving', title: '县丞', rank: '从九品上', grade: 8, merit: 0, evaluations: 8, since: 0 }
  assert.ok(eligibleEvents(old).some(item => item.event.id === 'official-retire'))
  const retired = step(old, 'official-retire', 'retire')
  assert.equal(retired.character.office.status, 'retired')
  assert.equal(retired.world.flags['official-retired'], true)
  assert.equal(officeStatusLabels.retired, '已致仕')
})

test('parental mourning is limited to two deaths shared by commoner and official events', () => {
  let state = adult()
  state.character.health = 90
  state = step(state, 'common-mourning', 'observe')
  assert.equal(state.world.flags['mourning-once'], true)
  assert.equal(state.people.father.dead, true)
  assert.ok(state.household.members.includes('player'))
  assert.ok(!state.household.members.includes('father'))

  const married = step({ ...state, world: { ...state.world, flags: { ...state.world.flags, mourning: false } } }, 'common-marriage', 'marry-free')
  assert.ok(married.household.members.includes('spouse'))
  assert.ok(married.household.members.includes('mother'))
  assert.ok(!married.household.members.includes('father'))

  state = step({ ...state, world: { ...state.world, flags: { ...state.world.flags, mourning: false } } }, 'common-mourning', 'observe')
  assert.equal(state.world.flags['mourning-twice'], true)
  assert.equal(state.people.mother.dead, true)
  assert.ok(!state.household.members.includes('mother'))

  const ended = step(state, 'common-mourning-end', 'return')
  assert.equal(matches(getEvent('common-mourning').requires, ended), false)
  const resurrected = applyEffects(ended, [{ type: 'household', value: { members: ['player', 'father', 'mother', 'spouse'] } }])
  assert.deepEqual(resurrected.household.members.filter(id => ['father', 'mother'].includes(id)), [])
})

test('story history resolves function option titles instead of storing them', () => {
  const state = setAge(createGame({ seed: 205, year: 755, roleId: 'potter', story: 'adult' }), 18)
  const ready = {
    ...state,
    pending: { eventId: 'story-adult-year', openedDay: state.clock.day },
    story: { ...state.story, scene: 'story-adult-year', resume: null },
  }
  const next = choose(ready, 'story-adult-year', 'learn')
  const entry = next.story.history.at(-1)
  assert.equal(typeof entry.option, 'string')
  assert.ok(entry.option.includes('手艺'))
})
