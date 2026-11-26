import { firstDayOfAge, lifeDate } from './life-date.js'
import { rulesAt } from './life-rules.js'
import { warAt } from './data/war-periods.js'
import { environmentsAt } from './data/environment.js'

const factors = { famine: 2.2, drought: 1.8, flood: 1.5, earthquake: 1.5 }
const labels = { famine: '饥荒', drought: '旱灾', flood: '水灾', earthquake: '地震' }

// 出生地/出生前后五年是否逢饥荒、水旱、地震或本地战事。
// 只在幼年（<5 岁）放大疾病概率和病死率，不改成年后的曲线。
export function hardshipAt(dynasty, date, place, rules) {
  if (!rules?.environment) return { factor: 1, labels: [], disasters: [], war: null }
  const disasters = environmentsAt(dynasty, date, place, rules.environment)
    .filter(item => factors[item.kind])
  const war = warAt(dynasty, date, place)
  const localWar = war?.local ? war : null
  const kinds = [...new Set([...disasters.map(item => labels[item.kind]), ...(localWar ? ['战乱'] : [])])]
  let factor = 1
  for (const item of disasters) factor = Math.max(factor, factors[item.kind])
  if (localWar) factor = Math.max(factor, 1.8)
  if (kinds.length > 1) factor = Math.min(2.6, factor + 0.15)
  return { factor, labels: kinds, disasters, war: localWar }
}

export function birthHardship(dynasty, period, family, run) {
  const rules = rulesAt(run.chances, 0)
  if (!rules?.environment) return { factor: 1, labels: [], firstAge: null }
  const parts = []
  for (let age = 0; age < 5; age++) {
    const start = firstDayOfAge(period, age)
    const end = firstDayOfAge(period, age + 1)
    const length = end - start
    // 按月抽样，避免只查生日当天/年末而漏掉年中发生的饥荒或战事。
    for (let step = 0; step < 12; step++) {
      const day = start + Math.floor((length * step) / 12)
      parts.push({ age, ...hardshipAt(dynasty, lifeDate(period, day), family.place, rules) })
    }
    parts.push({ age, ...hardshipAt(dynasty, lifeDate(period, end - 1), family.place, rules) })
  }
  const first = parts.find(part => part.factor > 1)
  return {
    factor: Math.min(2.6, Math.max(1, ...parts.map(part => part.factor))),
    labels: [...new Set(parts.flatMap(part => part.labels))],
    firstAge: first?.age ?? null,
  }
}
