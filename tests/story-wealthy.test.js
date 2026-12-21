import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions, resolveEvent } from '../game/events.js'
import { eventsById, getEvent, roleProfile, storyEvents } from '../game/content/index.js'
import { roleEvents } from '../game/content/events/roles/index.js'
import { lifeEnding } from '../game/ending.js'
import { MAX_AGE, setAge } from '../game/model.js'

const slash = /[\/／]/
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

function storyGame(seed = 901) {
  return createGame({ seed, year: 739, roleId: 'wealthy', story: 'wealthy' })
}

function walkToOld(child = false) {
  let state = openNextEvent(storyGame(902))
  assert.equal(state.pending.eventId, 'story-wealthy-birth')
  state = step(state, 'story-wealthy-birth', 'remember')

  state = setAge(state, 6)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-child')
  state = step(state, 'story-wealthy-child', 'abacus')

  state = setAge(state, 13)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-teen')
  state = step(state, 'story-wealthy-teen', 'audit')

  state = setAge(state, 18)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-steward-test')
  state = step(state, 'story-wealthy-steward-test', 'lenient')

  state = setAge(state, 24)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-adult')
  state = step(state, 'story-wealthy-adult', 'study')

  state = setAge(state, 27)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-marriage-deal')
  state = step(state, 'story-wealthy-marriage-deal', 'scholar-match')

  state = setAge(state, 31)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-canal-lawsuit')
  state = step(state, 'story-wealthy-canal-lawsuit', 'sue-court')

  state = setAge(state, 36)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-crisis')
  state = step(state, 'story-wealthy-crisis', 'open')

  state = setAge(state, 42)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-steward-farewell')
  state = step(state, 'story-wealthy-steward-farewell', 'pension-land')

  state = setAge(state, 48)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-split')
  state = step(state, 'story-wealthy-split', 'divide')

  state = setAge(state, 56)
  if (child) {
    state.household.children = ['child']
    state.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60, birthYear: 775 }
    state.world.flags.child = true
  }
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-heir-test')
  state = step(state, 'story-wealthy-heir-test', 'chase-debt')

  state = setAge(state, 60)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-wealthy-old')
  return state
}

function deadEnding(state, age = 68) {
  const dead = setAge(state, age)
  dead.character.health = 0
  dead.character.alive = false
  dead.character.death = { reason: 'age', year: dead.clock.year, age, place: dead.world.place, season: 'winter' }
  return lifeEnding(dead)
}

function visibleStrings(event, state) {
  const resolved = resolveEvent(event, state)
  const values = [resolved.title, resolved.text]
  for (const option of resolved.options) values.push(option.title, option.outcome)
  return values.filter(value => typeof value === 'string')
}

test('wealthy starts with its own household, estate, shop and steward', () => {
  const profile = roleProfile('wealthy')
  assert.ok(profile)
  assert.equal(profile.startable, true)
  assert.equal(profile.seal, '富')
  assert.equal(profile.storyStart, 'story-wealthy-birth')
  assert.equal(profile.adultStoryStart, 'story-wealthy-teen')
  assert.equal(profile.storyLine, 'wealthy')
  assert.equal(profile.initial.grade, 3)

  const state = createGame({ seed: 903, year: 739, roleId: 'wealthy' })
  assert.equal(state.household.grade, 3)
  assert.deepEqual(state.household.resources, { money: 30, food: 14, seed: 4, debt: 0 })
  assert.equal(state.character.stats.learning, 36)
  assert.equal(state.character.stats.intellect, 46)
  assert.equal(state.character.reputation, 45)
  assert.equal(state.people.father.role, 'estate-owner')
  assert.equal(state.people.mother.role, 'lady')
  assert.equal(state.people.steward.name, '赵伯')
  assert.ok(state.household.members.includes('steward'))
  for (const id of ['estate', 'shop', 'ledger', 'home']) assert.ok(state.objects[id], id)
  assert.deepEqual(profile.annualIncome, { food: 12, money: 22 })
  assert.equal(profile.annualNeed, 3)
  assert.equal(profile.taxExtra, 6)
  assert.ok(!slash.test(profile.description))
})

