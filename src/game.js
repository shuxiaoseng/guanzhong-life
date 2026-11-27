import { campaigns } from './data/campaigns.js'
import { birthTraits } from './character-growth.js'
import { familiesFor, getPeriod } from './data/calendar.js'
import { resolveEvent } from './effects.js'
import { advanceTimeline, readTimeline } from './timeline.js'
import { chanceHistoryFor, lastAge } from './life-rules.js'
import { civilDateLabel, daysInYear, firstDayOfAge, lifeDate, withBirthday } from './life-date.js'
import { randomFor } from './event-chances.js'
import { originFromSave, resolveOrigin } from './origins.js'
import { dailyHistoryDays, isLightDailyResult } from './daily-life.js'
import { conductRepayment } from './data/events/conduct.js'
import { lifeRecap } from './life-recap.js'

export { changedMetrics, formatAdjustment, formatStat, getPressures, metricKeys, metrics, resolveEvent } from './effects.js'
export { deathChance, successChance } from './life-events.js'

const byId = new Map(campaigns.map(campaign => [campaign.id, campaign]))
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key)
const saveKey = 'a-life-in-history-v2'
const legacyKey = 'a-life-in-history-v1'
const initialGame = () => ({ active: null, runs: {} })

export const routeKey = (dynasty, category, period) => period ? `${dynasty}:${period}:${category}` : `${dynasty}:${category}`
export const dateLabel = date => [date.year ? civilDateLabel(date) : null, `${date.age} 岁`, date.place].filter(Boolean).join(' · ')
export const lifeKey = ({ dynasty, category, period }) => routeKey(dynasty, category, period)
export const getTrack = (dynasty, category) => byId.get(dynasty)?.tracks[category]

export function drawFamily(dynasty, category, period, random = Math.random) {
  const families = period ? familiesFor(dynasty, period, category) : getTrack(dynasty, category)?.families
  if (!families?.length) return undefined
  const candidates = families.filter(family => (family.weight ?? 1) > 0)
    .sort((first, second) => first.id < second.id ? -1 : first.id > second.id ? 1 : 0)
  const weights = candidates.reduce((total, family) => total + (family.weight ?? 1), 0)
  let ticket = random() * weights
  return candidates.find(family => (ticket -= family.weight ?? 1) < 0) ?? candidates[candidates.length - 1]
}

export function findFamily(dynasty, category, id, period) {
  const families = period ? familiesFor(dynasty, period, category) : getTrack(dynasty, category)?.families
  return families?.find(family => family.id === id)
}

export function familyForRun(dynasty, category, period, run) {
  if (!run) return undefined
  return originFromSave(run.origin, run.family, dynasty, period) ?? findFamily(dynasty, category, run.family, period)
}

export function getLife(game) {
  const { active, runs } = game
  if (!active) return null
  const { dynasty, category } = active
  const campaign = byId.get(dynasty)
  const run = runs[lifeKey(active)]
  const family = familyForRun(dynasty, category, active.period, run)
  if (!family) return null
  const period = withBirthday(getPeriod(dynasty, active.period), run.birthDay)
  const state = period ? readTimeline(dynasty, period, family, run) : readRun(getTrack(dynasty, category), family, run)
  return { campaign, category, family, period, state }
}

export function readRun(track, family, run) {
  const events = [family.event, ...track.events]
  const journal = []
  let stats = family.initial
  let role = null
  for (const [index, event] of events.entries()) {
    const decision = run.decisions[index]
    const option = decision?.event === event.id ? event.options.find(item => item.id === decision.option) : null
    if (!option) break
    const entry = resolveEvent(stats, event, option, journal)
    journal.push(entry)
    stats = entry.stats
    role = option.role ?? role
  }

  const born = run.born || journal.length > 0
  const reviewed = Math.min(run.reviewed, journal.length)
  const pending = born && journal.length > reviewed ? journal[journal.length - 1] : null
  const finished = !pending && journal.length === events.length
  const event = pending?.event ?? events[journal.length] ?? events[events.length - 1]
  return { born, stats, events, role, journal, reviewed, pending, event, finished }
}

