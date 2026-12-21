import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, eligibleEvents, openNextEvent, pickEvent } from '../game/engine.js'
import { availableOptions, resolveEvent } from '../game/events.js'
import { eventsById, getEvent, roleProfile, roleProfiles, roleTracks, storyEvents } from '../game/content/index.js'
import { roleEvents } from '../game/content/events/roles/index.js'
import { effectiveClassTags } from '../game/class-tags.js'
import { lawAction, officePromotionCapability } from '../game/law.js'
import { lifeEnding } from '../game/ending.js'
import { MAX_AGE, setAge } from '../game/model.js'

const slash = /[\/／]/
const bannedWords = /算盘|银子|八股|知府|知县|衙役|棉布|棉花|玉米|辣椒/
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

function storyGame(seed = 1101, year = 739) {
  return createGame({ seed, year, roleId: 'clerk', story: 'clerk' })
}

function walkToOld({ child = false, year = 739, humiliationOption = 'stay-county' } = {}) {
  let state = openNextEvent(storyGame(1102, year))
  assert.equal(state.pending.eventId, 'story-clerk-birth')
  state = step(state, 'story-clerk-birth', 'register-home')

  state = setAge(state, 7)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-clerk-child')
  state = step(state, 'story-clerk-child', 'calligraphy')

  state = setAge(state, 17)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-clerk-teen')
  state = step(state, 'story-clerk-teen', 'household-bureau')

  state = setAge(state, 26)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-clerk-adult')
  state = step(state, 'story-clerk-adult', 'upright')

  state = setAge(state, 38)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-clerk-humiliation')
  state = step(state, 'story-clerk-humiliation', humiliationOption)

  state = setAge(state, 50)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-clerk-crisis')
  state = step(state, 'story-clerk-crisis', 'expose')

  state = setAge(state, 62)
  if (child) {
    state.household.children = ['child']
    state.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60, birthYear: state.clock.year - 20 }
    state.world.flags.child = true
  }
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-clerk-old')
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

test('clerk profile starts with proper seal, household, objects and economy', () => {
  const profile = roleProfile('clerk')
  assert.ok(profile)
  assert.equal(profile.startable, true)
  assert.equal(profile.seal, '吏')
  assert.equal(profile.label, '流外胥吏')
  assert.equal(profile.storyStart, 'story-clerk-birth')
  assert.equal(profile.adultStoryStart, 'story-clerk-teen')
  assert.equal(profile.storyLine, 'clerk')
  assert.equal(profile.initial.grade, 5)

  const state = createGame({ seed: 1103, year: 739, roleId: 'clerk' })
  assert.equal(state.household.grade, 5)
  assert.equal(state.household.legalStatus, '良人')
  assert.deepEqual(state.household.resources, { money: 6, food: 6, seed: 0, debt: 0 })
  assert.equal(state.character.stats.learning, 34)
  assert.equal(state.character.stats.craft, 18)
  assert.equal(state.character.stats.ties, 52)
  assert.equal(state.character.stats.intellect, 48)
  assert.equal(state.character.reputation, 32)
  assert.equal(state.people['senior-clerk'].name, '陈典吏')
  for (const id of ['brush-box', 'register-copy', 'home']) assert.ok(state.objects[id], id)
  assert.ok(!slash.test(profile.description))
  assert.ok(!bannedWords.test(profile.description))
})

