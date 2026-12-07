import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, openNextEvent } from '../game/engine.js'
import { setAge } from '../game/model.js'

const base = seed => {
  const state = setAge(createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer' }), 16)
  state.story = {
    ...state.story,
    line: 'water',
    scene: 'story-water-ox',
    resume: null,
    interrupts: [],
    history: [],
  }
  state.clock.year = 755
  state.world.year = 755
  return state
}
const pending = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const step = (state, id, optionId) => choose(pending(state, id), id, optionId)

test('the 755 war interrupt can pause and resume a water scene', () => {
  let exposed = null
  for (let seed = 1; seed <= 40; seed++) {
    const state = openNextEvent(base(seed))
    if (state.pending?.eventId === 'story-war-755') { exposed = state; break }
  }
  assert.ok(exposed, 'expected at least one exposed seed')
  assert.equal(exposed.story.resume, 'story-water-ox')

  const heard = step(exposed, 'story-war-755', 'heard')
  assert.equal(heard.story.scene, 'story-water-ox')
  assert.equal(heard.story.resume, null)
  assert.equal(heard.world.flags['war-heard'], true)
  assert.match(heard.story.history.at(-1).title, /募兵/)
})

test('enlisting diverts into a war scene and returns to the original line', () => {
  let exposed = null
  for (let seed = 1; seed <= 40; seed++) {
    const state = openNextEvent(base(seed))
    if (state.pending?.eventId === 'story-war-755') { exposed = state; break }
  }
  assert.ok(exposed)
  const enlisted = step(exposed, 'story-war-755', 'enlist')
  assert.equal(enlisted.story.scene, 'story-war-service')
  assert.equal(enlisted.story.resume, 'story-water-ox')

  const back = step(enlisted, 'story-war-service', 'endure')
  assert.equal(back.story.scene, 'story-water-ox')
  assert.equal(back.story.resume, null)
  assert.equal(back.world.flags['war-served'], true)
})

test('an interrupt does not fire outside its year or region', () => {
  let state = base(1)
  state.clock.year = 754
  state.world.year = 754
  state = openNextEvent(state)
  assert.notEqual(state.pending?.eventId, 'story-war-755')

  state = base(1)
  state.world.place = '江南'
  state.clock.year = 755
  state.world.year = 755
  state = openNextEvent(state)
  assert.notEqual(state.pending?.eventId, 'story-war-755')
})

test('a drought interrupt is tied to 790 and can be resumed', () => {
  let exposed = null
  for (let seed = 1; seed <= 40; seed++) {
    let state = base(seed)
    state.clock.year = 790
    state.world.year = 790
    state.world.place = '关中'
    state.story.scene = 'story-water-middle'
    state.story.line = 'water'
    state = setAge(state, 30)
    const opened = openNextEvent(state)
    if (opened.pending?.eventId === 'story-drought-790') { exposed = opened; break }
  }
  assert.ok(exposed)
  const well = step(exposed, 'story-drought-790', 'water')
  assert.equal(well.story.scene, 'story-water-middle')
  assert.equal(well.world.flags['drought-took-water'], true)
})

test('the 792 flood only interrupts households in the flooded regions', () => {
  const make = (place, seed) => {
    const state = base(seed)
    state.clock.year = 792
    state.world.year = 792
    state.world.place = place
    state.story.scene = 'story-study-old'
    state.story.line = 'study'
    return setAge(state, 53)
  }
  for (let seed = 1; seed <= 40; seed++) {
    const guanzhong = openNextEvent(make('关中', seed))
    assert.notEqual(guanzhong.pending?.eventId, 'story-flood-792')
  }
  let exposed = null
  for (let seed = 1; seed <= 40; seed++) {
    const jiangnan = openNextEvent(make('江南', seed))
    if (jiangnan.pending?.eventId === 'story-flood-792') { exposed = jiangnan; break }
  }
  assert.ok(exposed)
  const relief = step(exposed, 'story-flood-792', 'relief')
  assert.equal(relief.story.scene, 'story-study-old')
  assert.equal(relief.world.flags['relief-registered'], true)
})

test('a story-line farmer can marry and have a child without leaving the line', () => {
  const state = base(2)
  state.character.age = 22
  state.clock.year = 761
  state.world.year = 761
  state.story.scene = 'story-water-middle'
  state.story.interrupts = ['story-war-755', 'story-tax-780', 'story-jingyuan-783', 'story-locust-784', 'story-drought-790', 'story-flood-792']

  const married = openNextEvent(state)
  assert.equal(married.pending?.eventId, 'story-family-marriage')
  const wed = step(married, 'story-family-marriage', 'marry')
  assert.equal(wed.world.flags['married'], true)
  assert.equal(wed.story.scene, 'story-water-middle')

  const child = openNextEvent(wed)
  assert.equal(child.pending?.eventId, 'story-family-child')
  const born = step(child, 'story-family-child', 'care')
  assert.equal(born.world.flags['child'], true)
  assert.equal(born.household.children.length, 1)
})

test('中男杂徭作为故事中断，在 16–20 岁插入并 resume 原线', () => {
  let exposed = null
  for (let seed = 1; seed <= 80; seed++) {
    const state = base(seed)
    state.clock.year = 760
    state.world.year = 760
    state.story.interrupts = ['story-war-755']
    const opened = openNextEvent(state)
    if (opened.pending?.eventId === 'story-corvee-teen') { exposed = opened; break }
  }
  assert.ok(exposed, 'expected at least one exposed seed')
  assert.equal(exposed.story.resume, 'story-water-ox')
  const next = step(exposed, 'story-corvee-teen', 'serve')
  assert.equal(next.story.scene, 'story-water-ox')
  assert.equal(next.world.flags['corvee-teen-served'], true)
})
