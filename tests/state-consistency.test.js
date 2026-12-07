import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, currentEvent, openNextEvent } from '../game/engine.js'
import { applyEffects, availableOptions, childAgeOf, childAgesOf, matches, resolveChild, resolveEvent } from '../game/events.js'
import { effect } from '../game/content/effect.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { lawAction } from '../game/law.js'
import { migrateState, setAge } from '../game/model.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)
const alone = state => {
  state.household.children = []
  state.household.partnerId = null
  state.people = { ...state.people }
  delete state.people.spouse
  return state
}
const married = (state, { dead = false } = {}) => {
  state.household.partnerId = 'spouse'
  state.people.spouse = { id: 'spouse', name: '配偶', role: '良人', known: true, trust: 60, dead }
  return state
}

test('旱年投亲与水灾投亲不再永久改籍贯', () => {
  const farmer = setAge(createGame({ seed: 31, year: 790, roleId: 'farmer' }), 40)
  farmer.world.flags['drought-790'] = true
  const drought = step(farmer, 'common-drought-relief', 'leave')
  assert.equal(drought.world.place, farmer.world.place)
  assert.equal(drought.world.flags['drought-moved'], true)

  const flood = setAge(createGame({ seed: 32, year: 792, roleId: 'farmer' }), 42)
  const moved = step(flood, 'common-flood-relief', 'leave')
  assert.equal(moved.world.place, flood.world.place)
  assert.equal(moved.world.flags['flood-moved'], true)
})

test('无亲无故时，晚年文案不写后辈、孩子或家里人', () => {
  const state = alone(setAge(createGame({ seed: 33, year: 800, roleId: 'farmer' }), 65))
  state.character.health = 30
  for (const id of ['elder-frail-winter', 'elder-lamp-low', 'elder-seventy-banquet', 'elder-winter-hearth']) {
    const view = resolveEvent(getEvent(id), state)
    const strings = [view.title, view.text, ...view.options.flatMap(option => [option.title, option.outcome])].join('')
    assert.doesNotMatch(strings, /后辈|孩子|家里人/, id)
  }
  const care = resolveEvent(getEvent('elder-frail-winter'), state).options.find(option => option.id === 'family-care')
  assert.match(care.title, /邻家后生/)
})

test('丧偶无子时按邻家后生，不再落到老伴', () => {
  const state = married(alone(setAge(createGame({ seed: 34, year: 800, roleId: 'farmer' }), 65)), { dead: true })
  state.character.health = 30
  const view = resolveEvent(getEvent('elder-lamp-low'), state)
  const strings = [view.text, ...view.options.flatMap(option => [option.title, option.outcome])].join('')
  assert.doesNotMatch(strings, /老伴/)
  assert.match(strings, /邻家后生/)
})

test('无子水线把水口交给邻家后生，终卷读得到', () => {
  let state = alone(setAge(createGame({ seed: 35, year: 800, roleId: 'farmer', story: 'farmer' }), 55))
  state.story = { ...state.story, line: 'water', scene: 'story-water-old', done: false }
  state = step(state, 'story-water-old', 'hand')
  assert.equal(state.world.flags['water-line-handed'], true)
  state.character.alive = false
  state.character.death = { reason: 'age', year: 800, age: 55, place: state.world.place, season: 'spring' }
  const ending = lifeEnding(state)
  assert.match(ending.facts.find(([key]) => key === '传下')[1], /邻家后生/)
})

test('父亲已故后，牛线不再写父亲绕着棚走或拖着腰替工', () => {
  const state = setAge(createGame({ seed: 36, year: 770, roleId: 'farmer' }), 25)
  state.people.father.dead = true
  state.household.resources.money = 5
  const view = resolveEvent(getEvent('story-ox-adult'), state)
  const strings = view.options.flatMap(option => [option.title, option.outcome]).join('')
  assert.doesNotMatch(strings, /父亲/)
})

test('岁终考课一年只排一次，且 30 岁后仍在考', () => {
  const state = setAge(createGame({ seed: 37, year: 770, roleId: 'official' }), 35)
  state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 5, evaluations: 0, totalEvaluations: 0, since: 0 }
  state.scheduled = [{ eventId: 'official-evaluation', dueDay: state.clock.day + 120, reason: '旧考课' }]
  const next = step(state, 'official-evaluation', 'accept-good')
  const pendingEvals = next.scheduled.filter(item => item.eventId === 'official-evaluation')
  assert.equal(pendingEvals.length, 1, 'duplicate annual evaluation must not be queued')
  assert.ok(pendingEvals[0].dueDay > next.clock.day)
  assert.ok(getEvent('official-evaluation').maxPerLife >= 40, 'career-long annual evaluations')
})