test('the twelve wealthy scenes run from birth to the closed ledger without a child', () => {
  let state = walkToOld(false)
  const options = availableOptions(getEvent('story-wealthy-old'), state).map(option => option.id)
  assert.ok(options.includes('to-kin'))
  assert.ok(!options.includes('to-child'))

  state = step(state, 'story-wealthy-old', 'to-kin')
  assert.equal(state.story.done, true)
  assert.equal(state.story.scene, null)
  assert.equal(state.world.flags['wealthy-story-given-kin'], true)
  assert.equal(state.story.history.length, 12)
  assert.deepEqual(state.story.history.map(entry => entry.scene), [
    'story-wealthy-birth', 'story-wealthy-child', 'story-wealthy-teen', 'story-wealthy-steward-test',
    'story-wealthy-adult', 'story-wealthy-marriage-deal', 'story-wealthy-canal-lawsuit',
    'story-wealthy-crisis', 'story-wealthy-steward-farewell', 'story-wealthy-split',
    'story-wealthy-heir-test', 'story-wealthy-old',
  ])

  const ending = deadEnding(state)
  assert.equal(ending.facts.find(([key]) => key === '子女')[1], '无')
  assert.match(ending.text, /族中稳重的后生/)
  assert.doesNotMatch(ending.text, slash)
})

test('the old-age handover separates a child from a clan heir', () => {
  let state = walkToOld(true)
  const options = availableOptions(getEvent('story-wealthy-old'), state).map(option => option.id)
  assert.ok(options.includes('to-child'))
  assert.ok(!options.includes('to-kin'))

  state = step(state, 'story-wealthy-old', 'to-child')
  assert.equal(state.story.done, true)
  assert.equal(state.world.flags['wealthy-story-given-child'], true)
  assert.equal(state.world.flags['wealthy-story-given-kin'], undefined)
  const ending = deadEnding(state)
  assert.equal(ending.facts.find(([key]) => key === '子女')[1], '1 个')
  assert.match(ending.text, /总账和庄契交到孩子手里/)
  assert.doesNotMatch(ending.text, slash)
})

test('a 16-year-old wealthy start enters the teen scene and not the random pool', () => {
  const state = createGame({ seed: 904, year: 755, roleId: 'wealthy', story: 'wealthy' })
  state.story.scene = roleProfile('wealthy').adultStoryStart
  const opened = openNextEvent(setAge(state, 16))
  assert.equal(opened.pending.eventId, 'story-wealthy-teen')
  assert.equal(opened.story.line, 'wealthy')

  const next = step(opened, 'story-wealthy-teen', 'reduce')
  assert.equal(next.story.scene, 'story-wealthy-steward-test')
  assert.equal(next.world.flags['wealthy-teen-lenient'], true)
})

test('all six wealthy daily scenes fire and the first two rotate three texts', () => {
  const profile = roleProfile('wealthy')
  const ids = [
    'wealthy-rent-collect', 'wealthy-shop-ledger', 'wealthy-charity-porridge',
    'wealthy-steward-audit', 'wealthy-clan-banquet', 'wealthy-official-tax-levy',
  ]
  const limits = {
    'wealthy-rent-collect': 5, 'wealthy-shop-ledger': 4, 'wealthy-charity-porridge': 3,
    'wealthy-steward-audit': 3, 'wealthy-clan-banquet': 3, 'wealthy-official-tax-levy': 3,
  }
  for (const id of ids) {
    assert.ok(profile.dailyEvents.includes(id), id)
    assert.ok(roleEvents.some(event => event.id === id), id)
    assert.equal(eventsById.get(id).maxPerLife, limits[id], id)
    assert.deepEqual(eventsById.get(id).roles, ['wealthy'], id)
  }

  const base = setAge(createGame({ seed: 905, year: 780, roleId: 'wealthy' }), 40)
  for (const [id, season] of [
    ['wealthy-rent-collect', 'autumn'], ['wealthy-shop-ledger', 'spring'],
    ['wealthy-charity-porridge', 'winter'], ['wealthy-steward-audit', 'spring'],
    ['wealthy-clan-banquet', 'winter'], ['wealthy-official-tax-levy', 'spring'],
  ]) {
    const state = { ...structuredClone(base), world: { ...base.world, season } }
    assert.ok(eligibleEvents(state).some(item => item.event.id === id), `${id} at ${season}`)
  }

  for (const id of ['wealthy-rent-collect', 'wealthy-shop-ledger']) {
    const texts = [1, 2, 3].map(count => {
      const state = structuredClone(base)
      state.eventState.counts[id] = count
      return getEvent(id).text(state)
    })
    assert.equal(new Set(texts).size, 3, `${id} should rotate three texts`)
    assert.ok(texts.every(text => !slash.test(text)))
  }
})

