import { birthHardship } from './hardship.js'
import { limitStats, resolveEvent } from './effects.js'
import { growthAfter } from './character-growth.js'
import { eventsAtAge, isWaterIncident, outcomeFor, waterIncidentKey } from './life-events.js'
import { authorityOf } from './authority.js'

import { dailyChoiceAt, dailyEntryOn, dailyHistoryDays, dailyLife } from './daily-life.js'
import { firstDayOfAge, lifeDate } from './life-date.js'
import { episodesAfter, episodeDay, episodeEvent } from './life-episodes.js'
import { warAt } from './data/war-periods.js'
import { environmentsAt } from './data/environment.js'
import { lastAge as ageLimit, rulesAt } from './life-rules.js'
import { currentOrigin, livingParents, updateOrigin } from './origins.js'
import { housingAfter } from './data/events/adult-housing.js'
import { lastOrdinaryOpportunity, lastStoryDecision } from './ordinary-opportunities.js'
import { recordConduct } from './disposition.js'

function availableEvent(dynasty, period, family, run, date, status, seen) {
  const byDay = date.day >= run.dailyFrom
  for (const episode of status.episodes) {
    const candidate = episodeEvent(episode, date, status, run.seed, dynasty)
    if (candidate && !seen.has(candidate.id)) return candidate
  }
  const events = eventsAtAge(dynasty, period, family, date.age, status, run.seed, byDay ? date : undefined)
  const main = events.find(item => !seen.has(item.id))
  if (main && !main.ordinaryOpportunity) return main
  const daily = byDay ? dailyChoiceAt(run.seed, date, { dynasty, family, status }) : null
  if (daily && !daily.ordinaryOpportunity) return daily
  return main ?? daily ?? null
}

function dailyEntryFor(dynasty, family, run, date, status, recent, progress) {
  if (progress?.text) return { text: progress.text }
  return date.day >= run.dailyFrom
    ? dailyEntryOn(run.seed, date, { dynasty, family, status }, recent)
    : { text: dailyLife(run.seed, date.age, status) }
}

