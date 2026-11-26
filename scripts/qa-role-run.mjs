import fs from 'node:fs'
import { roleEvents } from '../src/data/events/index.js'
import { lifeChances } from '../src/data/life-config.js'
import { careerLadders } from '../src/data/events/career-progression.js'
import { careerProgressionAt } from '../src/data/events/career-progression.js'
import { roleEventsAt } from '../src/story-events.js'
import { dailyLife } from '../src/daily-life.js'
import { gameReducer, getLife, lifeKey } from '../src/game.js'

const roleMap = JSON.parse(fs.readFileSync('docs/qa/角色职业线数据/role-map.json', 'utf8'))
const roles = roleMap.roles.map(r => r.role)
const roleSet = new Set(roles)
const careerRoles = new Set(Object.values(careerLadders).flatMap(map => Object.keys(map)))
const issues = []
const perRole = []
const rules = {
  ...lifeChances,
  roleEvents: Object.fromEntries(Object.keys(lifeChances.roleEvents).map(id => [id, 100])),
}
const baseStatus = role => ({
  role, military: role === '军士', place: '关中', rules,
  completed: new Map(), stats: { means: 50, health: 60, learning: 70, ties: 60, force: 50, intellect: 60 },
  education: { policy: 'ming' }, interests: {}, skills: {}, child: false, partner: false,
})
const familyVariants = [
  { id: 'M31', group: 'learning', place: '关中', tag: '' },
  { id: 'M02', group: 'rural', place: '西南', tag: '' },
  { id: 'M18', group: 'trade', place: '西南', tag: '' },
  { id: 'T07', group: 'rural', place: '关中', tag: 'mountain' },
  { id: 'T09', group: 'rural', place: '关中', tag: 'water' },
  { id: 'T55', group: 'military', place: '河西', tag: '' },
]

function eventsFor(role) {
  const found = new Map()
  for (const dynasty of ['ming', 'tang']) {
    for (const family of familyVariants) {
      for (const age of [20, 35, 50, 60]) {
        const status = baseStatus(role)
        status.place = family.place
        status.education = { policy: dynasty === 'ming' ? 'ming' : 'tang' }
        const context = { dynasty, family, age, year: 1600, day: 1000, status }
        for (const event of roleEventsAt(context, 7)) {
          if ((event.when?.roles ?? []).includes(role)) found.set(event.id, event)
        }
      }
    }
  }
  return [...found.values()]
}

for (const role of roles) {
  const events = eventsFor(role)
  const mapRow = roleMap.roles.find(r => r.role === role)
  const row = { role, events: mapRow?.event_count ?? events.length, sample: events.length, daily: '', career: careerRoles.has(role), problems: [] }
  try {
    const text = dailyLife(11, 35, { role, military: role === '军士', child: false })
    row.daily = text ? 'ok' : 'EMPTY'
    if (!text) row.problems.push('daily empty')
  } catch (error) {
    row.daily = 'ERROR'
    row.problems.push(`daily throws: ${error.message}`)
  }
  if (!row.events && !careerRoles.has(role) && !['账房', '军士'].includes(role)) {
    row.problems.push('no role events')
  }
  for (const event of events) {
    if (!event.options?.length) row.problems.push(`${event.id}: no options`)
    if (event.ages && event.ages[0] > event.ages[1]) row.problems.push(`${event.id}: bad ages`)
    for (const option of event.options ?? []) {
      if (option.role && !roleSet.has(option.role)) row.problems.push(`${event.id}/${option.id}: unknown role ${option.role}`)
    }
  }
  perRole.push(row)
}

