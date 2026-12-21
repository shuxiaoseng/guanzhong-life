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

function storyGame(seed = 1201, year = 739) {
  return createGame({ seed, year, roleId: 'merchant', story: 'merchant' })
}

function walkToOld({ child = false, year = 739, ceilingOption = 'keep-market', adultOption = 'lawful' } = {}) {
  let state = openNextEvent(storyGame(1202, year))
  assert.equal(state.pending.eventId, 'story-merchant-birth')
  state = step(state, 'story-merchant-birth', 'west-market-home')

  state = setAge(state, 7)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-merchant-child')
  state = step(state, 'story-merchant-child', 'rods')

  state = setAge(state, 18)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-merchant-teen')
  state = step(state, 'story-merchant-teen', 'shop')

  state = setAge(state, 28)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-merchant-adult')
  state = step(state, 'story-merchant-adult', adultOption)

  state = setAge(state, 40)
  state.household.resources.money = Math.max(state.household.resources.money, 20)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-merchant-ceiling')
  state = step(state, 'story-merchant-ceiling', ceilingOption)

  state = setAge(state, 52)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-merchant-crisis')
  state = step(state, 'story-merchant-crisis', 'pay-full')

  state = setAge(state, 62)
  if (child) {
    state.household.children = ['child']
    state.people.child = { id: 'child', name: '孩子', role: '孩子', known: true, trust: 60, birthYear: state.clock.year - 20 }
    state.world.flags.child = true
  }
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'story-merchant-old')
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

test('merchant profile starts with proper seal, household, objects and economy', () => {
  const profile = roleProfile('merchant')
  assert.ok(profile)
  assert.equal(profile.startable, true)
  assert.equal(profile.seal, '商')
  assert.equal(profile.label, '市井商贾')
  assert.equal(profile.storyStart, 'story-merchant-birth')
  assert.equal(profile.adultStoryStart, 'story-merchant-teen')
  assert.equal(profile.storyLine, 'merchant')
  assert.equal(profile.initial.grade, 4)

  const state = createGame({ seed: 1203, year: 739, roleId: 'merchant' })
  assert.equal(state.household.grade, 4)
  assert.equal(state.household.legalStatus, '良人')
  assert.deepEqual(state.household.resources, { money: 14, food: 6, seed: 0, debt: 0 })
  assert.equal(state.character.stats.learning, 24)
  assert.equal(state.character.stats.craft, 16)
  assert.equal(state.character.stats.ties, 58)
  assert.equal(state.character.stats.intellect, 50)
  assert.equal(state.character.reputation, 36)
  assert.equal(state.people.partner.name, '康掌柜')
  for (const id of ['shop', 'abacus-rods', 'scale', 'home']) assert.ok(state.objects[id], id)
  assert.ok(!slash.test(profile.description))
  assert.ok(!bannedWords.test(profile.description))
})

test('all 7 merchant beats are playable and connected with child and no-child old-age handover', () => {
  let noChildState = walkToOld({ child: false })
  const noChildOpts = availableOptions(getEvent('story-merchant-old'), noChildState).map(o => o.id)
  assert.ok(noChildOpts.includes('legacy-kin'))
  assert.ok(!noChildOpts.includes('legacy-child'))
  noChildState = step(noChildState, 'story-merchant-old', 'legacy-kin')
  assert.equal(noChildState.story.done, true)
  assert.equal(noChildState.story.scene, null)
  assert.equal(noChildState.story.history.length, 7)
  assert.deepEqual(noChildState.story.history.map(e => e.scene), [
    'story-merchant-birth', 'story-merchant-child', 'story-merchant-teen', 'story-merchant-adult',
    'story-merchant-ceiling', 'story-merchant-crisis', 'story-merchant-old',
  ])
  const noChildEnding = deadEnding(noChildState)
  assert.ok(Array.from(noChildEnding.text).length >= 90 && Array.from(noChildEnding.text).length <= 160, noChildEnding.text)
  assert.doesNotMatch(noChildEnding.text, slash)
  assert.doesNotMatch(noChildEnding.text, bannedWords)

  let childState = walkToOld({ child: true, adultOption: 'patron' })
  const childOpts = availableOptions(getEvent('story-merchant-old'), childState).map(o => o.id)
  assert.ok(childOpts.includes('legacy-child'))
  assert.ok(!childOpts.includes('legacy-kin'))
  childState = step(childState, 'story-merchant-old', 'legacy-child')
  const childEnding = deadEnding(childState)
  assert.ok(Array.from(childEnding.text).length >= 90 && Array.from(childEnding.text).length <= 160, childEnding.text)
  assert.match(childEnding.text, /孩子/)
  assert.doesNotMatch(childEnding.text, slash)
  assert.doesNotMatch(childEnding.text, bannedWords)
})