test('all 7 clerk beats are playable and connected with child and no-child old-age handover', () => {
  let noChildState = walkToOld({ child: false })
  const noChildOpts = availableOptions(getEvent('story-clerk-old'), noChildState).map(o => o.id)
  assert.ok(noChildOpts.includes('legacy-kin'))
  assert.ok(!noChildOpts.includes('legacy-child'))
  noChildState = step(noChildState, 'story-clerk-old', 'legacy-kin')
  assert.equal(noChildState.story.done, true)
  assert.equal(noChildState.story.scene, null)
  assert.equal(noChildState.story.history.length, 7)
  assert.deepEqual(noChildState.story.history.map(e => e.scene), [
    'story-clerk-birth', 'story-clerk-child', 'story-clerk-teen', 'story-clerk-adult',
    'story-clerk-humiliation', 'story-clerk-crisis', 'story-clerk-old',
  ])
  const noChildEnding = deadEnding(noChildState)
  assert.ok(Array.from(noChildEnding.text).length >= 90 && Array.from(noChildEnding.text).length <= 160)
  assert.doesNotMatch(noChildEnding.text, slash)
  assert.doesNotMatch(noChildEnding.text, bannedWords)

  let childState = walkToOld({ child: true })
  const childOpts = availableOptions(getEvent('story-clerk-old'), childState).map(o => o.id)
  assert.ok(childOpts.includes('legacy-child'))
  assert.ok(!childOpts.includes('legacy-kin'))
  childState = step(childState, 'story-clerk-old', 'legacy-child')
  const childEnding = deadEnding(childState)
  assert.ok(Array.from(childEnding.text).length >= 90 && Array.from(childEnding.text).length <= 160)
  assert.match(childEnding.text, /孩子/)
  assert.doesNotMatch(childEnding.text, slash)
  assert.doesNotMatch(childEnding.text, bannedWords)
})

test('law.js office-promotion enforces 697 Shengong and 779 Dali bans for clerk and clerk-origin officials', () => {
  const pre697 = createGame({ seed: 1104, year: 650, roleId: 'clerk' })
  assert.equal(officePromotionCapability(pre697, 'capital-pure').result, 'allowed')
  assert.equal(officePromotionCapability(pre697, 'magistrate').result, 'allowed')

  const mid = createGame({ seed: 1104, year: 713, roleId: 'clerk' })
  assert.equal(officePromotionCapability(mid, 'capital-pure').result, 'prohibited')
  assert.match(officePromotionCapability(mid, 'capital-pure').reason, /神功/)
  assert.equal(officePromotionCapability(mid, 'magistrate').result, 'allowed')
  assert.equal(officePromotionCapability(mid, 'deputy').result, 'allowed')

  const post779 = createGame({ seed: 1104, year: 780, roleId: 'clerk' })
  assert.equal(officePromotionCapability(post779, 'capital-pure').result, 'prohibited')
  assert.equal(officePromotionCapability(post779, 'magistrate').result, 'prohibited')
  assert.equal(officePromotionCapability(post779, '刺史').result, 'prohibited')
  assert.equal(officePromotionCapability(post779, '录事参军').result, 'prohibited')
  assert.match(officePromotionCapability(post779, '县令').reason, /大历十四年/)
  assert.equal(officePromotionCapability(post779, '县尉').result, 'allowed')

  // Switching to official preserves originRole='clerk', so 779 ban still applies!
  const promoted = structuredClone(post779)
  promoted.character.role = 'official'
  promoted.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 2, evaluations: 1 }
  assert.equal(lawAction(promoted, 'office-promotion', { target: '县令' }).result, 'prohibited')

  // Non-clerk gentry is unaffected by clerk-only 697/779 bans.
  const gentry = createGame({ seed: 1104, year: 780, roleId: 'gentry' })
  assert.equal(officePromotionCapability(gentry, 'capital-pure').result, 'allowed')
  assert.equal(officePromotionCapability(gentry, 'magistrate').result, 'allowed')
})

test('class-tags derives origin:clerk, status:clerk and path:clerk-to-official orthogonally', () => {
  const clerk = setAge(createGame({ seed: 1105, year: 780, roleId: 'clerk' }), 28)
  const tags = effectiveClassTags(clerk)
  assert.ok(tags.includes('origin:clerk'))
  assert.ok(tags.includes('status:clerk'))
  assert.ok(tags.includes('household:commoner'))
  assert.ok(!tags.includes('household:exempt-corvee'))
  assert.ok(!tags.includes('path:clerk-to-official'))

  clerk.character.role = 'official'
  clerk.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1 }
  const promotedTags = effectiveClassTags(clerk)
  assert.ok(promotedTags.includes('origin:clerk'))
  assert.ok(!promotedTags.includes('status:clerk'))
  assert.ok(promotedTags.includes('status:official'))
  assert.ok(promotedTags.includes('household:elite'))
  assert.ok(promotedTags.includes('household:exempt-corvee'))
  assert.ok(promotedTags.includes('path:clerk-to-official'))
})

