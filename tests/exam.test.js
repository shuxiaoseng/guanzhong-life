import assert from 'node:assert/strict'
import test from 'node:test'
import { milestonesAt } from '../src/data/events/milestones.js'
import { lifeChances } from '../src/data/life-config.js'

const family = { father: '父亲', mother: '母亲', group: 'rural' }
const status = (learning) => ({
  role: '雇工', education: {}, military: false, rules: lifeChances,
  stats: { learning, means: 30, health: 60, intellect: 60, ties: 45, force: 40 },
})

test('a high-learning commoner can sit the Tang exam, a low-learning one cannot', () => {
  const high = milestonesAt('tang', family, 26, 740, status(80))
  assert(high.some(event => event.id === 'exam-26'))
  const low = milestonesAt('tang', family, 26, 740, status(50))
  assert(!low.some(event => event.id === 'exam-26'))
})