test('law.js treats merchant as 良人 for marriage/pass/market while prohibiting exam by statute unless deregistered or switched', () => {
  const merchant = createGame({ seed: 1204, year: 750, roleId: 'merchant' })
  assert.equal(marriageCapability(merchant, '良人').result, 'allowed')
  assert.equal(passCapability(merchant).result, 'allowed')
  assert.equal(marketCapability(merchant).result, 'allowed')

  const exam = examCapability(merchant)
  assert.equal(exam.result, 'prohibited')
  assert.equal(exam.basis, 'statute')
  assert.match(exam.reason, /唐六典|工商/)

  const deregistered = structuredClone(merchant)
  deregistered.world.flags['merchant-deregistered'] = true
  assert.equal(examCapability(deregistered).result, 'allowed')

  const switched = structuredClone(merchant)
  switched.character.role = 'wealthy'
  switched.character.roleTags = ['wealthy', 'land', 'trade']
  assert.equal(examCapability(switched).result, 'allowed')
})

test('class-tags derives origin:merchant, status:merchant, household:merchant and path:merchant-patron', () => {
  const state = setAge(createGame({ seed: 1205, year: 780, roleId: 'merchant' }), 32)
  const tags = effectiveClassTags(state)
  assert.ok(tags.includes('origin:merchant'))
  assert.ok(tags.includes('status:merchant'))
  assert.ok(tags.includes('household:merchant'))
  assert.ok(!tags.includes('household:exempt-corvee'))
  assert.ok(!tags.includes('path:merchant-patron'))

  state.world.flags['merchant-patron'] = true
  assert.ok(effectiveClassTags(state).includes('path:merchant-patron'))
})

test('survival.js scales merchant assets and applies 780+ merchant tax nuance', () => {
  const pre780 = setAge(createGame({ seed: 1206, year: 775, roleId: 'merchant', survival: true }), 30)
  settleYear(pre780, 775)
  const taxPre = pre780.world.lastSettlement.tax

  const post780 = setAge(createGame({ seed: 1206, year: 782, roleId: 'merchant', survival: true }), 30)
  post780.world.flags['merchant-mode-caravan'] = true
  settleYear(post780, 782)
  const taxPost = post780.world.lastSettlement.tax
  assert.ok(taxPost > taxPre, `expected 782 caravan tax (${taxPost}) > 775 tax (${taxPre})`)

  const soldShop = setAge(createGame({ seed: 1207, year: 775, roleId: 'merchant', survival: true }), 30)
  soldShop.objects.shop.condition = 'sold'
  settleYear(soldShop, 775)
  assert.ok(soldShop.household.resources.money < pre780.household.resources.money)
})

test('year-gate anachronism guard across 618/650/713/755/780/783/815/845/880 and zero slashes or banned words', () => {
  const years = [618, 650, 713, 755, 780, 783, 815, 845, 880]
  const merchantBeats = storyEvents.filter(e => e.id.startsWith('story-merchant-'))
  const merchantRoleEvents = roleEvents.filter(e => e.id.startsWith('merchant-'))
  assert.equal(merchantBeats.length, 7)
  assert.ok(merchantRoleEvents.length >= 10 && merchantRoleEvents.length <= 12, `got ${merchantRoleEvents.length}`)

  for (const year of years) {
    const state = setAge(createGame({ seed: 1208, year, roleId: 'merchant' }), 38)
    const pool = new Set(eligibleEvents(state).map(item => item.event.id))

    if (year < 758) assert.ok(!pool.has('merchant-salt-monopoly'), `${year} should gate 758 salt monopoly`)
    if (year < 780) assert.ok(!pool.has('merchant-guifang-deposit'), `${year} should gate 780 guifang`)
    if (year < 783 || year > 784) assert.ok(!pool.has('merchant-jianjia-783'), `${year} should gate 783-784 jianjia`)
    if (year < 811) assert.ok(!pool.has('merchant-feiqian-811'), `${year} should gate 811 feiqian`)

    if (year >= 758) assert.ok(pool.has('merchant-salt-monopoly'), `${year} should allow 758 salt monopoly`)
    if (year >= 780) assert.ok(pool.has('merchant-guifang-deposit'), `${year} should allow 780 guifang`)
    if (year >= 783 && year <= 784) assert.ok(pool.has('merchant-jianjia-783'), `${year} should allow 783-784 jianjia`)
    if (year >= 811) assert.ok(pool.has('merchant-feiqian-811'), `${year} should allow 811 feiqian`)

    const adultAll = visibleStrings(getEvent('story-merchant-adult'), state).join('')
    if (year < 758) assert.doesNotMatch(adultAll, /盐铁|官盐|盐引|私盐/)

    const crisisAll = visibleStrings(getEvent('story-merchant-crisis'), state).join('')
    if (year < 783 || year > 784) assert.doesNotMatch(crisisAll, /间架|借商/)
    if (year < 811) assert.doesNotMatch(crisisAll, /飞钱/)

    for (const evt of [...merchantBeats, ...merchantRoleEvents]) {
      for (const str of visibleStrings(evt, state)) {
        assert.doesNotMatch(str, slash, `${evt.id}@${year} slash: ${str}`)
        assert.doesNotMatch(str, bannedWords, `${evt.id}@${year} banned word: ${str}`)
      }
    }
  }

  const sample = setAge(createGame({ seed: 1209, year: 815, roleId: 'merchant' }), 38)
  for (const evt of merchantBeats) {
    assert.ok(['historical', 'inference', 'fiction'].includes(evt.basis), evt.id)
    assert.ok(typeof evt.historyNote === 'string' && evt.historyNote.length > 20, evt.id)
    const len = Array.from(resolveEvent(evt, sample).text).length
    assert.ok(len >= 100, `${evt.id} text only ${len} chars`)
  }
  for (const evt of merchantRoleEvents) {
    assert.ok(['historical', 'inference', 'fiction'].includes(evt.basis), evt.id)
    assert.ok(typeof evt.historyNote === 'string' && evt.historyNote.length > 20, evt.id)
    assert.ok(evt.source?.title && evt.source?.quote, `${evt.id} missing source`)
    const len = Array.from(resolveEvent(evt, sample).text).length
    assert.ok(len >= 90 && len <= 150, `${evt.id} text length ${len} outside 90-150`)
  }
  for (const id of ['merchant-drum-market', 'merchant-livestock-voucher', 'merchant-pass-checkpoint']) {
    const texts = [1, 2, 3].map(count => {
      const s = structuredClone(sample)
      s.eventState.counts[id] = count
      return getEvent(id).text(s)
    })
    assert.equal(new Set(texts).size, 3, `${id} should rotate 3 distinct texts`)
  }
})