test('成年开局第一幕不被 755 募兵抢跑', () => {
  for (const seed of [2004, 1, 501, 1001]) {
    const state = setAge(createGame({ seed, year: 755, roleId: 'farmer', story: 'adult' }), 16)
    assert.equal(openNextEvent(state).pending.eventId, 'story-adult-start', `seed ${seed}`)
  }
})

test('窑户应举按虚构破例放行，并留下史实说明', () => {
  const potter = createGame({ seed: 39, year: 760, roleId: 'potter' })
  const decision = lawAction(potter, 'exam')
  assert.equal(decision.result, 'allowed')
  assert.equal(decision.basis, 'fiction')
  assert.match(decision.reason, /虚构破例/)
  assert.match(decision.historyNote, /工、商之家不得预于士/)
})

test('有老伴无子时，晚年文案写老伴，不写后辈或孩子', () => {
  const state = married(setAge(createGame({ seed: 40, year: 800, roleId: 'farmer' }), 70))
  state.household.children = []
  state.character.health = 30
  const view = resolveEvent(getEvent('elder-seventy-banquet'), state)
  const strings = [view.title, view.text, ...view.options.flatMap(option => [option.title, option.outcome])].join('')
  assert.match(strings, /老伴/)
  assert.doesNotMatch(strings, /后辈|孩子/)
})

test('旧档两条未来考课会折叠成最早一条，到期当天不被清掉', () => {
  const base = setAge(createGame({ seed: 41, year: 780, roleId: 'official' }), 40)
  base.scheduled = [
    { eventId: 'official-evaluation', dueDay: base.clock.day + 30, reason: 'a' },
    { eventId: 'official-evaluation', dueDay: base.clock.day + 90, reason: 'b' },
    { eventId: 'farmer-harvest', dueDay: base.clock.day + 10, reason: 'c' },
  ]
  const folded = applyEffects(base, [effect('schedule', { eventId: 'official-evaluation', inDays: 360, unique: true })])
  const evals = folded.scheduled.filter(item => item.eventId === 'official-evaluation')
  assert.equal(evals.length, 1)
  assert.equal(evals[0].dueDay, base.clock.day + 30)
  assert.ok(folded.scheduled.some(item => item.eventId === 'farmer-harvest'))

  const dueToday = setAge(createGame({ seed: 42, year: 780, roleId: 'official' }), 40)
  dueToday.scheduled = [{ eventId: 'official-evaluation', dueDay: dueToday.clock.day, reason: '今天' }]
  const kept = applyEffects(dueToday, [effect('schedule', { eventId: 'official-evaluation', inDays: 360, unique: true })])
  assert.equal(kept.scheduled.filter(item => item.eventId === 'official-evaluation').length, 1)
  assert.equal(kept.scheduled.find(item => item.eventId === 'official-evaluation').dueDay, dueToday.clock.day)
})

test('陶工入官的终卷写窑户人家，不写农家子', () => {
  const potter = createGame({ seed: 43, year: 739, roleId: 'potter' })
  potter.character.role = 'official'
  potter.character.alive = false
  potter.character.death = { reason: 'age', year: 800, age: 61, place: '关中', season: 'spring' }
  const ending = lifeEnding(potter)
  assert.match(ending.text, /窑户人家/)
  assert.doesNotMatch(ending.text, /农家子/)
})

test('只有 returned-home 而没有 left-home 时不写流亡', () => {
  const state = setAge(createGame({ seed: 44, year: 800, roleId: 'farmer' }), 70)
  state.world.flags['returned-home'] = true
  state.character.alive = false
  state.character.death = { reason: 'age', year: 800, age: 70, place: state.world.place, season: 'spring' }
  const text = lifeEnding(state).facts.map(([, value]) => String(value)).join('')
  assert.doesNotMatch(text, /流亡|隐姓埋名|在外乡/)
})

test('每个孩子各有出生年，年龄条件看任一孩子，文案仍认最大的孩子', () => {
  const state = setAge(createGame({ seed: 45, year: 800, roleId: 'farmer' }), 50)
  state.household.children = ['child', 'child-2']
  state.people.child = { id: 'child', name: '孩子', role: '幼儿', known: true, birthYear: 780 }
  state.people['child-2'] = { id: 'child-2', name: '次孩', role: '幼儿', known: true, birthYear: 797 }
  state.clock.year = 800
  assert.deepEqual(childAgesOf(state), [20, 3])
  assert.equal(childAgeOf(state), 20)
  assert.equal(matches({ minChildAge: 18 }, state), true)
  assert.equal(matches({ maxChildAge: 8 }, state), true)
  assert.equal(matches({ maxChildAge: 2 }, state), false)
})

