import { historyByDynasty } from './data/calendar.js'
import { annualScene } from './data/events/annual.js'
import { historicalScene, nearbyTo } from './data/events/historical.js'
import { milestonesAt } from './data/events/milestones.js'
import { episodeKindsFor } from './data/events/episodes.js'
import { earthquakeOutcome, environmentScene } from './data/events/environment.js'
import { environmentsAt, householdAffected } from './data/environment.js'
import { globalWarImpact, wartimeScene } from './data/events/wartime.js'
import { wartimeRulesFor } from './war-exposure.js'
import { banditryScene } from './data/events/banditry.js'
import { donationScene } from './data/events/education.js'
import { historicalWarDates, warAt } from './data/war-periods.js'
import { randomFor, rollsEvent, yearlyEventIds } from './event-chances.js'
import { matches, roleEventsAt } from './story-events.js'
import { openEpisode } from './life-episodes.js'
import { originSceneAt } from './origin-events.js'
import { ferryLedgerReturnAt } from './data/events/ferry-ledger.js'
import { originWorkReturnAt } from './data/events/origin-work.js'
import { youthDecisionFollowUpAt } from './data/events/origin-decisions.js'
import { adultHousingPressureAt } from './data/events/adult-housing.js'
import { adultCareerEventsAt } from './data/events/adult-careers.js'
import { adultDebtAt } from './data/events/adult-debts.js'
import { conductAt } from './data/events/conduct.js'
import { firstDayOfAge } from './life-date.js'
import { opportunityPercent, ordinaryOpportunityReady } from './ordinary-opportunities.js'
import { tangFloodWorkAt, tangOriginStoryAt } from './tang-origin-life.js'

export { randomFor } from './event-chances.js'

export const waterIncidentKey = 'water-incident'

export function isWaterIncident(event, family) {
  const id = event.id.split('@')[0]
  return event.environment?.kind === 'flood' || id === 'neighbor-flood' || (id === 'accident' && family.tag === 'water')
}

function checksIllnessToday(period, age, status, seed, date) {
  const adjustment = status.rules.illnessHealth
  if (!adjustment || !date) return true
  if (status.episodes?.some(episode => episode.kind === 'illness')) return false
  const recovery = status.completed?.get('illness-recovery')
  if (recovery && date.day - recovery.day < adjustment.recoveryDays) return false
  const start = firstDayOfAge(period, age)
  const length = firstDayOfAge(period, age + 1) - start
  return date.day === start + Math.floor(randomFor(seed, `event-day:illness:${period.year + age}`) * length)
}

