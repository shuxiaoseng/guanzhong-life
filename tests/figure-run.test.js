import assert from 'node:assert/strict'
import test from 'node:test'
import { historicalFigures } from '../src/data/figures/index.js'
import { advanceFigure, chooseFigureOption, currentFigure, currentRun, exitFigure, loadFigureGame, restartFigure, saveFigureGame, startFigure } from '../src/figure-run.js'

const storage = () => {
  const data = new Map()
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) }
}

test('figure run progresses node by node and reveals at the end', () => {
  const store = storage()
  let game = loadFigureGame(store)
  game = startFigure(game, 'qin-qiong')
  assert.equal(currentFigure(game).name, '秦琼')
  for (let i = 0; i < historicalFigures.find(f => f.id === 'qin-qiong').nodes.length; i++) {
    const run = currentRun(game)
    assert.equal(run.node, i)
    const node = currentFigure(game).nodes[i]
    const option = node.options[0]
    game = chooseFigureOption(game, option.id)
    assert(game.runs['qin-qiong'].pending)
    game = advanceFigure(game)
    assert.equal(game.runs['qin-qiong'].decisions.length, i + 1)
  }
  assert.equal(currentRun(game).finished, true)
  assert.equal(currentRun(game).node, currentFigure(game).nodes.length)
  saveFigureGame(game, store)
  const loaded = loadFigureGame(store)
  assert.equal(loaded.runs['qin-qiong'].finished, true)
  assert.equal(loaded.runs['qin-qiong'].decisions.length, currentFigure(loaded).nodes.length)
  assert.equal(exitFigure(loaded).active, null)
  assert.equal(restartFigure(loaded, 'qin-qiong').runs['qin-qiong'].node, 0)
})

test('invalid figure choices do not advance', () => {
  let game = startFigure(loadFigureGame(storage()), 'hai-rui')
  const before = currentRun(game)
  game = chooseFigureOption(game, 'not-a-real-option')
  assert.deepEqual(currentRun(game), before)
  game = advanceFigure(game)
  assert.equal(currentRun(game).node, 0)
})
