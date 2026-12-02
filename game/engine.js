import { advanceClock, clone, createInitialState, MAX_AGE, stageForAge } from './model.js'
import { applyEffects, availableOptions, matches, resolveEvent } from './events.js'
import { events, getEvent, roleProfile, roleProfiles, storyEvents } from './content/index.js'
import { publicEvents } from './content/world/index.js'
import { settleYears } from './survival.js'

// FNV-1a：同一存档、同一天、同一事件得到同一个抽签，方便复现。
function randomFor(seed, key) {
  let hash = 2166136261 ^ seed
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return ((hash >>> 0) % 100000) / 100000
}

// 一生只会结束一次：伤病把康健耗到零，或活到寿终年龄。
// 临终事件留下的 peaceful-passing 旗标优先于康健归零；六十八岁以后在自由身、
// 又非缺粮而死的康健归零，也算高龄油尽灯枯的寿终，而不是青壮年的伤病不起。
export function checkDeath(state) {
  if (state.character.alive === false) return state
  const age = state.character.age
  const peaceful = state.world.flags?.['peaceful-passing'] === true
  const famine = state.world.lastSettlement?.flags?.some(flag => flag.startsWith('缺粮')) ?? false
  const oldAgeExhaustion = state.character.health <= 0
    && age >= 68
    && (state.character.custody ?? 'free') === 'free'
    && !famine
  let reason = null
  if (peaceful || age >= MAX_AGE) reason = 'age'
  else if (state.character.health <= 0) reason = oldAgeExhaustion ? 'age' : 'illness'
  if (!reason) return state
  const season = state.clock.season
  const death = { reason, year: state.clock.year, age, place: state.world.place, season }
  state.character.alive = false
  state.character.death = death
  state.pending = null
  const outcome = reason === 'age'
    ? oldAgeExhaustion || peaceful
      ? `你活到 ${age} 岁，年事已高，精力耗尽，在${state.world.place}安然走完了一生。`
      : `你活到 ${age} 岁，在${state.world.place}走完了一生。`
    : `伤病拖到 ${age} 岁这一年，终究没能再起来。`
  state.journal = [...state.journal, {
    day: state.clock.day, year: death.year, season,
    eventId: 'life-end', optionId: reason,
    title: reason === 'age' ? '寿终' : '伤病不起',
    outcome,
    deltas: 0,
  }]
  return state
}

function custodyAllows(event, state) {
  const custody = state.character?.custody ?? 'free'
  if (event.custody == null) return custody === 'free'
  const allowed = Array.isArray(event.custody) ? event.custody : [event.custody]
  return allowed.includes(custody)
}

function eventAllowed(event, state, profile) {
  if (!event || !Array.isArray(event.options) || !event.options.length) return false
  if (event.chancePerLife != null && randomFor(state.seed, event.id) >= event.chancePerLife) return false
  if (!custodyAllows(event, state)) return false
  if (event.location) {
    const location = state.world.location ?? 'home'
    const allowed = Array.isArray(event.location) ? event.location : [event.location]
    if (!allowed.includes(location)) return false
  }
  if (event.stages && !event.stages.includes(state.character.stage)) return false
  if (event.seasons && !event.seasons.includes(state.world.season)) return false
  if (event.places && !event.places.includes(state.world.place)) return false
  if (event.roles && !event.roles.includes(state.character.role)) return false
  if (event.roleTags && !event.roleTags.some(tag => (state.character.roleTags ?? []).includes(tag))) return false
  if (!matches(event.requires, state)) return false
  if (!availableOptions(event, state).length) return false
  const count = state.eventState.counts[event.id] ?? 0
  if (count >= (event.maxPerLife ?? Infinity)) return false
  const last = state.eventState.lastDay[event.id]
  if (last != null && state.clock.day - last < (event.cooldownDays ?? 0)) return false
  return true
}

