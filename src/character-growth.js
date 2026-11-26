import { pursuits, startingTraits } from './data/life-config.js'
import { randomFor } from './event-chances.js'

const clamp = value => Math.min(100, Math.max(0, value))

export function birthTraits(family, seed, saved) {
  return Object.fromEntries(Object.entries(startingTraits.ranges).map(([key, [min, max]]) => {
    const stored = saved?.[key]
    if (Number.isFinite(stored)) return [key, clamp(stored)]
    const value = min + Math.floor(randomFor(seed, `trait:${key}`) * (max - min + 1))
    return [key, clamp(value + (startingTraits.originBonus[family.group]?.[key] ?? 0))]
  }))
}

export function growthAfter(status, option) {
  const interests = { ...status.interests }
  const skills = { ...status.skills }
  const change = []
  for (const [kind, scores, label] of [['interests', interests, '兴趣'], ['skills', skills, '技艺']]) {
    for (const [key, delta] of Object.entries(option[kind] ?? {})) {
      const before = scores[key] ?? 0
      scores[key] = clamp(before + delta)
      const actual = scores[key] - before
      if (actual) change.push({ label: `${pursuits[key]?.label ?? key}${label}`, value: actual })
    }
  }
  return { interests, skills, change }
}

export function activePursuits({ interests, skills }) {
  return Object.entries(pursuits)
    .map(([key, { label }]) => ({ label, interest: interests?.[key] ?? 0, skill: skills?.[key] ?? 0 }))
    .filter(item => item.interest > 0 || item.skill > 0)
}

export function growthSummary(changes) {
  return changes?.map(({ label, value }) => `${label} ${value > 0 ? '+' : ''}${value}`).join(' · ') ?? ''
}
