import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions, matches, resolveEvent } from '../game/events.js'
import { getEvent, storyEvents } from '../game/content/index.js'
import { MAX_AGE, setAge, stageForAge } from '../game/model.js'
import { lifeEnding } from '../game/ending.js'

// 试玩反馈六项因果与终卷真实性修复的专项回归。
// 这些断言只读真实状态与真实选项，不另造一套测试专用规则。

const interruptIds = storyEvents.filter(event => event.interrupt).map(event => event.id)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => {
  const next = choose(pending(state, eventId), eventId, optionId)
  assert.ok(next, `${eventId}/${optionId} should be chooseable`)
  return next
}
const optionIds = (state, eventId) => availableOptions(getEvent(eventId), state).map(option => option.id)
const textLength = text => Array.from(text).length

function suppressInterrupts(state) {
  state.story = { ...state.story, interrupts: [...interruptIds] }
  return state
}

function deadState(role = 'farmer', flags = {}, publicEvents = []) {
  let state = setAge(createGame({ seed: 907, year: 739, roleId: role }), 70)
  state.clock = { ...state.clock, year: state.character.birthYear + 70 }
  state.world = { ...state.world, year: state.clock.year, public: publicEvents }
  state.world.flags = { ...state.world.flags, ...flags }
  state.character.alive = false
  state.character.death = { reason: 'age', year: state.clock.year, age: 70, place: state.world.place, season: 'winter' }
  return state
}

// 1. 牛线：提前结清 ox-loan 后仍能从青年走到晚年，而不是卡在 story-ox-young。
test('提前还清 ox-loan 后，story-ox-young 仍有出口并能走完 adult / middle / old', () => {
  let state = createGame({ seed: 911, year: 739, roleId: 'farmer', story: 'farmer' })
  state = suppressInterrupts(state)
  state = step(state, 'story-farmer-birth', 'remember')

  state = setAge(state, 5)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-farmer-child')
  state = step(state, 'story-farmer-child', 'ox')

  state = setAge(state, 5)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-ox-child')
  state = step(state, 'story-ox-child', 'water')

  state = setAge(state, 12)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-ox-teen')
  state = step(state, 'story-ox-teen', 'borrow')
  assert.equal(state.obligations['ox-loan'].status, 'open')

  // 日常池里的“秋后清还旧欠”提前把借牛工结清，复现试玩中的断链前提。
  state = step(state, 'common-settle-old-debt', 'money')
  assert.equal(state.obligations['ox-loan'].status, 'settled')

  state = setAge(state, 16)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-ox-young', 'the young scene must still open')
  const youngOptions = optionIds(state, 'story-ox-young')
  assert.ok(youngOptions.length >= 1, 'story-ox-young must have a usable exit')
  assert.ok(youngOptions.includes('settled-harvest'))
  assert.ok(!youngOptions.includes('return'), 'the paid debt must not offer the open-loan return')
  assert.ok(resolveEvent(getEvent('story-ox-young'), state).text.includes('还清'))

  state = step(state, 'story-ox-young', 'settled-harvest')
  assert.equal(state.story.scene, 'story-ox-adult')
  assert.equal(state.world.flags['kept-ox-promise'], true)

  for (const [age, eventId, optionId] of [
    [25, 'story-ox-adult', 'share'],
    [35, 'story-ox-middle', 'treat'],
    [46, 'story-ox-old-cow', 'keep'],
    [52, 'story-ox-calf', 'cut'],
    [60, 'story-ox-old', 'teach'],
  ]) {
    state = setAge(state, age)
    state = openNextEvent(state)
    assert.equal(state.pending?.eventId, eventId, `${eventId} should still be reachable`)
    state = step(state, eventId, optionId)
  }

  assert.equal(state.story.done, true)
  assert.equal(state.story.scene, null)
  const scenes = state.story.history.map(entry => entry.scene)
  for (const scene of ['story-ox-adult', 'story-ox-middle', 'story-ox-old-cow', 'story-ox-calf', 'story-ox-old']) {
    assert.ok(scenes.includes(scene), `${scene} must be in the story history`)
  }
})

