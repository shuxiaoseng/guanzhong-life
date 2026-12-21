import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, openNextEvent } from '../game/engine.js'
import { availableOptions, resolveEvent, validateEvent } from '../game/events.js'
import { getEvent, roleProfile, storyEvents } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { setAge } from '../game/model.js'

const slash = /[\/／]/
const anachronism = /算盘|银子|八股/
const textLength = text => Array.from(text).length
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

const INTERRUPTS = [
  'story-war-755', 'story-fall-756', 'story-recovery-757',
  'story-tibetan-763', 'story-tax-780', 'story-jingyuan-783',
]

const EVENT_YEAR = {
  'story-war-755': 755,
  'story-fall-756': 756,
  'story-recovery-757': 757,
  'story-tibetan-763': 763,
  'story-tax-780': 780,
  'story-jingyuan-783': 783,
}

const ELITE = {
  wealthy: {
    scene: 'story-wealthy-adult',
    options: {
      'story-war-755': ['wealthy-donate-755', 'wealthy-hoard-755'],
      'story-fall-756': ['wealthy-fortify-756', 'wealthy-scatter-756'],
      'story-recovery-757': ['wealthy-rebuild-estate-757'],
      'story-tibetan-763': ['wealthy-shelter-tenants-763'],
      'story-tax-780': ['wealthy-tax-declare-780', 'wealthy-tax-split-780'],
      'story-jingyuan-783': ['wealthy-jingyuan-supply-783', 'wealthy-jingyuan-bribe-783'],
    },
    choice: {
      'story-war-755': ['wealthy-donate-755', 'wealthy-donate-755', '捐财助军'],
      'story-fall-756': ['wealthy-fortify-756', 'fall-fortified-756', '闭门守寨'],
      'story-recovery-757': ['wealthy-rebuild-estate-757', 'recovery-estate-rebuilt', '减租复耕'],
      'story-tibetan-763': ['wealthy-shelter-tenants-763', 'tibetan-shelter-tenants', '开庄门'],
      'story-tax-780': ['wealthy-tax-declare-780', 'wealthy-tax-declared-780', '照实报庄铺'],
      'story-jingyuan-783': ['wealthy-jingyuan-supply-783', 'jingyuan-supply-783', '送往奉天'],
    },
  },
  gentry: {
    scene: 'story-gentry-adult',
    options: {
      'story-war-755': ['gentry-draft-755', 'gentry-escort-kin-755'],
      'story-fall-756': ['gentry-follow-court-756', 'gentry-hide-identity-756'],
      'story-recovery-757': ['gentry-clear-record-757'],
      'story-tibetan-763': ['gentry-save-books-763'],
      'story-tax-780': ['gentry-tax-lead-780', 'gentry-tax-cite-780'],
      'story-jingyuan-783': ['gentry-jingyuan-fengtian-783', 'gentry-jingyuan-refuse-783'],
    },
    choice: {
      'story-war-755': ['gentry-draft-755', 'gentry-draft-755', '文书军需'],
      'story-fall-756': ['gentry-follow-court-756', 'gentry-follow-court-756', '奔赴行在'],
      'story-recovery-757': ['gentry-clear-record-757', 'recovery-record-cleared', '呈验告身'],
      'story-tibetan-763': ['gentry-save-books-763', 'tibetan-books-saved', '家藏书卷'],
      'story-tax-780': ['gentry-tax-lead-780', 'gentry-tax-lead-780', '带头核报'],
      'story-jingyuan-783': ['gentry-jingyuan-fengtian-783', 'jingyuan-fengtian-783', '间道奔赴奉天'],
    },
  },
}

function eliteState(role, eventId, seed) {
  const year = EVENT_YEAR[eventId]
  const scene = role === 'wealthy' ? 'story-wealthy-adult'
    : role === 'gentry' ? 'story-gentry-adult'
      : role === 'potter' ? 'story-potter-adult' : 'story-water-ox'
  let state = createGame({ seed, year: 739, roleId: role, story: role === 'potter' ? 'potter' : role })
  state = setAge(state, eventId === 'story-tax-780' || eventId === 'story-jingyuan-783' ? 28 : 22)
  state.clock.year = year
  state.world.year = year
  state.world.place = '关中'
  state.story = {
    ...state.story,
    line: role === 'potter' ? 'potter' : role,
    scene,
    resume: null,
    interrupts: INTERRUPTS.filter(id => id !== eventId),
  }
  if (eventId === 'story-recovery-757') state.world.flags['fall-elite-756'] = true
  return state
}