export function eventsAtAge(dynasty, period, family, age, status, seed, date) {
  const ageYear = period.year + age
  const year = date?.year ?? ageYear
  const { rules } = status
  const ordinaryRules = date && rules.ordinaryOpportunities
  const historical = historyByDynasty[dynasty]
    .filter(record => record.year === year)
    .filter(record => !record.replacedByDisasterCalendar || !rules.environment?.useHistoricalCalendar)
    .filter(record => matches(record.when, { dynasty, family, age, year, status }))
    .filter(record => {
      if (!rules.history) return true
      const where = nearbyTo(record, status.place) ? 'near' : 'far'
      return rollsEvent(seed, year - period.year, record.id, rules.history[record.id]?.[where])
    })
    .map(record => historicalScene(record, period, age, status))
  const calendarEvents = new Set(historical)
  const personal = milestonesAt(dynasty, family, age, year, status)
    .filter(event => !rules.milestones || rollsEvent(seed, age, event.chanceKey ?? event.id,
      rules.milestones[event.chanceKey ?? event.id]))
  historical.push(...personal)
  if (dynasty === 'ming') {
    for (const event of personal) {
      if (event.id.startsWith('exam-')) calendarEvents.add(event)
    }
  }
  const originScene = originSceneAt(family, age, ageYear, status)
  if (originScene) historical.unshift(originScene)
  const timedWars = date && rules.wartime
  const war = timedWars ? ('war' in status ? status.war : warAt(dynasty, date, status.place)) : null
  const annual = yearlyEventIds(family, age, status, seed, war, checksIllnessToday(period, age, status, seed, date))
    .filter(id => id !== 'front' || !timedWars || war?.local)
    .filter(id => id !== 'ordinary' || !ordinaryRules)
    .map(id => {
      const event = annualScene(id, family, age, status)
      return id === 'front' && war ? { ...event, war } : event
    })
  if (war?.local) {
    const { recruitFromAge, recruitThroughAge, recruitPercent, disruptionPercent } = wartimeRulesFor(war, rules.wartime)
    if (!status.military && age >= recruitFromAge && age <= recruitThroughAge
      && rollsEvent(seed, age, 'wartime-recruit', recruitPercent)) {
      annual.push(wartimeScene('wartime-recruit', war, age))
    }
    if (rollsEvent(seed, age, 'wartime-supplies', disruptionPercent)) annual.push(wartimeScene('wartime-supplies', war, age))
  }
  const widerImpact = war && globalWarImpact(war, status, family, age, seed)
  if (widerImpact) {
    annual.push(widerImpact)
    calendarEvents.add(widerImpact)
  }
  const bandits = date && banditryScene(family, age, status, war, seed)
  if (bandits) annual.push(bandits)
  const donation = date && donationScene(dynasty, age, status, seed, date)
  if (donation) {
    annual.push(donation)
    calendarEvents.add(donation)
  }
  const environments = date && rules.environment
    ? status.environments ?? environmentsAt(dynasty, date, status.place, rules.environment) : []
  const disasterScenes = environments
    .filter(environment => !status.completed.has(environment.id) && householdAffected(environment, rules.environment, seed))
    .map(environment => environmentScene(environment, family, age, status))
  for (const event of disasterScenes) calendarEvents.add(event)
  let opportunity
  if (ordinaryRules) {
    const start = firstDayOfAge(period, age)
    const length = firstDayOfAge(period, age + 1) - start
    const scheduled = start + Math.floor(randomFor(seed, `ordinary-role-day:${age}`) * length)
    const open = date.day === scheduled && ordinaryOpportunityReady(status, date)
      && rollsEvent(seed, age, 'ordinary-role-window', opportunityPercent(ordinaryRules.roleYear, age))
    const { fromAge, throughAge, percent } = rules.sideJob
    const weight = percent * (war ? rules.wartime?.sideJobMultiplier?.[war.local ? 'local' : 'indirect'] ?? 1 : 1)
    const sideJob = open && age >= fromAge && age <= throughAge && weight > 0
      ? { event: annualScene('ordinary', family, age, status), weight } : null
    opportunity = { open, day: date.absoluteDay, sideJob }
  }
  const personalStories = roleEventsAt({ dynasty, family, age, year, status }, seed, opportunity)
  const careerStories = date ? adultCareerEventsAt(dynasty, family, date, status) : []
  for (const event of careerStories) {
    if (event.id.startsWith('ming-huishi-')) calendarEvents.add(event)
  }
  const followUp = date && (originWorkReturnAt(date, status) ?? ferryLedgerReturnAt(date, status))
  const youthFollowUp = date && youthDecisionFollowUpAt(family, date, status)
  const housingPressure = date && adultHousingPressureAt(family, date, status)
  const oldDebt = date && adultDebtAt(date, status)
  const conduct = date && conductAt(dynasty, family, date, status, seed)
  if (conduct) conduct.scheduleDay = date.absoluteDay
  const originStory = date && tangOriginStoryAt(dynasty, family, date, status)
  const floodWork = date && dynasty === 'tang' && tangFloodWorkAt(family, date, status)
  const previousWaterIncident = status.completed.get(waterIncidentKey)
  const waterIncidentOnCooldown = previousWaterIncident
    && age - previousWaterIncident.age < (rules.waterIncidents?.minimumAgeGap ?? 0)
  const yearStart = date && date.absoluteDay - date.withinYear
  const birthYearStart = date && date.absoluteDay - date.day
  const ageStart = date && birthYearStart + firstDayOfAge(period, age)
  const nextAge = date && birthYearStart + firstDayOfAge(period, age + 1)
  const stories = [...historical, ...disasterScenes, ...careerStories, ...personalStories, ...annual,
    ...[followUp, youthFollowUp, housingPressure, oldDebt, conduct, floodWork, originStory].filter(Boolean)]
  const ordered = ordinaryRules
    ? [...stories.filter(event => !event.ordinaryOpportunity), ...stories.filter(event => event.ordinaryOpportunity)] : stories
  return ordered.flatMap(event => {
    if (waterIncidentOnCooldown && isWaterIncident(event, family)) return []
    if (!date) return [{ ...event, id: `${event.id}@${year}`, age, year, place: status.place }]
    const window = Number.isInteger(event.scheduleDay)
      ? { from: event.scheduleDay, through: event.scheduleThrough }
      : Number.isInteger(event.scheduleFrom) ? { from: event.scheduleFrom, through: event.scheduleThrough }
        : timedWars ? event.war?.local ?? historicalWarDates[event.id] : null
    // Personal events span one year of age. Events tied to the civil calendar keep their dated windows.
    const onCalendar = calendarEvents.has(event)
    const eventYear = onCalendar ? year : ageYear
    const start = onCalendar ? yearStart : ageStart
    const end = onCalendar ? yearStart + date.yearLength : nextAge
    const from = Math.max(start, window?.from ?? start)
    const through = Math.min(end - 1, window?.through ?? Infinity)
    if (date.absoluteDay < from || date.absoluteDay > through) return []
    const scheduled = event.scheduleDay ?? from + Math.floor(randomFor(seed, `event-day:${event.id}:${eventYear}`) * (through - from + 1))
    if (date.absoluteDay < scheduled && !(event.id === 'old-age' && age >= rules.oldAge.forceAt && rules.oldAge.forceAt > 0)) return []
    const kinds = episodeKindsFor(event)
    const inProgress = ['illness', 'exam', 'farewell'].some(kind =>
      kinds.includes(kind) && status.episodes?.some(episode => episode.kind === kind),
    )
    if (inProgress) return []
    const encounter = { ...event, ...date, id: `${event.id}@${eventYear}`, place: status.place, authored: true }
    return [kinds.length || encounter.options.some(option => option.episode) ? openEpisode(encounter, kinds) : encounter]
  })
}