// 2. 所有故事幕在零钱零粮、欠约全清、已婚有子、父母已故时仍要有至少一个出口。
test('全部故事幕在边界状态下都不会出现空选项死锁', () => {
  for (const event of storyEvents) {
    const age = event.requires?.ageMin ?? 20
    const year = event.requires?.year ?? 739
    const state = createGame({ seed: 912, year, roleId: event.roles?.[0] ?? 'farmer' })
    state.character.age = age
    state.character.birthYear = year - age
    state.character.stage = stageForAge(age).id
    state.clock = { ...state.clock, year, month: 4 }
    state.world = { ...state.world, year, place: event.places?.[0] ?? '关中' }
    state.household.resources = { money: 0, food: 0, seed: 0, debt: 0 }
    state.obligations = {}
    state.people.father = { ...state.people.father, dead: true }
    state.people.mother = { ...state.people.mother, dead: true }
    state.people.spouse = { id: 'spouse', name: '配偶', known: true }
    state.people.child = { id: 'child', name: '孩子', known: true }
    state.household.members = ['player', 'spouse', 'child']
    state.household.partnerId = 'spouse'
    state.household.children = ['child']
    state.world.flags = { married: true, child: true }
    state.story = { ...state.story, line: event.line ?? state.story.line, scene: event.id }

    if (event.id === 'story-study-result') {
      // 特殊分流幕：有 study-story-sat 时，任意 learning 都应至少有一条出口。
      state.world.flags['study-story-sat'] = true
      for (const learning of [0, 40, 69, 70, 100]) {
        state.character.stats.learning = learning
        assert.ok(availableOptions(event, state).length >= 1, `${event.id} deadlocks at learning ${learning}`)
      }
      continue
    }
    assert.ok(availableOptions(event, state).length >= 1, `${event.id} deadlocks in the boundary state`)
  }
})

// 3. 已婚有子不能再选“先成家”，户内成员也不能被覆盖。
test('已婚有子后不再出现成家选项，户内父母配偶孩子都在', () => {
  let state = createGame({ seed: 913, year: 755, roleId: 'farmer', story: 'adult' })
  state = suppressInterrupts(state)
  state = setAge(state, 16)

  state = step(state, 'common-marriage', 'marry-free')
  state = setAge(state, 19)
  state = step(state, 'common-child', 'care')

  for (const member of ['player', 'father', 'mother', 'spouse', 'child']) {
    assert.ok(state.household.members.includes(member), `household.members should keep ${member}`)
  }
  assert.equal(new Set(state.household.members).size, state.household.members.length, 'members must be deduped')
  assert.equal(matches(getEvent('common-marriage').requires, state), false)
  assert.equal(matches(getEvent('story-family-marriage').requires, state), false)

  state = setAge(state, 16)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-adult-start')
  state = step(state, 'story-adult-start', 'stay')
  state = setAge(state, 18)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-adult-year')
  state = step(state, 'story-adult-year', 'settle')

  state = setAge(state, 23)
  state = openNextEvent(state)
  assert.equal(state.pending?.eventId, 'story-adult-crossroads')
  const crossroads = optionIds(state, 'story-adult-crossroads')
  assert.ok(!crossroads.includes('family'), 'married player must not choose 先成家 again')
  assert.ok(crossroads.includes('tend-family'), 'married player needs the tend-family option')
  assert.equal(resolveEvent(getEvent('story-adult-crossroads'), state).options
    .find(option => option.id === 'tend-family').title, '把妻儿与屋舍安顿稳当')

  state = step(state, 'story-adult-crossroads', 'tend-family')
  assert.equal(state.world.flags['adult-family-settled'], true)
  assert.equal(state.story.scene, 'story-adult-end')
})