export function readTimeline(dynasty, period, family, run) {
  const journal = []
  const seen = new Set()
  const origin = currentOrigin(family.origin)
  const parents = origin ? livingParents(origin)
    : /病故|早亡|下落不明/.test(family.father) ? ['母亲'] : ['父亲', '母亲']
  const hardship = birthHardship(dynasty, period, family, run)
  const status = {
    stats: { ...family.initial, ...run.traits }, interests: {}, skills: {},
    role: null, military: false, place: family.place, partner: false, child: false, parents,
    familyLosses: [], completed: new Map(), episodes: [], education: {}, origin, healthHistory: [], authority: 0,
    disposition: { active: {}, evidence: {}, matters: {}, standing: {} },
    hardship,
    childhoodRisk: hardship.factor,
  }
  let death = null
  let latestDay = firstDayOfAge(period, 0)
  status.healthHistory.push({ day: latestDay, health: status.stats.health })
  for (const decision of run.decisions) {
    if (!Number.isInteger(decision?.age) || decision.age < 0 || decision.age > run.age) break
    const day = decision.day ?? firstDayOfAge(period, decision.age)
    if (!Number.isInteger(day) || day < latestDay || day > run.day) break
    if (seen.has(decision.event)) break
    const date = lifeDate(period, day)
    if (date.age !== decision.age) break
    status.rules = rulesAt(run.chances, decision.age)
    status.stats = limitStats(status.stats, status.rules.statGrowth)
    const saved = decision.scene
    const event = saved?.authored && saved.id === decision.event && saved.year === date.year
      && saved.age === decision.age && saved.day === decision.day && Array.isArray(saved.options)
      ? saved
      : eventsAtAge(dynasty, period, family, decision.age, status, run.seed).find(item => item.id === decision.event)
    if (!event) break
    const choice = event.options.find(option => option.id === decision.option)
    if (!choice) break

    const eventKey = event.id.split('@')[0]
    const outcome = outcomeFor(choice, status, event, run.seed)
    const tookLocalWork = family.id === 'M76' && !status.role && (
      (eventKey === 'origin-youth-obligation' && choice.id === 'honor'
        && status.completed.get('origin-livelihood')?.option === 'take-wage-advance')
      || (eventKey === 'family-levy-loss' && ['evidence', 'stay'].includes(choice.id))
    )
    let option = tookLocalWork && !outcome.role ? { ...outcome, role: '雇工' } : outcome
    // 文本已经明确靠短工/长工过日子，却没有营生记录时，补上雇工身份。
    if (!status.role && event.age >= 16 && !status.military && !option.role
      && !option.episodeStart && !option.episodeNext && !option.episode
      && /短工|长工|零活|做工|做活|接活|营生/.test(`${option.title} ${option.outcome}`)) {
      option = { ...option, role: '雇工' }
    }
    const entry = resolveEvent(status.stats, event, option, journal, status.rules.statGrowth)
    const growth = growthAfter(status, option)
    status.interests = growth.interests
    status.skills = growth.skills
    const dispositionChanges = recordConduct(status, event, option)
    journal.push({ ...entry, growth: growth.change, dispositionChanges })
    seen.add(event.id)
    const fact = { age: event.age, day, option: option.id, place: event.place }
    if (option.completes?.some(id => id === 'career-retired' || id === 'career-continued')) fact.role = status.role
    if (option.originLesson) fact.lesson = { ...option.originLesson, place: event.place }
    if (option.completedWork) fact.work = option.completedWork
    if (option.originCaregiver) fact.caregiver = option.originCaregiver
    for (const id of [eventKey, ...(option.completes ?? [])]) {
      const previous = status.completed.get(id)
      status.completed.set(id, { ...fact, count: (previous?.count ?? 0) + 1 })
    }
    if (event.dailyChoice) status.completed.set('last-daily-choice', fact)
    if (event.ordinaryOpportunity) status.completed.set(lastOrdinaryOpportunity, fact)
    else status.completed.set(lastStoryDecision, fact)
    if (option.place && option.place !== status.place) status.completed.set('last-move', fact)
    if (isWaterIncident(event, family)) status.completed.set(waterIncidentKey, { age: event.age, day, option: option.id })
    latestDay = day
    if (entry.stats.health !== status.stats.health) status.healthHistory.push({ day, health: entry.stats.health })
    status.stats = entry.stats
    if (option.role && (option.role !== status.role || option.completes?.includes('career-appointment'))) status.roleSince = fact
    status.role = option.role ?? status.role
    status.authority = authorityOf(status.role)
    status.education = { ...status.education, ...option.education }
    status.military = option.military ?? status.military
    const housing = housingAfter(status, option, event)
    if (housing?.damaged?.kind === 'shop' && housing.damaged.incident === event.id) status.familyCounterDamage = event.id
    if (option.restoresFamilyCounter || (status.familyCounterDamage && status.familyCounterDamage === event.episodeKey
      && option.housingRecovery === 'restore')) status.familyCounterDamage = null
    status.housing = housing
    status.place = option.place ?? status.place
    status.partner = option.partner ?? status.partner
    status.child = option.child ?? status.child
    const wasIll = status.episodes.some(episode => episode.kind === 'illness') || event.id.split('@')[0] === 'illness'
    status.episodes = episodesAfter(status.episodes, event, option, status)
    if (wasIll && !option.death && !status.episodes.some(episode => episode.kind === 'illness')) {
      status.completed.set('illness-recovery', fact)
    }
    if (status.origin && (option.loseParent || option.originChange)) {
      status.origin = updateOrigin(status.origin, option, date.age)
      status.parents = livingParents(status.origin)
    } else if (option.loseParent) status.parents = status.parents.filter(parent => parent !== option.loseParent)
    const loss = option.lostRelative ?? option.loseParent
    if (loss) status.familyLosses.push(loss)
    if (option.death) {
      death = { cause: option.death, description: option.outcome }
      break
    }
  }

  const date = lifeDate(period, death ? latestDay : run.day)
  const { age, day } = date
  status.rules = rulesAt(run.chances, age)
  status.stats = limitStats(status.stats, status.rules.statGrowth)
  status.war = warAt(dynasty, date, status.place)
  status.environments = environmentsAt(dynasty, date, status.place, status.rules.environment)
  const born = run.born || journal.length > 0
  const reviewed = Math.min(run.reviewed, journal.length)
  const pending = born && journal.length > reviewed ? journal[journal.length - 1] : null
  const event = pending?.event ?? (born && !death ? availableEvent(dynasty, period, family, run, date, status, seen) : null)
  const farewell = status.episodes.some(episode => episode.kind === 'farewell')
  const capped = age >= ageLimit && born && !event && !death && (!farewell || day === firstDayOfAge(period, ageLimit + 1) - 1)
  const finished = (Boolean(death) || capped) && !pending
  const dailyHistory = run.recent.filter(entry => entry.day < day)
  const progressList = status.episodes.map(episode => episodeDay(episode, date, run.seed))
  const progress = progressList[0] ?? null
  const dailyEntry = born && !event && !finished
    ? dailyEntryFor(dynasty, family, run, date, status, dailyHistory, progress)
    : { text: '' }
  const events = journal.map(entry => entry.event)
  if (event && !seen.has(event.id)) events.push(event)
  return { ...status, ...date, born, journal, reviewed, pending, finished, event, events, daily: dailyEntry.text, death, capped,
    episode: status.episodes[0] ?? null, progress, progressList, dailyEntry, dailyHistory, recent: dailyHistory.slice(-7), seen }
}

export function advanceTimeline({ campaign, period, family, state }, run, untilChoice) {
  const closingAge = state.episodes.some(episode => episode.kind === 'farewell')
  const limit = firstDayOfAge(period, ageLimit + Number(closingAge)) - Number(closingAge)
  const target = untilChoice ? limit : Math.min(limit, state.day + 1)
  if (target <= state.day) return null
  const recent = [...state.dailyHistory]
  const decisionsToday = state.journal.filter(entry => entry.event.day === state.day).map(entry => entry.event.title)
  let entry = decisionsToday.length ? { text: decisionsToday.join('、') } : state.dailyEntry
  let date = lifeDate(period, state.day)
  for (let day = state.day + 1; day <= target; day++) {
    if (entry.text) recent.push({ day: date.day, year: date.year, month: date.month, dayOfMonth: date.dayOfMonth, ...entry })
    if (recent.length > dailyHistoryDays) recent.shift()
    date = lifeDate(period, day)
    const rules = rulesAt(run.chances, date.age)
    const status = { ...state, rules, stats: limitStats(state.stats, rules.statGrowth), war: warAt(campaign.id, date, state.place),
      environments: environmentsAt(campaign.id, date, state.place, rules.environment) }
    if (day === target || availableEvent(campaign.id, period, family, run, date, status, state.seen)) break
    const progress = status.episode && episodeDay(status.episode, date, run.seed)
    entry = dailyEntryFor(campaign.id, family, run, date, status, recent, progress)
  }
  return { day: date.day, age: date.age, recent }
}
