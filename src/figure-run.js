import { historicalFigures, figureById } from './data/figures/index.js'

const saveKey = 'a-life-in-history-figures-v1'
const initial = () => ({ active: null, runs: {} })
const validFigure = id => historicalFigures.some(figure => figure.id === id)

export function loadFigureGame(storage) {
  try {
    const target = storage ?? localStorage
    const data = JSON.parse(target.getItem(saveKey))
    if (!data || typeof data !== 'object') return initial()
    const runs = {}
    for (const [id, run] of Object.entries(data.runs ?? {})) {
      if (!validFigure(id) || !run || typeof run !== 'object') continue
      const figure = figureById(id)
      const node = Number.isInteger(run.node) ? Math.max(0, Math.min(run.node, figure.nodes.length)) : 0
      const decisions = Array.isArray(run.decisions) ? run.decisions.filter(item =>
        item && Number.isInteger(item.node) && typeof item.option === 'string') : []
      const pending = run.pending && typeof run.pending.option === 'string' ? { option: run.pending.option } : null
      runs[id] = { figureId: id, node, decisions, pending, finished: run.finished === true || node >= figure.nodes.length }
    }
    return { active: validFigure(data.active) && runs[data.active] ? data.active : null, runs }
  } catch {
    return initial()
  }
}

export function saveFigureGame(game, storage) {
  try {
    ;(storage ?? localStorage).setItem(saveKey, JSON.stringify(game))
  } catch {
    // Storage can be unavailable in private mode; the session still works in memory.
  }
}

export function startFigure(game, figureId) {
  if (!validFigure(figureId)) return game
  const run = { figureId, node: 0, decisions: [], pending: null, finished: false }
  return { active: figureId, runs: { ...game.runs, [figureId]: run } }
}

export function restartFigure(game, figureId) {
  return startFigure(game, figureId)
}

export function chooseFigureOption(game, optionId) {
  const run = currentRun(game)
  if (!run || run.finished || run.pending) return game
  const figure = figureById(run.figureId)
  const node = figure.nodes[run.node]
  if (!node?.options.some(option => option.id === optionId)) return game
  return {
    ...game,
    runs: { ...game.runs, [run.figureId]: { ...run, pending: { option: optionId } } },
  }
}

export function advanceFigure(game) {
  const run = currentRun(game)
  if (!run || run.finished || !run.pending) return game
  const figure = figureById(run.figureId)
  const node = figure.nodes[run.node]
  const option = node?.options.find(item => item.id === run.pending.option)
  if (!option) return game
  const decisions = [...run.decisions, { node: run.node, option: option.id }]
  const next = run.node + 1
  return {
    ...game,
    runs: {
      ...game.runs,
      [run.figureId]: {
        ...run,
        node: next,
        decisions,
        pending: null,
        finished: next >= figure.nodes.length,
      },
    },
  }
}

export function exitFigure(game) {
  return { ...game, active: null }
}

export function currentRun(game) {
  return game?.active ? game.runs?.[game.active] ?? null : null
}

export function currentFigure(game) {
  const run = currentRun(game)
  return run ? figureById(run.figureId) : null
}

export function pendingOption(game) {
  const run = currentRun(game)
  return run?.pending ? figureById(run.figureId)?.nodes[run.node]?.options.find(option => option.id === run.pending.option) : null
}

export function figureDone(game) {
  const run = currentRun(game)
  return Boolean(run?.finished)
}
