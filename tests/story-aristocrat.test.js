import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, eligibleEvents, openNextEvent, pickEvent } from '../game/engine.js'
import { availableOptions, resolveEvent } from '../game/events.js'
import { getEvent, roleProfile, roleProfiles, roleTracks, storyEvents } from '../game/content/index.js'
import { roleEvents } from '../game/content/events/roles/index.js'
import { effectiveClassTags } from '../game/class-tags.js'
import { examCapability, marketCapability, marriageCapability, passCapability } from '../game/law.js'
import { settleYear } from '../game/survival.js'
import { lifeEnding } from '../game/ending.js'
import { MAX_AGE, setAge } from '../game/model.js'

const slash = /[\/／]/
const bannedWords = /算盘|银子|八股|知府|知县|衙役|棉布|棉花|玉米|辣椒/
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

function storyGame(seed = 1301, year = 739) {
  return createGame({ seed, year, roleId: 'aristocrat', story: 'aristocrat' })
}

function walkToOld({ child = false, year = 739, marriageOption = 'pure-match', declineOption = 'reform' } = {}) {
  let state = openNextEvent(storyGame(1302, year))
  assert.equal(state.pending.eventId, 'story-aristocrat-birth')
  state = step(state, 'story-aristocrat-birth', 'enter-genealogy')

  state = setAge(state, 8)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-aristocrat-child')
  state = step(state, 'story-aristocrat-child', 'poetry')

  state = setAge(state, 18)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-aristocrat-teen')
  state = step(state, 'story-aristocrat-teen', 'exam')

  state = setAge(state, 26)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-aristocrat-marriage')
  state = step(state, 'story-aristocrat-marriage', marriageOption)

  state = setAge(state, 38)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-aristocrat-court')
  state = step(state, 'story-aristocrat-court', 'refuse')

  state = setAge(state, 50)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-aristocrat-decline')
  state = step(state, 'story-aristocrat-decline', declineOption)

  state = setAge(state, 62)
  if (child) {
    state.household.children = ['child']
    state.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60, birthYear: state.clock.year - 20 }
    state.world.flags.child = true
  }
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-aristocrat-old')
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

test('aristocrat profile starts with proper seal, household, objects and economy', () => {
  const profile = roleProfile('aristocrat')
  assert.ok(profile)
  assert.equal(profile.startable, true)
  assert.equal(profile.seal, '望')
  assert.equal(profile.label, '旧士族')
  assert.equal(profile.storyStart, 'story-aristocrat-birth')
  assert.equal(profile.adultStoryStart, 'story-aristocrat-teen')
  assert.equal(profile.storyLine, 'aristocrat')
  assert.equal(profile.initial.grade, 4)

  const state = createGame({ seed: 1303, year: 739, roleId: 'aristocrat' })
  assert.equal(state.household.grade, 4)
  assert.equal(state.household.legalStatus, '良人')
  assert.deepEqual(state.household.resources, { money: 10, food: 9, seed: 0, debt: 2 })
  assert.equal(state.character.stats.learning, 56)
  assert.equal(state.character.stats.ties, 50)
  assert.equal(state.character.stats.intellect, 52)
  assert.equal(state.character.reputation, 62)
  assert.equal(state.people['clan-elder'].name, '大房族叔')
  for (const id of ['genealogy', 'old-books', 'ancestral-hall', 'home']) assert.ok(state.objects[id], id)
  assert.ok(!slash.test(profile.description))
  assert.ok(!bannedWords.test(profile.description))
})

test('all 7 aristocrat beats are playable and connected with child and no-child old-age handover', () => {
  let noChildState = walkToOld({ child: false })
  const noChildOpts = availableOptions(getEvent('story-aristocrat-old'), noChildState).map(o => o.id)
  assert.ok(noChildOpts.includes('legacy-kin'))
  assert.ok(!noChildOpts.includes('legacy-child'))
  noChildState = step(noChildState, 'story-aristocrat-old', 'legacy-kin')
  assert.equal(noChildState.story.done, true)
  assert.equal(noChildState.story.scene, null)
  assert.equal(noChildState.story.history.length, 7)
  assert.deepEqual(noChildState.story.history.map(e => e.scene), [
    'story-aristocrat-birth', 'story-aristocrat-child', 'story-aristocrat-teen', 'story-aristocrat-marriage',
    'story-aristocrat-court', 'story-aristocrat-decline', 'story-aristocrat-old',
  ])
  const noChildEnding = deadEnding(noChildState)
  assert.ok(Array.from(noChildEnding.text).length >= 90 && Array.from(noChildEnding.text).length <= 160, noChildEnding.text)
  assert.doesNotMatch(noChildEnding.text, slash)
  assert.doesNotMatch(noChildEnding.text, bannedWords)

  let childState = walkToOld({ child: true, marriageOption: 'peimencai', declineOption: 'retrench' })
  const childOpts = availableOptions(getEvent('story-aristocrat-old'), childState).map(o => o.id)
  assert.ok(childOpts.includes('legacy-child'))
  assert.ok(!childOpts.includes('legacy-kin'))
  childState = step(childState, 'story-aristocrat-old', 'legacy-child')
  const childEnding = deadEnding(childState)
  assert.ok(Array.from(childEnding.text).length >= 90 && Array.from(childEnding.text).length <= 160, childEnding.text)
  assert.match(childEnding.text, /孩子/)
  assert.doesNotMatch(childEnding.text, slash)
  assert.doesNotMatch(childEnding.text, bannedWords)
})