// 4. 交窑、封窑、卖窑之后不再亲自练泥制坯接单封窑。
test('陶工交出或封上窑口后，eligibleEvents 不再出现制坯接单封窑事件', () => {
  const forbidden = [
    'potter-wedge', 'potter-form', 'potter-firing', 'potter-shoddy-order',
    'potter-regular-buyer', 'potter-order', 'potter-clay', 'potter-fuel',
    'potter-kiln-repair', 'potter-kiln-build', 'potter-apprentice',
  ]
  const assertRetired = (state, label) => {
    const ids = eligibleEvents(state).map(item => item.event.id)
    for (const id of forbidden) assert.ok(!ids.includes(id), `${label} should not offer ${id}`)
    assert.ok(ids.includes('potter-retired-visit'), `${label} should offer the retired visit`)
    assert.ok(!availableOptions(getEvent('common-market-day'), state).some(option => option.id === 'sell-craft'))
    assert.ok(!availableOptions(getEvent('common-rain'), state).some(option => option.id === 'cover'))
  }

  let handed = setAge(createGame({ seed: 914, year: 760, roleId: 'potter' }), 50)
  // 新规则：交窑给学徒前必须先收过徒；无徒时只能出租给同村后生。
  handed.world.flags['potter-apprentice'] = true
  handed = step(handed, 'story-potter-old', 'hand')
  assert.equal(handed.world.flags['potter-story-handed'], true)
  assertRetired(handed, 'story-potter-old/hand')

  let kept = setAge(createGame({ seed: 915, year: 760, roleId: 'potter' }), 50)
  kept = step(kept, 'story-potter-old', 'keep')
  assert.equal(kept.world.flags['potter-story-kept'], true)
  assertRetired(kept, 'story-potter-old/keep')

  let handover = setAge(createGame({ seed: 916, year: 760, roleId: 'potter' }), 60)
  handover.world.flags.child = true
  handover = step(handover, 'potter-elder-legacy', 'handover')
  assert.equal(handover.world.flags['potter-handover'], true)
  assertRetired(handover, 'potter-elder-legacy/handover')

  let lastFiring = setAge(createGame({ seed: 917, year: 760, roleId: 'potter' }), 60)
  lastFiring.world.flags.child = true
  lastFiring = step(lastFiring, 'potter-elder-legacy', 'last-firing')
  assert.equal(lastFiring.world.flags['potter-last-firing'], true)
  assertRetired(lastFiring, 'potter-elder-legacy/last-firing')
})

// 5. 解甲归乡后不再操演、等军粮或替营里清点遗物；旧伤改为归乡叙事。
test('军士解甲归乡后不再出现军镇操演，旧伤也只留归乡选项', () => {
  let state = setAge(createGame({ seed: 918, year: 780, roleId: 'soldier' }), 53)
  state = step(state, 'soldier-retire', 'retire')
  assert.equal(state.world.flags['soldier-retired'], true)

  const ids = eligibleEvents(state).map(item => item.event.id)
  for (const id of ['soldier-drill', 'soldier-pay-delay', 'soldier-comrade-letter']) {
    assert.ok(!ids.includes(id), `retired soldier should not see ${id}`)
  }
  assert.ok(ids.includes('soldier-old-wound'))
  assert.ok(ids.includes('soldier-retired-home'))

  const wound = optionIds(state, 'soldier-old-wound')
  assert.deepEqual(wound.sort(), ['home-doctor', 'home-moxa'])
  const woundText = resolveEvent(getEvent('soldier-old-wound'), state).text
  assert.match(woundText, /解甲回乡/)
  assert.doesNotMatch(woundText, /营里的老军医/)
})

