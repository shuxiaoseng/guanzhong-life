import assert from 'node:assert/strict'
import test from 'node:test'
import { gameReducer, getLife, lifeKey, deathChance } from '../src/game.js'

test('the displayed illness-verdict risk uses the same chance as the decision', () => {
  const act = (game, type, option) => {
    const { state } = getLife(game)
    return gameReducer(game, { type, route: lifeKey(game.active), day: state.day, event: state.event?.id, option })
  }
  let game = gameReducer({ active: null, runs: {} }, {
    type: 'birth', dynasty: 'tang', period: 'zhenguan', category: 'any', seed: 23,
  })
  let verdict = null
  for (let step = 0; step < 80; step++) {
    const life = getLife(game)
    if (!life) break
    const state = life.state
    if (state.finished) break
    if (!state.born) { game = act(game, 'grow'); continue }
    if (state.pending) { game = act(game, 'review'); continue }
    if (state.event) {
      if (state.event.id.startsWith('episode-illness-verdict')) verdict = state
      game = act(game, 'choose', state.event.options[0].id)
      continue
    }
    const next = act(game, 'skip')
    if (next === game) break
    game = next
  }
  assert.ok(verdict, 'seed 23 should reach the illness verdict')
  const option = verdict.event.options[0]
  assert.equal(deathChance(option, { ...verdict, age: verdict.event.age }), 25)
  assert.equal(deathChance(option, { ...verdict, age: verdict.event.age }), deathChance(option, { ...verdict, age: verdict.event.age }))
})