test('year-gate anachronism guard across 618/650/713/755/780/815/845/880 and zero slashes or banned words', () => {
  const years = [618, 650, 713, 755, 780, 815, 845, 880]
  const clerkBeats = storyEvents.filter(e => e.id.startsWith('story-clerk-'))
  const clerkRoleEvents = roleEvents.filter(e => e.id.startsWith('clerk-'))
  assert.equal(clerkBeats.length, 7)
  assert.ok(clerkRoleEvents.length >= 10 && clerkRoleEvents.length <= 12, `got ${clerkRoleEvents.length}`)

  for (const year of years) {
    const state = setAge(createGame({ seed: 1106, year, roleId: 'clerk' }), 38)
    const pool = new Set(eligibleEvents(state).map(item => item.event.id))

    if (year < 697) assert.ok(!pool.has('clerk-shengong-limit-697'), `${year} should gate 697 Shengong`)
    if (year < 758) assert.ok(!pool.has('clerk-salt-smuggle-case'), `${year} should gate 758 salt monopoly`)
    if (year < 779) assert.ok(!pool.has('clerk-dali-ban-779'), `${year} should gate 779 Dali ban`)
    if (year < 780) assert.ok(!pool.has('clerk-two-tax-ledger'), `${year} should gate 780 two-tax`)

    if (year >= 697) assert.ok(pool.has('clerk-shengong-limit-697'), `${year} should allow 697 Shengong`)
    if (year >= 758) assert.ok(pool.has('clerk-salt-smuggle-case'), `${year} should allow 758 salt`)
    if (year >= 779) assert.ok(pool.has('clerk-dali-ban-779'), `${year} should allow 779 Dali`)
    if (year >= 780) assert.ok(pool.has('clerk-two-tax-ledger'), `${year} should allow 780 two-tax`)

    // Check humiliation beat text respects 697 / 711 / 779 year gates
    const humView = resolveEvent(getEvent('story-clerk-humiliation'), state)
    const humAll = [humView.text, ...humView.options.flatMap(o => [o.title, o.outcome])].join('')
    if (year < 697) assert.doesNotMatch(humAll, /神功/)
    if (year < 711) assert.doesNotMatch(humAll, /藩镇|节度使/)
    if (year < 779) assert.doesNotMatch(humAll, /大历/)

    for (const evt of [...clerkBeats, ...clerkRoleEvents]) {
      for (const str of visibleStrings(evt, state)) {
        assert.doesNotMatch(str, slash, `${evt.id}@${year} slash: ${str}`)
        assert.doesNotMatch(str, bannedWords, `${evt.id}@${year} banned word: ${str}`)
      }
    }
  }

  // Length, basis, source, historyNote and 3-text rotation checks
  const sample = setAge(createGame({ seed: 1107, year: 785, roleId: 'clerk' }), 38)
  for (const evt of clerkBeats) {
    assert.ok(['historical', 'inference', 'fiction'].includes(evt.basis), evt.id)
    assert.ok(typeof evt.historyNote === 'string' && evt.historyNote.length > 20, evt.id)
    const len = Array.from(resolveEvent(evt, sample).text).length
    assert.ok(len >= 100, `${evt.id} text only ${len} chars`)
  }
  for (const evt of clerkRoleEvents) {
    assert.ok(['historical', 'inference', 'fiction'].includes(evt.basis), evt.id)
    assert.ok(typeof evt.historyNote === 'string' && evt.historyNote.length > 20, evt.id)
    assert.ok(evt.source?.title && evt.source?.quote, `${evt.id} missing source`)
    const len = Array.from(resolveEvent(evt, sample).text).length
    assert.ok(len >= 90 && len <= 150, `${evt.id} text length ${len} outside 90-150`)
  }
  for (const id of ['clerk-shoushi-audit', 'clerk-pass-issuance', 'clerk-granary-check']) {
    const texts = [1, 2, 3].map(count => {
      const s = structuredClone(sample)
      s.eventState.counts[id] = count
      return getEvent(id).text(s)
    })
    assert.equal(new Set(texts).size, 3, `${id} should rotate 3 distinct texts`)
  }
})

