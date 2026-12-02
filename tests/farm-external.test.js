// 这组场景是“外部接触”，不是每局必修：年份、地区、户籍身份是硬条件，
// chancePerLife 只决定这一局碰不碰得上。测试直接 import 模块，自己搭一个
// content library，不往注册表里塞任何东西。
import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame, eligibleEvents, randomFor } from '../game/engine.js'
import { seasonForMonth, setAge } from '../game/model.js'
import { availableOptions, resolveEvent, validateEvent } from '../game/events.js'
import { publicEvents } from '../game/content/world/tang.js'
import { farmExternalEvents } from '../game/content/events/roles/farm-external.js'

const ids = farmExternalEvents.map(event => event.id)
const byId = new Map(farmExternalEvents.map(event => [event.id, event]))
const content = {
  library: {
    events: farmExternalEvents,
    roleProfiles: {
      farmer: { id: 'farmer', dailyEvents: ids, objects: ['field', 'home'] },
    },
  },
}

const visible = (state, id) => eligibleEvents(state, content).some(item => item.event.id === id)

const yearOf = {
  'farmer-two-tax-register': 780,
  'farmer-jingyuan-rumor': 783,
  'farmer-locust-784': 784,
  'farmer-drought-790': 790,
  'farmer-flood-relief-792': 792,
}

// 每个场景能出现的月份：与事件自带的 seasons 对得上。
const monthOf = {
  'farmer-two-tax-register': 2,
  'farmer-jingyuan-rumor': 10,
  'farmer-locust-784': 8,
  'farmer-drought-790': 5,
  'farmer-flood-relief-792': 8,
}

function household({ year, month = 1, place = '关中', seed = 1, registered = true, age = 30, role = 'farmer' } = {}) {
  let state = createGame({ year, month, place, seed, registrationStatus: registered ? 'registered' : 'unregistered', roleId: role })
  state = setAge(state, age)
  state.world.season = seasonForMonth(state.clock.month)
  state.world.year = year
  return state
}

// chancePerLife 是确定性的：先按 engine 的同一支随机数找出这一局会碰上的 seed，
// 后面的地区/年份/身份断言就都用这个 seed，免得把“抽签没中”误读成“条件不成立”。
const passingSeed = (id, from = 1) => {
  const event = byId.get(id)
  for (let seed = from; seed < from + 200; seed++) {
    if (randomFor(seed, id) < event.chancePerLife) return seed
  }
  throw new Error(`no seed passes ${id}`)
}
const failingSeed = (id, from = 1) => {
  const event = byId.get(id)
  for (let seed = from; seed < from + 200; seed++) {
    if (randomFor(seed, id) >= event.chancePerLife) return seed
  }
  throw new Error(`no seed fails ${id}`)
}

