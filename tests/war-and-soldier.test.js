import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions, resolveEvent, validateEvent } from '../game/events.js'
import { getEvent, roleProfile } from '../game/content/index.js'
import { getPublicEvent } from '../game/content/world/index.js'
import { lifeEnding } from '../game/ending.js'
import { personRoleLabels } from '../game/labels.js'
import { setAge } from '../game/model.js'
import { settleYear } from '../game/survival.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)
const textLength = text => Array.from(text).length
const devTerms = /story-|soldier-|war-|flag|event|resume|scene/i

function storyState(role = 'farmer', seed = 1, year = 755, age = 20) {
  const state = setAge(createGame({ seed, year, roleId: role, story: role === 'potter' ? 'potter' : 'farmer' }), age)
  state.clock.year = year
  state.world.year = year
  state.story = {
    ...state.story,
    line: role === 'potter' ? 'potter' : 'water',
    scene: role === 'potter' ? 'story-potter-adult' : 'story-water-ox',
    resume: null,
    done: false,
    interrupts: [],
    history: [],
  }
  return state
}

function findInterrupt(make, eventId, seeds = 100) {
  for (let seed = 1; seed <= seeds; seed += 1) {
    const opened = openNextEvent(make(seed))
    if (opened.pending?.eventId === eventId) return opened
  }
  return null
}

function deadEnding(role, flags = {}, age = 70) {
  const state = setAge(createGame({ seed: 9, year: 757, roleId: role }), age)
  state.character.alive = false
  state.character.death = { reason: 'age', year: state.clock.year + age, age, place: state.world.place, season: 'winter' }
  state.world.flags = { ...state.world.flags, ...flags }
  return lifeEnding(state)
}

