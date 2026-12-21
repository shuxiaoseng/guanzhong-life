import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, advanceToNextEvent, choose, createGame, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent, storyEvents } from '../game/content/index.js'
import { createInitialState, MAX_AGE, migrateState, setAge } from '../game/model.js'

// 一局完整人生的节奏验收：同一颗种子下，四条农户线与陶工都必须走到晚年寿终，
// 青壮年两段要有足够抉择，老年不能再被几十个日常事件灌满，且不能一脚跨过多年。
const SEED = 1000
const LINES = ['water', 'ox', 'grain', 'study', 'potter']
const BIRTH_SCENES = new Set(['story-farmer-birth', 'story-potter-birth', 'story-wealthy-birth', 'story-gentry-birth', 'story-clerk-birth', 'story-merchant-birth', 'story-aristocrat-birth', 'story-monk-birth'])
const WAR_SCENES = new Set(['story-war-service'])

const bandOf = age => age <= 14 ? '0-14' : age <= 29 ? '15-29' : age <= 49 ? '30-49' : age <= 59 ? '50-59' : '60+'

function play(line, seed = SEED) {
  let state = line === 'potter'
    ? createGame({ seed, year: 739, roleId: 'potter', story: 'potter', survival: true })
    : createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer', survival: true })
  const ages = []
  const bands = { '0-14': 0, '15-29': 0, '30-49': 0, '50-59': 0, '60+': 0 }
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
    const age = state.character.age
    ages.push(age)
    bands[bandOf(age)] += 1
    const chosen = event.id === 'story-farmer-child'
      ? options.find(option => option.id === line) ?? options[0]
      : options[0]
    state = choose(state, event.id, chosen.id)
    state = openNextEvent(state)
    if (!state.pending && state.character.alive) {
      state = openNextEvent(advanceToNextEvent(state, undefined, MAX_AGE))
    }
  }
  return { state, ages, bands }
}

for (const line of LINES) {
  test(`739 ${line} 线在 survival 下走到晚年寿终，且青壮年不空、老年不扎堆`, () => {
    const { state, ages, bands } = play(line)

    assert.ok(state.character.age >= 60 && state.character.age <= MAX_AGE, `${line} ended at ${state.character.age}`)
    assert.equal(state.character.alive, false)
    assert.equal(state.character.death?.reason, 'age', `${line} died of ${state.character.death?.reason}`)
    assert.ok(bands['15-29'] >= 10, `${line}: 15-29 only ${bands['15-29']} choices`)
    assert.ok(bands['30-49'] >= 10, `${line}: 30-49 only ${bands['30-49']} choices`)
    assert.ok(bands['60+'] <= 20, `${line}: 60+ has ${bands['60+']} choices`)

    // 六岁以后，相邻两次抉择不应出现十年一跳；晚年事件池稀疏时，安静的几年可以稍长。
    const adultAges = ages.filter(age => age >= 6)
    const maxGap = adultAges.slice(1).reduce((max, age, index) => Math.max(max, age - adultAges[index]), 0)
    assert.ok(maxGap <= 8, `${line}: adjacent choices jump ${maxGap} years`)
  })
}

test('故事幕只保留出生五年的婴儿期跨越，其余都按自然耗时推进', () => {
  for (const event of storyEvents) {
    for (const option of event.options ?? []) {
      const label = `${event.id}/${option.id}`
      if (BIRTH_SCENES.has(event.id)) {
        assert.equal(typeof option.days, 'function', `${label} should decide the birth skip from the start year`)
        assert.equal(option.days({ clock: { year: 739 } }), 5 * 360, `${label} should keep the five-year skip for 739`)
        assert.equal(option.days({ clock: { year: 789 } }), 90, `${label} should only advance one season for 789`)
        assert.equal(option.days({ clock: { year: 788 } }), 90, `${label} should only advance one season for 788`)
        assert.equal(option.days({ clock: { year: 790 } }), 90, `${label} should only advance one season for 790`)
        continue
      }
      assert.ok(Number.isInteger(option.days) && option.days > 0, `${label} needs positive integer days`)
      if (WAR_SCENES.has(event.id)) {
        assert.ok(option.days <= 180, `${label} war service should stay within one winter`)
        continue
      }
      assert.ok(option.days <= 60, `${label} still hard-jumps ${option.days} days`)
    }
  }
})

const quietFarmer = (age = 30) => {
  const state = setAge(createGame({ seed: SEED, year: 739, roleId: 'farmer', survival: true }), age)
  state.story = { ...state.story, scene: null }
  state.world.location = 'home'
  state.eventState.lastDailyDay = state.clock.day
  return state
}

test('survival 下普通日常按 240/360 天节律打开，排期与集市场景不受限', () => {
  const young = quietFarmer(30)
  assert.equal(openNextEvent(young).pending, null, 'same-day ordinary event should be gated')

  const youngDue = openNextEvent(advance(young, 240))
  assert.ok(youngDue.pending, 'a young ordinary event should open after 240 days')

  const elder = quietFarmer(60)
  assert.equal(openNextEvent(elder).pending, null)
  const elderEarly = openNextEvent(advance(elder, 240))
  assert.equal(elderEarly.pending, null, 'elder cadence should still be 360 days')
  const elderDue = openNextEvent(advance(elder, 360))
  assert.ok(elderDue.pending, 'an elder ordinary event should open after 360 days')

  const scheduled = quietFarmer(30)
  scheduled.world.flags['field-watered'] = true
  scheduled.scheduled = [{ eventId: 'farmer-harvest', dueDay: scheduled.clock.day, reason: 'test' }]
  assert.equal(openNextEvent(scheduled).pending.eventId, 'farmer-harvest')

  const market = quietFarmer(30)
  market.world.location = 'market'
  const opened = openNextEvent(market)
  assert.ok(opened.pending)
  assert.ok(getEvent(opened.pending.eventId).location, 'market continuation should bypass cadence')

  // 既有单测夹具（survival=false）不套用时时节律，保持原来的抽选行为。
  const legacy = setAge(createGame({ seed: SEED, year: 739, roleId: 'farmer' }), 30)
  legacy.eventState.lastDailyDay = legacy.clock.day
  assert.ok(openNextEvent(legacy).pending, 'survival=false fixtures should stay ungated')
})

test('旧存档没有 lastDailyDay 时迁移为 0，从下一次日常重新起算', () => {
  const withoutField = createInitialState({ seed: 7 })
  delete withoutField.eventState.lastDailyDay
  assert.equal(migrateState(withoutField).eventState.lastDailyDay, 0)

  const withoutEventState = createInitialState({ seed: 8 })
  delete withoutEventState.eventState
  const migrated = migrateState(withoutEventState)
  assert.equal(migrated.eventState.lastDailyDay, 0)
  assert.deepEqual(migrated.eventState.counts, {})
  assert.deepEqual(migrated.eventState.lastDay, {})
})
