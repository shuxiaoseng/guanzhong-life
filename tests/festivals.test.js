import test from 'node:test'
import assert from 'node:assert/strict'
import { createGame } from '../game/engine.js'
import { availableOptions, matches, resolveEvent, validateEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { setAge } from '../game/model.js'

const ids = ['life-zhonghe', 'life-duanwu', 'life-new-year', 'life-chongyang']

test('four festival scenes are registered, sourced and keep the 90-150 character text', () => {
  for (const id of ids) {
    const event = getEvent(id)
    assert.ok(event, `${id} registered`)
    assert.deepEqual(validateEvent(event), [], id)
    assert.equal(event.basis, 'inference', id)
    assert.ok(event.source?.title && event.source?.quote, `${id} source`)
    assert.ok(event.historyNote && event.historyNote.length > 30, `${id} historyNote`)
    assert.ok(['spring', 'summer', 'autumn', 'winter'].some(season => event.seasons.includes(season)), id)
    for (const state of [setAge(createGame({ seed: 1, year: 790, roleId: 'farmer' }), 40), setAge(createGame({ seed: 2, year: 790, roleId: 'potter' }), 40)]) {
      const view = resolveEvent(event, state)
      const length = [...view.text].length
      assert.ok(length >= 90 && length <= 150, `${id} text ${length}`)
      assert.ok(!view.text.includes('/'), id)
      assert.ok(view.options.length >= 2 && view.options.length <= 3, id)
      for (const option of view.options) {
        assert.ok(Number.isInteger(option.days) && option.days <= 60, `${id}/${option.id} days`)
        assert.ok(option.title && option.outcome, `${id}/${option.id}`)
        assert.ok(Array.isArray(option.effects) && option.effects.length, `${id}/${option.id} effects`)
      }
    }
  }
})

test('中和节 only opens from 790, when the edict took effect', () => {
  const before = setAge(createGame({ seed: 3, year: 789, roleId: 'farmer' }), 50)
  const after = setAge(createGame({ seed: 3, year: 790, roleId: 'farmer' }), 51)
  assert.equal(matches(getEvent('life-zhonghe').requires, before), false)
  assert.equal(matches(getEvent('life-zhonghe').requires, after), true)
  assert.ok(availableOptions(getEvent('life-zhonghe'), after).length >= 1)
})

test('festival choices leave readable echoes in the closing facts', () => {
  const cases = [
    ['joined-zhonghe', '中和节'],
    ['duanwu-zongzi', '角黍'],
    ['duanwu-race', '竞渡'],
    ['kept-new-year-watch', '岁除'],
    ['new-year-shared', '隔壁孤老'],
    ['climbed-chongyang', '重阳'],
    ['sold-chrysanthemum', '采菊'],
  ]
  for (const [flag, phrase] of cases) {
    const state = setAge(createGame({ seed: 4, year: 800, roleId: 'farmer' }), 70)
    state.world.flags[flag] = true
    state.character.alive = false
    state.character.death = { reason: 'age', year: 800, age: 70, place: state.world.place, season: 'spring' }
    const ending = lifeEnding(state)
    assert.ok(ending.facts.some(([, text]) => typeof text === 'string' && text.includes(phrase)), flag)
  }
})
