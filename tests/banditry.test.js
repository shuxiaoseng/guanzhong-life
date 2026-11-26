import assert from 'node:assert/strict'
import test from 'node:test'
import { banditryKind, banditryScene } from '../src/data/events/banditry.js'
import { lifeChances } from '../src/data/life-config.js'
import { annualScene } from '../src/data/events/annual.js'

const status = (role) => ({
  rules: lifeChances, completed: new Map(), place: '关中', role,
  stats: { means: 20, health: 60, force: 40, intellect: 45, ties: 50 }, environments: [],
})

test('small conflicts vary by context', () => {
  const rural = status('农人')
  const ruralKinds = new Set(Array.from({ length: 60 }, (_, seed) => banditryKind({ group: 'rural' }, rural, null, seed, 30)))
  assert(ruralKinds.has('grain-levy'))
  assert(ruralKinds.has('night-theft'))

  const town = status('店主')
  const townKinds = new Set(Array.from({ length: 60 }, (_, seed) => banditryKind({ group: 'trade' }, town, null, seed, 30)))
  assert(townKinds.has('market-toughs'))
  assert(townKinds.has('night-theft'))

  const traveller = status('行商')
  assert(Array.from({ length: 12 }, (_, seed) => banditryKind({ group: 'rural' }, traveller, null, seed, 30))
    .every(kind => kind === 'road-bandits'))

  const warKinds = new Set(Array.from({ length: 60 }, (_, seed) => banditryKind({ group: 'rural' }, rural, { local: true }, seed, 30)))
  assert(warKinds.has('stragglers'))
})

test('conflict scenes offer choices, success checks and risk outcomes', () => {
  const rules = { ...lifeChances, banditry: { ...lifeChances.banditry, percent: { settled: 100, traveller: 100 }, maximumPercent: 100 } }
  const base = { ...status('农人'), rules }
  const seen = new Map()
  for (let seed = 0; seed < 200 && seen.size < 2; seed++) {
    const event = banditryScene({ group: 'rural' }, 30, base, null, seed)
    if (event) seen.set(event.id, event)
  }
  assert.deepEqual([...seen.keys()].sort(), ['grain-levy', 'night-theft'])
  for (const event of seen.values()) {
    assert(event.options.length >= 3)
    assert(event.options.every(option => option.effects || option.success || option.risk))
    assert(event.options.some(option => option.risk || option.success))
    assert(event.options.every(option => option.completes?.includes('last-conflict')))
  }

  const war = { local: true, title: '战事', id: 'test-war' }
  let stragglers = null
  for (let seed = 0; seed < 200 && !stragglers; seed++) {
    const event = banditryScene({ group: 'rural' }, 30, base, war, seed)
    if (event?.id === 'stragglers') stragglers = event
  }
  assert(stragglers)
  assert(stragglers.options.some(option => option.risk))
})

test('historical war periods bring their own small conflicts', () => {
  const rural = status('农人')
  const cases = {
    'an-shi': ['stragglers', 'war-foragers', 'war-refugees', 'war-pressgang'],
    jingnan: ['stragglers', 'war-foragers', 'war-pressgang'],
    'coastal-raids': ['war-coastal-raiders', 'war-refugees'],
    'ming-qing': ['stragglers', 'war-foragers', 'war-refugees'],
  }
  for (const [id, expected] of Object.entries(cases)) {
    const war = { id, local: true, title: id }
    const kinds = new Set(Array.from({ length: 80 }, (_, seed) => banditryKind({ group: 'rural' }, rural, war, seed, 30)))
    for (const kind of expected) assert(kinds.has(kind), `${id} missing ${kind}`)
  }
})

test('war-specific scenes carry risk, success checks and press-gang consequences', () => {
  const rules = { ...lifeChances, banditry: { ...lifeChances.banditry, percent: { settled: 100, traveller: 100 }, maximumPercent: 100 } }
  const base = { ...status('农人'), rules }
  const find = (war, id) => {
    for (let seed = 0; seed < 400; seed++) {
      const event = banditryScene({ group: 'rural' }, 30, base, war, seed)
      if (event?.id === id) return event
    }
    return null
  }
  const foragers = find({ id: 'an-shi', local: true, title: '安史之乱' }, 'war-foragers')
  assert(foragers)
  assert(foragers.options.some(option => option.risk))
  assert(foragers.options.some(option => option.success))
  const pressgang = find({ id: 'jingnan', local: true, title: '靖难之役' }, 'war-pressgang')
  assert(pressgang)
  assert(pressgang.options.some(option => option.military))
  assert(pressgang.options.some(option => option.success))
  const raiders = find({ id: 'coastal-raids', local: true, title: '嘉靖沿海倭患' }, 'war-coastal-raiders')
  assert(raiders)
  assert(raiders.options.some(option => option.risk))
})