test('添子会记下这一年的出生年，旧档迁移也会补上', () => {
  const state = setAge(createGame({ seed: 46, year: 800, roleId: 'farmer' }), 30)
  state.world.flags.married = true
  const next = applyEffects(state, [effect('household', { value: { addChild: true } })])
  const id = next.household.children.at(-1)
  assert.equal(next.people[id].birthYear, 800)

  const legacy = setAge(createGame({ seed: 47, year: 800, roleId: 'farmer' }), 40)
  legacy.household.children = ['child']
  delete legacy.people.child
  legacy.household.childBirthYear = 790
  const migrated = migrateState(legacy)
  assert.equal(migrated.people.child.birthYear, 790)
})


test('多子时具体事件认到具体孩子：成家认长子、幼殇认幼子、入学认学龄儿', () => {
  const base = setAge(createGame({ seed: 48, year: 800, roleId: 'farmer' }), 50)
  base.household.children = ['child', 'child-2']
  base.people.child = { id: 'child', name: '孩子', known: true, birthYear: 780 }
  base.people['child-2'] = { id: 'child-2', name: '次孩', known: true, birthYear: 792 }
  base.clock.year = 800
  base.household.resources.money = 5

  assert.equal(resolveChild(base, { minAge: 18 }), 'child')
  assert.equal(resolveChild(base, { maxAge: 8, role: 'youngest' }), 'child-2')
  assert.equal(resolveChild(base, { minAge: 6, maxAge: 14, role: 'youngest' }), 'child-2')

  const marriage = applyEffects(base, [effect('household', { value: { marriedChildId: 'child' } })])
  const married = choose({ ...marriage, pending: { eventId: 'elder-child-marriage', openedDay: marriage.clock.day } }, 'elder-child-marriage', 'betrothal')
  assert.equal(married.household.marriedChildId, 'child')
  assert.equal(married.people.child.facts?.married, true)
  assert.notEqual(married.people['child-2'].facts?.married, true)

  const lossView = currentEvent({ ...base, pending: { eventId: 'common-child-loss', openedDay: base.clock.day } })
  const loss = lossView.options.find(option => option.id === 'alone')
  const household = loss.effects.find(item => item.type === 'household')
  assert.equal(household.value.loseChild, 'child-2')
})

test('发热与县学也认到具体孩子，不再一律写长子', () => {
  const base = setAge(createGame({ seed: 49, year: 800, roleId: 'farmer', story: 'farmer' }), 46)
  base.household.children = ['child', 'child-2']
  base.people.child = { id: 'child', name: '孩子', known: true, birthYear: 780 }
  base.people['child-2'] = { id: 'child-2', name: '次孩', known: true, birthYear: 792 }
  base.clock.year = 800
  base.household.resources.money = 5
  base.household.resources.food = 5

  const fever = currentEvent({ ...base, pending: { eventId: 'farmer-child-fever', openedDay: base.clock.day } })
  const doctor = fever.options.find(option => option.id === 'doctor')
  const feverTarget = doctor.effects.find(effect => effect.type === 'person')
  assert.equal(feverTarget.id, 'child-2')

  const school = currentEvent({ ...base, pending: { eventId: 'story-study-school', openedDay: base.clock.day } })
  const county = school.options.find(option => option.id === 'county')
  const schoolTarget = county.effects.find(effect => effect.type === 'person')
  assert.equal(schoolTarget.id, 'child-2')
})

test('两个适婚孩子先后成家，各记各的，嫁完就不再触发', () => {
  const base = setAge(createGame({ seed: 50, year: 800, roleId: 'farmer' }), 50)
  base.household.children = ['child', 'child-2']
  base.people.child = { id: 'child', name: '孩子', known: true, birthYear: 780 }
  base.people['child-2'] = { id: 'child-2', name: '次孩', known: true, birthYear: 781 }
  base.clock.year = 800
  base.household.resources.money = 6
  const event = getEvent('elder-child-marriage')
  assert.equal(matches(event.requires, base), true)

  const first = choose({ ...base, pending: { eventId: event.id, openedDay: base.clock.day } }, event.id, 'betrothal')
  assert.deepEqual(first.household.marriedChildIds, ['child'])
  assert.equal(first.people.child.facts.married, true)
  assert.notEqual(first.people['child-2'].facts?.married, true)
  assert.equal(matches(event.requires, first), true)

  const second = choose({ ...first, pending: { eventId: event.id, openedDay: first.clock.day } }, event.id, 'simple')
  assert.deepEqual(second.household.marriedChildIds, ['child', 'child-2'])
  assert.equal(second.people['child-2'].facts.married, true)
  assert.equal(matches(event.requires, second), false)
})
