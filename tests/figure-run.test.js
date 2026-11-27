import assert from 'node:assert/strict'
import test from 'node:test'
import { historicalFigures } from '../src/data/figures/index.js'
import { advanceFigure, chooseFigureOption, currentFigure, currentRun, exitFigure, figureEnding, figureRoute, loadFigureGame, pendingOption, restartFigure, saveFigureGame, startFigure } from '../src/figure-run.js'
import { endingLegacies, figureBranches } from '../src/data/figures/endings.js'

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

function playFigure(figure, choices, store = storage()) {
  let game = startFigure(loadFigureGame(store), figure.id)
  while (!currentRun(game).finished) {
    const run = currentRun(game)
    const node = figureRoute(figure, run).nodes[run.node]
    const option = choices[node.id] ?? node.options[0].id
    game = chooseFigureOption(game, option)
    saveFigureGame(game, store)
    game = loadFigureGame(store)
    assert.equal(pendingOption(game)?.id, option)
    const advanced = advanceFigure(game)
    assert.notEqual(advanced, game)
    saveFigureGame(advanced, store)
    game = loadFigureGame(store)
  }
  return currentRun(game)
}

test('every route-changing choice replaces the remaining scenes and reaches a distinct ending after reload', () => {
  for (const figure of historicalFigures) {
    const main = playFigure(figure, {})
    const mainEnding = figureEnding(figure, main)
    assert.deepEqual(figureRoute(figure, main).nodes, figure.nodes)
    const mainLast = figure.nodes.at(-1)
    const mainTitles = mainLast.options.map(option => figureEnding(figure, playFigure(figure, { [mainLast.id]: option.id })).title)
    assert.equal(new Set(mainTitles).size, mainLast.options.length)
    for (const branch of figureBranches[figure.id]) {
      assert(branch.transition, `${figure.id}: branch transition`)
      const last = branch.nodes.at(-1)
      for (const [id, choices] of Object.entries(branch.exits)) {
        const fork = figure.nodes.findIndex(node => node.id === id)
        assert(fork >= 0, id)
        assert(branch.nodes[0].year >= figure.nodes[fork].year, id)
        for (const option of choices) {
          const titles = new Set()
          for (const final of last.options) {
            const run = playFigure(figure, { [id]: option, [last.id]: final.id })
            assert.equal(run.fork, fork)
            assert.deepEqual(figureRoute(figure, run).nodes.slice(fork + 1), branch.nodes)
            assert.equal(run.decisions.length, fork + 1 + branch.nodes.length)
            const ending = figureEnding(figure, run)
            assert.equal(ending.title, branch.endings[final.id].title)
            assert.notEqual(ending.title, mainEnding.title)
            assert.equal(ending.turningPoint, figure.nodes[fork].options.find(choice => choice.id === option).title)
            assert(ending.consequences.length > 0)
            titles.add(ending.title)
          }
          assert.equal(titles.size, last.options.length)
        }
      }
    }
  }
})

test('choices before the last scene can change the result of a historical route', () => {
  const figure = historicalFigures.find(item => item.id === 'zhu-yuanzhang')
  const abolished = playFigure(figure, { 'zhu-1380': 'abolish' })
  const retained = playFigure(figure, { 'zhu-1380': 'limit' })
  assert.deepEqual(abolished.decisions.at(-1), retained.decisions.at(-1))
  assert.notDeepEqual(figureEnding(figure, abolished), figureEnding(figure, retained))
})

test('old runs at a fork can branch and old runs past it keep their recorded scenes', () => {
  const figure = historicalFigures.find(item => item.id === 'li-shimin')
  const fork = figure.nodes.findIndex(node => node.id === 'li-shimin-626')
  const oldRun = node => ({
    figureId: figure.id, node, pending: null, finished: false,
    decisions: figure.nodes.slice(0, node).map((item, index) => ({ node: index, option: index === fork ? 'withdraw' : item.options[0].id })),
  })
  const reload = run => currentRun(loadFigureGame({ getItem: () => JSON.stringify({ active: figure.id, runs: { [figure.id]: run } }) }))
  const atFork = reload(oldRun(fork + 1))
  assert.equal(atFork.fork, fork)
  assert.equal(figureRoute(figure, atFork).nodes[atFork.node].id, 'li-branch-estate')
  const pastFork = reload(oldRun(fork + 2))
  assert.equal(pastFork.fork, undefined)
  assert.deepEqual(pastFork.decisions, oldRun(fork + 2).decisions)
  assert.deepEqual(figureRoute(figure, pastFork).nodes, figure.nodes)
  const completed = reload({ ...oldRun(figure.nodes.length), finished: true })
  assert.equal(figureEnding(figure, completed).title, '旧档手记')
})

