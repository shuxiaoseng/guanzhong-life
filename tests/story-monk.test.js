import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { events, getEvent, roleProfile, roleProfiles, roleTracks, storyEvents } from '../game/content/index.js'
import { effectiveClassTags } from '../game/class-tags.js'
import { lawAction, offenseCapability } from '../game/law.js'
import { MAX_AGE, setAge } from '../game/model.js'
import { settleYear } from '../game/survival.js'
import { lifeEnding } from '../game/ending.js'

const BANNED_WORDS = ['算盘', '银子', '白银', '八股', '知府', '知县', '衙役', '师爷', '和尚老爷', '居士林']

function step(state, eventId, optionId) {
  return choose(state, eventId, optionId)
}

const textOf = t => Array.isArray(t) ? t[0] : (typeof t === 'string' ? t : Object.values(t ?? {}).join(''))

function visibleStrings(event, state) {
  const out = [event.title]
  if (Array.isArray(event.text)) out.push(...event.text)
  else if (typeof event.text === 'string') out.push(event.text)
  else if (event.text && typeof event.text === 'object') out.push(...Object.values(event.text))
  for (const opt of availableOptions(event, state)) {
    out.push(opt.title, opt.outcome ?? '')
  }
  return out
}

test('monk profile starts with proper seal, legalStatus 僧道, household, objects and economy', () => {
  const profile = roleProfile('monk')
  assert.equal(profile.id, 'monk')
  assert.equal(profile.startable, true)
  assert.equal(profile.seal, '释')
  assert.equal(profile.label, '僧道')
  assert.equal(profile.storyStart, 'story-monk-birth')
  assert.equal(profile.adultStoryStart, 'story-monk-teen')
  assert.equal(profile.storyLine, 'monk')

  const state = createGame({ seed: 1401, year: 739, roleId: 'monk', story: 'monk' })
  assert.equal(state.household.legalStatus, '僧道')
  assert.equal(state.household.grade, 0)
  assert.ok(state.people.master)
  assert.ok(state.people.abbot)
  assert.ok(state.people['lay-patron'])
  assert.ok(state.objects.robe)
  assert.ok(state.objects['sutra-scroll'])
  assert.ok(state.objects['ordination-cert'])
  assert.ok(state.objects['temple-cell'])
})

test('all 7 monk beats are playable (lifelong clergy + laicization path)', () => {
  // Lifelong clergy path
  let state = createGame({ seed: 1402, year: 739, roleId: 'monk', story: 'monk' })
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-monk-birth')
  state = step(state, 'story-monk-birth', 'enter-buddhist')

  state = openNextEvent(setAge(state, 8))
  assert.equal(state.pending.eventId, 'story-monk-child')
  state = step(state, 'story-monk-child', 'focus-sutra')

  state = openNextEvent(setAge(state, 16))
  assert.equal(state.pending.eventId, 'story-monk-teen')
  state = step(state, 'story-monk-teen', 'exam-cert')

  state = openNextEvent(setAge(state, 25))
  assert.equal(state.pending.eventId, 'story-monk-adult')
  state = step(state, 'story-monk-adult', 'serve-weina')

  state = openNextEvent(setAge(state, 36))
  assert.equal(state.pending.eventId, 'story-monk-trial')
  state = step(state, 'story-monk-trial', 'accept-kushi')

  state = openNextEvent(setAge(state, 50))
  assert.equal(state.pending.eventId, 'story-monk-storm')
  state = step(state, 'story-monk-storm', 'hide-sutras')

  state = openNextEvent(setAge(state, 65))
  assert.equal(state.pending.eventId, 'story-monk-old')
  state = step(state, 'story-monk-old', 'pass-disciple')
  assert.equal(state.story.done, true)
  assert.equal(state.household.legalStatus, '僧道')

  // Laicization path (贾岛-style)
  let laic = createGame({ seed: 1403, year: 739, roleId: 'monk', story: 'monk' })
  laic = step(openNextEvent(laic), 'story-monk-birth', 'enter-daoist')
  laic = step(openNextEvent(setAge(laic, 8)), 'story-monk-child', 'focus-sutra')
  laic = step(openNextEvent(setAge(laic, 16)), 'story-monk-teen', 'exam-cert')
  laic = step(openNextEvent(setAge(laic, 25)), 'story-monk-adult', 'laicize-scholar')
  assert.equal(laic.household.legalStatus, '良人')
  assert.equal(laic.character.role, 'teacher')
  assert.equal(laic.world.flags['monk-laicized'], true)
  assert.equal(laic.world.flags['path:laicized-scholar'], true)
})

