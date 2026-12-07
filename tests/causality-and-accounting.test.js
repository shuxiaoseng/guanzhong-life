import test from 'node:test'
import assert from 'node:assert/strict'
import { getEvent } from '../game/content/index.js'
import { advance, advanceToNextEvent, choose, createGame, currentEvent, eligibleEvents, openNextEvent, randomFor } from '../game/engine.js'
import { availableOptions, resolveEvent } from '../game/events.js'
import { deserializeState, MAX_AGE, setAge } from '../game/model.js'

const game = (age, options = {}) => setAge(createGame({ year: 750, ...options }), age)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const take = (state, eventId, optionId) => {
  const result = choose(pending(state, eventId), eventId, optionId)
  assert.ok(result, `${eventId} 应当提供 ${optionId}`)
  return result
}
const eligible = (state, id) => eligibleEvents(state).some(item => item.event.id === id)
const winterDays = state => (13 - state.clock.month) * 30 - state.clock.dayOfMonth + 1

test('跨年结算按顺序入账，康健耗尽便停在当年元日', () => {
  const state = game(74, { year: 755, month: 10, survival: true, roleId: 'potter' })
  state.character.health = 1
  const firstYear = advance(state, winterDays(state))
  const jumped = advance(state, 5 * 360)
  assert.deepEqual(jumped, firstYear)
  assert.deepEqual(jumped.character.death, { reason: 'age', year: 756, age: 75, place: '关中', season: 'spring' })
  assert.deepEqual(jumped.world.yearNotes.map(note => note.year), [756])
  assert.deepEqual(jumped.world.public.map(item => item.id), ['an-shi-755', 'changan-fall-756'])
  assert.equal(jumped.clock.day, 90)
  assert.equal(jumped.clock.dayOfMonth, 1)
})

test('长抉择遇寿限时记录实际经过日数，终止后续结算与公共事件', () => {
  const state = game(MAX_AGE - 1, { year: 782, month: 12, survival: true })
  const option = { id: 'wait', title: '等候', outcome: '你留在家中。', days: 3 * 360 }
  const event = { id: 'long-wait', title: '留在家中', text: '你把门关上。', options: [option] }
  const end = choose(pending(state, event.id), event.id, option.id, { events: [event] })
  assert.equal(end.character.death.age, MAX_AGE)
  assert.equal(end.character.death.year, 783)
  assert.deepEqual(end.world.public.map(item => item.id), ['jingyuan-783'])
  assert.deepEqual(end.world.yearNotes.map(note => note.year), [783])
  assert.deepEqual(end.journal.map(({ eventId, year, deltas }) => [eventId, year, deltas]),
    [['long-wait', 782, 30], ['life-end', 783, 0]])
  assert.deepEqual(advance(end, 360), end)
})

test('逐年推进与一次推进结果一致，贞元六年先扣灾损再结算', () => {
  const state = game(40, { year: 788, survival: true, seed: 44 })
  const stepped = advance(advance(advance(state, 360), 360), 360)
  assert.deepEqual(advance(state, 3 * 360), stepped)
  assert.deepEqual(stepped.world.yearNotes.map(note => note.year), [789, 790, 791])
  const drought = stepped.world.yearNotes.find(note => note.year === 790)
  assert.ok(drought.flags.includes('关辅大旱，只收一点残粮'))
  assert.ok(stepped.world.public.some(item => item.id === 'drought-790'))
})

test('秋税缴清、报灾与下年重征分别入账，田租只向租户催讨', () => {
  const state = game(25, { month: 7, survival: true })
  state.household.resources.money = 8
  assert.equal(eligible(state, 'farmer-rent'), false)
  const paid = take(state, 'farmer-land-tax', 'pay')
  assert.equal(paid.household.resources.money, 6)
  assert.equal(paid.world.flags['tax-paid'], true)
  assert.equal(paid.world.flags['rent-paid'], undefined)
  const settled = advance(paid, winterDays(paid))
  assert.equal(settled.world.lastSettlement.tax, 0)
  assert.equal(settled.household.resources.money, 7)
  assert.equal(settled.world.flags['tax-paid'], false)
  assert.equal(advance(settled, 360).world.lastSettlement.tax, 2)

  const legacy = structuredClone(paid)
  delete legacy.character.office.totalEvaluations
  delete legacy.world.flags['tax-paid']
  legacy.world.flags['rent-paid'] = true
  const restored = deserializeState(legacy)
  assert.equal(restored.world.flags['rent-paid'], false)
  assert.equal(advance(restored, winterDays(restored)).world.lastSettlement.tax, 0)

  const reported = take(state, 'farmer-land-tax', 'report')
  assert.equal(reported.world.flags['tax-reported'], true)
  assert.equal(reported.world.flags['tax-paid'], undefined)
  assert.equal(eligible(reported, 'farmer-land-tax'), false)
  const later = advance(reported, winterDays(reported))
  assert.equal(later.world.lastSettlement.tax, 1)
  assert.equal(later.world.flags['tax-reported'], false)

  state.obligations.lease = { id: 'lease', kind: 'rent', status: 'open', amount: 2 }
  assert.equal(eligible(state, 'farmer-rent'), true)
  const rent = take(state, 'farmer-rent', 'pay')
  assert.equal(rent.obligations.lease.status, 'settled')
  assert.equal(rent.world.flags['tax-paid'], undefined)
  delete state.obligations.lease
  state.world.flags['sold-field'] = true
  assert.equal(eligible(state, 'farmer-rent'), true)
})