export function deathChance(option, { stats, age, childhoodRisk = 1 }) {
  if (!option.risk) return 0
  const { risk } = option
  const config = risk.adjustment
  const vulnerability = Math.max(0, config.healthThreshold - stats.health) * config.perHealthPoint
  const vulnerableAge = age < config.illnessYoungBelow || age >= config.illnessOldFrom
  const ageRisk = risk.cause === '病重离世' && vulnerableAge ? config.illnessExtraPercent : 0
  const hardship = age < 5 && childhoodRisk > 1 ? Math.round((childhoodRisk - 1) * (option.risk.childhoodFactor ?? 12)) : 0
  return Math.max(0, Math.min(100, config.capPercent, Math.round(risk.death + vulnerability + ageRisk + hardship)))
}

export function successChance(option, state, event = state.event) {
  const exam = option.exam ? state.rules?.exam?.[option.exam] ?? state.rules?.exam : null
  const configuration = exam ?? state.rules?.optionSuccess?.[option.success?.key]
  if (!configuration) return null
  const { minPercent, maxPercent, basePercent, weights, learningOffset } = configuration
  let percent = basePercent
  if (Number.isFinite(basePercent)) {
    for (const [key, { baseline, perPoint, belowOnly }] of Object.entries(weights ?? {})) {
      const difference = (state.stats[key] ?? baseline) - baseline
      percent += (belowOnly ? Math.min(0, difference) : difference) * perPoint
    }
    percent = Math.round(percent)
  } else {
    const penalty = Number.isInteger(event?.day)
      ? Math.max(0, (exam.healthThreshold ?? 55) - state.stats.health) * (exam.perHealthPoint ?? 0.25)
      : 0
    percent = state.stats.learning - learningOffset - penalty
  }
  return Math.min(maxPercent, Math.max(minPercent, percent))
}

export function outcomeFor(option, state, event, seed) {
  if (option.fatal) return { ...option, death: option.fatal }
  if (option.familyRiskPercent != null) return earthquakeOutcome(option, state, event, seed)
  const roll = randomFor(seed, `outcome:${event.id}`) * 100
  if (option.exam) {
    const passed = roll < successChance(option, state, event)
    if (option.exam === 'ming-huishi') return passed
      ? { ...option, education: { huishi: true }, episodeResult: 'passed', outcome: '会试榜上有你的名字，接下来要准备殿试。', effects: { ties: 8 } }
      : { ...option, completes: ['degree-huishi-failed'], episodeResult: 'failed', outcome: '会试这一回没有中式。以后仍可再赴会试，也可依例打听其他出路。', effects: { learning: 6 } }
    const role = option.exam === 'ming' ? '举人' : option.exam === 'tang-mingjing' ? '明经及第者' : '贡举及第者'
    const education = option.exam === 'ming' ? { juren: true }
      : { tangDegree: option.exam === 'tang-mingjing' ? 'mingjing' : 'jinshi' }
    return passed
      ? { ...option, role, education: { ...option.education, ...education }, completes: [option.exam === 'ming' ? 'degree-juren' : 'degree-tang'],
        episodeResult: 'passed', outcome: `榜上有你的名字。你做了${role}，家里还要盘算回乡还是继续求进。`, effects: { ...option.effects, ties: 15 } }
      : { ...option, episodeResult: 'failed', outcome: '这一次榜上无名。回家后你把花费列在账上，也还有先前学下来的本事。', effects: { ...option.effects, learning: 8 } }
  }
  const percent = option.success ? successChance(option, state, event) : null
  if (percent !== null) return roll < percent
    ? { ...option, episodeResult: 'succeeded' }
    : { ...option, ...option.success.failure, episodeResult: 'failed' }
  if (!option.risk) return option
  const fatal = deathChance(option, { ...state, age: event.age })
  if (roll < fatal) {
    return { ...option, death: option.risk.cause, outcome: Number.isInteger(event.day) ? '你没能熬过这一日。亲友把你留下的东西收好。' : '这一年成了你生命的最后一年。亲友把你留下的东西收好。', effects: { ...option.effects, health: -100 } }
  }
  if (roll < Math.min(100, fatal + Math.max(0, option.risk.lasting))) {
    return { ...option, episodeResult: 'lasting', outcome: option.risk.injured, effects: { ...option.effects, health: -18 } }
  }
  return { ...option, episodeResult: 'safe' }
}