export function conclude(state) {
  const { stats, role, death, capped } = state
  const moments = lifeRecap(state)
  if (death) {
    const health = Math.round(stats.health)
    const means = Math.round(stats.means)
    const hint = health <= 0 ? '最后康健已经耗尽。' : health < 25 ? '最后几日，康健已很弱。' : ''
    return { title: death.cause, description: `${death.description} 本局最后：康健 ${health}，家计 ${means}。${hint}`, moments }
  }
  if (capped) return { title: '走到百岁之后', description: '这一生记到了这里。家人、营生和沿途的遭遇，都留在你的人生手记里。', moments }
  const description = role ? `你曾靠做${role}谋生。` : ''
  if (stats.health < 45) return { title: '劳碌半生', description: description + '这些年费了不少气力。晚年你最盼的，是吃得下一餐饭，睡得着一夜觉。', moments }
  if (stats.ties >= 80) return { title: '邻里有念', description: description + '年纪大了，仍有人记得你搭过的手。坊门或村口，总有人等着同你叙话。', moments }
  if (stats.learning >= 75) return { title: '一技传人', description: description + '案头留下来的几页经验、手里教会别人的本事，比许多身外之物留得更久。', moments }
  if (stats.means >= 60) return { title: '薄业渐丰', description: description + '盘点这些年攒下的家业，手边还有余粮，屋里也安稳。', moments }
  return { title: '灯火寻常', description: description + '手头未必宽裕，几道难关却都一一过去。老屋的灯入夜仍有人点。', moments }
}

function timelineDecision(event, option) {
  const decision = { age: event.age, event: event.id, option: option.id }
  if (Number.isInteger(event.day)) decision.day = event.day
  // Keep the chosen scene so edits to a module don't rewrite a player's journal.
  if (event.authored) decision.scene = { ...event, options: [event.options.find(item => item.id === option.id)] }
  return decision
}

export function loadGame(storage) {
  try {
    const target = storage ?? localStorage
    const data = JSON.parse(target.getItem(saveKey) ?? target.getItem(legacyKey))
    const runs = {}
    for (const campaign of campaigns) {
      for (const [category, track] of Object.entries(campaign.tracks)) {
        const key = routeKey(campaign.id, category)
        const saved = data?.runs?.[key]
        const family = track.families.find(item => item.id === saved?.family)
        if (!family || !Array.isArray(saved.decisions)) continue
        const reviewed = Number.isInteger(saved.reviewed) ? Math.max(0, saved.reviewed) : 0
        const run = readRun(track, family, { ...saved, born: saved.born === true, reviewed })
        runs[key] = {
          family: family.id,
          born: run.born,
          decisions: run.journal.map(entry => ({ event: entry.event.id, option: entry.option.id })),
          reviewed: Math.max(run.journal.length - 1, run.reviewed),
        }
      }
    }
    for (const [key, saved] of Object.entries(data?.runs ?? {})) {
      const [dynasty, period, category, extra] = key.split(':')
      if (!category || extra || !Number.isInteger(saved?.seed) || !Number.isInteger(saved.age) || saved.age < 0 || saved.age > lastAge) continue
      const origin = withBirthday(getPeriod(dynasty, period), saved.birthDay)
      if (!origin || !Array.isArray(saved.decisions)) continue
      const family = familyForRun(dynasty, category, period, saved)
      if (!family) continue
      const birthDay = firstDayOfAge(origin, 0)
      const validDay = Number.isInteger(saved.day) && saved.day >= birthDay && saved.day < firstDayOfAge(origin, lastAge + 1)
        && lifeDate(origin, saved.day).age === saved.age
      const day = validDay ? saved.day : firstDayOfAge(origin, saved.age)
      const dailyFrom = validDay && Number.isInteger(saved.dailyFrom) && saved.dailyFrom >= birthDay && saved.dailyFrom <= day + 1
        ? saved.dailyFrom : saved.born || saved.decisions.length ? day + 1 : birthDay
      const run = {
        family: saved.family, born: saved.born === true, seed: saved.seed >>> 0, birthDay, age: saved.age, day, dailyFrom,
        recent: Array.isArray(saved.recent) ? saved.recent.filter(entry => entry && Number.isInteger(entry.day)
          && entry.day >= birthDay && entry.day < day && typeof entry.text === 'string').slice(-dailyHistoryDays) : [],
        decisions: saved.decisions, traits: birthTraits(family, saved.seed, saved.traits),
        reviewed: Number.isInteger(saved.reviewed) ? Math.max(0, saved.reviewed) : 0,
      }
      if (family.origin) run.origin = family
      run.chances = chanceHistoryFor({ ...run, chances: saved.chances })
      const state = readTimeline(dynasty, origin, family, run)
      runs[key] = {
        ...run, age: state.age, day: state.day, recent: state.dailyHistory, reviewed: Math.max(state.journal.length - 1, state.reviewed),
        decisions: state.journal.map(({ event, option }) => timelineDecision(event, option)),
      }
    }
    const active = data?.active
    return { runs, active: active && has(runs, lifeKey(active)) ? active : null }
  } catch {
    return initialGame()
  }
}