test('留营隔开乡务和到期排期，返乡及转任后解除隔离', () => {
  const state = game(18, { year: 755, story: 'farmer', survival: true })
  state.story.scene = 'story-water-ox'
  state.seed = Array.from({ length: 50 }, (_, i) => i + 1).find(seed => randomFor(seed, 'story-war-755') < 0.55)
  const recruit = openNextEvent(state)
  assert.equal(recruit.pending.eventId, 'story-war-755')
  const enlisted = choose(recruit, 'story-war-755', 'enlist')
  assert.equal(enlisted.world.flags['in-camp'], true)
  assert.equal(enlisted.world.flags['story-war-755'], true)
  for (const option of ['endure', 'desert']) {
    assert.equal(take(enlisted, 'story-war-service', option).world.flags['in-camp'], false)
  }

  const camp = take(enlisted, 'story-war-service', 'recapture')
  camp.world.flags['field-watered'] = true
  camp.scheduled.push({ eventId: 'farmer-harvest', dueDay: camp.clock.day })
  assert.equal(currentEvent(pending(camp, 'farmer-harvest')), null)
  assert.equal(choose(pending(camp, 'farmer-harvest'), 'farmer-harvest', 'sell'), null)
  assert.equal(openNextEvent(camp).pending, null)
  assert.deepEqual(eligibleEvents(camp), [])
  assert.equal(camp.world.flags['in-camp'], true)

  const legacy = structuredClone(camp)
  delete legacy.world.flags['in-camp']
  assert.equal(deserializeState(legacy).world.flags['in-camp'], true)
  const at757 = advance(camp, 720 - camp.clock.day)
  const battle = openNextEvent(at757)
  assert.equal(battle.pending.eventId, 'story-war-recapture')
  for (const option of ['vanguard', 'convoy', 'restrain']) {
    assert.equal(choose(battle, 'story-war-recapture', option).world.flags['in-camp'], false)
  }

  const convoy = choose(battle, 'story-war-recapture', 'convoy')
  const home = take(convoy, 'story-war-aftermath', 'return')
  assert.equal(home.story.scene, 'story-water-ox')
  assert.equal(eligible(home, 'farmer-harvest'), true)
  const soldier = take(convoy, 'story-war-aftermath', 'stay-camp')
  assert.equal(soldier.world.flags['in-camp'], false)
  assert.equal(eligible(soldier, 'soldier-drill'), true)
})

test('行营用军粮且免年度欠税，退伍用返乡收入，退窑免除窑烟伤肺', () => {
  const state = game(30, { year: 749, survival: true, story: 'farmer' })
  state.world.flags['in-camp'] = true
  state.household.resources.food = 0
  state.household.resources.money = 0
  state.household.children = ['a', 'b', 'c', 'd']
  const camp = advance(state, 360)
  assert.equal(camp.household.resources.food, 0)
  assert.equal(camp.household.resources.money, 0)
  assert.equal(camp.household.resources.debt, 0)
  assert.equal(camp.character.reputation, state.character.reputation)
  assert.equal(camp.world.lastSettlement.tax, 0)

  const soldier = game(30, { year: 749, roleId: 'soldier', survival: true })
  const regular = advance(soldier, 360)
  soldier.world.flags['soldier-retired'] = true
  const retired = advance(soldier, 360)
  assert.equal(retired.household.resources.food, regular.household.resources.food)
  assert.equal(retired.household.resources.money, regular.household.resources.money - 1)

  const potter = game(35, { year: 749, roleId: 'potter', survival: true })
  potter.seed = Array.from({ length: 200 }, (_, i) => i + 1).find(seed => randomFor(seed, 'kiln-hazard:750') < 0.03)
  const firing = advance(potter, 360)
  assert.ok(firing.world.lastSettlement.flags.includes('窑烟伤肺'))
  for (const key of ['potter-story-sold', 'potter-story-handed', 'potter-story-kept', 'potter-handover', 'potter-last-firing']) {
    potter.world.flags = { [key]: true }
    const stopped = advance(potter, 360)
    assert.equal(stopped.character.health, firing.character.health + 18, key)
    assert.ok(!stopped.world.lastSettlement.flags.includes('窑烟伤肺'), key)
  }
})

