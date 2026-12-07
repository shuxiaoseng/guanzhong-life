import { readFile } from 'node:fs/promises'
import { advanceToNextEvent, choose, createGame, currentEvent, openNextEvent, randomFor } from '../../game/engine.js'
import { events, roleProfiles } from '../../game/content/index.js'
import { matches } from '../../game/events.js'
import { MAX_AGE, setAge } from '../../game/model.js'

const record = JSON.parse(await readFile(new URL('./分支重放记录.json', import.meta.url), 'utf8'))
const selected = process.argv[2]
const fixtures = Object.entries(record.fixtures).filter(([id]) => !selected || id === selected)
if (!fixtures.length) throw new Error('指定局面选项不存在。')

function setupConditions(condition) {
  if (!condition) return []
  if (Array.isArray(condition)) return condition.flatMap(setupConditions)
  return [condition, ...setupConditions(condition.all), ...setupConditions(condition.any?.[0])]
}

function applyCondition(state, condition) {
  const { world, household, character } = state
  if (condition.flag) world.flags[condition.flag] = true
  if (condition.notFlag) delete world.flags[condition.notFlag]
  if (condition.legalStatus) household.legalStatus = condition.legalStatus
  if (condition.registrationStatus) household.registration.status = condition.registrationStatus
  if (condition.record || condition.hasRecord) character.record = [condition.record ?? 'wrongful-conviction']
  if (condition.examStage) character.exam.stage = condition.examStage
  if (condition.healthCondition) character.conditions = [condition.healthCondition]
  if (condition.relation) {
    const { id, minTrust } = condition.relation
    state.people[id] = { id, name: id, known: true, trust: minTrust ?? 65 }
  }
  if (condition.obligation) {
    state.obligations.test = { id: 'test', amount: 1, ...condition.obligation }
  }
  if (condition.yearsSinceEvent) {
    const { id, years } = condition.yearsSinceEvent
    state.eventState.lastDay[id] = state.clock.day - years * 360
  }

  for (const [limits, values, clamp] of [
    [condition.minResource, household.resources, Math.max],
    [condition.maxResource, household.resources, Math.min],
    [condition.minStat, character.stats, Math.max],
    [condition.maxStat, character.stats, Math.min],
  ]) {
    for (const [key, limit] of Object.entries(limits ?? {})) {
      values[key] = clamp(values[key] ?? 0, limit)
    }
  }
}

const results = []
for (const [id, expected] of fixtures) {
  const [eventId, optionId] = id.split('/')
  const event = events.find(candidate => candidate.id === eventId)
  const option = event.options.find(candidate => candidate.id === optionId)
  const { year, month, age, role, place, custody } = expected.conditions
  let seed = 1
  while (event.chancePerLife != null && randomFor(seed, event.id) >= event.chancePerLife) seed += 1

  const state = setAge(createGame({ seed, year, roleId: role, story: role, survival: true }), age)
  const season = event.seasons?.[0] ?? 'spring'
  Object.assign(state.world, { place, season, location: [event.location].flat()[0] ?? 'home' })
  Object.assign(state.clock, { month, season })
  state.character.custody = custody
  const conditions = [...setupConditions(event.requires), ...setupConditions(option.requires)]
  for (const condition of conditions) applyCondition(state, condition)
  if (!matches(event.requires, state) || !matches(option.requires, state)) {
    throw new Error(`${id} 未满足指定条件。`)
  }

  if (event.story) {
    state.story.scene = event.interrupt ? 'story-potter-old' : event.id
    state.story.resume = null
    state.story.interrupts = events.filter(other => other.interrupt && other.id !== event.id).map(other => other.id)
  } else {
    state.story.scene = null
    state.eventState.lastDailyDay = -1000
    if (event.common === false && !event.roles) {
      state.scheduled = [{ eventId, dueDay: state.clock.day, reason: '指定局面复测' }]
    }
  }

  const opened = openNextEvent(state, event.story ? undefined : { events: [event], roleProfiles })
  const scene = currentEvent(opened)
  if (scene?.id !== eventId || !scene.options.some(candidate => candidate.id === optionId)) {
    throw new Error(`${id} 未能打开对应场景和按钮。`)
  }
  const next = choose(opened, eventId, optionId)
  const journal = next?.journal.findLast(entry => entry.eventId === eventId && entry.optionId === optionId)
  if (!journal || journal.outcome !== expected.outcome) {
    throw new Error(`${id} 的结算结果与试玩记录有差异。`)
  }

  let continuation = openNextEvent(next)
  if (continuation.character.alive && !continuation.pending) {
    continuation = openNextEvent(advanceToNextEvent(continuation, undefined, MAX_AGE))
  }
  results.push({ id, outcome: journal.outcome, nextEvent: continuation.pending?.eventId, death: continuation.character.death })
}
console.log(JSON.stringify(results, null, 2))