test('law.js enforces 659 seven-clans marriage ban while allowing pre-659 marriage and exam', () => {
  const pre659 = createGame({ seed: 1304, year: 650, roleId: 'aristocrat' })
  assert.equal(examCapability(pre659).result, 'allowed')
  assert.equal(passCapability(pre659).result, 'allowed')
  assert.equal(marketCapability(pre659).result, 'allowed')
  assert.equal(marriageCapability(pre659, '良人').result, 'allowed')
  assert.equal(marriageCapability(pre659, 'seven-clans').result, 'allowed')

  const post659 = createGame({ seed: 1304, year: 659, roleId: 'aristocrat' })
  assert.equal(examCapability(post659).result, 'allowed')
  const banned = marriageCapability(post659, 'seven-clans')
  assert.equal(banned.result, 'prohibited')
  assert.equal(banned.basis, 'historical')
  assert.match(banned.reason, /显庆四年|七姓十家|禁婚/)
})

test('class-tags derives old-clan tags and never grants exempt-corvee while un-officed', () => {
  const state = setAge(createGame({ seed: 1305, year: 780, roleId: 'aristocrat' }), 32)
  const tags = effectiveClassTags(state)
  assert.ok(tags.includes('origin:aristocrat'))
  assert.ok(tags.includes('status:aristocrat'))
  assert.ok(tags.includes('household:old-clan'))
  assert.ok(!tags.includes('household:exempt-corvee'), 'un-officed aristocrat must NOT get household:exempt-corvee')
  assert.ok(!tags.includes('path:clan-reborn'))

  const serving = structuredClone(state)
  serving.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1 }
  const servingTags = effectiveClassTags(serving)
  assert.ok(servingTags.includes('household:exempt-corvee'))
  assert.ok(servingTags.includes('path:clan-reborn'))

  const retired = structuredClone(state)
  retired.character.office = { status: 'retired', title: '县令', rank: '正六品上', grade: 6, merit: 5, evaluations: 4 }
  assert.ok(effectiveClassTags(retired).includes('household:exempt-corvee'))
})

test('survival.js scales aristocrat income when ancestral-hall is sold', () => {
  const intact = setAge(createGame({ seed: 1306, year: 750, roleId: 'aristocrat', survival: true }), 30)
  settleYear(intact, 750)

  const sold = setAge(createGame({ seed: 1306, year: 750, roleId: 'aristocrat', survival: true }), 30)
  sold.objects['ancestral-hall'].condition = 'sold'
  settleYear(sold, 750)
  assert.ok(sold.household.resources.money <= intact.household.resources.money)
})

