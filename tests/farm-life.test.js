import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'
import { lifeEnding } from '../game/ending.js'

test('a quiet farmer life before the war still has ordinary decisions', () => {
  let state = setAge(createGame({ seed: 201, year: 740, roleId: 'farmer' }), 20)
  let guard = 0
  while (state.clock.year < 743 && guard < 400) {
    state = openNextEvent(state)
    if (state.pending) {
      const event = getEvent(state.pending.eventId)
      const options = availableOptions(event, state)
      assert.ok(options.length, `no options for ${event.id}`)
      const choice = event.id === 'market-toll-entry' ? options.find(item => item.id === 'leave') ?? options[0] : options[0]
      state = choose(state, event.id, choice.id)
    } else {
      state = advance(state, 30)
    }
    guard += 1
  }
  assert.ok(state.journal.length >= 6, `only ${state.journal.length} decisions`)
  // 740 年新增开元盛世的公共事件，但这一段仍应没有战乱、旱蝗或挟势科敛。
  assert.deepEqual(state.world.public.map(item => item.id), ['kaiyuan-heyday-740'])
  assert.equal(state.world.flags['wrongful-toll-seen'], undefined)
  assert.equal(state.character.record.length, 0)
})

test('the two-tax scene is registered but only appears in some 780 lives', () => {
  const seen = []
  for (let seed = 1; seed <= 24; seed++) {
    let state = setAge(createGame({ seed, year: 780, roleId: 'farmer' }), 30)
    state.clock.year = 780
    const has = eligibleEvents(state).some(item => item.event.id === 'farmer-two-tax-register')
    seen.push(has)
    state.clock.year = 779
    assert.ok(!eligibleEvents(state).some(item => item.event.id === 'farmer-two-tax-register'))
    state.clock.year = 781
    assert.ok(!eligibleEvents(state).some(item => item.event.id === 'farmer-two-tax-register'))
  }
  assert.ok(seen.some(Boolean))
  assert.ok(seen.some(value => !value))
})

test('an external scene changes this year without erasing the farm line', () => {
  let state = setAge(createGame({ seed: 7, year: 780, roleId: 'farmer' }), 30)
  state.clock.year = 780
  state.world.flags['sold-harvest'] = true
  state.world.flags['kept-ox-promise'] = true
  state.character.study = state.character.study ?? { stage: 'none' }
  const event = getEvent('farmer-two-tax-register')
  const option = availableOptions(event, state).find(item => item.id === 'hide')
  assert.ok(option)
  const after = choose({ ...state, pending: { eventId: event.id } }, event.id, 'hide')
  assert.equal(after.world.flags['two-tax-hidden-field'], true)
  assert.equal(after.world.flags['sold-harvest'], true)
  assert.equal(after.world.flags['kept-ox-promise'], true)
})

test('a farmer who never married or had children still gets a coherent ending', () => {
  const state = setAge(createGame({ seed: 211, year: 750, roleId: 'farmer' }), 70)
  state.character.alive = false
  state.character.death = { reason: 'age', year: 760, age: 70, place: state.world.place, season: 'winter' }
  const ending = lifeEnding(state)
  assert.ok(ending)
  assert.match(ending.text, /屋里没有等你的人/)
  assert.equal(ending.facts.find(([key]) => key === '子女')[1], '无')
})
