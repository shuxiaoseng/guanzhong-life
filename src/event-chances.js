import { lastAge } from './life-rules.js'

export function randomFor(seed, key) {
  let value = seed | 0
  for (const character of key) value = Math.imul(value ^ character.charCodeAt(0), 16777619)
  value ^= value >>> 16
  value = Math.imul(value, 0x7feb352d)
  value ^= value >>> 15
  value = Math.imul(value, 0x846ca68b)
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296
}

export function rollsEvent(seed, age, id, percent) {
  return randomFor(seed, `event:${id}:${age}`) * 100 < percent
}

const within = (age, { fromAge, throughAge }) => age >= fromAge && age <= throughAge

export function illnessPercentAt(age, bands, health, adjustment) {
  let percent = 0
  for (const band of bands) {
    if (age < band.fromAge) break
    percent = band.percent
  }
  if (!adjustment || !Number.isFinite(health) || percent <= 0 || percent >= 100) return percent
  const difference = adjustment.baseline - health
  const slope = difference > 0 ? adjustment.belowPerPoint : adjustment.abovePerPoint
  const multiplier = Math.min(adjustment.maxMultiplier, Math.max(adjustment.minMultiplier, 1 + difference * slope))
  return Math.min(100, percent * multiplier)
}

function agePercent(age, { fromAge, startPercent, perYear }) {
  return startPercent + (age - fromAge) * perYear
}

export function accidentType(family) {
  return family.tag === 'mountain' || family.tag === 'water' ? family.tag : 'road'
}

export function yearlyEventIds(family, age, status, seed, war, checkIllness = true) {
  const { rules, stats } = status
  if (!rules.milestones) return legacyYearlyEvents(family, age, status, seed)

  const events = []
  const hits = (id, percent) => rollsEvent(seed, age, id, percent)
  for (const name of status.parents) {
    const loss = rules.parentLoss[name === '父亲' ? 'father' : 'mother']
    const id = `bereavement-${name}`
    if (age >= loss.fromAge && hits(id, Math.min(loss.maxPercent, agePercent(age, loss)))) events.push(id)
  }

  const illnessBase = illnessPercentAt(age, rules.seriousIllness, stats.health, rules.illnessHealth)
  const childhoodFactor = age < 5 ? (status.childhoodRisk ?? 1) : 1
  const illnessCount = status.completed?.get('illness')?.count ?? 0
  if (checkIllness && illnessCount < 3 && hits('illness', Math.min(100, illnessBase * childhoodFactor))) events.push('illness')
  if (status.military && within(age, rules.military) && hits('front', rules.military.percent)) events.push('front')

  const type = accidentType(family)
  const accident = rules.accident[type]
  const accidentCount = status.completed?.get('accident')?.count ?? 0
  if (age >= accident.fromAge && accidentCount < 2 && hits(`accident-${type}`, accident.percent)) events.push('accident')
  const jobMultiplier = war ? rules.wartime?.sideJobMultiplier?.[war.local ? 'local' : 'indirect'] ?? 1 : 1
  if (within(age, rules.sideJob) && hits('ordinary', rules.sideJob.percent * jobMultiplier)) events.push('ordinary')

  const oldAge = rules.oldAge
  const frailty = Math.max(0, oldAge.healthThreshold - stats.health) * oldAge.perHealthPoint
  const percent = Math.min(oldAge.maxPercent, agePercent(age, oldAge) + frailty)
  if ((oldAge.forceAt > 0 && age >= oldAge.forceAt) || (age >= oldAge.fromAge && hits('old-age', percent))) {
    events.push('old-age')
  }
  return events
}

// Earlier saves used one draw for several events. Replay those years by the same method.
function legacyYearlyEvents(family, age, status, seed) {
  const { rules, stats } = status
  const roll = randomFor(seed, `year:${age}`)
  const oldAge = rules.oldAge
  if (age >= oldAge.fromAge || age >= lastAge) {
    const frailty = Math.max(0, oldAge.healthThreshold - stats.health) / oldAge.healthDivisor
    const chance = Math.min(oldAge.maxPercent / 100, (age - oldAge.initialAgeOffset) / oldAge.ageDivisor + frailty)
    if (age >= lastAge || randomFor(seed, `age:${age}`) < chance) return ['old-age']
  }
  const loss = rules.parentLoss
  const parent = age >= loss.fromAge && status.parents.find(name =>
    randomFor(seed, `kin:${name}:${age}`) < (age - loss.initialAgeOffset) / loss.divisor,
  )
  if (parent) return [`bereavement-${parent}`]

  const illnessRate = illnessPercentAt(age, rules.seriousIllness) / 100
  if (roll < illnessRate) return ['illness']
  if (status.military && within(age, rules.military) && roll < illnessRate + rules.military.percent / 100) return ['front']

  const accidentPercent = accidentType(family) === 'road' ? rules.accident.ordinaryPercent : rules.accident.hazardousPercent
  if (age >= rules.accident.fromAge && roll < illnessRate + accidentPercent / 100) return ['accident']
  if (within(age, rules.sideJob) && roll > 1 - rules.sideJob.percent / 100) return ['ordinary']
  return []
}