function findExposed(role, eventId) {
  for (let seed = 1; seed <= 400; seed += 1) {
    const opened = openNextEvent(eliteState(role, eventId, seed))
    if (opened.pending?.eventId === eventId) return opened
  }
  return null
}

function deadEnding(state) {
  const dead = setAge(state, 70)
  dead.character.health = 0
  dead.character.alive = false
  dead.character.death = {
    reason: 'age', year: dead.clock.year, age: 70, place: dead.world.place, season: 'winter',
  }
  return lifeEnding(dead)
}

function visibleStrings(event, state) {
  const resolved = resolveEvent(event, state)
  const values = [resolved.title, resolved.text, event.historyNote]
  for (const option of resolved.options) values.push(option.title, option.outcome)
  return values.filter(value => typeof value === 'string')
}

test('the six historical interrupts are registered for wealthy and gentry daily life', () => {
  for (const role of ['wealthy', 'gentry']) {
    const profile = roleProfile(role)
    for (const id of INTERRUPTS) {
      assert.ok(profile.dailyEvents.includes(id), `${role} missing ${id}`)
      const event = getEvent(id)
      assert.ok(event, `${id} missing`)
      for (const expectedRole of ['farmer', 'potter', 'wealthy', 'gentry']) {
        assert.ok(event.roles.includes(expectedRole), `${id} missing role ${expectedRole}`)
      }
      assert.deepEqual(validateEvent(event), [], `${id} invalid`)
      assert.ok(event.historyNote.includes(role === 'wealthy' ? '富室' : '官宦'), `${id} history note`)
    }
  }
})

test('wealthy and gentry read their own text and options, never farmer or potter choices', () => {
  for (const role of ['wealthy', 'gentry']) {
    for (const id of INTERRUPTS) {
      const event = getEvent(id)
      const state = eliteState(role, id, 7)
      const resolved = resolveEvent(event, state)
      assert.ok(textLength(resolved.text) >= 90, `${role} ${id} text has ${textLength(resolved.text)}`)
      assert.doesNotMatch(resolved.text, slash, `${role} ${id}`)
      assert.doesNotMatch(resolved.text, anachronism, `${role} ${id}`)

      const optionIds = availableOptions(event, state).map(option => option.id)
      assert.deepEqual(optionIds, ELITE[role].options[id], `${role} ${id} options`)
      for (const forbidden of ['enlist', 'claim-field', 'reopen-kiln', 'kiln-bank', 'kiln-seal',
        'tile-corvee', 'guard-goods', 'kiln-assess', 'kiln-hide']) {
        assert.ok(!optionIds.includes(forbidden), `${role} ${id} must not see ${forbidden}`)
      }
      for (const optionId of optionIds) {
        assert.ok(optionId.startsWith(`${role}-`), `${role} ${id} leaked ${optionId}`)
      }
    }
  }
})

test('farmer and potter keep their original options after the elite branches are added', () => {
  const expected = {
    farmer: {
      'story-war-755': ['heard', 'stay', 'enlist', 'flee'],
      'story-fall-756': ['cellar', 'hills'],
      'story-recovery-757': ['claim-field', 'tax-relief', 'mutual-help'],
      'story-tibetan-763': ['close-gate', 'shelter'],
      'story-tax-780': ['register', 'hide', 'plead'],
      'story-jingyuan-783': ['stay', 'grain', 'kin'],
    },
    potter: {
      'story-war-755': ['heard', 'stay', 'enlist', 'flee', 'kiln-bank'],
      'story-fall-756': ['cellar', 'hills', 'kiln-seal', 'tile-corvee'],
      'story-recovery-757': ['reopen-kiln', 'tax-relief', 'mutual-help'],
      'story-tibetan-763': ['close-gate', 'shelter', 'guard-goods'],
      'story-tax-780': ['register', 'hide', 'plead', 'kiln-assess'],
      'story-jingyuan-783': ['stay', 'grain', 'kin', 'kiln-hide'],
    },
  }
  for (const [role, events] of Object.entries(expected)) {
    for (const [id, ids] of Object.entries(events)) {
      const state = eliteState(role, id, 11)
      const optionIds = availableOptions(getEvent(id), state).map(option => option.id)
      for (const optionId of ids) assert.ok(optionIds.includes(optionId), `${role} ${id} lost ${optionId}`)
      assert.ok(!optionIds.some(optionId => optionId.startsWith('wealthy-') || optionId.startsWith('gentry-')))
    }
  }
})