test('无子支线保留链条和庄户选择，既有子女仍可留下传承', () => {
  const scenes = [
    ['story-study-child-book', 'school', 'story-study-school', /学童/],
    ['story-study-school', 'field', 'story-study-son-exam', /学童/],
    ['story-study-son-exam', 'stop', 'story-study-old', /学童/],
    ['story-study-old', 'keep', null, /独自|书箱/],
    ['story-water-middle', 'repair', 'story-water-rights', /邻家后生/],
    ['story-water-rights', 'yield', 'story-water-dry', /渠|水/],
    ['story-water-dry', 'guard', 'story-water-old', /渠|水/],
    ['story-water-old', 'hand', null, /后生/],
    ['story-ox-old', 'teach', null, /后生/],
    ['story-grain-debt', 'delay', 'story-grain-granary', /屋/],
    ['story-grain-granary', 'repair', 'story-grain-split', /粮|仓/],
    ['story-grain-split', 'together', 'story-grain-old', /后生|仓|粮/],
    ['story-grain-old', 'pass', null, /旧屋|邻家后生/],
  ]
  for (const [id, option, nextId, prose] of scenes) {
    const state = game(60)
    const view = currentEvent(pending(state, id))
    assert.match(view.title, prose, id)
    assert.match(view.options.find(item => item.id === option).outcome, prose, id)
    assert.doesNotMatch([view.title, view.text, ...view.options.flatMap(item => [item.title, item.outcome])].join(''), /孩子|孙辈|\//, id)
    const next = take(state, id, option)
    assert.equal(next.story.scene, nextId)
    assert.equal(next.people.child, undefined)
    assert.deepEqual(next.household.children, [])
  }

  const parent = game(60)
  parent.household.children = ['child']
  const taught = take(parent, 'story-ox-old', 'teach')
  assert.equal(taught.people.child.trust, 62)
  assert.equal(taught.world.flags['child-learns-ox'], true)
})

test('农事对白核对父亲存亡，两种议婚入口均读取居丧', () => {
  const state = game(25, { story: 'farmer' })
  state.story.scene = 'story-water-middle'
  state.world.flags.mourning = true
  for (const [id, option] of [['farmer-sow', 'millet'], ['farmer-sow', 'bean'], ['farmer-tend', 'manure']]) {
    const line = resolveEvent(getEvent(id), state).options.find(item => item.id === option)
    assert.match(line.outcome, /父亲/)
  }
  assert.notEqual(openNextEvent(state).pending?.eventId, 'story-family-marriage')
  assert.ok(!availableOptions(getEvent('story-adult-crossroads'), state).some(item => item.id === 'family'))
  assert.doesNotMatch(resolveEvent(getEvent('story-water-old'), state).text, /父亲已经走了/)
  state.people.father.dead = true
  assert.match(resolveEvent(getEvent('story-water-old'), state).text, /父亲已经走了/)
  for (const [id, option] of [['farmer-sow', 'millet'], ['farmer-sow', 'bean'], ['farmer-tend', 'manure']]) {
    assert.doesNotMatch(take(state, id, option).journal.at(-1).outcome, /父亲/)
  }
})

test('学线授职同步科举状态，旧档补上累计考课字段', () => {
  for (const [option, subject] of [['county', 'jinshi'], ['law-post', 'mingfa'], ['scribe-post', 'shu']]) {
    const state = game(25)
    state.world.flags[`study-story-subject-${subject}`] = true
    assert.equal(state.character.office.totalEvaluations, 0)
    delete state.character.office.totalEvaluations
    const appointed = take(deserializeState(state), 'story-study-office', option)
    assert.equal(appointed.character.office.status, 'serving')
    assert.equal(appointed.character.office.totalEvaluations, 0)
    assert.equal(appointed.character.exam.stage, 'passed')
    assert.equal(appointed.character.exam.result, 'pass')
    assert.equal(appointed.world.flags['office-entry'], true)
  }
})

test('陶工有徒才能交徒，实烧才写烧成，卖窑后只在棚外探看', () => {
  const state = game(50, { roleId: 'potter' })
  assert.equal(choose(pending(state, 'story-potter-old'), 'story-potter-old', 'hand'), null)
  const leased = take(state, 'story-potter-old', 'lease-neighbor')
  assert.equal(leased.world.flags['potter-story-handed'], true)
  assert.equal(leased.world.flags['potter-leased-out'], true)
  assert.equal(leased.story.scene, null)
  for (const flag of ['potter-apprentice', 'apprentice']) {
    const apprenticed = structuredClone(state)
    apprenticed.world.flags[flag] = true
    const options = availableOptions(getEvent('story-potter-old'), apprenticed).map(item => item.id)
    assert.ok(options.includes('hand'))
    assert.ok(!options.includes('lease-neighbor'))
  }

  for (const option of ['fire', 'wait']) {
    assert.equal(take(state, 'potter-firing', option).world.flags['kiln-batch-completed'], true)
  }
  assert.equal(take(state, 'potter-firing', 'repair').world.flags['kiln-batch-completed'], undefined)
  const sold = take(state, 'story-potter-old', 'sell')
  const visit = resolveEvent(getEvent('potter-retired-visit'), sold)
  assert.match(visit.text, /卖掉的旧窑.*新主人/)
  assert.deepEqual(visit.options.map(item => item.id), ['listen-fire'])
})

test('农事按春播夏引水秋收排期，晚些开场也能遇见断犁、代役与募兵', () => {
  const state = game(25, { month: 2, survival: true })
  assert.equal(eligible(state, 'farmer-broken-plough'), true)
  assert.equal(eligible({ ...state, objects: { ...state.objects, ox: { id: 'ox' } } }, 'farmer-broken-plough'), false)
  const sown = take(state, 'farmer-sow', 'millet')
  const irrigation = sown.scheduled.find(item => item.eventId === 'farmer-irrigation')
  assert.equal(irrigation.dueDay - state.clock.day, 35)
  const summer = advance(sown, irrigation.dueDay - sown.clock.day)
  assert.equal(summer.world.season, 'summer')
  assert.equal(eligible(summer, 'farmer-tend'), true)
  for (const [id, option] of [['farmer-irrigation', 'open'], ['farmer-water-night', 'keep'], ['farmer-water-night', 'share']]) {
    const watered = take(summer, id, option)
    const harvest = watered.scheduled.find(item => item.eventId === 'farmer-harvest')
    assert.equal(harvest.dueDay - summer.clock.day, 95)
    const autumn = advance(watered, harvest.dueDay - watered.clock.day)
    assert.equal(autumn.world.season, 'autumn')
    assert.equal(eligible(autumn, 'farmer-harvest'), true)
    const next = advanceToNextEvent(watered)
    assert.equal(next.pending.eventId, 'farmer-harvest')
    assert.equal(next.clock.day, harvest.dueDay)
    assert.equal(next.world.season, 'autumn')
  }

  const service = game(15, { year: 755 })
  service.seed = Array.from({ length: 50 }, (_, i) => i + 1).find(seed => randomFor(seed, 'farmer-service-field') < 0.4)
  assert.equal(eligible(service, 'farmer-service-field'), true)
  const recruit = game(16, { year: 755, month: 7 })
  recruit.seed = Array.from({ length: 50 }, (_, i) => i + 1).find(seed => randomFor(seed, 'farmer-capital-recruit') < 0.45)
  recruit.world.location = 'market'
  recruit.world.flags['county-cart-contact'] = true
  assert.equal(eligible(recruit, 'farmer-capital-recruit'), true)
  for (const flag of ['war-enlisted', 'story-war-755']) {
    recruit.world.flags[flag] = true
    assert.equal(eligible(recruit, 'farmer-capital-recruit'), false)
    recruit.world.flags[flag] = false
  }
})

test('常规农窑事件按新上限开放，改写场景保留史料说明', () => {
  const farm = ['sow', 'tend', 'irrigation', 'storage', 'land-tax', 'winter-work']
  const kiln = ['wedge', 'form', 'firing', 'clay', 'fuel']
  for (const [role, names, cap] of [['farmer', farm, 5], ['potter', kiln, 4]]) {
    for (const name of names) {
      const event = getEvent(`${role}-${name}`)
      assert.equal(event.maxPerLife, cap)
      assert.ok(event.basis && event.historyNote && event.source?.title, event.id)
      assert.doesNotMatch(event.historyNote, /\//, event.id)
    }
  }
  const state = game(25)
  state.eventState.counts['farmer-sow'] = 4
  assert.equal(eligible(state, 'farmer-sow'), true)
  state.eventState.counts['farmer-sow'] = 5
  assert.equal(eligible(state, 'farmer-sow'), false)
})