export function saveGame(state, storage) {
  try {
    const target = storage ?? localStorage
    target.setItem(saveKey, JSON.stringify(state))
  } catch {
    // The current life remains playable when storage is unavailable.
  }
}

export function gameReducer(game, action) {
  if (action.type === 'resume' || action.type === 'birth') {
    const { dynasty, category, period } = action
    const active = period ? { dynasty, category, period } : { dynasty, category }
    const key = lifeKey(active)
    if (action.type === 'resume') {
      return has(game.runs, key) ? { ...game, active } : game
    }
    const start = getPeriod(dynasty, period)
    if (period && (!start || !Number.isInteger(action.seed))) return game
    if (has(game.runs, key) && !action.replace) return game
    const family = action.family
      ? findFamily(dynasty, category, action.family, period)
      : drawFamily(dynasty, category, period, () => randomFor(action.seed, `origin:family:${dynasty}:${period}:${category}`))
    if (!family) return game
    const run = { family: family.id, born: false, decisions: [], reviewed: 0 }
    if (start) {
      const birthDay = Math.floor(randomFor(action.seed, 'birth-day') * daysInYear(start.year))
      Object.assign(run, { seed: action.seed >>> 0, birthDay, age: 0, day: birthDay, dailyFrom: birthDay,
        recent: [], chances: chanceHistoryFor(run), traits: birthTraits(family, action.seed) })
    }
    if (period && (!action.family || family.originDetails)) {
      run.origin = resolveOrigin(family, dynasty, period, action.seed)
    }
    return { active, runs: { ...game.runs, [key]: run } }
  }

  const life = getLife(game)
  if (!life || lifeKey(game.active) !== action.route) return game
  const key = action.route
  const run = game.runs[key]
  const { state } = life
  const update = data => ({ ...game, runs: { ...game.runs, [key]: { ...run, ...data } } })
  if (action.type === 'grow' && !state.born) return update({ born: true })
  if (!state.born || state.finished) return game
  if (action.type === 'repay-matter' && life.period && !state.event && action.day === state.day) {
    const repayment = conductRepayment(state, action.matter)
    if (!repayment) return game
    const { age, day, year, month, dayOfMonth, absoluteDay, place } = state
    const event = { ...repayment, id: `${repayment.id}@${day}`, age, day, year, month, dayOfMonth, absoluteDay, place, authored: true }
    return update({ decisions: [...run.decisions, timelineDecision(event, event.options[0])] })
  }
  if ((action.type === 'advance' || action.type === 'skip') && life.period && !state.event && action.day === state.day) {
    const next = advanceTimeline(life, run, action.type === 'skip')
    return next ? update(next) : game
  }
  if (!state.event || state.event.id !== action.event) return game
  if (action.type === 'review' && state.pending) return update({ reviewed: run.decisions.length })
  if (action.type === 'review-and-skip' && life.period && action.day === state.day && isLightDailyResult(state.pending)) {
    const reviewed = update({ reviewed: run.decisions.length })
    return gameReducer(reviewed, { type: 'skip', route: key, day: state.day })
  }
  if (action.type !== 'choose' || state.pending) return game

  const option = state.event.options.find(item => item.id === action.option)
  if (!option) return game
  const decision = life.period ? timelineDecision(state.event, option) : { event: state.event.id, option: option.id }
  return update({ decisions: [...run.decisions, decision] })
}