test('force lowers conflict death chance and high stats unlock extra options', () => {
  const rules = { ...lifeChances, banditry: { ...lifeChances.banditry, percent: { settled: 100, traveller: 100 }, maximumPercent: 100 } }
  const low = { ...status('农人'), rules, stats: { ...status('农人').stats, force: 40, intellect: 40 } }
  const high = { ...low, stats: { ...low.stats, force: 80, intellect: 80 } }
  const find = (st, id) => {
    for (let seed = 0; seed < 300; seed++) {
      const event = banditryScene({ group: 'rural' }, 30, st, null, seed)
      if (event?.id === id) return event
    }
    return null
  }
  const lowNight = find(low, 'night-theft')
  const highNight = find(high, 'night-theft')
  assert(lowNight && highNight)
  const lowRisk = lowNight.options.find(option => option.risk).risk
  const highRisk = highNight.options.find(option => option.risk).risk
  assert(highRisk.death < lowRisk.death)
  assert(highRisk.lasting < lowRisk.lasting)
  assert(highNight.options.some(option => option.id === 'guard'))
  assert(!lowNight.options.some(option => option.id === 'guard'))

  const lowGrain = find(low, 'grain-levy')
  const highGrain = find(high, 'grain-levy')
  assert(lowGrain && highGrain)
  assert(highGrain.options.some(option => option.id === 'scatter'))
  assert(!lowGrain.options.some(option => option.id === 'scatter'))
})

test('wartime press-gang and stragglers unlock stat-gated options', () => {
  const rules = { ...lifeChances, banditry: { ...lifeChances.banditry, percent: { settled: 100, traveller: 100 }, maximumPercent: 100 } }
  const low = { ...status('农人'), rules, stats: { ...status('农人').stats, force: 40, intellect: 40 } }
  const high = { ...low, stats: { ...low.stats, force: 80, intellect: 80 } }
  const find = (st, war, id) => {
    for (let seed = 0; seed < 500; seed++) {
      const event = banditryScene({ group: 'rural' }, 30, st, war, seed)
      if (event?.id === id) return event
    }
    return null
  }
  const jingnan = { id: 'jingnan', local: true, title: '靖难之役' }
  assert(find(high, jingnan, 'war-pressgang').options.some(option => option.id === 'vault'))
  assert(!find(low, jingnan, 'war-pressgang').options.some(option => option.id === 'vault'))
  const anshi = { id: 'an-shi', local: true, title: '安史之乱' }
  assert(find(high, anshi, 'stragglers').options.some(option => option.id === 'talk'))
  assert(!find(low, anshi, 'stragglers').options.some(option => option.id === 'talk'))
})

test('high intellect can read the road, and force unlocks wartime/street/grain guards', () => {
  const family = { tag: 'road' }
  const base = { ...status('农人'), stats: { ...status('农人').stats, intellect: 60, health: 60 } }
  assert(annualScene('accident', family, 20, base).options.some(option => option.id === 'read-road'))
  const lowIntellect = { ...base, stats: { ...base.stats, intellect: 40 } }
  assert(!annualScene('accident', family, 20, lowIntellect).options.some(option => option.id === 'read-road'))

  const rules = { ...lifeChances, banditry: { ...lifeChances.banditry, percent: { settled: 100, traveller: 100 }, maximumPercent: 100 } }
  const low = { ...status('农人'), rules, stats: { ...status('农人').stats, force: 40 } }
  const high = { ...low, stats: { ...low.stats, force: 80 } }
  const find = (st, war, id) => {
    for (let seed = 0; seed < 500; seed++) {
      const event = banditryScene({ group: 'rural' }, 30, st, war, seed)
      if (event?.id === id) return event
    }
    return null
  }
  const anshi = { id: 'an-shi', local: true, title: '安史之乱' }
  assert(find(high, anshi, 'war-foragers').options.some(option => option.id === 'stand'))
  assert(!find(low, anshi, 'war-foragers').options.some(option => option.id === 'stand'))
  assert(find(high, null, 'grain-levy').options.some(option => option.id === 'guard'))
  assert(!find(low, null, 'grain-levy').options.some(option => option.id === 'guard'))
})
