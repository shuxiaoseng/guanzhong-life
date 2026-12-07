import test from 'node:test'
import assert from 'node:assert/strict'
import { farmOrdinaryEvents } from '../game/content/events/roles/farm-ordinary.js'
import { createGame, advance, eligibleEvents } from '../game/engine.js'
import { setAge } from '../game/model.js'
import { applyEffects, availableOptions, matches, validateEvent } from '../game/events.js'
import { effect } from '../game/content/effect.js'

// 这些事件尚未接入 role profile；测试用一份只含本文件的临时内容库，
// 这样可以直接验证触发条件，不用改内容注册表。
const ordinaryLibrary = {
  events: farmOrdinaryEvents,
  roleProfiles: {
    farmer: { id: 'farmer', dailyEvents: farmOrdinaryEvents.map(event => event.id) },
  },
  getEvent: id => farmOrdinaryEvents.find(event => event.id === id) ?? null,
}

const seasonMonth = { spring: 1, summer: 4, autumn: 9, winter: 11 }

const game = ({ season = 'spring', location = 'home', food, money } = {}) => {
  const state = setAge(createGame({ year: 750, seed: 1 }), 30)
  state.world.location = location
  state.world.season = season
  state.clock.season = season
  state.clock.month = seasonMonth[season]
  if (food != null) state.household.resources.food = food
  if (money != null) state.household.resources.money = money
  return state
}

const has = (state, id) => eligibleEvents(state, { library: ordinaryLibrary }).some(item => item.event.id === id)
const eventOf = id => farmOrdinaryEvents.find(event => event.id === id)
const optionIds = (state, id) => availableOptions(eventOf(id), state).map(option => option.id)
const act = (state, id, optionId) => {
  const option = availableOptions(eventOf(id), state).find(item => item.id === optionId)
  assert.ok(option, `${id}/${optionId} 应该可选`)
  const effects = typeof option.effects === 'function' ? option.effects(state) : (option.effects ?? [])
  return applyEffects(state, effects)
}

test('六个普通场景符合事件 schema、角色与地点约束', () => {
  assert.equal(farmOrdinaryEvents.length, 6)
  assert.deepEqual(farmOrdinaryEvents.map(event => event.id), [
    'farmer-calf-born',
    'farmer-granary-leak',
    'farmer-neighbor-gift',
    'farmer-child-fever',
    'farmer-clerk-overcount',
    'farmer-broken-plough',
  ])
  assert.deepEqual(farmOrdinaryEvents.flatMap(validateEvent), [])

  const cjk = text => [...text].filter(char => /[\u3400-\u9fff]/.test(char)).length
  for (const event of farmOrdinaryEvents) {
    assert.deepEqual(event.roles, ['farmer'])
    // 地点可不绑定（如断犁可在家门口与田头之间触发），一旦绑定则必须是已登记的地点。
    assert.ok(event.location == null || ['home', 'field'].includes(event.location), `${event.id} location`)
    assert.ok(['fiction', 'inference'].includes(event.basis), `${event.id} basis`)
    assert.ok(event.historyNote, `${event.id} historyNote`)
    assert.ok(cjk(event.text) >= 100 && cjk(event.text) <= 180, `${event.id} text length`)
    assert.ok(event.options.length >= 2 && event.options.length <= 3, `${event.id} option count`)
    assert.ok(event.priority > 0 && event.weight > 0, `${event.id} draw settings`)
    assert.ok(event.cooldownDays >= 1 && event.maxPerLife >= 1, `${event.id} rate limits`)
  }
})

test('牛生犊：没有牛不触发，留犊留下多年后还能读到的回响', () => {
  let state = game()
  assert.equal(has(state, 'farmer-calf-born'), false)

  state = applyEffects(state, [effect('object', { id: 'ox', value: { kind: 'ox', condition: 'bought', tags: ['farm'] } })])
  assert.equal(has(state, 'farmer-calf-born'), true)

  const kept = act(state, 'farmer-calf-born', 'keep')
  assert.equal(kept.world.flags['calf-kept'], true)
  assert.equal(kept.objects['ox-calf'].kind, 'ox')
  assert.equal(kept.people.neighbor.trust, 52)

  const yearsLater = advance(kept, 2 * 360 + 3)
  assert.equal(yearsLater.world.flags['calf-kept'], true, 'calf flag should survive years')
  assert.ok(yearsLater.objects['ox-calf'], 'calf object should survive years')
  assert.equal(matches({ flag: 'calf-kept' }, yearsLater), true)

  const sold = act(state, 'farmer-calf-born', 'sell')
  assert.equal(sold.world.flags['calf-kept'], undefined)
  assert.equal(sold.objects['ox-calf'], undefined)
  assert.equal(sold.household.resources.money, 7)
})

