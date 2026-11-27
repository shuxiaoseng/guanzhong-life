import { roleEvents } from './data/events/index.js'
import { rollsEvent } from './event-chances.js'
import { learnedLessons, learnedUse } from './apprenticeships.js'
import { housingWithCurrentFamily } from './data/events/adult-housing.js'
import { drawOpportunity } from './ordinary-opportunities.js'
import { careerRetirement } from './data/events/career-progression.js'

function follows(requirement, age, status) {
  const { completed } = status
  const prior = completed.get(requirement.event)
  if (!prior || (requirement.option && requirement.option !== prior.option)) return false
  if (status.rules.ordinaryOpportunities && requirement.samePlace
    && (status.place !== prior.place || completed.get('last-move')?.day > prior.day
      || status.episodes?.some(episode => episode.kind === 'relocation' || episode.travel))) return false
  const years = age - prior.age
  return years >= (requirement.wait ?? 1) && years <= (requirement.within ?? Infinity)
}

export function matches(when, context) {
  if (!when) return true
  const { dynasty, family, age, year, status } = context
  if (when.allOf && !when.allOf.every(requirement => matches(requirement, context))) return false
  if (when.anyOf && !when.anyOf.some(requirement => matches(requirement, context))) return false
  if (when.dynasties && !when.dynasties.includes(dynasty)) return false
  if (when.years && (year < when.years[0] || year > when.years[1])) return false
  if (when.groups && !when.groups.includes(family.group)) return false
  if (when.families && !when.families.includes(family.id)) return false
  if (when.apprenticeship && !learnedUse(status, when.apprenticeship)) return false
  if (when.lessonSkills && !learnedLessons(status).some(lesson => when.lessonSkills.includes(lesson.skill))) return false
  if (when.tags && !when.tags.includes(family.tag)) return false
  // Existing commitments can outlast the work that created them.
  if (when.roles && (!when.roles.includes(status.role)
    || (!when.after && !when.localAfter && careerRetirement(status)))) return false
  if (when.housingKind && status.origin && housingWithCurrentFamily(status)?.kind !== when.housingKind) return false
  if (when.regions && !when.regions.includes(status.place)) return false
  if (when.atBirthPlace && status.place !== family.place) return false
  if (when.wartime === 'local' && !status.war?.local) return false
  if (when.wartime === 'no-local' && status.war?.local) return false
  if (when.wartime === 'indirect' && (!status.war || status.war.local)) return false
  if (when.environment && !status.environments?.some(item => when.environment.includes(item.kind))) return false
  if (when.withoutEnvironment && status.environments?.some(item => when.withoutEnvironment.includes(item.kind))) return false
  if (when.withoutEducationPolicy && status.rules.educationPolicies) return false
  if (when.education && Object.entries(when.education).some(([key, value]) => status.education?.[key] !== value)) return false
  for (const field of ['military', 'partner', 'child']) {
    if (when[field] != null && when[field] !== status[field]) return false
  }
  if (when.minAuthority != null && (status.authority ?? 0) < when.minAuthority) return false
  if (when.maxAuthority != null && (status.authority ?? 0) > when.maxAuthority) return false
  if (when.minStats && Object.entries(when.minStats).some(([key, value]) => !(status.stats[key] >= value))) return false
  if (when.maxStats && Object.entries(when.maxStats).some(([key, value]) => !(status.stats[key] <= value))) return false
  if (when.minInterests && Object.entries(when.minInterests).some(([key, value]) => (status.interests?.[key] ?? 0) < value)) return false
  if (when.minSkills && Object.entries(when.minSkills).some(([key, value]) => (status.skills?.[key] ?? 0) < value)) return false
  if (when.after) {
    const prerequisites = Array.isArray(when.after) ? when.after : [when.after]
    if (!prerequisites.some(requirement => follows(requirement, age, status))) return false
  }
  if (when.localAfter) {
    const { event, wait = 1, within = Infinity, allowReturn } = when.localAfter
    const prior = status.completed?.get(event)
    const elapsed = context.day - prior?.day
    if (!(prior && prior.place === status.place && elapsed >= wait && elapsed <= within)) return false
    const lastMove = status.completed.get('last-move')
    if (lastMove && prior.day <= lastMove.day && !(allowReturn && status.rules.ordinaryOpportunities)) return false
  }
  return true
}

export function roleEventPercent(event, context, configuration) {
  const base = typeof configuration === 'number' ? configuration : configuration?.percent
  if (!(base > 0)) return 0
  if (event.ages && (context.age < event.ages[0] || context.age > event.ages[1])) return 0
  if (!matches(event.when, context)) return 0

  const { interestOdds } = context.status.rules
  const interest = Math.max(0, ...(event.topics ?? []).map(topic => context.status.interests?.[topic] ?? 0))
  const interestMultiplier = interestOdds?.pointsPerBoost > 0 && interestOdds.maxMultiplier >= 1
    ? Math.min(interestOdds.maxMultiplier, 1 + interest / interestOdds.pointsPerBoost)
    : 1
  let combined = interestMultiplier
  for (const [name, when] of Object.entries(event.boosts ?? {})) {
    const multiplier = configuration?.boosts?.[name]
    if (Number.isFinite(multiplier) && multiplier >= 0 && matches(when, context)) combined *= multiplier
  }
  return Math.min(100, Math.max(0, base * combined))
}

const hasPrerequisite = when => Boolean(when && (when.after || when.localAfter
  || when.allOf?.some(hasPrerequisite) || when.anyOf?.some(hasPrerequisite)))

const ordinaryRoleIds = new Set(roleEvents.filter(event =>
  !hasPrerequisite(event.when) && !event.when?.years && !event.options.some(option => option.risk)
    && !['neighbor-moving', 'neighbor-flood', 'shop-rent'].includes(event.id)).map(event => event.id))

export function roleEventsAt(context, seed, opportunity) {
  const { age, status } = context
  if (!status.rules.roleEvents) return []

  const result = []
  const candidates = []
  for (const event of roleEvents) {
    const configuration = status.rules.roleEvents[event.id] ?? status.rules.roleEvents[event.legacyChanceKey]
    if (status.completed.has(event.id)) continue
    if (event.unlessCompleted && status.completed.has(event.unlessCompleted)) continue
    const pooled = opportunity && ordinaryRoleIds.has(event.id)
    if (pooled && !opportunity.open) continue
    const percent = roleEventPercent(event, context, configuration)
    if (!percent || (!pooled && !rollsEvent(seed, age, event.id, percent))) continue

    const options = event.options.flatMap(option => {
      if (!matches(option.when, context)) return []
      if (!option.risk) return [option]
      const odds = configuration?.outcomes?.[option.id]
      if (!odds) return []
      return [{ ...option, risk: { ...option.risk, ...odds, adjustment: status.rules.deathAdjustment } }]
    })
    if (!options.length) continue
    const encounter = { ...event, options, authored: true }
    if (pooled) candidates.push({ event: encounter, weight: percent })
    else result.push(encounter)
  }
  if (opportunity?.open) {
    if (opportunity.sideJob) candidates.push(opportunity.sideJob)
    const picked = drawOpportunity(candidates, seed, `ordinary-role-pick:${age}`)
    if (picked) result.push({ ...picked, ordinaryOpportunity: true, scheduleDay: opportunity.day })
  }
  return result
}