test('year-gate anachronism guard across 618/650/713/755/780/815/845/880 and zero slashes or banned words', () => {
  const years = [618, 650, 713, 755, 780, 815, 845, 880]
  const aristocratBeats = storyEvents.filter(e => e.id.startsWith('story-aristocrat-'))
  const aristocratRoleEvents = roleEvents.filter(e => e.id.startsWith('aristocrat-'))
  assert.equal(aristocratBeats.length, 7)
  assert.ok(aristocratRoleEvents.length >= 10 && aristocratRoleEvents.length <= 12, `got ${aristocratRoleEvents.length}`)

  for (const year of years) {
    const state = setAge(createGame({ seed: 1308, year, roleId: 'aristocrat' }), 38)
    const pool = new Set(eligibleEvents(state).map(item => item.event.id))

    if (year < 638 || year > 658) assert.ok(!pool.has('aristocrat-shizuzhi-638'), `${year} should gate 638-658 shizuzhi`)
    if (year >= 638 && year <= 658) assert.ok(pool.has('aristocrat-shizuzhi-638'), `${year} should allow 638-658 shizuzhi`)
    if (year < 659) assert.ok(!pool.has('aristocrat-ban-marriage-659'), `${year} should gate 659 ban-marriage`)
    if (year >= 659) assert.ok(pool.has('aristocrat-ban-marriage-659'), `${year} should allow 659 ban-marriage`)
    if (year < 827) assert.ok(!pool.has('aristocrat-emperor-marriage'), `${year} should gate 827 emperor-marriage`)
    if (year >= 827) assert.ok(pool.has('aristocrat-emperor-marriage'), `${year} should allow 827 emperor-marriage`)

    const teenAll = visibleStrings(getEvent('story-aristocrat-teen'), state).join('')
    if (year < 638) assert.doesNotMatch(teenAll, /氏族志|姓氏录/)
    if (year < 659) assert.doesNotMatch(teenAll, /姓氏录/)

    const marriageAll = visibleStrings(getEvent('story-aristocrat-marriage'), state).join('')
    if (year < 659) assert.doesNotMatch(marriageAll, /禁婚诏|显庆/)

    for (const evt of [...aristocratBeats, ...aristocratRoleEvents]) {
      for (const str of visibleStrings(evt, state)) {
        assert.doesNotMatch(str, slash, `${evt.id}@${year} slash: ${str}`)
        assert.doesNotMatch(str, bannedWords, `${evt.id}@${year} banned word: ${str}`)
      }
    }
  }

  const sample = setAge(createGame({ seed: 1309, year: 755, roleId: 'aristocrat' }), 38)
  for (const evt of aristocratBeats) {
    assert.ok(['historical', 'inference', 'fiction'].includes(evt.basis), evt.id)
    assert.ok(typeof evt.historyNote === 'string' && evt.historyNote.length > 20, evt.id)
    const len = Array.from(resolveEvent(evt, sample).text).length
    assert.ok(len >= 100, `${evt.id} text only ${len} chars`)
  }
  for (const evt of aristocratRoleEvents) {
    assert.ok(['historical', 'inference', 'fiction'].includes(evt.basis), evt.id)
    assert.ok(typeof evt.historyNote === 'string' && evt.historyNote.length > 20, evt.id)
    assert.ok(evt.source?.title && evt.source?.quote, `${evt.id} missing source`)
    const len = Array.from(resolveEvent(evt, sample).text).length
    assert.ok(len >= 90 && len <= 150, `${evt.id} text length ${len} outside 90-150`)
  }
  for (const id of ['aristocrat-peimencai-offer', 'aristocrat-corvee-shock', 'aristocrat-genealogy-repair']) {
    const texts = [1, 2, 3].map(count => {
      const s = structuredClone(sample)
      s.eventState.counts[id] = count
      return getEvent(id).text(s)
    })
    assert.equal(new Set(texts).size, 3, `${id} should rotate 3 distinct texts`)
  }
})

test('strict track isolation: zero aristocrat leakage into other roles', () => {
  for (const otherRole of Object.keys(roleProfiles).filter(r => r !== 'aristocrat')) {
    const state = setAge(createGame({ seed: 1310, year: 755, roleId: otherRole }), 38)
    if (otherRole === 'official') {
      state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1 }
    }
    const pool = eligibleEvents(state).map(item => item.event.id)
    const leaked = pool.filter(id => id.startsWith('aristocrat-'))
    assert.deepEqual(leaked, [], `${otherRole} leaked aristocrat events: ${leaked.join(', ')}`)
  }

  const track = roleTracks.aristocrat
  assert.equal(track.id, 'aristocrat')
  assert.equal(track.beats.length, 7)
  assert.equal(track.nodes.length + track.daily.length, 11)
})

test('full survival aristocrat life reaches old age with valid 90-160 char ending', () => {
  for (const [seed, startYear] of [[1, 739], [2, 780]]) {
    let state = createGame({ seed, year: startYear, roleId: 'aristocrat', story: 'aristocrat', survival: true })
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
    assert.ok(state.character.age >= 55, `seed ${seed} ended early at ${state.character.age}`)
    const ending = lifeEnding(state)
    const length = Array.from(ending.text).length
    assert.ok(length >= 90 && length <= 160, `seed ${seed} ending has ${length} chars: ${ending.text}`)
    assert.doesNotMatch(ending.text, slash)
    assert.doesNotMatch(ending.text, bannedWords)
  }
})