test('仓漏：只在秋收且有粮时出现，借粮选项读取邻家的人情回响', () => {
  assert.equal(has(game({ season: 'summer', food: 5 }), 'farmer-granary-leak'), false)
  assert.equal(has(game({ season: 'autumn', food: 0 }), 'farmer-granary-leak'), false)
  assert.equal(has(game({ season: 'autumn', food: 2 }), 'farmer-granary-leak'), true)

  const hungry = game({ season: 'autumn', food: 2 })
  assert.deepEqual(optionIds(hungry, 'farmer-granary-leak').sort(), ['repair', 'sell'].sort())

  // 关系好不等于能借：这里只认已经发生过的人情 flag。
  const withTrust = game({ season: 'autumn', food: 5 })
  withTrust.people.neighbor = { id: 'neighbor', name: '邻人', known: true, trust: 62, facts: { helped: false } }
  assert.equal(optionIds(withTrust, 'farmer-granary-leak').includes('lend'), false)

  const gifted = act(withTrust, 'farmer-neighbor-gift', 'return-gift')
  assert.equal(gifted.world.flags['neighbor-gift-returned'], true)
  assert.equal(optionIds(gifted, 'farmer-granary-leak').includes('lend'), true, 'gift flag should unlock lend')

  const repaired = act(game({ season: 'autumn', food: 5 }), 'farmer-granary-leak', 'repair')
  assert.equal(repaired.world.flags['granary-repaired'], true)
  assert.equal(repaired.objects.granary.condition, 'repaired')
})

test('孩子退烧：没有孩子不出现，请医、土法、拖一拖留下不同的健康与关系', () => {
  let state = game({ season: 'summer' })
  assert.equal(has(state, 'farmer-child-fever'), false)

  state.world.flags.child = true
  state.people.child = { id: 'child', name: '孩子', role: '幼儿', trust: 70, known: true }
  state.household.children = ['child']
  assert.equal(has(state, 'farmer-child-fever'), true)

  const doctor = act(state, 'farmer-child-fever', 'doctor')
  assert.equal(doctor.household.resources.money, 2)
  assert.equal(doctor.world.flags['child-fever-doctor'], true)
  assert.equal(doctor.world.flags['child-recovered'], true)
  assert.equal(doctor.people.child.trust, 75)
  assert.equal(doctor.people.child.feverCare, 'doctor')

  const folk = act(state, 'farmer-child-fever', 'folk')
  assert.equal(folk.world.flags['child-fever-folk'], true)
  assert.equal(folk.people.child.trust, 70)

  const waited = act(state, 'farmer-child-fever', 'wait')
  assert.equal(waited.world.flags['child-fever-waited'], true)
  assert.equal(waited.people.child.trust, 62)

  const poor = applyEffects(state, [effect('resource', { key: 'money', delta: -99 })])
  assert.equal(optionIds(poor, 'farmer-child-fever').includes('doctor'), false)
  assert.equal(optionIds(poor, 'farmer-child-fever').includes('folk'), true)
})