export function eligibleEvents(state, content = { library: { events, roleProfiles } }) {
  if (state.character?.alive === false) return []
  const library = content.library ?? content
  const profile = (library.roleProfiles ?? roleProfiles)[state.character.role] ?? null
  const candidates = []
  for (const item of state.scheduled ?? []) {
    if (item.dueDay > state.clock.day) continue
    const event = (library.getEvent ?? getEvent)(item.eventId)
    if (eventAllowed(event, state, profile)) candidates.push({ event, scheduled: item, priority: 100 })
  }
  const ids = new Set(profile?.dailyEvents ?? [])
  for (const event of library.events ?? events) {
    if (event.story) continue
    if (event.roles?.length) {
      if (!ids.has(event.id)) continue
    } else if (event.common === false) continue
    if (!eventAllowed(event, state, profile)) continue
    candidates.push({ event, priority: event.priority ?? 10 })
  }
  const seen = new Set()
  let pool = candidates
  if (state.world.location === 'market' && state.character.custody === 'free') {
    const local = candidates.filter(item => item.scheduled || item.event.location)
    const regular = local.filter(item => !item.event.fallback)
    pool = regular.length ? regular : local
  }
  return pool.filter(candidate => {
    if (seen.has(candidate.event.id)) return false
    seen.add(candidate.event.id)
    return true
  })
}

export function pickEvent(state, content) {
  const candidates = eligibleEvents(state, content)
  if (!candidates.length) return null
  const journal = state.journal ?? []
  const recentIds = new Set(journal.slice(-8).map(entry => entry.eventId))
  const candidateById = new Map(candidates.map(candidate => [candidate.event.id, candidate.event]))
  const recentFamilies = new Set(journal.slice(-4)
    .map(entry => (candidateById.get(entry.eventId) ?? getEvent(entry.eventId))?.family)
    .filter(Boolean))
  const fresh = candidates.filter(candidate => candidate.scheduled || !recentIds.has(candidate.event.id))
  const exactPool = fresh.length ? fresh : candidates
  const varied = exactPool.filter(candidate => candidate.scheduled || !candidate.event.family || !recentFamilies.has(candidate.event.family))
  const pool = varied.length ? varied : exactPool
  const maxPriority = Math.max(...pool.map(candidate => candidate.priority))
  const top = pool.filter(candidate => candidate.priority === maxPriority)
  const weighted = top.map(candidate => {
    const count = state.eventState?.counts?.[candidate.event.id] ?? 0
    return { candidate, weight: Math.max(0.5, (candidate.event.weight ?? 1) / (1 + count * 0.05)) }
  })
  const total = weighted.reduce((sum, item) => sum + item.weight, 0)
  let draw = randomFor(state.seed + state.clock.day, `event:${state.clock.day}:${top.map(candidate => candidate.event.id).join(',')}`) * total
  for (const item of weighted) {
    draw -= item.weight
    if (draw < 0) return item.candidate.event
  }
  return weighted.at(-1)?.candidate.event ?? null
}

export function currentEvent(state, content) {
  if (state.character?.alive === false) return null
  if (!state.pending) return null
  const event = (content?.library ?? content ?? { events }).events?.find(item => item.id === state.pending.eventId) ?? getEvent(state.pending.eventId)
  if (!event || !custodyAllows(event, state)) return null
  return resolveEvent(event, state)
}

function nextStoryInterruptYear(state, targetYear) {
  if (!state.story?.scene || targetYear <= state.clock.year) return null
  const seen = new Set(state.story.interrupts ?? [])
  let next = null
  for (const event of storyEvents) {
    const eventYear = event.year ?? event.requires?.year
    if (!event.interrupt || seen.has(event.id) || !eventYear) continue
    if (eventYear <= state.clock.year || eventYear > targetYear) continue
    if (event.places && !event.places.includes(state.world.place)) continue
    if (event.roles && !event.roles.includes(state.character.role)) continue
    if (event.chancePerLife != null && randomFor(state.seed, event.id) >= event.chancePerLife) continue
    const age = eventYear - state.character.birthYear
    if (event.requires?.ageMin != null && age < event.requires.ageMin) continue
    if (event.requires?.ageMax != null && age > event.requires.ageMax) continue
    // 用目标年份探一次前置条件：已入伍者不该再被 756 的逃难幕截断时间。
    const probe = {
      ...state,
      clock: { ...state.clock, year: eventYear },
      world: { ...state.world, year: eventYear },
      character: { ...state.character, age, stage: stageForAge(age).id },
    }
    if (!matches(event.requires, probe)) continue
    if (next == null || eventYear < next) next = eventYear
  }
  return next
}

