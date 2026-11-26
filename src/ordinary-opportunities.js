import { randomFor } from './event-chances.js'

export const lastOrdinaryOpportunity = 'last-ordinary-opportunity'
export const lastStoryDecision = 'last-story-decision'

export function ordinaryOpportunityReady(status, date) {
  const last = status.completed.get(lastOrdinaryOpportunity)
  return (!last || date.day - last.day >= status.rules.ordinaryOpportunities.gapDays)
    && status.completed.get(lastStoryDecision)?.day !== date.day
    && !status.episodes?.length
}

export function opportunityPercent(bands, age) {
  for (let index = bands.length - 1; index >= 0; index--) {
    if (bands[index].fromAge <= age) return bands[index].percent
  }
  return 0
}

export function drawOpportunity(candidates, seed, key) {
  const total = candidates.reduce((sum, candidate) => sum + candidate.weight, 0)
  let draw = randomFor(seed, key) * total
  return candidates.find(candidate => (draw -= candidate.weight) < 0)?.event ?? null
}