test('the wealthy line carries sources, history notes and no slash in visible text', () => {
  const state = setAge(createGame({ seed: 906, year: 780, roleId: 'wealthy' }), 48)
  const noChild = structuredClone(state)
  const withChild = structuredClone(state)
  withChild.household.children = ['child']
  withChild.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60 }
  withChild.world.flags.child = true

  const scenes = storyEvents.filter(event => event.id.startsWith('story-wealthy-'))
  assert.equal(scenes.length, 12)
  for (const event of scenes) {
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${event.id} basis`)
    assert.equal(typeof event.historyNote, 'string', `${event.id} historyNote`)
    assert.ok(event.historyNote.length > 20, `${event.id} historyNote too short`)
    if (event.source) {
      assert.ok(event.source.title, `${event.id} source title`)
      assert.ok(event.source.quote, `${event.id} source quote`)
    }
    for (const sample of [noChild, withChild]) {
      for (const text of visibleStrings(event, sample)) assert.doesNotMatch(text, slash, event.id)
    }
  }

  assert.match(getEvent('story-wealthy-adult').source.title, /唐六典/)
  assert.match(getEvent('story-wealthy-crisis').source.title, /唐会要/)
  assert.match(getEvent('story-wealthy-split').source.quote, /别籍、异财者，徒三年/)

  for (const event of roleEvents.filter(item => item.id.startsWith('wealthy-'))) {
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${event.id} basis`)
    assert.equal(typeof event.historyNote, 'string', `${event.id} historyNote`)
    if (event.source) assert.ok(event.source.title && event.source.quote, `${event.id} source`)
    for (const text of visibleStrings(event, noChild)) assert.doesNotMatch(text, slash, event.id)
  }
})

test('every wealthy story scene is at least 100 characters', () => {
  const noChild = setAge(createGame({ seed: 907, year: 780, roleId: 'wealthy' }), 48)
  const withChild = structuredClone(noChild)
  withChild.household.children = ['child']
  withChild.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60 }
  withChild.world.flags.child = true

  for (const event of storyEvents.filter(item => item.id.startsWith('story-wealthy-'))) {
    for (const state of [noChild, withChild]) {
      const text = resolveEvent(event, state).text
      assert.ok(Array.from(text).length >= 100, `${event.id} has ${Array.from(text).length} characters`)
    }
  }
})

test('the wealthy closing life text stays between 90 and 160 characters', () => {
  for (const child of [false, true]) {
    let state = walkToOld(child)
    state = step(state, 'story-wealthy-old', child ? 'to-child' : 'to-kin')
    const ending = deadEnding(state)
    assert.ok(Array.from(ending.text).length >= 90, `${child ? 'child' : 'no child'} too short`)
    assert.ok(Array.from(ending.text).length <= 160, `${child ? 'child' : 'no child'} too long`)
    assert.doesNotMatch(ending.text, slash)
    assert.doesNotMatch(ending.text, /\//)
    const legacy = ending.facts.find(([key]) => key === '传下')[1]
    assert.doesNotMatch(legacy, slash)
    assert.match(legacy, child ? /孩子/ : /族中/)
  }
})

test('wealthy ending hooks answer child and no-child states without slash', () => {
  const profile = roleProfile('wealthy')
  const state = setAge(createGame({ seed: 908, year: 780, roleId: 'wealthy' }), 68)
  state.world.flags['wealthy-adult-trade'] = true

  const noChild = structuredClone(state)
  const withChild = structuredClone(state)
  withChild.household.children = ['child']
  withChild.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60 }
  withChild.world.flags['wealthy-story-given-child'] = true

  for (const sample of [noChild, withChild]) {
    for (const value of [
      profile.ending.mainLineFor(sample),
      profile.ending.legacy(sample),
      profile.ending.originFor(sample, { birthPlace: '关中', birthLabel: '田庄富室', place: '关中', moved: false }),
      profile.ending.originFor(sample, { birthPlace: '关中', birthLabel: '田庄富室', place: '长安', moved: true }),
      ...profile.ending.tradeFacts(sample).flat(),
      ...profile.ending.extraFacts(sample).flat(),
    ]) {
      assert.equal(typeof value, 'string')
      assert.doesNotMatch(value, slash)
    }
  }

  assert.match(profile.ending.legacy(noChild), /族中/)
  assert.match(profile.ending.legacy(withChild), /孩子/)
  assert.ok(profile.ending.extraFacts(noChild).some(([key, value]) => key === '家业' && /没有子女/.test(value)))
  assert.ok(profile.ending.extraFacts(withChild).some(([key, value]) => key === '家业' && /孩子/.test(value)))
})