// 6. 终卷不得把公共世界旗标补写成个人行为；孩子成家严格按真实选项分支。
test('终卷不替玩家补写未触发的 756/763 经历，孩子成家也按选项分写', () => {
  const publicEvents = [
    { id: 'changan-fall-756', title: '潼关失守，长安陷落', year: 756 },
    { id: 'changan-recovery-757', title: '官军收复长安', year: 757 },
    { id: 'tibetan-changan-763', title: '吐蕃入长安', year: 763 },
  ]
  const publicOnly = lifeEnding(deadState('farmer', {
    'changan-fall-756': true,
    'changan-recovery-757': true,
    'tibetan-763': true,
    'war-an-shi': true,
  }, publicEvents))
  const publicFacts = publicOnly.facts.filter(([key]) => key === '旧事').map(([, value]) => value).join('')
  for (const phrase of ['闭户守', '地窖', '粮车']) {
    assert.ok(!publicOnly.text.includes(phrase), `public-only ending must not invent ${phrase}`)
    assert.ok(!publicFacts.includes(phrase), `public-only facts must not invent ${phrase}`)
  }
  assert.match(publicOnly.facts.find(([key]) => key === '亲历大事')[1], /潼关失守/)
  assert.match(publicOnly.facts.find(([key]) => key === '亲历大事')[1], /吐蕃入长安/)

  const personalFall = lifeEnding(deadState('farmer', {
    'story-fall-756': true, 'fall-hid-756': true,
  }, publicEvents))
  assert.match(personalFall.text, /地窖/)
  assert.ok(personalFall.facts.some(([key, value]) => key === '旧事' && /潼关/.test(value)))

  const personalTibetan = lifeEnding(deadState('farmer', {
    'story-tibetan-763': true, 'tibetan-kept-home': true,
  }, publicEvents))
  assert.match(personalTibetan.text, /门闩/)
  assert.ok(personalTibetan.facts.some(([key, value]) => key === '旧事' && /吐蕃/.test(value)))

  const betrothal = lifeEnding(deadState('farmer', { 'child-married': true }))
  assert.match(betrothal.text, /备下礼钱/)
  assert.doesNotMatch(betrothal.text, /分了出去|半间房/)
  assert.ok(betrothal.facts.some(([key, value]) => key === '家事' && /备下礼钱与庚帖/.test(value)))
  assert.ok(!betrothal.facts.some(([key, value]) => key === '家事' && /半间屋|分给了小辈/.test(value)))

  const gotHouse = lifeEnding(deadState('farmer', { 'child-married': true, 'child-got-house': true }))
  assert.match(gotHouse.text, /东屋和靠渠的田分了出去/)
  assert.ok(gotHouse.facts.some(([key, value]) => key === '家事' && /东屋和几亩田分给了小辈/.test(value)))

  const simple = lifeEnding(deadState('farmer', { 'child-married': true, 'child-married-simple': true }))
  assert.match(simple.text, /婚事从简/)
  assert.ok(simple.facts.some(([key, value]) => key === '家事' && /两桌近亲见证/.test(value)))

  for (const ending of [publicOnly, personalFall, personalTibetan, betrothal, gotHouse, simple]) {
    assert.ok(textLength(ending.text) >= 90 && textLength(ending.text) <= 160, `ending length ${textLength(ending.text)}`)
    assert.ok(!ending.text.includes('/'), 'ending text must not contain a slash placeholder')
  }
})

// 7. 789 年开局必须留在幼年，经过 790 年关辅大旱与病后观察，再在 5 岁接回主线。
test('789 年农户与陶工开局都会经过 infant-dry-spring 再回到童年主线', () => {
  for (const [roleId, story, childScene] of [
    ['farmer', 'farmer', 'story-farmer-child'],
    ['potter', 'potter', 'story-potter-child'],
  ]) {
    let state = createGame({ seed: 919, year: 789, roleId, story, survival: true })
    state = openNextEvent(state)
    assert.equal(state.pending?.eventId, roleId === 'farmer' ? 'story-farmer-birth' : 'story-potter-birth')
    state = step(state, state.pending.eventId, 'remember')
    assert.equal(state.character.age, 0)
    assert.equal(state.clock.year, 789)

    for (let guard = 0; guard < 40 && state.character.alive; guard += 1) {
      state = openNextEvent(state)
      if (state.pending?.eventId === 'infant-dry-spring') break
      if (state.pending) {
        const event = getEvent(state.pending.eventId)
        const options = availableOptions(event, state)
        if (options.length) {
          state = choose(state, event.id, options[0].id)
          continue
        }
      }
      state = advanceToNextEvent(state, undefined, MAX_AGE)
    }

    assert.equal(state.pending?.eventId, 'infant-dry-spring', `${roleId} should reach the 790 infant drought`)
    assert.equal(state.clock.year, 790)
    assert.ok(state.character.age <= 1)
    assert.ok(state.household.resources.food <= 3, `${roleId} food ${state.household.resources.food}`)

    state = step(state, 'infant-dry-spring', 'help')
    state = openNextEvent(state)
    assert.ok(
      ['infant-recovered', 'infant-lingering'].includes(state.pending?.eventId),
      `${roleId} should see a convalescence scene, got ${state.pending?.eventId}`,
    )
    state = step(state, state.pending.eventId, getEvent(state.pending.eventId).options[0].id)

    state = setAge(state, 5)
    state = openNextEvent(state)
    assert.equal(state.pending?.eventId, childScene, `${roleId} should return to the childhood main line`)
  }
})