export function openNextEvent(state, content) {
  if (state.character?.alive === false) return state.pending ? { ...state, pending: null } : state
  if (state.character.health <= 0 || state.character.age >= MAX_AGE) return checkDeath(clone(state))
  if (state.pending) return currentEvent(state, content) ? state : { ...state, pending: null }
  if (state.story?.scene && !state.story.resume) {
    const seen = new Set(state.story.interrupts ?? [])
    const interrupt = storyEvents.find(event => event.interrupt && !seen.has(event.id) && eventAllowed(event, state, null))
    if (interrupt) {
      const next = clone(state)
      next.story = {
        ...next.story,
        resume: next.story.scene,
        scene: interrupt.id,
        interrupts: [...(next.story.interrupts ?? []), interrupt.id],
      }
      next.pending = { eventId: interrupt.id, openedDay: next.clock.day, story: true }
      next.eventState.counts[interrupt.id] = (next.eventState.counts[interrupt.id] ?? 0) + 1
      next.eventState.lastDay[interrupt.id] = next.clock.day
      return next
    }
  }
  if (state.story?.scene) {
    const scene = getEvent(state.story.scene)
    const ageMin = scene?.requires?.ageMin
    if (scene && (ageMin == null || state.character.age >= ageMin)) {
      // 故事线被历史中断耽搁时，允许越过 ageMax；年龄未到 ageMin 则让位给普通日常。
      const relaxed = {
        ...scene,
        roles: undefined,
        requires: scene.requires?.ageMax == null
          ? scene.requires
          : { ...scene.requires, ageMax: undefined },
      }
      if (eventAllowed(relaxed, state, null)) {
        const next = clone(state)
        next.pending = { eventId: scene.id, openedDay: next.clock.day, story: true }
        next.eventState.counts[scene.id] = (next.eventState.counts[scene.id] ?? 0) + 1
        next.eventState.lastDay[scene.id] = next.clock.day
        return next
      }
    }
  }
  const event = pickEvent(state, content)
  if (!event) return state
  const dueScheduled = (state.scheduled ?? []).some(item => item.eventId === event.id && item.dueDay <= state.clock.day)
  // 集市里的连续场景是同一趟出门的延续，不另起一桩“日常”。
  const marketContinuation = state.world.location === 'market' && event.location != null
  const ordinary = state.survival === true && !dueScheduled && !marketContinuation
  // 临终一类 urgent 事件直通，不受老年 360 天的日常节律拦截。
  const urgent = event.urgent === true
  // 岁时节律：青壮年大半年至一年一桩，老年一年至多一桩。故事、中断、排期、集市连续场景与 urgent 事件不受此限。
  const gap = state.character.stage === 'elder' ? 360 : 240
  const lastDailyDay = state.eventState.lastDailyDay ?? 0
  if (ordinary && !urgent && state.clock.day - lastDailyDay < gap) return state
  const next = clone(state)
  next.scheduled = next.scheduled.filter(item => !(item.eventId === event.id && item.dueDay <= next.clock.day))
  next.pending = { eventId: event.id, openedDay: next.clock.day, scheduled: true }
  next.eventState.counts[event.id] = (next.eventState.counts[event.id] ?? 0) + 1
  next.eventState.lastDay[event.id] = next.clock.day
  if (ordinary && !urgent) next.eventState.lastDailyDay = next.clock.day
  return next
}