test('a full wealthy life can reach old age and an in-range closing', () => {
  for (const seed of [1, 2]) {
    let state = createGame({ seed, year: 739, roleId: 'wealthy', story: 'wealthy', survival: true })
    let guard = 0
    while (state.character.alive && state.character.age < MAX_AGE && guard < 30000) {
      state = openNextEvent(state)
      if (state.pending) {
        const event = getEvent(state.pending.eventId)
        const options = availableOptions(event, state)
        assert.ok(options.length, `${event.id} has no available option`)
        state = choose(state, event.id, options[0].id)
      } else {
        state = advanceToNextEvent(state, undefined, MAX_AGE)
      }
      guard += 1
    }
    assert.equal(state.character.alive, false, `seed ${seed} did not die`)
    assert.ok(state.character.age >= 60, `seed ${seed} ended at ${state.character.age}`)
    assert.equal(state.story.done, true, `seed ${seed} did not finish the wealthy line`)
    const ending = lifeEnding(state)
    const length = Array.from(ending.text).length
    assert.ok(length >= 90 && length <= 160, `seed ${seed} closing has ${length} characters`)
    assert.doesNotMatch(ending.text, slash)
  }
})

test('all three wealthy three-act causal mini-arcs schedule and resolve cleanly without anachronisms', () => {
  const banned = /算盘|银子|八股|知府|知县|衙役/
  const arcs = [
    ['wealthy-arc-caravan-1', 'heavy', 'wealthy-arc-caravan-2', 'appeal-market', 'wealthy-arc-caravan-3', 'settle-profit', 'wealthy-arc-caravan-settled'],
    ['wealthy-arc-tenant-1', 'cut-rent', 'wealthy-arc-tenant-2', 'vouch-tenants', 'wealthy-arc-tenant-3', 'reward-loyal', 'wealthy-arc-tenant-rewarded'],
    ['wealthy-arc-levy-1', 'accept-extra', 'wealthy-arc-levy-2', 'submit-ledger', 'wealthy-arc-levy-3', 'keep-clean', 'wealthy-arc-levy-clean'],
  ]

  const base = setAge(createGame({ seed: 910, year: 760, roleId: 'wealthy' }), 35)
  const randomPool = new Set(eligibleEvents(base).map(item => item.event.id))

  for (const [id1, opt1, id2, opt2, id3, opt3, flag3] of arcs) {
    assert.ok(randomPool.has(id1), `${id1} should be eligible in random pool`)
    assert.ok(!randomPool.has(id2), `${id2} must not leak into random pool`)
    assert.ok(!randomPool.has(id3), `${id3} must not leak into random pool`)

    for (const id of [id1, id2, id3]) {
      const event = getEvent(id)
      assert.ok(event, `missing ${id}`)
      assert.deepEqual(event.roles, ['wealthy'], `${id} roles`)
      for (const text of visibleStrings(event, base)) {
        assert.doesNotMatch(text, slash, `${id} has slash`)
        assert.doesNotMatch(text, banned, `${id} has banned anachronism`)
      }
    }

    let state = step(structuredClone(base), id1, opt1)
    assert.ok(state.scheduled.some(item => item.eventId === id2), `${id1} should schedule ${id2}`)
    state = step(state, id2, opt2)
    assert.ok(state.scheduled.some(item => item.eventId === id3), `${id2} should schedule ${id3}`)
    state = step(state, id3, opt3)
    assert.equal(state.world.flags[flag3], true, `${id3} should set ${flag3}`)
  }

  for (const event of storyEvents.filter(item => item.id.startsWith('story-wealthy-'))) {
    for (const text of visibleStrings(event, base)) {
      assert.doesNotMatch(text, banned, `${event.id} has banned anachronism`)
    }
  }
})
