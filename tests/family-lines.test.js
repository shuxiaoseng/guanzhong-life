import assert from 'node:assert/strict'
import test from 'node:test'
import { roleEvents } from '../src/data/events/index.js'
import { lifeChances } from '../src/data/life-config.js'
import { roleEventsAt } from '../src/story-events.js'

const cases = {
  'clan-old-house': ['T61', 'M61'],
  'relative-recommendation': ['T62', 'M62'],
  'silk-old-debt': ['T63'],
  'tea-shed-night': ['T64', 'M63'],
  'wood-shuttle-owner': ['T65', 'M65'],
  'old-music-troupe': ['T68'],
  'pension-register': ['M70', 'M73'],
  'frontier-fallen-roll': ['T70'],
  'copy-shop-commission': ['T72', 'M72'],
  'market-interpret': ['T74', 'T17'],
  'salt-account-book': ['M62'],
  'print-apprentice': ['M64', 'T28'],
  'old-mansion-sale': ['M69'],
  'widow-workshop': ['T59'],
  'aunt-apprentice': ['T60'],
  'lost-military-kin': ['M68'],
  'street-shelter': ['T66'],
  'courtyard-name': ['T67'],
  'qinhuai-mother': ['M66'],
  'aunt-monthly': ['M67'],
  'palace-child': ['T75', 'M75'],
  'servant-household': ['T71', 'M71'],
  'temple-garden': ['T73'],
  'umbrella-repair': ['M74'],
  'village-well': ['T01', 'M01'],
  'mulberry-blight': ['T04', 'M06'],
  'orchard-tax': ['T05'],
  'winter-livestock': ['T06'],
  'charcoal-kiln': ['T07', 'M10'],
  'tiger-tracks': ['T08'],
  'fishing-season': ['T09', 'M09'],
  'ferry-flood': ['T10'],
  'land-sale': ['M01'],
  'landlord-work': ['M03'],
  'manor-rent': ['M04'],
  'village-corvee': ['M05'],
  'salt-boiler': ['M08'],
  'poor-scholar-light': ['T31'],
  'school-tuition': ['T32', 'M32'],
  'copy-order': ['T33', 'T31'],
  'scroll-mount': ['T38'],
  'tea-stall': ['M56'],
  'temple-work': ['M57'],
  'city-servant': ['M58'],
  'famine-flight': ['M59'],
  'widow-shop': ['M60'],
  'tea-hills': ['M07'],
  'militia-duty': ['T51'],
  'frontier-beacon': ['T52'],
  'military-family-school': ['T53'],
  'post-supply': ['T54'],
  'frontier-interpret': ['T55'],
  'wounded-soldier': ['T56'],
  'wartime-conscription': ['T57'],
  'refugee-resettle': ['T58'],
  'garrison-land': ['M41'],
  'garrison-farm': ['M42'],
  'hereditary-post': ['M43'],
  'horse-household': ['M44'],
  'coastal-guard': ['M45'],
  'militia-night': ['M46'],
  'horse-doctor': ['M47'],
  'capital-military-family': ['M48'],
  'grain-transport': ['M49'],
  'coastal-migrant': ['M50'],
  'capital-post': ['T41'],
  'market-office': ['T46'],
  'gate-duty': ['T47'],
  'post-horse': ['T48'],
  'village-head': ['T49'],
  'taxed-merchant': ['T50'],
  'poor-school': ['M31'],
  'xiucai-exam': ['M32', 'M35'],
  'failed-exam': ['M33'],
  'school-official-family': ['M34'],
  'juren-family': ['M35'],
  'post-runner': ['M40'],
  'food-stall': ['T12'],
  'wine-tax': ['T13'],
  'inn-guest': ['T14'],
  'cloth-road': ['T15'],
  'caravan-water': ['T16'],
  'grain-price': ['T18'],
  'horse-market': ['T19'],
  'port-cargo': ['T20'],
  'failed-silk': ['T69'],
  'huizhou-trade': ['M11'],
  'sea-trader': ['M14'],
  'yuegang': ['M15'],
  'canal-boat': ['M16'],
  'ferry-boat': ['M17'],
  'pawnshop': ['M18'],
  'inn-store': ['M19'],
  'broker': ['M20'],
  'iron-order': ['T22'],
  'wood-order': ['T23'],
  'paper-order': ['T27'],
  'ship-order': ['T29'],
  'lacquer-order': ['T30'],
  'shift-craft': ['M21'],
  'village-carpenter': ['M23'],
  'copper-craft': ['M27'],
  'print-carve': ['M28'],
  'paper-mill': ['M29'],
  'capital-build': ['M30'],
}