export function choose(state, eventId, optionId, content) {
  if (state.character?.alive === false) return null
  if (!state.pending || state.pending.eventId !== eventId) return null
  const event = (content?.library ?? content ?? { events }).events?.find(item => item.id === eventId) ?? getEvent(eventId)
  if (!event || !custodyAllows(event, state)) return null
  const option = availableOptions(event, state).find(item => item.id === optionId)
  if (!option) return null
  let next = applyEffects(state, option.effects ?? [])
  next = { ...next, pending: null }
  const outcome = typeof option.outcome === 'function' ? option.outcome(next) : option.outcome
  const optionTitle = typeof option.title === 'function' ? option.title(state) : option.title
  if (event.interrupt) {
    const resume = next.story?.resume ?? null
    next.story = {
      ...(next.story ?? {}),
      history: [...(next.story?.history ?? []), {
        scene: event.id, title: resolveEvent(event, state).title, optionId,
        option: optionTitle, outcome,
      }],
      scene: option.next ?? resume,
      resume: option.next ? resume : null,
    }
  } else if (event.story) {
    const resume = option.resume ? next.story?.resume ?? null : null
    next.story = {
      ...(next.story ?? {}),
      history: [...(next.story?.history ?? []), {
        scene: event.id, title: resolveEvent(event, state).title, optionId,
        option: optionTitle, outcome,
      }],
      line: option.line ?? next.story?.line ?? null,
      scene: option.next ?? resume,
      resume: option.next ? next.story?.resume ?? null : null,
      done: !option.next && !option.resume,
    }
  }
  let days = typeof option.days === 'function' ? option.days(state) : (option.days ?? 1)
  if (event.story || event.interrupt) {
    const targetYear = advanceClock(state.clock, days).year
    const cutYear = nextStoryInterruptYear(state, targetYear)
    if (cutYear != null && cutYear > state.clock.year) {
      const offset = (state.clock.month - 1) * 30 + (state.clock.dayOfMonth - 1)
      days = Math.max(0, (cutYear - state.clock.year) * 360 - offset)
    }
  }
  updateClock(next, days)
  if (next.clock.year > state.clock.year) next = applyPublicEvents(next, state.clock.year + 1)
  next = settleYears(next, state.clock.year, next.clock.year)
  next.journal = [...next.journal, {
    day: state.clock.day, year: state.clock.year, season: state.clock.season, eventId, optionId, title: resolveEvent(event, state).title,
    outcome,
    deltas: days,
  }]
  return checkDeath(next)
}

function appliedPublic(state, id) {
  return (state.world.public ?? []).some(item => item.id === id)
}

function applyPublicEvents(source, previousYear) {
  let state = source
  for (const event of publicEvents) {
    if (event.year < previousYear || event.year > state.clock.year) continue
    if (event.regions && !event.regions.includes(state.world.place)) continue
    if (appliedPublic(state, event.id)) continue
    const effects = [...(event.effects ?? []), ...(event.localEffects?.[state.world.place] ?? []), ...(event.roleEffects?.[state.character.role] ?? [])]
    state = applyEffects(state, effects)
    state.world.public = [...(state.world.public ?? []), { id: event.id, title: event.title, year: event.year, tags: event.tags ?? [] }]
  }
  return state
}

function updateClock(next, days) {
  next.clock = advanceClock(next.clock, days)
  next.character.age = Math.max(0, next.clock.year - next.character.birthYear)
  next.character.stage = stageForAge(next.character.age).id
  next.world.year = next.clock.year
  next.world.season = next.clock.season
}

export function advance(state, days = 1) {
  if (state.character?.alive === false) return clone(state)
  const next = clone(state)
  updateClock(next, days)
  const applied = applyPublicEvents(next, state.clock.year)
  return checkDeath(settleYears(applied, state.clock.year, applied.clock.year))
}

export function advanceToNextEvent(state, content, maxYears = MAX_AGE) {
  let next = state
  // 按季推进：一季 90 天，逐年上限相应乘四。每推一季就看一眼，
  // 故事幕、历史中断、排期跟进和冷却已满的日常都会在最近的季节停下。
  const stepDays = 90
  const maxSteps = maxYears * 4
  for (let step = 0; step < maxSteps; step += 1) {
    next = advance(next, stepDays)
    if (next.character.alive === false) return next
    next = openNextEvent(next, content)
    if (next.pending) return next
  }
  return next
}

export function advanceUntilEvent(state, content, maxDays = 30) {
  let next = state
  for (let days = 0; days < maxDays; days += 1) {
    if (next.pending) return next
    next = advance(next, 1)
    if (next.character.alive === false) return next
    next = openNextEvent(next, content)
    if (next.pending || next.character.alive === false) return next
  }
  return next
}

export function createGame(options = {}) {
  const state = createInitialState(options)
  const profile = roleProfile(state.character.role)
  if (profile) {
    state.character.roleTags = [...profile.tags]
    state.people.father.role = profile.id
    for (const id of profile.objects) state.objects[id] ??= { id, kind: id, condition: 'new', tags: [] }
  }
  if (options.story) {
    const starts = { farmer: 'story-farmer-birth', adult: 'story-adult-start', potter: 'story-potter-birth' }
    state.story = {
      line: options.story === 'adult' ? 'adult' : options.story === 'potter' ? 'potter' : null,
      scene: starts[options.story] ?? 'story-farmer-birth',
      seeds: ['water', 'ox', 'grain', 'study'], history: [], done: false, resume: null, interrupts: [],
    }
  }
  return state
}

export { randomFor }