test('each elite interrupt resumes the role line, writes its flag and echoes in the ending facts', () => {
  for (const role of ['wealthy', 'gentry']) {
    for (const id of INTERRUPTS) {
      const opened = findExposed(role, id)
      assert.ok(opened, `${role} could not meet ${id}`)
      assert.equal(opened.story.scene, id)
      assert.equal(opened.story.resume, ELITE[role].scene)

      const [optionId, flag, echo] = ELITE[role].choice[id]
      const next = step(opened, id, optionId)
      assert.ok(next, `${role} ${id} ${optionId} should resolve`)
      assert.equal(next.pending, null)
      assert.equal(next.story.scene, ELITE[role].scene, `${role} ${id} should resume`)
      assert.equal(next.story.resume, null)
      assert.equal(next.world.flags[flag], true, `${role} ${id} missing ${flag}`)
      assert.equal(next.story.history.at(-1).scene, id)
      assert.equal(next.story.history.at(-1).optionId, optionId)

      const ending = deadEnding(next)
      const facts = ending.facts.flat().join('')
      assert.ok(facts.includes(echo), `${role} ${id} ending missing ${echo}`)
      assert.doesNotMatch(ending.text, slash)
      assert.ok(textLength(ending.text) >= 90 && textLength(ending.text) <= 160)
    }
  }
})

test('the elite text, options and ending echoes carry no slash or later-dynasty wording', () => {
  for (const role of ['wealthy', 'gentry']) {
    const profile = roleProfile(role)
    const state = eliteState(role, 'story-tax-780', 13)
    for (const id of INTERRUPTS) {
      for (const text of visibleStrings(getEvent(id), state)) {
        assert.doesNotMatch(text, slash, `${role} ${id}`)
        assert.doesNotMatch(text, anachronism, `${role} ${id}`)
      }
    }
    for (const [key, value] of profile.ending.extraFacts(state)) {
      assert.ok(key)
      assert.doesNotMatch(value, slash, `${role} extra fact ${key}`)
      assert.doesNotMatch(value, anachronism, `${role} extra fact ${key}`)
    }
  }
})

test('both choices in each two-way elite branch write distinct flags', () => {
  const pairs = [
    ['wealthy', 'story-war-755', 'wealthy-hoard-755', ['war-hoarded', 'wealthy-hoard-755']],
    ['wealthy', 'story-fall-756', 'wealthy-scatter-756', ['fall-fled-756', 'fall-elite-756', 'wealthy-scatter-756']],
    ['wealthy', 'story-tax-780', 'wealthy-tax-split-780', ['wealthy-tax-split-780']],
    ['wealthy', 'story-jingyuan-783', 'wealthy-jingyuan-bribe-783', ['jingyuan-bribe-783', 'jingyuan-elite-kept']],
    ['gentry', 'story-war-755', 'gentry-escort-kin-755', ['war-fled', 'gentry-escort-kin-755']],
    ['gentry', 'story-fall-756', 'gentry-hide-identity-756', ['fall-hid-756', 'fall-elite-756', 'gentry-hide-identity-756']],
    ['gentry', 'story-tax-780', 'gentry-tax-cite-780', ['gentry-tax-cite-780']],
    ['gentry', 'story-jingyuan-783', 'gentry-jingyuan-refuse-783', ['jingyuan-refuse-783', 'jingyuan-elite-kept']],
  ]
  for (const [role, id, optionId, flags] of pairs) {
    const opened = findExposed(role, id)
    assert.ok(opened, `${role} ${id}`)
    const next = step(opened, id, optionId)
    assert.ok(next, `${role} ${id} ${optionId}`)
    assert.equal(next.story.scene, ELITE[role].scene)
    for (const key of flags) assert.equal(next.world.flags[key], true, `${role} ${id} missing ${key}`)
  }
})

test('the recovery gate accepts an elite household that hid or fortified in 756', () => {
  for (const role of ['wealthy', 'gentry']) {
    const state = eliteState(role, 'story-recovery-757', 17)
    state.world.flags = { ...state.world.flags, 'fall-elite-756': true }
    assert.ok(getEvent('story-recovery-757').requires.any.some(item => item.flag === 'fall-elite-756'))
    assert.ok(storyEvents.some(event => event.id === 'story-recovery-757' && event.roles.includes(role)))
  }
})
