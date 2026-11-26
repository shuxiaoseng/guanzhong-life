import { calendarDay } from '../life-date.js'
import { randomFor } from '../event-chances.js'
import { historicalDisasters } from './historical-disasters.js'

export const environments = {
  drought: '旱灾',
  famine: '饥荒',
  flood: '洪涝',
  earthquake: '地震',
}

const calendars = new WeakMap()
const kinds = Object.keys(environments)

function regionalYear(dynasty, place, year, rules) {
  let cache = calendars.get(rules)
  if (!cache) {
    cache = new Map()
    calendars.set(rules, cache)
  }
  const key = `${dynasty}:${place}:${year}`
  if (cache.has(key)) return cache.get(key)
  const roll = id => randomFor(rules.seed, `environment:${key}:${id}`) * 100
  const recorded = rules.useHistoricalCalendar
    ? (historicalDisasters[dynasty] ?? [])
      .filter(record => record.year === year && record.regions.includes(place))
      .map(record => ({ ...record, title: environments[record.kind], place }))
    : []
  const events = []
  for (const kind of kinds) {
    const config = rules.hazards[kind]
    if (!config || recorded.some(record => record.kind === kind)) continue
    const chance = config.percent * (rules.regions?.[place]?.[kind] ?? 1)
    const drought = kind === 'famine' ? events.find(item => item.kind === 'drought') : null
    const afterDrought = drought?.severe && roll('famine:after-drought') < config.afterDroughtPercent
    if (!afterDrought && !(roll(kind) < chance)) continue
    const [firstMonth, lastMonth] = config.months
    const first = calendarDay(year, firstMonth)
    const span = calendarDay(year, lastMonth + 1) - first
    const from = afterDrought ? drought.through + 1 + config.lagDays : first + Math.floor(roll(`${kind}:day`) / 100 * span)
    const severe = roll(`${kind}:severe`) < config.severePercent
    const duration = severe ? config.severeDays : config.days
    events.push({
      id: `environment-${kind}-${place}-${year}`, kind, title: environments[kind],
      from, through: from + Math.max(1, duration) - 1, severe, place,
      ...(afterDrought ? { afterDrought: true } : {}),
    })
  }
  const calendar = [...recorded, ...events]
  cache.set(key, calendar)
  return calendar
}

export function environmentsAt(dynasty, date, place, rules) {
  if (!rules) return []
  return [date.year - 1, date.year]
    .flatMap(year => regionalYear(dynasty, place, year, rules))
    .filter(item => date.absoluteDay >= item.from && date.absoluteDay <= item.through)
}

export function householdAffected(environment, rules, seed) {
  if (!environment.source) return true
  const percent = environment.householdPercent ?? rules.householdPercent
  return randomFor(seed, `disaster-household:${environment.crisis ?? environment.id}`) * 100 < percent
}