test('邻家送菜：收下、回礼、转送都留下关系，且不覆盖邻人已有的 facts', () => {
  let state = game()
  assert.equal(has(state, 'farmer-neighbor-gift'), false)

  state.people.neighbor = { id: 'neighbor', name: '邻人', known: true, trust: 50, facts: { helped: true } }
  assert.equal(has(state, 'farmer-neighbor-gift'), true)

  const accepted = act(state, 'farmer-neighbor-gift', 'accept')
  assert.equal(accepted.world.flags['neighbor-gift-received'], true)
  assert.equal(accepted.people.neighbor.facts.helped, true, 'existing neighbor facts must survive')
  assert.equal(accepted.people.neighbor.trust, 58)
  assert.equal(accepted.household.resources.food, 6)
  assert.equal(accepted.obligations['neighbor-gift'].kind, 'favor')

  const returned = act(state, 'farmer-neighbor-gift', 'return-gift')
  assert.equal(returned.world.flags['neighbor-gift-returned'], true)
  assert.equal(returned.people.neighbor.facts.helped, true)
  assert.equal(returned.household.resources.food, 4)

  const passed = act(state, 'farmer-neighbor-gift', 'pass-on')
  assert.equal(passed.world.flags['neighbor-gift-passed'], true)
  assert.equal(passed.people['neighbor-east'].known, true)
  assert.equal(passed.people.neighbor.trust, 56)
})

test('里正多算一斗：争、找证人、忍下留下不同的税与名声状态', () => {
  const state = game({ season: 'autumn' })
  assert.equal(has(state, 'farmer-clerk-overcount'), true)

  const argued = act(state, 'farmer-clerk-overcount', 'argue')
  assert.equal(argued.world.flags['tax-corrected'], true)
  assert.equal(argued.world.flags['tax-disputed'], true)
  assert.equal(argued.world.flags['clerk-grudge'], true)
  assert.equal(argued.world.flags['tax-paid'], undefined, 'ordinary scene must not settle the main tax event')
  assert.equal(argued.people['tax-clerk'].trust, 42)

  const withWitness = {
    ...state,
    people: { ...state.people, neighbor: { id: 'neighbor', name: '邻人', known: true, trust: 50, facts: { helped: true } } },
  }
  const witnessed = act(withWitness, 'farmer-clerk-overcount', 'witness')
  assert.equal(witnessed.world.flags['tax-witnessed'], true)
  assert.equal(witnessed.obligations['tax-witness'].kind, 'favor')
  assert.equal(witnessed.people.neighbor.trust, 60)

  const endured = act(state, 'farmer-clerk-overcount', 'endure')
  assert.equal(endured.world.flags['tax-overpaid'], true)
  assert.equal(endured.people['tax-clerk'].trust, 55)
  assert.equal(endured.household.resources.money, 3)

  const alreadyPaid = {
    ...state,
    world: { ...state.world, flags: { ...state.world.flags, 'tax-paid': true } },
  }
  assert.equal(has(alreadyPaid, 'farmer-clerk-overcount'), false)
})

test('犁断：修、借、手翻各自留下农具、牛线或农时代价', () => {
  const state = game({ season: 'spring', location: 'field' })
  assert.equal(has(state, 'farmer-broken-plough'), true)

  const repaired = act(state, 'farmer-broken-plough', 'repair')
  assert.equal(repaired.household.resources.money, 3)
  assert.equal(repaired.objects.plough.condition, 'repaired')
  assert.equal(repaired.world.flags['plough-repaired'], true)
  assert.equal(repaired.world.flags['plough-delayed'], true)

  const hand = act(state, 'farmer-broken-plough', 'hand')
  assert.equal(hand.character.health, 67)
  assert.equal(hand.objects.field.condition, 'ploughed')
  assert.equal(hand.world.flags['plough-hand-turned'], true)
  assert.equal(hand.world.flags['plough-unrepaired'], true)

  const withNeighbor = {
    ...state,
    people: { ...state.people, neighbor: { id: 'neighbor', name: '邻人', known: true, trust: 50, facts: {} } },
  }
  const borrowed = act(withNeighbor, 'farmer-broken-plough', 'borrow')
  assert.equal(borrowed.world.flags['plough-borrowed'], true)
  assert.equal(borrowed.obligations['ox-loan'].kind, 'ox-loan')
  assert.equal(borrowed.obligations['ox-loan'].status, 'open')
  assert.ok(borrowed.scheduled.some(item => item.eventId === 'farmer-ox-return'))

  const alreadyOwed = {
    ...withNeighbor,
    obligations: { 'ox-loan': { id: 'ox-loan', kind: 'ox-loan', status: 'open' } },
  }
  assert.equal(optionIds(alreadyOwed, 'farmer-broken-plough').includes('borrow'), false)
  assert.equal(optionIds(state, 'farmer-broken-plough').includes('borrow'), false, 'no neighbor should mean no borrowed ox')
})