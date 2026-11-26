import { episodes } from './data/events/episodes.js'
import { choice, scene } from './data/events/choices.js'
import { famineTravelScene } from './data/events/episodes/famine-travel.js'
import { educationEpisodeScene } from './data/events/episodes/education.js'
import { randomFor } from './event-chances.js'

const delayedFacts = ['role', 'military', 'place', 'partner', 'child', 'loseParent', 'fatal', 'education']

export function openEpisode(event, kinds) {
  const options = event.options.map(option => {
    const { episode, ...selection } = option
    const kind = episode?.kind ?? kinds.find(id => Object.prototype.hasOwnProperty.call(episodes[id].start, option.id))
    if (!kind) return option
    const definition = episodes[kind]
    const start = episode ?? definition.start[option.id]
    if (typeof start !== 'string') {
      const { effects, risk, settlementText, ...opening } = selection
      const resolution = { effects: start.immediate ? {} : effects }
      if (settlementText) resolution.settlementText = settlementText
      for (const fact of delayedFacts) {
        if (opening[fact] === undefined || start.keep?.includes(fact)) continue
        resolution[fact] = opening[fact]
        delete opening[fact]
      }
      if (risk && !start.immediate) resolution.risk = risk
      return {
        ...opening, outcome: start.text ?? option.outcome, effects: start.immediate ? effects : start.effects ?? {},
        ...(risk && start.immediate ? { risk } : {}),
        episodeStart: { ...start.data, kind, path: option.id, node: start.node ?? definition.first, resolution,
          ...(definition.local ? { place: event.place } : {}),
          ...(event.environment ? { environmentEnd: event.environment.through } : {}) },
      }
    }
    const { risk, exam, effects, place, ...opening } = option
    const cost = { ...effects }
    delete cost.health
    const episodeStart = { kind, path: option.id, node: definition.first }
    if (event.educationPolicy) episodeStart.educationPolicy = event.educationPolicy
    if (risk) Object.assign(episodeStart, { risk, healthAfter: effects.health ?? 0 })
    if (exam) episodeStart.exam = exam
    if (place) episodeStart.place = place
    return {
      ...opening, outcome: start, effects: cost,
      episodeStart,
    }
  })
  const dilemma = kinds.includes('illness') ? '今早你病得起不了身。家里得决定接下来怎样照料你。' : event.dilemma
  return { ...event, options, dilemma }
}

function episodeId(episode) {
  const date = episodes[episode.kind].legacyId ? episode.start : `${episode.start}:${episode.key}`
  return `episode-${episode.kind}-${episode.node}@${date}`
}

export function episodesAfter(current, event, option, status) {
  if (option.death) return []
  if (option.episodeStart) {
    return [...current, { ...option.episodeStart, start: event.day, key: event.id, health: status.stats.health }]
  }
  if (!Object.prototype.hasOwnProperty.call(option, 'episodeNext')) return current
  const next = option.episodeNext
  const node = typeof next === 'string' ? next : next?.[option.episodeResult]
  return current.flatMap(episode => {
    if (event.episodeKey ? episode.key !== event.episodeKey : episodeId(episode) !== event.id) return [episode]
    const settlement = option.episodeFinish ? { resolution: { effects: {} } } : {}
    const travel = option.episodeTravel && {
      ...episode.travel, ...option.episodeTravel,
      [episode.travel ? 'rerouteDay' : 'departureDay']: event.day,
    }
    return node ? [{ ...episode, ...settlement, ...(travel ? { travel } : {}), node, rest: option.id === 'rest' || episode.rest }] : []
  })
}

export function episodeDay(episode, date, seed) {
  const definition = episodes[episode.kind]
  const elapsed = date.day - episode.start
  const progress = definition.progress
  let alternatives = definition.notes?.[elapsed] ?? definition.nodes[episode.node].between
  if (progress && elapsed > 0 && elapsed <= 4) {
    const { thresholds, physicianBonus, dailyGain, variation, healthWeight } = progress
    const roll = randomFor(seed, `episode-progress:${episode.key}:${elapsed}`)
    const score = episode.health * healthWeight + (episode.path === 'physician' ? physicianBonus : 0)
      + elapsed * dailyGain + (episode.rest ? 7 : 0) + (roll - 0.5) * variation
    const band = thresholds.filter(value => score >= value).length
    alternatives = progress.notes[band]
  }
  const read = alternatives
    ? alternatives[Math.floor(randomFor(seed, `episode-note:${episode.key}:${elapsed}`) * alternatives.length)]
    : ''
  if (episode.travel) {
    return { key: episode.key, title: `逃荒途中 · 前往${episode.travel.destination}`,
      elapsed: date.day - episode.travel.departureDay + 1, text: read }
  }
  const title = episode.node === 'convalesce' ? '病后休养' : definition.title
  return { key: episode.key, title, elapsed: elapsed + 1, text: read }
}

export function episodeEvent(episode, date, status, seed, dynasty) {
  const definition = episodes[episode.kind]
  const step = definition.nodes[episode.node]
  const start = step.since ? episode.travel?.[step.since] : episode.start
  if (!Number.isInteger(start) || date.day - start < step.day) return null
  if (step.atDisasterEnd && date.absoluteDay < episode.environmentEnd) return null
  const child = date.age < 8
  const interrupted = definition.local && !definition.local.available(status, episode.place)
  const variant = interrupted ? definition.local.interrupted
    : definition.variant?.(episode, date, status)
      ?? (step.migration ? famineTravelScene(step.migration, episode, date, status, dynasty)
        : educationEpisodeScene(episode, date, status, seed))
  let options = variant?.options ?? (child && step.childOptions ? step.childOptions : step.options)
  if (step.settle === 'illness') {
    options = [choice('check', '听家人说今日如何', '到晚间你吃得下饭，也能坐起身来。', { health: episode.healthAfter }, {
      risk: { ...episode.risk, injured: '你挺了过来，气力却还没有回来。家人替你卸下了这几日的重活。' },
      episodeNext: { lasting: 'convalesce' },
    })]
  }
  if (step.settle === 'exam') {
    options = [choice('read', '上前看榜', '', {}, { exam: episode.exam, episodeNext: { passed: 'passed', failed: 'failed' } })]
  }
  options = options.map(option => {
    if (option.episodeArrival) return { ...option, place: episode.place }
    if (!option.episodeFinish) return option
    const { effects: delayed, settlementText, ...outcome } = episode.resolution
    const effects = { ...delayed }
    for (const [key, value] of Object.entries(option.effects)) effects[key] = (effects[key] ?? 0) + value
    return { ...outcome, ...option, effects, outcome: [settlementText, option.outcome].filter(Boolean).join(' ') }
  })
  const progress = episodeDay(episode, date, seed)
  const dilemma = variant?.dilemma ?? (child && step.childDilemma ? step.childDilemma : step.dilemma)
  return {
    ...scene(episodeId(episode), variant?.title ?? step.title,
      [interrupted ? '' : progress.text, dilemma].filter(Boolean).join(' '), options),
    ...date, place: variant?.place ?? status.place, ...(variant?.war ? { war: variant.war } : {}),
    authored: true, episodeKey: episode.key, episodeProgress: progress,
  }
}