test('law.js enforces 道僧格 for 僧道 and restores capabilities after laicization', () => {
  const clergy = createGame({ seed: 1404, year: 750, roleId: 'monk' })
  assert.equal(lawAction(clergy, 'marriage', { with: '良人' }).result, 'prohibited')
  assert.equal(lawAction(clergy, 'exam').result, 'prohibited')
  assert.equal(lawAction(clergy, 'pass').result, 'allowed')
  assert.equal(lawAction(clergy, 'market').result, 'prohibited')
  assert.equal(lawAction(clergy, 'market').basis, 'statute')
  assert.equal(offenseCapability(clergy, 'light').result, 'temple-jurisdiction')
  assert.equal(offenseCapability(clergy, 'heavy').result, 'laicize-and-trial')

  // After laicization
  const laic = structuredClone(clergy)
  laic.household.legalStatus = '良人'
  laic.character.role = 'teacher'
  assert.equal(lawAction(laic, 'marriage', { with: '良人' }).result, 'allowed')
  assert.equal(lawAction(laic, 'exam').result, 'allowed')
  assert.equal(lawAction(laic, 'market').result, 'allowed')
  assert.equal(offenseCapability(laic, 'light').result, 'court-jurisdiction')
})

test('class-tags.js assigns clergy/exempt-corvee while clergy and path:laicized-scholar after laicization', () => {
  const state = createGame({ seed: 1405, year: 780, roleId: 'monk' })
  const tags = effectiveClassTags(state)
  assert.ok(tags.includes('origin:monk'))
  assert.ok(tags.includes('status:monk'))
  assert.ok(tags.includes('household:clergy'))
  assert.ok(tags.includes('household:exempt-corvee'))

  state.household.legalStatus = '良人'
  state.character.role = 'teacher'
  state.world.flags['monk-laicized'] = true
  state.world.flags['path:laicized-scholar'] = true
  const laicTags = effectiveClassTags(state)
  assert.ok(!laicTags.includes('household:clergy'))
  assert.ok(!laicTags.includes('household:exempt-corvee'))
  assert.ok(laicTags.includes('path:laicized-scholar'))
})

test('survival.js sets tax = 0 while 僧道 and restores tax after laicization', () => {
  const clergy = setAge(createGame({ seed: 1406, year: 750, roleId: 'monk', survival: true }), 30)
  clergy.household.resources.money = 10
  settleYear(clergy, 750)
  assert.equal(clergy.world.lastSettlement.tax, 0)

  const laic = setAge(createGame({ seed: 1406, year: 750, roleId: 'monk', survival: true }), 30)
  laic.household.legalStatus = '良人'
  laic.character.role = 'teacher'
  laic.world.flags['monk-laicized'] = true
  laic.household.resources.money = 10
  settleYear(laic, 750)
  assert.ok(laic.world.lastSettlement.tax > 0, 'laicized monk should pay normal tax')
})

test('secular marriage and childbirth public events never fire while legalStatus is 僧道', () => {
  const shielded = ['common-marriage', 'life-wedding-feast', 'common-child', 'common-second-child', 'life-birth-register']
  const state = setAge(createGame({ seed: 1407, year: 750, roleId: 'monk' }), 26)
  state.world.flags.married = true
  state.world.flags.child = true
  const pool = new Set(eligibleEvents(state).map(e => e.event.id))
  for (const id of shielded) {
    assert.ok(!pool.has(id), `secular event ${id} must not fire for 僧道`)
  }
})