test('strict track isolation: zero clerk leakage into other roles and clerk->official freezes clerk daily track', () => {
  for (const otherRole of Object.keys(roleProfiles).filter(r => r !== 'clerk')) {
    const state = setAge(createGame({ seed: 1108, year: 785, roleId: otherRole }), 38)
    if (otherRole === 'official') {
      state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1 }
    }
    const pool = eligibleEvents(state).map(item => item.event.id)
    const leaked = pool.filter(id => id.startsWith('clerk-'))
    assert.deepEqual(leaked, [], `${otherRole} leaked clerk events: ${leaked.join(', ')}`)
  }

  // Transition via story-clerk-humiliation enter-official
  let state = openNextEvent(storyGame(1109, 750))
  state = step(state, 'story-clerk-birth', 'register-home')
  state = setAge(state, 7)
  state = step(openNextEvent(state), 'story-clerk-child', 'calligraphy')
  state = setAge(state, 17)
  state = step(openNextEvent(state), 'story-clerk-teen', 'household-bureau')
  state = setAge(state, 26)
  state = step(openNextEvent(state), 'story-clerk-adult', 'upright')
  state = setAge(state, 38)
  state = step(openNextEvent(state), 'story-clerk-humiliation', 'enter-official')

  assert.equal(state.character.role, 'official')
  assert.equal(state.character.originRole, 'clerk')
  assert.ok(effectiveClassTags(state).includes('path:clerk-to-official'))

  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    state.world.season = season
    state.clock.season = season
    const pool = eligibleEvents(state).map(item => item.event.id)
    const leaked = pool.filter(id => id.startsWith('clerk-'))
    assert.deepEqual(leaked, [], `clerk->official leaked clerk events in ${season}: ${leaked.join(', ')}`)
    const picked = pickEvent(state)
    assert.ok(!picked?.id?.startsWith('clerk-'), `clerk->official picked clerk event ${picked?.id}`)
  }

  // Verify track registry explicitly owns all clerk events
  const track = roleTracks.clerk
  assert.equal(track.id, 'clerk')
  assert.equal(track.beats.length, 7)
  assert.ok(track.nodes.length + track.daily.length >= 10)
})

test('full survival clerk life reaches old age with valid 90-160 char ending', () => {
  for (const [seed, startYear] of [[1, 739], [2, 760]]) {
    let state = createGame({ seed, year: startYear, roleId: 'clerk', story: 'clerk', survival: true })
    let guard = 0
    while (state.character.alive && state.character.age < MAX_AGE && guard < 30000) {
      state = openNextEvent(state)
      if (state.pending) {
        const event = getEvent(state.pending.eventId)
        const options = availableOptions(event, state)
        assert.ok(options.length, `${event.id} has no available option`)
        // Pick stay-county on humiliation for seed 1 to test full clerk life, enter-official for seed 2
        const chosen = event.id === 'story-clerk-humiliation'
          ? options.find(o => o.id === (seed === 1 ? 'stay-county' : 'enter-official')) ?? options[0]
          : options[0]
        state = choose(state, event.id, chosen.id)
      } else {
        state = advanceToNextEvent(state, undefined, MAX_AGE)
      }
      guard += 1
    }
    assert.equal(state.character.alive, false, `seed ${seed} did not die`)
    assert.ok(state.character.age >= 55, `seed ${seed} ended early at ${state.character.age}`)
    const ending = lifeEnding(state)
    const length = Array.from(ending.text).length
    assert.ok(length >= 90 && length <= 160, `seed ${seed} ending has ${length} chars: ${ending.text}`)
    assert.doesNotMatch(ending.text, slash)
    assert.doesNotMatch(ending.text, bannedWords)
  }
})
