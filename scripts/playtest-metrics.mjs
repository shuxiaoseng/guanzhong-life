// 30 局可玩性基线：node scripts/playtest-metrics.mjs
import { advance, advanceToNextEvent, choose, createGame, openNextEvent } from '../game/engine.js'
import { MAX_AGE, setAge } from '../game/model.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'

const LIVES = Number(process.argv.find(arg => arg.startsWith('--lives='))?.slice(8) ?? 30)
const GAP = 360
const GOAL = process.argv.includes('--goal')

function isOfficial(state) {
  return state.character.role === 'official' || state.character.office?.status !== 'none'
    || Object.keys(state.world.flags ?? {}).some(key => key.startsWith('study-story-office-'))
}

const MODES = [
  { id: 'farmer-story', label: '739 农户·出生故事', make: seed => createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer', survival: true }) },
  { id: 'farmer-adult', label: '755 农户·16 岁开局', make: seed => setAge(createGame({ seed, year: 755, roleId: 'farmer', story: 'adult', survival: true }), 16) },
  { id: 'potter', label: '739 陶工·无故事线', make: seed => createGame({ seed, year: 739, roleId: 'potter', story: 'potter', survival: true }) },
]

const AGE_BANDS = [
  { id: '0-14', label: '0-14岁', min: 0, max: 14 },
  { id: '15-29', label: '15-29岁', min: 15, max: 29 },
  { id: '30-49', label: '30-49岁', min: 30, max: 49 },
  { id: '50-59', label: '50-59岁', min: 50, max: 59 },
  { id: '60+', label: '60岁+', min: 60, max: MAX_AGE },
]

const bandForAge = age => AGE_BANDS.find(band => age >= band.min && age <= band.max)?.id ?? '60+'

// “读书策略”优先走科举，但先要留出盘缠：没钱时先做活，够钱再应举。
function goalPreference(event, options, state) {
  const money = state.household.resources.money
  if (event.id === 'common-exam-notice') {
    return money >= 2 && state.character.stats.learning >= 60
      ? ['mingjing', 'jinshi', 'mingfa', 'shu', 'suan', 'defer']
      : ['defer']
  }
  if (event.id === 'common-exam-capital') {
    return money >= 1 && state.character.stats.learning >= 65 ? ['attempt', 'defer'] : ['defer']
  }
  if (event.id === 'common-exam-waiting') return ['seek', 'teach', 'study']
  // 备考的人会把钱留给盘缠，婚宴从简或把礼钱留作日用。
  if (event.id === 'life-wedding-feast') return ['simple', 'gift']
  if (event.id === 'study-prefectural-prep') {
    return options.some(option => option.id === 'recommend')
      ? ['recommend', 'self', 'work', 'defer', 'quit-clerk']
      : ['self', 'work', 'defer', 'quit-clerk']
  }
  if (event.id === 'study-after-fail') return ['retry-prefectural', 'retry-capital', 'teach', 'clerk', 'home']
  if (event.id === 'study-rival') return ['spar', 'hide', 'ghost']
  if (event.id === 'common-study' || event.id === 'common-adult-study') {
    return money < 2 ? ['work', 'night', 'study', 'book', 'teacher'] : ['night', 'study', 'book', 'teacher', 'work']
  }
  return ['night', 'study', 'mingjing', 'jinshi', 'accept', 'attempt', 'take']
}

function play(seed, mode) {
  let state = mode.make(seed)
  let idle = 0
  let choices = 0
  let evaluations = 0
  const counts = new Map()
  const bands = Object.fromEntries(AGE_BANDS.map(band => [band.id, 0]))
  for (let guard = 0; guard < 900 && state.character.alive; guard += 1) {
    state = openNextEvent(state)
    if (!state.pending) {
      idle += 1
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    const event = getEvent(state.pending.eventId)
    const options = availableOptions(event, state)
    if (!options.length) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    if (event.id === 'official-evaluation') evaluations += 1
    else counts.set(event.id, (counts.get(event.id) ?? 0) + 1)
    choices += 1
    bands[bandForAge(state.character.age)] += 1
    const preferred = GOAL ? goalPreference(event, options, state) : []
    const chosen = preferred.length
      ? preferred.map(id => options.find(option => option.id === id)).find(Boolean) ?? options[0]
      : options[0]
    state = choose(state, event.id, chosen.id)
    state = openNextEvent(state)
    if (!state.pending && state.character.alive) state = openNextEvent(advanceToNextEvent(state, undefined, MAX_AGE))
  }
  const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  return {
    seed,
    mode: mode.id,
    age: state.character.age,
    reason: state.character.alive ? 'alive' : state.character.death?.reason ?? 'unknown',
    official: isOfficial(state),
    married: Boolean(state.household.partnerId),
    children: state.household.children?.length ?? 0,
    learning: state.character.stats.learning,
    choices,
    evaluations,
    idle,
    bands,
    top,
  }
}

const rows = Array.from({ length: LIVES }, (_, index) => {
  const mode = MODES[index % MODES.length]
  return play(1000 + index, mode)
})
const early = rows.filter(row => row.reason !== 'age' && row.age < 60)
const officials = rows.filter(row => row.official)
const married = rows.filter(row => row.married)
const totalChoices = rows.reduce((sum, row) => sum + row.choices, 0)
const totalIdle = rows.reduce((sum, row) => sum + row.idle, 0)
const maxEvent = Math.max(...rows.flatMap(row => row.top.map(([, n]) => n)), 0)
const totalEvaluations = rows.reduce((sum, row) => sum + row.evaluations, 0)
const maxEvaluations = Math.max(...rows.map(row => row.evaluations), 0)
const avgBand = (subset, id) => subset.reduce((sum, row) => sum + (row.bands[id] ?? 0), 0) / Math.max(1, subset.length)

console.log(`# 可玩性基线（${GOAL ? '目标策略' : '首选项策略'}）`)
console.log('')
console.log('| 指标 | 结果 |')
console.log('|---|---|')
console.log(`| 局数 | ${rows.length} |`)
console.log(`| 60 岁前非寿终死亡 | ${early.length} / ${rows.length} |`)
console.log(`| 入官/入署 | ${officials.length} / ${rows.length} |`)
console.log(`| 成家 | ${married.length} / ${rows.length} |`)
console.log(`| 有子女 | ${rows.filter(row => row.children > 0).length} / ${rows.length} |`)
console.log(`| 平均选择 | ${(totalChoices / rows.length).toFixed(1)} |`)
console.log(`| 平均空点 | ${(totalIdle / rows.length).toFixed(1)} |`)
console.log(`| 单事件最高次数（不含年度考课） | ${maxEvent} |`)
console.log(`| 年度考课（次/局，最高） | ${(totalEvaluations / rows.length).toFixed(1)}（单局最高 ${maxEvaluations}） |`)
for (const band of AGE_BANDS) console.log(`| 平均 ${band.label}选择 | ${avgBand(rows, band.id).toFixed(1)} |`)
console.log('')
console.log('## 分模式')
console.log('')
console.log('| 模式 | 局数 | 60 岁前死亡 | 入官 | 成家 | 平均选择 | 平均空点 | 单事件最高 |')
console.log('|---|---|---|---|---|---|---|---|')
for (const mode of MODES) {
  const subset = rows.filter(row => row.mode === mode.id)
  const death = subset.filter(row => row.reason !== 'age' && row.age < 60).length
  const off = subset.filter(row => row.official).length
  const mar = subset.filter(row => row.married).length
  const mc = subset.reduce((sum, row) => sum + row.choices, 0) / Math.max(1, subset.length)
  const mi = subset.reduce((sum, row) => sum + row.idle, 0) / Math.max(1, subset.length)
  const me = Math.max(...subset.flatMap(row => row.top.map(([, n]) => n)), 0)
  console.log(`| ${mode.label} | ${subset.length} | ${death} | ${off} | ${mar} | ${mc.toFixed(1)} | ${mi.toFixed(1)} | ${me} |`)
}
console.log('')
console.log('## 年龄段选择分布（每局平均）')
console.log('')
console.log(`| 模式 | 局数 | ${AGE_BANDS.map(band => band.label).join(' | ')} |`)
console.log(`|---|---|${AGE_BANDS.map(() => '---').join('|')}|`)
console.log(`| 全部 | ${rows.length} | ${AGE_BANDS.map(band => avgBand(rows, band.id).toFixed(1)).join(' | ')} |`)
for (const mode of MODES) {
  const subset = rows.filter(row => row.mode === mode.id)
  console.log(`| ${mode.label} | ${subset.length} | ${AGE_BANDS.map(band => avgBand(subset, band.id).toFixed(1)).join(' | ')} |`)
}
console.log('')
console.log('## 每局')
console.log('')
console.log('| seed | 模式 | 结局 | 年龄 | 识字 | 选择 | 空点 | 成家 | 子女 | 最高频事件 |')
console.log('|---|---|---|---|---|---|---|---|---|---|')
for (const row of rows) {
  const top = row.top[0] ? `${row.top[0][0]}×${row.top[0][1]}` : '—'
  console.log(`| ${row.seed} | ${row.mode} | ${row.reason} | ${row.age} | ${row.learning} | ${row.choices} | ${row.idle} | ${row.married ? '是' : '否'} | ${row.children} | ${top} |`)
}