test('strict track isolation: zero merchant leakage into other roles and merchant->wealthy freezes merchant daily track', () => {
  for (const otherRole of Object.keys(roleProfiles).filter(r => r !== 'merchant')) {
    const state = setAge(createGame({ seed: 1210, year: 815, roleId: otherRole }), 38)
    if (otherRole === 'official') {
      state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1 }
    }
    const pool = eligibleEvents(state).map(item => item.event.id)
    const leaked = pool.filter(id => id.startsWith('merchant-'))
    assert.deepEqual(leaked, [], `${otherRole} leaked merchant events: ${leaked.join(', ')}`)
  }

  let state = openNextEvent(storyGame(1211, 750))
  state = step(state, 'story-merchant-birth', 'west-market-home')
  state = setAge(state, 7)
  state = step(openNextEvent(state), 'story-merchant-child', 'rods')
  state = setAge(state, 18)
  state = step(openNextEvent(state), 'story-merchant-teen', 'shop')
  state = setAge(state, 28)
  state = step(openNextEvent(state), 'story-merchant-adult', 'lawful')
  state = setAge(state, 40)
  state.household.resources.money = 20
  state = step(openNextEvent(state), 'story-merchant-ceiling', 'buy-estate')

  assert.equal(state.character.role, 'wealthy')
  assert.equal(state.character.originRole, 'merchant')
  assert.equal(examCapability(state).result, 'allowed')

  for (const season of ['spring', 'summer', 'autumn', 'winter']) {
    state.world.season = season
    state.clock.season = season
    const pool = eligibleEvents(state).map(item => item.event.id)
    const leaked = pool.filter(id => id.startsWith('merchant-'))
    assert.deepEqual(leaked, [], `merchant->wealthy leaked merchant events in ${season}: ${leaked.join(', ')}`)
    const picked = pickEvent(state)
    assert.ok(!picked?.id?.startsWith('merchant-'), `merchant->wealthy picked merchant event ${picked?.id}`)
  }

  const track = roleTracks.merchant
  assert.equal(track.id, 'merchant')
  assert.equal(track.beats.length, 7)
  assert.equal(track.nodes.length + track.daily.length, 12)
})

test('full survival merchant life reaches old age with valid 90-160 char ending', () => {
  for (const [seed, startYear] of [[1, 739], [2, 780]]) {
    let state = createGame({ seed, year: startYear, roleId: 'merchant', story: 'merchant', survival: true })
    let guard = 0
    while (state.character.alive && state.character.age < MAX_AGE && guard < 30000) {
      state = openNextEvent(state)
      if (state.pending) {
        const event = getEvent(state.pending.eventId)
        const options = availableOptions(event, state)
        assert.ok(options.length, `${event.id} has no available option`)
        const chosen = event.id === 'story-merchant-ceiling'
          ? options.find(o => o.id === (seed === 1 ? 'keep-market' : 'buy-estate')) ?? options[0]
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