test('five farmer-only external scenes, each a valid and bounded encounter', () => {
  assert.deepEqual(ids, [
    'farmer-two-tax-register',
    'farmer-jingyuan-rumor',
    'farmer-locust-784',
    'farmer-drought-790',
    'farmer-flood-relief-792',
  ])
  assert.equal(new Set(ids).size, ids.length)
  for (const event of farmExternalEvents) {
    assert.deepEqual(validateEvent(event), [], event.id)
    assert.deepEqual(event.roles, ['farmer'], event.id)
    assert.ok(event.chancePerLife >= 0.3 && event.chancePerLife <= 0.6, `${event.id} chancePerLife`)
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${event.id} basis`)
    assert.ok(event.source?.title && event.source?.quote && event.source?.url, `${event.id} source`)
    assert.ok(event.historyNote && /史实|见《|记/.test(event.historyNote), `${event.id} historyNote`)
    assert.ok(event.historyNote.includes('推演') || event.historyNote.includes('虚构'), `${event.id} needs inference/fiction split`)
    const length = [...resolveEvent(event, household({ year: yearOf[event.id], age: 40 })).text].length
    assert.ok(length >= 100 && length <= 180, `${event.id} text ${length}`)
    assert.ok(event.options.length >= 2 && event.options.length <= 3, `${event.id} options`)
    assert.ok(event.contactTiers.length >= 2, `${event.id} contact tiers`)
    assert.ok(event.contactTiers.every(tier => ['听说', '间接', '直接'].includes(tier)), `${event.id} unknown tier`)
    for (const option of event.options) {
      assert.ok(option.days >= 0, `${event.id}/${option.id} days`)
      assert.ok(option.effects?.length, `${event.id}/${option.id} effects`)
    }
  }
  // 783 年的选项里既有主动承受的，也有只受间接影响的。
  assert.ok(byId.get('farmer-jingyuan-rumor').contactTiers.includes('听说'))
})

test('each scene keeps its own year and never spills into the neighbours', () => {
  const place = { 'farmer-flood-relief-792': '江南' }
  for (const [id, year] of Object.entries(yearOf)) {
    const seed = passingSeed(id)
    const at = y => household({ year: y, month: monthOf[id], place: place[id] ?? '关中', seed })
    assert.ok(visible(at(year), id), `${id} at ${year}`)
    for (const other of [year - 1, year + 1]) assert.ok(!visible(at(other), id), `${id} leaked into ${other}`)
  }
  // 790 年的十二个月里都不该再看到 784 的蝗灾。
  const locustSeed = passingSeed('farmer-locust-784')
  for (let month = 1; month <= 12; month++) {
    assert.ok(!visible(household({ year: 790, month, seed: locustSeed }), 'farmer-locust-784'), `month ${month}`)
  }
})

test('regions gate the scenes that historically stayed regional', () => {
  const cases = [
    ['farmer-two-tax-register', 780, 2, ['关中', '河西', '江南'], ['北方']],
    ['farmer-jingyuan-rumor', 783, 10, ['关中'], ['江南', '北方', '河西']],
    ['farmer-locust-784', 784, 8, ['关中', '北方'], ['江南', '河西']],
    ['farmer-drought-790', 790, 5, ['关中', '江南'], ['河西', '北方']],
    ['farmer-flood-relief-792', 792, 8, ['江南', '北方'], ['关中', '河西']],
  ]
  for (const [id, year, month, inside, outside] of cases) {
    const seed = passingSeed(id)
    for (const place of inside) assert.ok(visible(household({ year, month, place, seed }), id), `${id} in ${place}`)
    for (const place of outside) assert.ok(!visible(household({ year, month, place, seed }), id), `${id} out of ${place}`)
  }
})

test('household registration decides who gets registered and who is paid relief', () => {
  const seed = passingSeed('farmer-two-tax-register')
  assert.ok(visible(household({ year: 780, month: 2, seed }), 'farmer-two-tax-register'))
  assert.ok(!visible(household({ year: 780, month: 2, seed, registered: false }), 'farmer-two-tax-register'))

  const relief = byId.get('farmer-flood-relief-792')
  const registered = household({ year: 792, month: 8, place: '江南', seed: passingSeed('farmer-flood-relief-792') })
  const unregistered = household({ year: 792, month: 8, place: '江南', seed: passingSeed('farmer-flood-relief-792'), registered: false })
  const registeredOptions = availableOptions(relief, registered).map(option => option.id)
  const unregisteredOptions = availableOptions(relief, unregistered).map(option => option.id)
  assert.ok(registeredOptions.includes('relief'))
  assert.ok(!unregisteredOptions.includes('relief'))
  assert.deepEqual(unregisteredOptions, ['repair', 'kin'])
  // 无户籍的户仍然能遇上这场水，只是领不了赈。
  assert.ok(visible(unregistered, 'farmer-flood-relief-792'))
})

test('a farmer-only scene stays invisible to another role', () => {
  const seed = passingSeed('farmer-two-tax-register')
  const potter = household({ year: 780, month: 2, seed, role: 'potter' })
  assert.ok(!visible(potter, 'farmer-two-tax-register'))
})

test('chancePerLife is deterministic per seed and actually excludes some lives', () => {
  const seen = new Set()
  for (const id of ids) {
    const event = byId.get(id)
    const seed = passingSeed(id)
    const base = { year: yearOf[id], month: monthOf[id], place: id === 'farmer-flood-relief-792' ? '江南' : '关中' }
    for (let s = 1; s <= 40; s++) {
      const state = household({ ...base, seed: s })
      const expected = randomFor(s, id) < event.chancePerLife
      assert.equal(visible(state, id), expected, `${id} seed ${s}`)
      // 同一个 seed、同一份条件，问两次结果一样。
      assert.equal(visible(state, id), visible(household({ ...base, seed: s }), id))
      seen.add(visible(state, id))
    }
    assert.ok(visible(household({ ...base, seed }), id), `${id} should be reachable`)
    assert.ok(!visible(household({ ...base, seed: failingSeed(id) }), id), `${id} should be skippable`)
  }
  assert.deepEqual([...seen].sort(), [false, true])
})

test('the scenes never re-apply or overwrite the public event effects', () => {
  const publicFlags = new Set(publicEvents.flatMap(event => (event.effects ?? []).filter(effect => effect.type === 'flag').map(effect => effect.key)))
  for (const event of farmExternalEvents) {
    for (const option of event.options) {
      for (const effect of option.effects) {
        if (effect.type === 'flag') assert.ok(!publicFlags.has(effect.key), `${event.id} rewrites ${effect.key}`)
        // 公共事件已经把 field 设成 drought/flooded，这里不再改物件状态。
        assert.notEqual(effect.type, 'object', `${event.id} touches shared objects`)
        if (effect.type === 'resource') assert.ok(['money', 'food', 'seed', 'debt'].includes(effect.key), `${event.id} resource ${effect.key}`)
      }
    }
  }
})

test('every option leaves something behind: grain, money, debt, ties or a way out', () => {
  const sinks = new Set()
  for (const event of farmExternalEvents) {
    for (const option of event.options) {
      const types = option.effects.map(effect => effect.type)
      assert.ok(types.some(type => ['resource', 'obligation', 'stat', 'health', 'registration', 'flag'].includes(type)), `${event.id}/${option.id}`)
      for (const effect of option.effects) {
        if (effect.type === 'resource') sinks.add(effect.key)
        if (effect.type === 'obligation') sinks.add('debt')
        if (effect.type === 'flag' && /left|sheltered|hidden|claimed|registered|well/.test(effect.key)) sinks.add('去留/水权/赈')
      }
    }
  }
  for (const key of ['food', 'money', 'seed', 'debt', '去留/水权/赈']) assert.ok(sinks.has(key), `missing ${key}`)
})