test('year-gate anachronism guard, zero slashes/banned words, beat length, and 3-text rotation', () => {
  const monkBeats = storyEvents.filter(e => e.id.startsWith('story-monk-'))
  const monkRoleEvents = events.filter(e => !e.story && e.id.startsWith('monk-'))
  assert.equal(monkBeats.length, 7)
  assert.ok(monkRoleEvents.length >= 10 && monkRoleEvents.length <= 12, `got ${monkRoleEvents.length}`)

  for (const year of [618, 650, 713, 755, 780, 815, 845, 880]) {
    const state = setAge(createGame({ seed: 1408, year, roleId: 'monk' }), 35)
    const pool = new Set(eligibleEvents(state).map(e => e.event.id))
    if (year < 756) assert.ok(!pool.has('monk-sell-cert-756'), `${year} should gate 756 sell-cert`)
    if (year >= 756) assert.ok(pool.has('monk-sell-cert-756'), `${year} should allow 756 sell-cert`)

    for (const evt of [...monkBeats, ...monkRoleEvents]) {
      const joined = visibleStrings(evt, state).join('\n')
      assert.ok(!joined.includes('/'), `${evt.id} contains slash in ${year}`)
      for (const word of BANNED_WORDS) {
        assert.ok(!joined.includes(word), `${evt.id} contains banned word ${word}`)
      }
    }
  }

  const sample = setAge(createGame({ seed: 1409, year: 755, roleId: 'monk' }), 35)
  for (const evt of monkBeats) {
    assert.ok(textOf(evt.text).length >= 100, `${evt.id} text too short`)
    assert.ok(evt.basis && evt.source && evt.historyNote, `${evt.id} missing provenance`)
  }
  for (const id of ['monk-temple-estate', 'monk-sutra-copy', 'monk-charity-clinic']) {
    const evt = getEvent(id)
    assert.ok(Array.isArray(evt.text) && evt.text.length >= 3, `${id} should have 3-text rotation`)
  }
})

test('strict track isolation: zero monk leakage into other roles', () => {
  for (const otherRole of Object.keys(roleProfiles).filter(r => r !== 'monk')) {
    const state = setAge(createGame({ seed: 1410, year: 780, roleId: otherRole }), 35)
    const pool = eligibleEvents(state).map(e => e.event.id)
    const leaked = pool.filter(id => id.startsWith('monk-'))
    assert.deepEqual(leaked, [], `${otherRole} leaked monk events: ${leaked.join(', ')}`)
  }
  const track = roleTracks.monk
  assert.equal(track.id, 'monk')
  assert.equal(track.beats.length, 7)
})

test('full survival monk life reaches old age with valid 90-160 char ending', () => {
  for (const [seed, startYear] of [[1411, 739], [1412, 815]]) {
    let state = createGame({ seed, year: startYear, roleId: 'monk', story: 'monk', survival: true })
    for (let guard = 0; guard < 900 && state.character.alive; guard += 1) {
      state = openNextEvent(state)
      if (!state.pending) {
        state = advanceToNextEvent(state, undefined, MAX_AGE)
        continue
      }
      const event = getEvent(state.pending.eventId)
      const options = availableOptions(event, state)
      if (!options.length) {
        state = advanceToNextEvent(state, undefined, MAX_AGE)
        continue
      }
      // Keep lifelong clergy on adult beat for seed 1411
      const chosen = (event.id === 'story-monk-adult' && seed === 1411)
        ? (options.find(o => o.id === 'serve-weina') ?? options[0])
        : options[0]
      state = choose(state, event.id, chosen.id)
    }
    const ending = lifeEnding(state)
    assert.ok(ending.text.length >= 90 && ending.text.length <= 160, `ending length ${ending.text.length}: ${ending.text}`)
    assert.ok(!ending.text.includes('/'), `ending contains slash: ${ending.text}`)
    for (const word of BANNED_WORDS) {
      assert.ok(!ending.text.includes(word), `ending contains banned word ${word}`)
    }
  }
})