test('old Qin Qiong saves keep their current scene and choices after the new 621 scene is inserted', () => {
  const figure = historicalFigures.find(item => item.id === 'qin-qiong')
  const oldNodes = figure.nodes.filter(node => node.id !== 'qin-qiong-621')
  const at = oldNodes.findIndex(node => node.id === 'qin-qiong-626')
  const decisions = oldNodes.map((node, index) => ({ node: index, option: node.options[0].id }))
  const oldRun = { figureId: figure.id, node: at, decisions: decisions.slice(0, at), pending: { option: 'gate' }, finished: false }
  const store = storage()
  saveFigureGame({ active: figure.id, runs: { [figure.id]: oldRun } }, store)
  let game = loadFigureGame(store)
  assert.equal(figureRoute(figure, currentRun(game)).nodes[at].id, 'qin-qiong-626')
  assert.equal(pendingOption(game)?.id, 'gate')
  game = advanceFigure(game)
  assert.deepEqual(currentRun(game).decisions.at(-1), { node: at, option: 'gate' })
  game = advanceFigure(chooseFigureOption(game, 'retire'))
  saveFigureGame(game, store)
  game = loadFigureGame(store)
  assert.equal(figureRoute(figure, currentRun(game)).nodes[currentRun(game).node].id, 'qin-branch-livelihood')

  const oldFinished = { ...oldRun, node: oldNodes.length, decisions, pending: null, finished: true }
  saveFigureGame({ active: figure.id, runs: { [figure.id]: oldFinished } }, store)
  const finished = currentRun(loadFigureGame(store))
  assert.deepEqual(figureRoute(figure, finished).nodes, oldNodes)
  assert.match(figureEnding(figure, finished).title, /功臣余荫/)
  const restarted = currentRun(restartFigure(game, figure.id))
  assert(figureRoute(figure, restarted).nodes.some(node => node.id === 'qin-qiong-621'))
})

test('key earlier choices change the ending title and description, not only a consequence line', () => {
  const cases = [
    ['li-shimin', 'li-shimin-627', 'relief', 'army'],
    ['qin-qiong', 'qin-qiong-626', 'guard', 'gate'],
    ['wei-zheng', 'wei-zheng-remonstrate', 'speak', 'silent'],
    ['zhu-yuanzhang', 'zhu-1380', 'abolish', 'limit'],
    ['hai-rui', 'hai-1569', 'land', 'water'],
    ['qi-jiguang', 'qi-1568', 'drill', 'wall'],
  ]
  for (const [id, nodeId, first, second] of cases) {
    const figure = historicalFigures.find(item => item.id === id)
    const a = figureEnding(figure, playFigure(figure, { [nodeId]: first }))
    const b = figureEnding(figure, playFigure(figure, { [nodeId]: second }))
    assert.notEqual(a.title, b.title, `${id}: title`)
    assert.notEqual(a.description, b.description, `${id}: description`)
  }
})


test('every key-choice legacy changes the ending title and description', () => {
  for (const figure of historicalFigures) {
    for (const legacy of endingLegacies[figure.id]) {
      for (const [option, item] of Object.entries(legacy.options)) {
        const ending = figureEnding(figure, playFigure(figure, { [legacy.node]: option }))
        assert.match(ending.title, new RegExp(item.tag), `${figure.id}/${legacy.node}/${option}`)
        assert.match(ending.description, new RegExp(item.text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${figure.id}/${legacy.node}/${option}: description`)
      }
    }
  }
})

test('several key choices combine in one ending', () => {
  const figure = historicalFigures.find(item => item.id === 'li-shimin')
  const ending = figureEnding(figure, playFigure(figure, {
    'li-shimin-618': 'army',
    'li-shimin-627': 'army',
    'li-shimin-630': 'divide',
  }))
  assert.match(ending.title, /秦王出征/)
  assert.match(ending.title, /先保军粮/)
  assert.match(ending.title, /分置突厥/)
  assert.match(ending.description, /你受封秦王后先领兵出关/)
  assert.match(ending.description, /你即位后先保军粮/)
  assert.match(ending.description, /东突厥来降后，你按部落分置/)
})

test('ordinary choices become ending footnotes without changing the main title', () => {
  const figure = historicalFigures.find(item => item.id === 'li-shimin')
  const books = figureEnding(figure, playFigure(figure, { 'li-shimin-613': 'books' }))
  const bow = figureEnding(figure, playFigure(figure, { 'li-shimin-613': 'bow' }))
  assert.equal(books.title, bow.title)
  assert.notDeepEqual(books.consequences, bow.consequences)
  assert(bow.consequences.some(text => text.includes('你练到手臂发酸')))
  assert(books.consequences.some(text => text.includes('你读了几页兵法')))
})

test('combined key choices produce a dedicated ending variant', () => {
  const cases = [
    ['li-shimin', { 'li-shimin-627': 'army', 'li-shimin-630': 'return' }, '太宗托孤 · 边军与草原'],
    ['qin-qiong', { 'qin-qiong-616': 'wounded', 'qin-qiong-626': 'stay' }, '功臣余荫 · 旧部得全'],
    ['wei-zheng', { 'wei-zheng-626': 'hold', 'wei-zheng-remonstrate': 'silent' }, '病榻留谏 · 旧属未释'],
    ['zhu-yuanzhang', { 'zhu-1380': 'limit', 'zhu-1390': 'guard' }, '开国传诏太孙 · 废相收权'],
    ['hai-rui', { 'hai-1558': 'press', 'hai-1569': 'water' }, '海瑞最后一疏 · 先催后修'],
    ['qi-jiguang', { 'qi-1568': 'pay', 'qi-1570': 'report' }, '蓟镇练兵稿 · 欠饷未清'],
  ]
  for (const [id, choices, title] of cases) {
    const figure = historicalFigures.find(item => item.id === id)
    const ending = figureEnding(figure, playFigure(figure, choices))
    assert.equal(ending.title, title)
    assert(ending.description.length > 20)
  }
})
