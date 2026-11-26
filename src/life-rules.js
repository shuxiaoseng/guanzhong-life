import { lifeChances } from './data/life-config.js'

// Copy of the rules in use before saves began recording them.
const legacyChances = {
  seriousIllness: [{ fromAge: 0, percent: 6.5 }, { fromAge: 5, percent: 5.5 }, { fromAge: 57, percent: 14 }],
  accident: { fromAge: 12, ordinaryPercent: 2.8, hazardousPercent: 7.5 },
  military: { fromAge: 17, throughAge: 58, percent: 9 },
  sideJob: { fromAge: 17, throughAge: 65, percent: 10 },
  parentLoss: { fromAge: 28, initialAgeOffset: 23, divisor: 490 },
  oldAge: { fromAge: 66, initialAgeOffset: 64, ageDivisor: 170, maxPercent: 32, healthThreshold: 60, healthDivisor: 680 },
  outcomes: {
    illnessWithPhysician: { death: 4, lasting: 21 },
    illnessAtHome: { death: 13, lasting: 28 },
    accidentWithExposure: { death: 10, lasting: 25 },
    militaryDuty: { death: 17, lasting: 32 },
    militaryAssist: { death: 6, lasting: 18 },
    historicalDuty: { death: 19, lasting: 36 },
    historicalAssist: { death: 7, lasting: 22 },
  },
  deathAdjustment: { healthThreshold: 68, perHealthPoint: 0.32, illnessYoungBelow: 5, illnessOldFrom: 65, illnessExtraPercent: 7, capPercent: 90 },
  exam: { minPercent: 10, maxPercent: 64, learningOffset: 45 },
}

export const lastAge = 103

export function chanceHistoryFor(run) {
  const history = Array.isArray(run.chances) && run.chances[0]?.fromAge === 0
    ? run.chances
    : [{ fromAge: 0, rules: legacyChances }]
  if (!run.born && run.decisions.length === 0) return [{ fromAge: 0, rules: lifeChances }]
  if (run.age >= lastAge || JSON.stringify(history[history.length - 1].rules) === JSON.stringify(lifeChances)) return history

  // The current year's decisions and pending report always use their original odds.
  const fromAge = run.age + 1
  return [...history.filter(entry => entry.fromAge < fromAge), { fromAge, rules: lifeChances }]
}

export function rulesAt(history, age) {
  for (let i = history.length - 1; i >= 0; i--) {
    if (age >= history[i].fromAge) return history[i].rules
  }
  return legacyChances
}
