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

function storyGame(seed = 911) {
  return createGame({ seed, year: 739, roleId: 'gentry', story: 'gentry' })
}

function withChild(state) {
  state.household.children = ['child']
  state.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60, birthYear: state.clock.year - 20 }
  state.world.flags.child = true
  return state
}

function walkToOld(child = false) {
  let state = openNextEvent(storyGame(912))
  assert.equal(state.pending.eventId, 'story-gentry-birth')
  state = step(state, 'story-gentry-birth', 'remember')

  state = setAge(state, 6)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-child')
  state = step(state, 'story-gentry-child', 'classics')

  state = setAge(state, 13)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-teen')
  state = step(state, 'story-gentry-teen', 'academy')

  state = setAge(state, 19)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-xingjuan-night')
  state = step(state, 'story-gentry-xingjuan-night', 'poem-patron')

  state = setAge(state, 24)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-adult')
  state = step(state, 'story-gentry-adult', 'exam')

  state = setAge(state, 27)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-first-case')
  state = step(state, 'story-gentry-first-case', 'rule-by-law')

  state = setAge(state, 32)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-eval-storm')
  state = step(state, 'story-gentry-eval-storm', 'trim-softly')

  state = setAge(state, 36)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-crisis')
  state = step(state, 'story-gentry-crisis', 'external')

  state = setAge(state, 43)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-exile-post')
  state = step(state, 'story-gentry-exile-post', 'ally-gentry')

  state = setAge(state, 48)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-mourning')
  state = step(state, 'story-gentry-mourning', 'observe')

  state = setAge(state, 55)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-recall-court')
  state = step(state, 'story-gentry-recall-court', 'quiet-help')

  state = setAge(state, 60)
  if (child) withChild(state)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-gentry-old')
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

test('gentry starts with its own mansion, study, appointment paper and family tutor', () => {
  const profile = roleProfile('gentry')
  assert.ok(profile)
  assert.equal(profile.startable, true)
  assert.equal(profile.seal, '宦')
  assert.equal(profile.label, '官宦')
  assert.deepEqual(profile.tags, ['gentry', 'scholar'])
  assert.equal(profile.storyStart, 'story-gentry-birth')
  assert.equal(profile.adultStoryStart, 'story-gentry-teen')
  assert.equal(profile.storyLine, 'gentry')
  assert.equal(profile.initial.grade, 2)

  const state = createGame({ seed: 913, year: 739, roleId: 'gentry' })
  assert.equal(state.household.grade, 2)
  assert.deepEqual(state.household.resources, { money: 35, food: 18, seed: 0, debt: 0 })
  assert.equal(state.character.stats.learning, 52)
  assert.equal(state.character.stats.intellect, 50)
  assert.equal(state.character.reputation, 55)
  assert.equal(state.people.father.role, 'official-father')
  assert.equal(state.people.mother.role, 'lady')
  assert.equal(state.people.tutor.name, '馆师')
  assert.ok(state.household.members.includes('tutor'))
  for (const id of ['mansion', 'study-room', 'gaoshen', 'home']) assert.ok(state.objects[id], id)
  assert.deepEqual(profile.annualIncome, { food: 16, money: 24 })
  assert.equal(profile.annualNeed, 4)
  assert.equal(profile.taxExtra, 5)
  for (const id of ['common-market-day', 'common-rain']) assert.ok(!profile.dailyEvents.includes(id), id)
  assert.ok(!slash.test(profile.description))
})

test('the twelve gentry scenes run from birth to the old handover without a child', () => {
  let state = walkToOld(false)
  const options = availableOptions(getEvent('story-gentry-old'), state).map(option => option.id)
  assert.ok(options.includes('to-kin'))
  assert.ok(!options.includes('to-child'))

  state = step(state, 'story-gentry-old', 'to-kin')
  assert.equal(state.story.done, true)
  assert.equal(state.story.scene, null)
  assert.equal(state.world.flags['gentry-story-given-kin'], true)
  assert.equal(state.story.history.length, 12)
  assert.deepEqual(state.story.history.map(entry => entry.scene), [
    'story-gentry-birth', 'story-gentry-child', 'story-gentry-teen', 'story-gentry-xingjuan-night',
    'story-gentry-adult', 'story-gentry-first-case', 'story-gentry-eval-storm',
    'story-gentry-crisis', 'story-gentry-exile-post', 'story-gentry-mourning',
    'story-gentry-recall-court', 'story-gentry-old',
  ])

  const ending = deadEnding(state)
  assert.equal(ending.facts.find(([key]) => key === '子女')[1], '无')
  assert.match(ending.text, /族中/)
  assert.doesNotMatch(ending.text, slash)
})

test('the gentry old-age handover separates a child from a clan heir', () => {
  let state = walkToOld(true)
  const options = availableOptions(getEvent('story-gentry-old'), state).map(option => option.id)
  assert.ok(options.includes('to-child'))
  assert.ok(!options.includes('to-kin'))

  state = step(state, 'story-gentry-old', 'to-child')
  assert.equal(state.story.done, true)
  assert.equal(state.world.flags['gentry-story-given-child'], true)
  assert.equal(state.world.flags['gentry-story-given-kin'], undefined)
  const ending = deadEnding(state)
  assert.equal(ending.facts.find(([key]) => key === '子女')[1], '1 个')
  assert.match(ending.text, /交到孩子手里/)
  assert.doesNotMatch(ending.text, slash)
})

test('a 16-year-old gentry start enters the teen scene and not the random pool', () => {
  const state = createGame({ seed: 914, year: 755, roleId: 'gentry', story: 'gentry' })
  state.story.scene = roleProfile('gentry').adultStoryStart
  const opened = openNextEvent(setAge(state, 16))
  assert.equal(opened.pending.eventId, 'story-gentry-teen')
  assert.equal(opened.story.line, 'gentry')

  const next = step(opened, 'story-gentry-teen', 'exam')
  assert.equal(next.story.scene, 'story-gentry-xingjuan-night')
  assert.equal(next.world.flags['gentry-teen-exam'], true)
})

test('all six gentry daily scenes fire and the first two rotate three texts', () => {
  const profile = roleProfile('gentry')
  const ids = [
    'gentry-literary-gathering', 'gentry-court-memorial', 'gentry-selection-review',
    'gentry-patron-visit', 'gentry-estate-stipend', 'gentry-faction-rumor',
  ]
  const limits = {
    'gentry-literary-gathering': 5, 'gentry-court-memorial': 4, 'gentry-selection-review': 3,
    'gentry-patron-visit': 3, 'gentry-estate-stipend': 3, 'gentry-faction-rumor': 3,
  }
  for (const id of ids) {
    assert.ok(profile.dailyEvents.includes(id), id)
    assert.ok(roleEvents.some(event => event.id === id), id)
    assert.equal(eventsById.get(id).maxPerLife, limits[id], id)
    assert.deepEqual(eventsById.get(id).roles, ['gentry'], id)
  }

  const base = setAge(createGame({ seed: 915, year: 780, roleId: 'gentry' }), 40)
  for (const id of ids) {
    assert.ok(eligibleEvents(base).some(item => item.event.id === id), id)
  }

  for (const id of ['gentry-literary-gathering', 'gentry-court-memorial']) {
    const texts = [1, 2, 3].map(count => {
      const state = structuredClone(base)
      state.eventState.counts[id] = count
      return getEvent(id).text(state)
    })
    assert.equal(new Set(texts).size, 3, `${id} should rotate three texts`)
    assert.ok(texts.every(text => !slash.test(text)))
  }
})

test('the gentry line carries sources, history notes and no slash in visible text', () => {
  const state = setAge(createGame({ seed: 916, year: 780, roleId: 'gentry' }), 48)
  const noChild = structuredClone(state)
  const withAChild = withChild(structuredClone(state))

  const scenes = storyEvents.filter(event => event.id.startsWith('story-gentry-'))
  assert.equal(scenes.length, 12)
  for (const event of scenes) {
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${event.id} basis`)
    assert.equal(typeof event.historyNote, 'string', `${event.id} historyNote`)
    assert.ok(event.historyNote.length > 20, `${event.id} historyNote too short`)
    assert.ok(event.source?.title, `${event.id} source title`)
    assert.ok(event.source?.quote, `${event.id} source quote`)
    for (const sample of [noChild, withAChild]) {
      for (const text of visibleStrings(event, sample)) assert.doesNotMatch(text, slash, event.id)
    }
  }

  assert.match(getEvent('story-gentry-adult').source.title, /唐六典/)
  assert.match(getEvent('story-gentry-crisis').source.title, /唐六典/)
  assert.match(getEvent('story-gentry-mourning').source.quote, /二十七月/)
  assert.match(getEvent('story-gentry-old').source.title, /唐会要/)

  assert.match(getEvent('gentry-selection-review').source.title, /唐六典/)
  assert.match(getEvent('gentry-selection-review').source.quote, /三铨/)

  for (const event of roleEvents.filter(item => item.id.startsWith('gentry-'))) {
    assert.ok(['historical', 'inference', 'fiction'].includes(event.basis), `${event.id} basis`)
    assert.equal(typeof event.historyNote, 'string', `${event.id} historyNote`)
    assert.ok(event.source?.title && event.source?.quote, `${event.id} source`)
    for (const text of visibleStrings(event, noChild)) assert.doesNotMatch(text, slash, event.id)
  }
})

test('every gentry story scene is at least 100 characters', () => {
  const noChild = setAge(createGame({ seed: 917, year: 780, roleId: 'gentry' }), 48)
  const withAChild = withChild(structuredClone(noChild))
  const orphan = structuredClone(noChild)
  orphan.people.father = { ...orphan.people.father, dead: true, deathYear: 800 }
  orphan.people.mother = { ...orphan.people.mother, dead: true, deathYear: 803 }

  for (const event of storyEvents.filter(item => item.id.startsWith('story-gentry-'))) {
    for (const state of [noChild, withAChild, orphan]) {
      const text = resolveEvent(event, state).text
      assert.ok(Array.from(text).length >= 100, `${event.id} has ${Array.from(text).length} characters`)
      assert.doesNotMatch(text, slash, event.id)
    }
  }
})

test('the gentry closing life text stays between 90 and 160 characters', () => {
  for (const child of [false, true]) {
    let state = walkToOld(child)
    state = step(state, 'story-gentry-old', child ? 'to-child' : 'to-kin')
    const ending = deadEnding(state)
    assert.ok(Array.from(ending.text).length >= 90, `${child ? 'child' : 'no child'} too short`)
    assert.ok(Array.from(ending.text).length <= 160, `${child ? 'child' : 'no child'} too long`)
    assert.doesNotMatch(ending.text, slash)
    const legacy = ending.facts.find(([key]) => key === '传下')[1]
    assert.doesNotMatch(legacy, slash)
    assert.match(legacy, child ? /孩子/ : /族中/)
  }
})

test('gentry ending hooks answer child and no-child states without slash', () => {
  const profile = roleProfile('gentry')
  const state = setAge(createGame({ seed: 918, year: 780, roleId: 'gentry' }), 68)
  state.world.flags['gentry-adult-hereditary'] = true
  state.character.office = { ...state.character.office, status: 'retired', title: '县尉', rank: '从九品下', grade: 9 }

  const noChild = structuredClone(state)
  const withAChild = withChild(structuredClone(state))
  withAChild.world.flags['gentry-story-given-child'] = true

  for (const sample of [noChild, withAChild]) {
    for (const value of [
      profile.ending.mainLineFor(sample),
      profile.ending.legacy(sample),
      profile.ending.originFor(sample, { birthPlace: '关中', birthLabel: '官宦人家', place: '关中', moved: false }),
      profile.ending.originFor(sample, { birthPlace: '关中', birthLabel: '官宦人家', place: '长安', moved: true }),
      ...profile.ending.tradeFacts(sample).flat(),
      ...profile.ending.extraFacts(sample).flat(),
    ]) {
      assert.equal(typeof value, 'string')
      assert.doesNotMatch(value, slash)
    }
  }

  assert.match(profile.ending.legacy(noChild), /族中/)
  assert.match(profile.ending.legacy(withAChild), /孩子/)
  assert.ok(profile.ending.extraFacts(noChild).some(([key, value]) => key === '家业' && /没有子女/.test(value)))
  assert.ok(profile.ending.extraFacts(withAChild).some(([key, value]) => key === '家业' && /孩子/.test(value)))
})

test('the mourning scene handles living parents and parents already dead', () => {
  let living = setAge(createGame({ seed: 919, year: 739, roleId: 'gentry', story: 'gentry' }), 48)
  living.story.scene = 'story-gentry-mourning'
  living = openNextEvent(living)
  assert.equal(living.pending.eventId, 'story-gentry-mourning')
  assert.match(resolveEvent(getEvent('story-gentry-mourning'), living).text, /父亲的身体/)
  living = step(living, 'story-gentry-mourning', 'observe')
  assert.equal(living.world.flags['gentry-mourning-new'], true)
  assert.equal(living.world.flags['gentry-mourning-observed'], true)
  assert.equal(living.world.flags['mourning-count'], 1)
  assert.ok(['father', 'mother'].some(id => living.people[id].dead === true))
  assert.equal(living.story.scene, 'story-gentry-recall-court')

  let motherOnly = setAge(createGame({ seed: 921, year: 739, roleId: 'gentry', story: 'gentry' }), 48)
  motherOnly.people.father = { ...motherOnly.people.father, dead: true, deathYear: 800 }
  motherOnly.household.members = ['player', 'mother', 'tutor']
  motherOnly.story.scene = 'story-gentry-mourning'
  motherOnly = openNextEvent(motherOnly)
  assert.equal(motherOnly.pending.eventId, 'story-gentry-mourning')
  const motherText = resolveEvent(getEvent('story-gentry-mourning'), motherOnly).text
  assert.match(motherText, /母亲的身体/)
  assert.doesNotMatch(motherText, /父亲的身体/)

  let orphan = setAge(createGame({ seed: 920, year: 739, roleId: 'gentry', story: 'gentry' }), 48)
  orphan.people.father = { ...orphan.people.father, dead: true, deathYear: 800 }
  orphan.people.mother = { ...orphan.people.mother, dead: true, deathYear: 803 }
  orphan.household.members = ['player']
  orphan.story.scene = 'story-gentry-mourning'
  orphan = openNextEvent(orphan)
  assert.equal(orphan.pending.eventId, 'story-gentry-mourning')
  const text = resolveEvent(getEvent('story-gentry-mourning'), orphan).text
  assert.match(text, /父母都已/)
  assert.doesNotMatch(text, /父亲的身体/)
  assert.equal(availableOptions(getEvent('story-gentry-mourning'), orphan).length, 3)

  orphan = step(orphan, 'story-gentry-mourning', 'observe')
  assert.equal(orphan.world.flags['gentry-mourning-new'], undefined)
  assert.equal(orphan.world.flags['gentry-mourning-old-grief'], true)
  assert.equal(orphan.world.flags['gentry-mourning-observed'], true)
  assert.match(orphan.story.history.at(-1).outcome, /旧丧已过/)
  assert.equal(orphan.story.scene, 'story-gentry-recall-court')
})

test('a full gentry life can reach old age and an in-range closing', () => {
  for (const seed of [1, 2]) {
    let state = createGame({ seed, year: 739, roleId: 'gentry', story: 'gentry', survival: true })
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
    assert.equal(state.story.done, true, `seed ${seed} did not finish the gentry line`)
    const ending = lifeEnding(state)
    const length = Array.from(ending.text).length
    assert.ok(length >= 90 && length <= 160, `seed ${seed} closing has ${length} characters`)
    assert.doesNotMatch(ending.text, slash)
  }
})

test('all three gentry three-act causal mini-arcs schedule and resolve cleanly without anachronisms', () => {
  const banned = /算盘|银子|八股|知府|知县|衙役/
  const arcs = [
    ['gentry-arc-exam-1', 'recommend-openly', 'gentry-arc-exam-2', 'defend-openly', 'gentry-arc-exam-3', 'welcome-disciple', 'gentry-arc-exam-cleared'],
    ['gentry-arc-granary-1', 'seal-and-report', 'gentry-arc-granary-2', 'refuse-bribe', 'gentry-arc-granary-3', 'recover-fame', 'gentry-arc-granary-recovered'],
    ['gentry-arc-clan-1', 'grant-yin', 'gentry-arc-clan-2', 'detain-clan', 'gentry-arc-clan-3', 'impeach-clean', 'gentry-arc-clan-impeached'],
  ]

  const base = setAge(createGame({ seed: 925, year: 760, roleId: 'gentry' }), 35)
  const randomPool = new Set(eligibleEvents(base).map(item => item.event.id))

  for (const [id1, opt1, id2, opt2, id3, opt3, flag3] of arcs) {
    assert.ok(randomPool.has(id1), `${id1} should be eligible in random pool`)
    assert.ok(!randomPool.has(id2), `${id2} must not leak into random pool`)
    assert.ok(!randomPool.has(id3), `${id3} must not leak into random pool`)

    for (const id of [id1, id2, id3]) {
      const event = getEvent(id)
      assert.ok(event, `missing ${id}`)
      assert.deepEqual(event.roles, ['gentry'], `${id} roles`)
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

  for (const event of storyEvents.filter(item => item.id.startsWith('story-gentry-'))) {
    for (const text of visibleStrings(event, base)) {
      assert.doesNotMatch(text, banned, `${event.id} has banned anachronism`)
    }
  }
})