// career ladder probes
const careerProbes = []
for (const role of careerRoles) {
  const dynasty = role in careerLadders.tang ? 'tang' : 'ming'
  const entry = role === '幕府书手' ? 'tang-career-review'
    : ['教谕', '低阶文官'].includes(role) ? 'career-first-duty' : `career-promoted-${role}`
  const family = { id: 'M31', group: 'learning', place: '关中', tag: '' }
  const status = { ...baseStatus(role), completed: new Map([[entry, { day: 0, age: 35, option: 'stay-secretary' }]]) }
  const date = { age: 40, day: 400, year: 1600, absoluteDay: 400 }
  const review = careerProgressionAt(dynasty, family, date, status, {})
  const reviewEvent = review.find(event => event.id === `career-review-${role}`)
  status.completed.set(`career-review-${role}`, { day: 400, age: 40, option: 'merit' })
  const promotion = careerProgressionAt(dynasty, family, { age: 41, day: 700, year: 1600, absoluteDay: 700 }, status, {})
  const promotionEvent = promotion.find(event => event.id === `career-promotion-${role}`)
  const nexts = promotionEvent ? promotionEvent.options.filter(o => o.role).map(o => o.role) : []
  const retireStatus = { ...baseStatus(role), completed: new Map([[entry, { day: 0, age: 35, option: 'stay-secretary' }]]) }
  const retired = careerProgressionAt(dynasty, family, { age: 66, day: 5000, year: 1600, absoluteDay: 5000 }, retireStatus, {})
  const hasRetire = retired.some(event => event.id === 'career-retire')
  if (!reviewEvent) issues.push(`career ${role}: no review event`)
  if (!hasRetire) issues.push(`career ${role}: no retirement event`)
  if (promotionEvent && !nexts.length) issues.push(`career ${role}: promotion has no role target`)
  careerProbes.push({ role, review: Boolean(reviewEvent), promotion: Boolean(promotionEvent), nexts: nexts.join('|'), retire: hasRetire })
}

// full-life smoke
const smoke = []
for (const [dynasty, period] of [['ming', 'wanli@1600'], ['tang', 'kaiyuan']]) {
  for (let seed = 1; seed <= 8; seed++) {
    try {
      let state = gameReducer({ active: null, runs: {} }, { type: 'birth', dynasty, period, category: 'any', seed })
      const act = (type, option) => {
        const life = getLife(state).state
        return gameReducer(state, { type, route: lifeKey(state.active), day: life.day, event: life.event?.id, option })
      }
      let steps = 0
      while (steps++ < 1400) {
        const life = getLife(state).state
        if (life.finished) break
        if (!life.born) state = act('grow')
        else if (life.pending) state = act('review')
        else if (life.event) state = act('choose', life.event.options[0].id)
        else { const next = act('skip'); if (next === state) break; state = next }
      }
      const life = getLife(state).state
      smoke.push({ dynasty, seed, age: life.age, role: life.role, retired: life.completed.has('career-retired'), steps })
    } catch (error) {
      issues.push(`smoke ${dynasty} seed ${seed}: ${error.stack?.split('\n')[0] ?? error.message}`)
    }
  }
}

const lines = [
  '# lead 全角色逐项 QA（不依赖 Codex/Grok）',
  '',
  `- 角色：${roles.length}`,
  `- 角色事件（静态）：${perRole.reduce((n, r) => n + r.events, 0)} 个角色-事件`,
  `- 日常池：${perRole.filter(r => r.daily === 'ok').length}/${roles.length} 正常`,
  `- 迁线角色：${careerRoles.size} 个；考课/退休探针 ${careerProbes.filter(r => r.review && r.retire).length}/${careerRoles.size} 通过`,
  `- 全局长跑冒烟：${smoke.length} 局`,
  '',
  '## 问题',
  '',
  ...(issues.length ? issues.map(x => `- ${x}`) : ['- 无阻断问题']),
  '',
  '## 角色逐项',
  '',
  '| 角色 | 事件数 | 日常池 | 迁线 | 问题 |',
  '| --- | --- | --- | --- | --- |',
  ...perRole.map(r => `| ${r.role} | ${r.events} | ${r.daily} | ${r.career ? '是' : '—'} | ${r.problems.join('；') || '—'} |`),
  '',
  '## 迁线探针',
  '',
  '| 角色 | 考课 | 迁转 | 下一级 | 退休 |',
  '| --- | --- | --- | --- | --- |',
  ...careerProbes.map(r => `| ${r.role} | ${r.review ? '✓' : '✗'} | ${r.promotion ? '✓' : '—'} | ${r.nexts || '—'} | ${r.retire ? '✓' : '✗'} |`),
  '',
  '## 全局长跑',
  '',
  ...smoke.map(r => `- ${r.dynasty} seed ${r.seed}: age ${r.age}, role ${r.role}, retired ${r.retired}`),
  '',
  '> 这是数据/Reducer 层测试；浏览器 UI、点击手感、存档/刷新仍需人工或 Codex/Grok 浏览器验证。',
]
fs.writeFileSync('docs/qa/results/lead-full-role-qa.md', lines.join('\n'))
console.log(lines.join('\n'))
