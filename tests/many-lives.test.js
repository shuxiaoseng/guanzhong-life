import test from 'node:test'
import assert from 'node:assert/strict'
import { advanceToNextEvent, choose, createGame, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { MAX_AGE, setAge } from '../game/model.js'

// 变招走查：固定种子、按事件 id 轮换选项，防止只有“首选项”路径被测到。
const pickFor = (event, options, index) => {
  if (event.id === 'story-farmer-child') return options[index % options.length]
  if (event.id === 'common-marriage' || event.id === 'story-family-marriage') return options[index % options.length]
  return options[(index + 1) % options.length]
}

function play(index) {
  const role = index % 3 === 0 ? 'potter' : 'farmer'
  const mode = index % 4 === 0 ? 'adult' : role === 'potter' ? 'potter' : 'farmer'
  let state = mode === 'adult'
    ? setAge(createGame({ seed: 5000 + index, year: 755, roleId: role, story: 'adult', survival: true }), 16)
    : createGame({ seed: 5000 + index, year: 739, roleId: role, story: role, survival: true })
  const seenEra = new Set()
  for (let guard = 0; guard < 900 && state.character.alive; guard += 1) {
    state = openNextEvent(state)
    if (!state.pending) { state = advanceToNextEvent(state, undefined, MAX_AGE); continue }
    const event = getEvent(state.pending.eventId)
    const options = availableOptions(event, state)
    assert.ok(options.length > 0, `${event.id} at age ${state.character.age} has no options`)
    if (event.id.startsWith('life-')) seenEra.add(event.id)
    state = choose(state, event.id, pickFor(event, options, guard).id)
  }
  return { state, seenEra }
}

test('变招人生不会软锁，终卷长度与时代事件都成立', () => {
  const allEra = new Set()
  for (let index = 0; index < 12; index += 1) {
    const { state, seenEra } = play(index)
    for (const id of seenEra) allEra.add(id)
    assert.equal(state.character.alive, false, `life ${index} did not end`)
    const ending = lifeEnding(state)
    const length = [...ending.text].length
    assert.ok(length >= 90 && length <= 160, `life ${index} ending ${length}`)
    assert.ok(!ending.text.includes('/'), `life ${index} slash`)
    assert.ok(state.journal.length >= 30, `life ${index} too short: ${state.journal.length}`)
  }
  assert.ok(allEra.size >= 6, `only ${allEra.size} ordinary-life events seen: ${[...allEra]}`)
})
