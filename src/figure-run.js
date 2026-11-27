import { historicalFigures, figureById } from './data/figures/index.js'
import { endingConsequences, endingLegacies, endingVariants, figureBranches, historicalEndings } from './data/figures/endings.js'

const saveKey = 'a-life-in-history-figures-v1'
const qinStoryRevision = 2
const initial = () => ({ active: null, runs: {} })
const validFigure = id => historicalFigures.some(figure => figure.id === id)
const branchFor = (figure, nodeId, choice) =>
  figureBranches[figure.id]?.find(branch => branch.exits[nodeId]?.includes(choice))

function mainNodesFor(figure, run) {
  // Earlier Qin saves index their choices against a story without the 621 event.
  return figure.id === 'qin-qiong' && run.storyRevision !== qinStoryRevision
    ? figure.nodes.filter(node => node.id !== 'qin-qiong-621') : figure.nodes
}

export function figureRoute(figure, run) {
  const main = mainNodesFor(figure, run)
  const fork = run.decisions.find(decision => decision.node === run.fork)
  const branch = fork && branchFor(figure, main[fork.node]?.id, fork.option)
  const nodes = branch ? [...main.slice(0, fork.node + 1), ...branch.nodes] : main
  return { nodes, branch, fork }
}

export function loadFigureGame(storage) {
  try {
    const target = storage ?? localStorage
    const data = JSON.parse(target.getItem(saveKey))
    if (!data || typeof data !== 'object') return initial()
    const runs = {}
    for (const [id, run] of Object.entries(data.runs ?? {})) {
      if (!validFigure(id) || !run || typeof run !== 'object') continue
      const figure = figureById(id)
      const decisions = Array.isArray(run.decisions) ? run.decisions.filter(item =>
        item && Number.isInteger(item.node) && typeof item.option === 'string') : []
      const resumeAt = Number.isInteger(run.node) ? run.node : 0
      const savedFork = decisions.find(decision => decision.node === run.fork && decision.node < resumeAt)
      const legacyFork = !run.finished && !run.pending && decisions.find(decision => decision.node === resumeAt - 1)
      const split = savedFork ?? legacyFork
      const storyRevision = id === 'qin-qiong' && run.storyRevision === qinStoryRevision ? qinStoryRevision : undefined
      const main = mainNodesFor(figure, { storyRevision })
      const fork = split && branchFor(figure, main[split.node]?.id, split.option) ? split.node : undefined
      const { nodes } = figureRoute(figure, { decisions, fork, storyRevision })
      const node = Math.max(0, Math.min(resumeAt, nodes.length))
      const pending = nodes[node]?.options.some(option => option.id === run.pending?.option)
        ? { option: run.pending.option } : null
      runs[id] = { figureId: id, node, decisions, pending, finished: run.finished === true || node >= nodes.length,
        ...(fork === undefined ? {} : { fork }), ...(storyRevision === undefined ? {} : { storyRevision }) }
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
  const run = { figureId, node: 0, decisions: [], pending: null, finished: false,
    ...(figureId === 'qin-qiong' ? { storyRevision: qinStoryRevision } : {}) }
  return { active: figureId, runs: { ...game.runs, [figureId]: run } }
}

export function restartFigure(game, figureId) {
  return startFigure(game, figureId)
}

export function chooseFigureOption(game, optionId) {
  const run = currentRun(game)
  if (!run || run.finished || run.pending) return game
  const figure = figureById(run.figureId)
  const node = figureRoute(figure, run).nodes[run.node]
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
  const { nodes, branch } = figureRoute(figure, run)
  const node = nodes[run.node]
  const option = node?.options.find(item => item.id === run.pending.option)
  if (!option) return game
  const decisions = [...run.decisions, { node: run.node, option: option.id }]
  const newBranch = !branch && branchFor(figure, node.id, option.id)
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
        ...(newBranch ? { fork: run.node } : {}),
        finished: !newBranch && next >= nodes.length,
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
  if (!run?.pending) return null
  const { nodes } = figureRoute(currentFigure(game), run)
  return nodes[run.node]?.options.find(option => option.id === run.pending.option) ?? null
}

export function figureEnding(figure, run) {
  if (!run.finished) return null
  const { nodes, branch, fork } = figureRoute(figure, run)
  const final = run.decisions.find(decision => decision.node === nodes.length - 1)
  if (!branch && run.decisions.some(decision => branchFor(figure, nodes[decision.node]?.id, decision.option))) {
    return { title: '旧档手记', description: '此处保留旧版存档中走过的人生。重走时，关键抉择会改变后续。' }
  }
  let ending = (branch?.endings ?? historicalEndings[figure.id])?.[final?.option] ?? figure.reveal
  const legacies = !branch ? (endingLegacies[figure.id] ?? []) : []
  const variant = !branch ? (endingVariants[figure.id] ?? []).find(item => {
    if (item.final && item.final !== final?.option) return false
    return Object.entries(item.when).every(([nodeId, option]) => {
      const index = nodes.findIndex(node => node.id === nodeId)
      return index >= 0 && run.decisions.find(decision => decision.node === index)?.option === option
    })
  }) : null
  if (variant) {
    ending = { title: variant.title, description: variant.description }
  } else {
    const legacyTexts = legacies.flatMap(legacy => {
      const legacyNode = nodes.findIndex(node => node.id === legacy.node)
      const decision = legacyNode >= 0 ? run.decisions.find(item => item.node === legacyNode) : null
      return decision && legacy.options[decision.option] ? [legacy.options[decision.option]] : []
    })
    if (legacyTexts.length) {
      ending = {
        ...ending,
        title: `${ending.title}${legacyTexts.map(item => ` · ${item.tag}`).join('')}`,
        description: `${legacyTexts.map(item => item.text).join(' ')} ${ending.description}`,
      }
    }
  }
  const turningPoint = fork && nodes[fork.node].options.find(option => option.id === fork.option)?.title
  const legacyNodes = new Set(legacies.map(legacy => nodes.findIndex(node => node.id === legacy.node)))
  const finalNode = nodes.length - 1
  const consequences = run.decisions.flatMap(({ node, option }) => {
    if (node === finalNode || legacyNodes.has(node)) return []
    const specific = endingConsequences[nodes[node]?.id]?.[option]
    if (specific) return [specific]
    const chosen = nodes[node]?.options.find(item => item.id === option)
    return chosen ? [chosen.outcome] : []
  })
  return { ...ending, turningPoint, consequences }
}

export function figureDone(game) {
  const run = currentRun(game)
  return Boolean(run?.finished)
}