test('additional families have their own first line', () => {
  for (const [id, families] of Object.entries(cases)) {
    const event = roleEvents.find(item => item.id === id)
    assert(event, id)
    assert.equal(lifeChances.roleEvents[id], 10)
    assert.deepEqual([...event.when.families].sort(), [...families].sort(), id)
    assert(event.options.length >= 2)
  }
  const print = roleEvents.find(item => item.id === 'print-apprentice')
  assert(print.options.some(option => option.role === '书坊伙计'))
  const music = roleEvents.find(item => item.id === 'old-music-troupe')
  assert(music.options.some(option => option.role === '乐工'))
  const pension = roleEvents.find(item => item.id === 'pension-register')
  assert(pension.source)
  assert(roleEvents.find(item => item.id === 'aunt-apprentice').options.some(option => option.role === '匠人'))
  assert(roleEvents.find(item => item.id === 'qinhuai-mother').options.some(option => option.role === '艺人'))
  assert(roleEvents.find(item => item.id === 'umbrella-repair').options.some(option => option.role === '匠人'))
  assert(roleEvents.find(item => item.id === 'landlord-work').options.some(option => option.role === '雇工'))
  assert(roleEvents.find(item => item.id === 'copy-order').options.some(option => option.role === '代书'))
  assert(roleEvents.find(item => item.id === 'famine-flight').options.some(option => option.role === '雇工'))
  assert(roleEvents.find(item => item.id === 'frontier-interpret').options.some(option => option.role === '通译'))
  assert(roleEvents.find(item => item.id === 'refugee-resettle').options.some(option => option.role === '农人'))
  assert(roleEvents.find(item => item.id === 'horse-doctor').options.some(option => option.role === '匠人'))
  assert(roleEvents.find(item => item.id === 'grain-transport').options.some(option => option.role === '船工'))
})

test('fallen soldiers’ families get the dynasty-specific scene, including with saved event odds', () => {
  const completed = new Map()
  const status = { completed, rules: { roleEvents: { 'pension-register': 100 } } }
  const ids = (dynasty, id) => roleEventsAt({ dynasty, family: { id }, age: 25, year: dynasty === 'tang' ? 760 : 1648, status }, 7)
    .map(event => event.id)

  // This rules snapshot predates the separate Tang event.
  assert.deepEqual(ids('tang', 'T70'), ['frontier-fallen-roll'])
  assert.deepEqual(ids('ming', 'T70'), [])
  assert.deepEqual(ids('tang', 'M70'), [])
  assert.deepEqual(ids('ming', 'M70'), ['pension-register'])
  assert.deepEqual(ids('ming', 'M73'), ['pension-register'])

  completed.set('pension-register', { age: 24, option: 'claim' })
  assert.deepEqual(ids('tang', 'T70'), [])
})

const groupCases = {
  'craft-guild-levy': 'craft',
  'craft-apprentice-contract': 'craft',
  'lineage-genealogy': 'learning',
  'gentry-school': 'learning',
  'port-tariff': 'trade',
  'caravan-route': 'trade',
}

test('group-level family lines cover the four groups', () => {
  for (const [id, group] of Object.entries(groupCases)) {
    const event = roleEvents.find(item => item.id === id)
    assert(event, id)
    assert.equal(lifeChances.roleEvents[id], 10)
    assert(event.when.groups.includes(group), id)
    assert(event.options.length >= 2)
  }
  for (const id of ['temple-register', 'temple-fair']) {
    const event = roleEvents.find(item => item.id === id)
    assert(event, id)
    assert.equal(lifeChances.roleEvents[id], 10)
    assert(event.when.families.includes('T37'))
    assert(event.when.families.includes('M37'))
  }
})