test('the 756 fall, 757 recovery and 763 Tibetan raid are gated by year and region', () => {
  const fallEvent = getPublicEvent('changan-fall-756')
  assert.equal(fallEvent.year, 756)
  assert.deepEqual(fallEvent.regions, ['关中'])
  assert.equal(fallEvent.basis, 'historical')
  assert.match(fallEvent.source.quote, /潼关既败/)
  assert.match(fallEvent.source.url, /6362\.html#p9$/)

  const fall = setAge(createGame({ seed: 31, year: 756, place: '关中', roleId: 'farmer' }), 20)
  const afterFall = advance(fall, 1)
  assert.ok(afterFall.world.public.some(item => item.id === 'changan-fall-756'))
  assert.equal(afterFall.world.flags['changan-fall-756'], true)
  assert.equal(afterFall.household.resources.food, fall.household.resources.food - 2)
  assert.equal(afterFall.household.resources.money, fall.household.resources.money - 1)
  assert.equal(advance(afterFall, 1).world.public.filter(item => item.id === 'changan-fall-756').length, 1)

  const outside = setAge(createGame({ seed: 32, year: 756, place: '江南', roleId: 'farmer' }), 20)
  assert.ok(!advance(outside, 1).world.public.some(item => item.id === 'changan-fall-756'))

  const recoveryEvent = getPublicEvent('changan-recovery-757')
  assert.equal(recoveryEvent.basis, 'historical')
  assert.match(recoveryEvent.source.quote, /战亡之家，给复二载/)
  assert.match(recoveryEvent.source.url, /6364\.html#p39$/)
  const recovery = setAge(createGame({ seed: 33, year: 757, place: '关中', roleId: 'potter' }), 20)
  const afterRecovery = advance(recovery, 1)
  assert.ok(afterRecovery.world.public.some(item => item.id === 'changan-recovery-757'))
  assert.equal(afterRecovery.world.flags['changan-recovery-757'], true)
  assert.equal(afterRecovery.household.resources.money, recovery.household.resources.money + 1)

  const tibetanEvent = getPublicEvent('tibetan-changan-763')
  assert.equal(tibetanEvent.year, 763)
  assert.deepEqual(tibetanEvent.regions, ['关中', '河西'])
  assert.match(tibetanEvent.source.quote, /吐蕃剽掠府库市里/)
  assert.match(tibetanEvent.source.url, /6367\.html#p12$/)
  const tibetan = setAge(createGame({ seed: 34, year: 763, place: '关中', roleId: 'farmer' }), 20)
  const afterTibetan = advance(tibetan, 1)
  assert.ok(afterTibetan.world.public.some(item => item.id === 'tibetan-changan-763'))
  assert.equal(afterTibetan.world.flags['tibetan-763'], true)
  assert.equal(afterTibetan.household.resources.money, tibetan.household.resources.money - 2)
  assert.equal(afterTibetan.character.health, tibetan.character.health - 1)

  const riverWest = setAge(createGame({ seed: 35, year: 763, place: '河西', roleId: 'potter' }), 20)
  assert.ok(advance(riverWest, 1).world.public.some(item => item.id === 'tibetan-changan-763'))
  const jiangnan = setAge(createGame({ seed: 36, year: 763, place: '江南', roleId: 'farmer' }), 20)
  assert.ok(!advance(jiangnan, 1).world.public.some(item => item.id === 'tibetan-changan-763'))
})

test('potter can enter the six war and disaster interrupts with kiln-side options', () => {
  const ids = ['story-war-755', 'story-tax-780', 'story-jingyuan-783', 'story-locust-784', 'story-drought-790', 'story-flood-792']
  for (const id of ids) {
    const event = getEvent(id)
    assert.ok(event.roles.includes('potter'), id)
    assert.ok(event.options.some(option => option.requires?.roles?.includes('potter')), id)
    assert.deepEqual(validateEvent(event), [])
  }

  const exposed = findInterrupt(seed => storyState('potter', seed, 755, 18), 'story-war-755')
  assert.ok(exposed, 'potter should meet the 755 recruitment board')
  const resolved = resolveEvent(getEvent('story-war-755'), exposed)
  assert.match(resolved.text, /窑/)
  assert.ok(availableOptions(getEvent('story-war-755'), exposed).some(option => option.id === 'kiln-bank'))
  const banked = step(exposed, 'story-war-755', 'kiln-bank')
  assert.equal(banked.world.flags['war-kiln-banked'], true)
  assert.equal(banked.story.scene, 'story-potter-adult')
  assert.equal(banked.story.resume, null)
})

test('the 756 fall interrupt respects its chance, region and enlistment gate', () => {
  const event = getEvent('story-fall-756')
  assert.equal(event.chancePerLife, 0.5)
  assert.equal(event.maxPerLife, 1)
  assert.equal(event.requires.notFlag, 'war-enlisted')
  for (const expectedRole of ['farmer', 'potter', 'wealthy', 'gentry', 'clerk', 'merchant']) {
    assert.ok(event.roles.includes(expectedRole), `${event.id} missing ${expectedRole}`)
  }

  const farmer = findInterrupt(seed => storyState('farmer', seed, 756, 20), 'story-fall-756')
  assert.ok(farmer)
  assert.equal(farmer.story.resume, 'story-water-ox')
  const hidden = step(farmer, 'story-fall-756', 'cellar')
  assert.equal(hidden.world.flags['story-fall-756'], true)
  assert.equal(hidden.world.flags['fall-hid-756'], true)
  assert.equal(hidden.story.scene, 'story-water-ox')

  const potter = findInterrupt(seed => storyState('potter', seed, 756, 20), 'story-fall-756')
  assert.ok(potter)
  assert.match(resolveEvent(getEvent('story-fall-756'), potter).text, /窑/)
  assert.ok(availableOptions(getEvent('story-fall-756'), potter).some(option => option.id === 'kiln-seal'))
  const fled = step(potter, 'story-fall-756', 'hills')
  assert.equal(fled.world.flags['fall-fled-756'], true)
  assert.equal(fled.story.scene, 'story-potter-adult')

  const enlisted = storyState('farmer', 1, 756, 20)
  enlisted.world.flags['war-enlisted'] = true
  assert.notEqual(openNextEvent(enlisted).pending?.eventId, 'story-fall-756')

  const jiangnan = storyState('farmer', 1, 756, 20)
  jiangnan.world.place = '江南'
  assert.notEqual(openNextEvent(jiangnan).pending?.eventId, 'story-fall-756')
})

test('the 757 homecoming only opens after flight or service and can reopen a cold kiln', () => {
  const noCause = storyState('farmer', 1, 757, 21)
  noCause.story.interrupts = ['story-war-755', 'story-fall-756']
  assert.notEqual(openNextEvent(noCause).pending?.eventId, 'story-recovery-757')

  const farmer = findInterrupt(seed => {
    const state = storyState('farmer', seed, 757, 21)
    state.world.flags['fall-fled-756'] = true
    state.story.interrupts = ['story-war-755', 'story-fall-756']
    return state
  }, 'story-recovery-757')
  assert.ok(farmer)
  const claimed = step(farmer, 'story-recovery-757', 'claim-field')
  assert.equal(claimed.world.flags['story-recovery-757'], true)
  assert.equal(claimed.world.flags['recovery-field-claimed'], true)
  assert.equal(claimed.story.scene, 'story-water-ox')

  const potter = findInterrupt(seed => {
    const state = storyState('potter', seed, 757, 21)
    state.world.flags['war-fled'] = true
    state.story.interrupts = ['story-war-755', 'story-fall-756']
    return state
  }, 'story-recovery-757')
  assert.ok(potter)
  assert.match(resolveEvent(getEvent('story-recovery-757'), potter).text, /冷窑/)
  const reopened = step(potter, 'story-recovery-757', 'reopen-kiln')
  assert.equal(reopened.world.flags['recovery-kiln-reopened'], true)
  assert.equal(reopened.story.scene, 'story-potter-adult')
})

test('the 763 Tibetan raid can be met by closing the gate or sheltering kin', () => {
  const event = getEvent('story-tibetan-763')
  assert.equal(event.chancePerLife, 0.4)
  assert.deepEqual(event.places, ['关中'])
  for (const expectedRole of ['farmer', 'potter', 'wealthy', 'gentry', 'clerk', 'merchant']) {
    assert.ok(event.roles.includes(expectedRole), `${event.id} missing ${expectedRole}`)
  }

  const farmer = findInterrupt(seed => storyState('farmer', seed, 763, 30), 'story-tibetan-763')
  assert.ok(farmer)
  const sheltered = step(farmer, 'story-tibetan-763', 'shelter')
  assert.equal(sheltered.world.flags['story-tibetan-763'], true)
  assert.equal(sheltered.world.flags['tibetan-sheltered'], true)
  assert.equal(sheltered.story.scene, 'story-water-ox')

  const potter = findInterrupt(seed => storyState('potter', seed, 763, 30), 'story-tibetan-763')
  assert.ok(potter)
  assert.ok(availableOptions(getEvent('story-tibetan-763'), potter).some(option => option.id === 'guard-goods'))
  const guarded = step(potter, 'story-tibetan-763', 'guard-goods')
  assert.equal(guarded.world.flags['tibetan-potter-fled'], true)

  const riverWest = storyState('farmer', 1, 763, 30)
  riverWest.world.place = '河西'
  assert.notEqual(openNextEvent(riverWest).pending?.eventId, 'story-tibetan-763')
})

test('recruiting in 755 can lead through recapture to a clean soldier transfer', () => {
  const exposed = findInterrupt(seed => storyState('farmer', seed, 755, 18), 'story-war-755')
  assert.ok(exposed)
  const enlisted = step(exposed, 'story-war-755', 'enlist')
  assert.equal(enlisted.story.scene, 'story-war-service')
  assert.equal(enlisted.world.flags['war-enlisted'], true)

  const stay = step(enlisted, 'story-war-service', 'recapture')
  assert.equal(stay.story.scene, 'story-war-recapture')
  assert.equal(stay.story.resume, 'story-water-ox')
  assert.equal(stay.clock.year, 755)
  assert.equal(stay.world.flags['war-served'], true)

  // 熬过一冬只推进半年；收复长安这一幕按史事等 757 年再开。
  stay.clock.year = 757
  stay.world.year = 757
  const recapture = openNextEvent(stay)
  assert.equal(recapture.pending.eventId, 'story-war-recapture')
  const merit = step(recapture, 'story-war-recapture', 'vanguard')
  assert.equal(merit.world.flags['war-merit'], true)
  assert.equal(merit.story.scene, 'story-war-aftermath')

  const aftermath = openNextEvent(merit)
  assert.equal(aftermath.pending.eventId, 'story-war-aftermath')
  const soldier = step(aftermath, 'story-war-aftermath', 'stay-camp')
  assert.equal(soldier.character.role, 'soldier')
  assert.deepEqual(soldier.character.roleTags, ['military', 'service'])
  assert.equal(soldier.story.scene, null)
  assert.equal(soldier.story.resume, null)
  assert.equal(soldier.story.done, true)
  assert.equal(soldier.world.flags['soldier-transferred'], true)
  assert.ok(eligibleEvents(soldier).some(item => item.event.id === 'soldier-drill'))

  soldier.character.health = 0
  soldier.character.alive = false
  soldier.character.death = { reason: 'illness', year: soldier.clock.year, age: soldier.character.age, place: soldier.world.place, season: 'winter' }
  const ending = lifeEnding(soldier)
  assert.equal(ending.facts.find(([key]) => key === '营生')[1], '军士')
  assert.equal(ending.facts.find(([key]) => key === '战功')[1], '收复京师登城')
  assert.match(ending.text, /城/)
  assert.ok(textLength(ending.text) >= 90 && textLength(ending.text) <= 160)
  assert.ok(!devTerms.test(ending.text))
})

test('a veteran may return to the old story line instead of staying in camp', () => {
  const exposed = findInterrupt(seed => storyState('potter', seed, 755, 18), 'story-war-755')
  const enlisted = step(exposed, 'story-war-755', 'enlist')
  const staying = step(enlisted, 'story-war-service', 'recapture')
  assert.equal(staying.clock.year, 755)
  staying.clock.year = 757
  staying.world.year = 757
  const recapture = openNextEvent(staying)
  const restrained = step(recapture, 'story-war-recapture', 'restrain')
  const aftermath = openNextEvent(restrained)
  const returned = step(aftermath, 'story-war-aftermath', 'return')

  assert.equal(returned.character.role, 'potter')
  assert.equal(returned.story.scene, 'story-potter-adult')
  assert.equal(returned.story.resume, null)
  assert.equal(returned.story.done, false)
  assert.equal(returned.world.flags['war-returned'], true)
  assert.equal(returned.world.flags['war-spared-civilians'], true)

  const recovery = openNextEvent(returned)
  assert.equal(recovery.pending.eventId, 'story-recovery-757')
  const settled = step(recovery, 'story-recovery-757', 'reopen-kiln')
  assert.equal(settled.story.scene, 'story-potter-adult')
  assert.equal(settled.world.flags['recovery-kiln-reopened'], true)
})

test('soldier daily events cover drill, pay, comrades, old wounds and late retirement', () => {
  const profile = roleProfile('soldier')
  assert.equal(profile.startable, false)
  assert.equal(profile.label, '军士')
  assert.deepEqual(profile.tags, ['military', 'service'])
  assert.equal(personRoleLabels.soldier, '军士')
  assert.equal(personRoleLabels.comrade, '同伍')
  assert.equal(personRoleLabels.officer, '队正')

  const young = setAge(createGame({ seed: 71, year: 760, roleId: 'soldier' }), 25)
  let ids = eligibleEvents(young).map(item => item.event.id)
  assert.ok(ids.includes('soldier-drill'))
  assert.ok(ids.includes('soldier-comrade-letter'))
  young.world.season = 'winter'
  ids = eligibleEvents(young).map(item => item.event.id)
  assert.ok(ids.includes('soldier-pay-delay'))

  const drilled = step(young, 'soldier-drill', 'drill')
  assert.equal(drilled.world.flags['soldier-drilled'], true)

  const letter = step(young, 'soldier-comrade-letter', 'deliver')
  assert.equal(letter.world.flags['soldier-letter-delivered'], true)

  const old = setAge(createGame({ seed: 72, year: 780, roleId: 'soldier' }), 53)
  const retire = step(old, 'soldier-retire', 'retire')
  assert.equal(retire.world.flags['soldier-retired'], true)
  assert.equal(retire.character.role, 'soldier')
  const retiredEnding = deadEnding('soldier', { 'soldier-retired': true, 'soldier-letter-delivered': true })
  assert.equal(retiredEnding.facts.find(([key]) => key === '晚岁')[1], '解甲归乡')
  assert.match(retiredEnding.facts.find(([key]) => key === '传下')[1], /解甲/)
  assert.ok(textLength(retiredEnding.text) >= 90 && textLength(retiredEnding.text) <= 160)

  const stay = step(old, 'soldier-retire', 'stay')
  assert.equal(stay.world.flags['soldier-stayed-camp'], true)
  const stayedEnding = deadEnding('soldier', { 'soldier-stayed-camp': true })
  assert.equal(stayedEnding.facts.find(([key]) => key === '晚岁')[1], '老于行伍')
})

test('soldier income and the 756, 757 and 763 echoes reach the closing life text', () => {
  const soldier = setAge(createGame({ seed: 81, year: 760, roleId: 'soldier', survival: true }), 30)
  soldier.household.resources = { money: 0, food: 0, seed: 0, debt: 0 }
  settleYear(soldier, 760)
  assert.equal(soldier.household.resources.debt, 0)

  const fall = deadEnding('farmer', { 'changan-fall-756': true, 'story-fall-756': true, 'fall-hid-756': true })
  assert.match(fall.text, /潼关/)
  assert.ok(fall.facts.some(([key, value]) => key === '旧事' && /潼关/.test(value)))

  const recovery = deadEnding('farmer', { 'story-recovery-757': true, 'recovery-field-claimed': true, 'war-served': true })
  assert.match(recovery.text, /收复长安/)
  assert.match(recovery.facts.find(([key]) => key === '传下')[1], /界石/)

  const tibetan = deadEnding('potter', { 'tibetan-763': true, 'story-tibetan-763': true, 'tibetan-potter-fled': true })
  assert.match(tibetan.text, /吐蕃/)
  assert.ok(tibetan.facts.some(([key, value]) => key === '旧事' && /吐蕃/.test(value)))

  const merit = deadEnding('farmer', { 'war-merit': true, 'war-returned': true })
  assert.match(merit.text, /收复长安/)
  assert.match(merit.facts.find(([key]) => key === '传下')[1], /登城/)

  for (const ending of [fall, recovery, tibetan, merit]) {
    assert.ok(textLength(ending.text) >= 90 && textLength(ending.text) <= 160)
    assert.ok(!devTerms.test(ending.text))
  }
})
