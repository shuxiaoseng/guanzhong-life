// 30 局可玩性基线：node scripts/playtest-metrics.mjs
import { advance, advanceToNextEvent, choose, createGame, openNextEvent } from '../game/engine.js'
import { setAge } from '../game/model.js'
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

function play(seed, mode) {
  let state = mode.make(seed)
  let idle = 0
  let choices = 0
  const counts = new Map()
  for (let guard = 0; guard < 900 && state.character.alive; guard += 1) {
    state = openNextEvent(state)
    if (!state.pending) {
      idle += 1
      state = advanceToNextEvent(state, undefined, 70)
      continue
    }
    const event = getEvent(state.pending.eventId)
    const options = availableOptions(event, state)
    if (!options.length) {
      state = advanceToNextEvent(state, undefined, 70)
      continue
    }
    counts.set(event.id, (counts.get(event.id) ?? 0) + 1)
    choices += 1
    const preferred = GOAL
      ? (event.id === 'common-exam-waiting'
        ? ['seek', 'teach', 'study']
        : ['night', 'study', 'mingjing', 'jinshi', 'accept', 'attempt', 'take'])
      : []
    const chosen = preferred.length ? options.find(option => preferred.includes(option.id)) ?? options[0] : options[0]
    state = choose(state, event.id, chosen.id)
    state = openNextEvent(state)
    if (!state.pending && state.character.alive) state = openNextEvent(advanceToNextEvent(state, undefined, 70))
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
    idle,
    top,
  }
}

const rows = Array.from({ length: LIVES }, (_, index) => {
  const mode = MODES[index % MODES.length]
  return play(1000 + index, mode)
})
const early = rows.filter(row => row.reason !== 'age' && row.age < 70)
const officials = rows.filter(row => row.official)
const married = rows.filter(row => row.married)
const totalChoices = rows.reduce((sum, row) => sum + row.choices, 0)
const totalIdle = rows.reduce((sum, row) => sum + row.idle, 0)
const maxEvent = Math.max(...rows.flatMap(row => row.top.map(([, n]) => n)), 0)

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
console.log(`| 单事件最高次数 | ${maxEvent} |`)
console.log('')
console.log('## 分模式')
console.log('')
console.log('| 模式 | 局数 | 60 岁前死亡 | 入官 | 成家 | 平均选择 | 平均空点 | 单事件最高 |')
console.log('|---|---|---|---|---|---|---|---|')
for (const mode of MODES) {
  const subset = rows.filter(row => row.mode === mode.id)
  const death = subset.filter(row => row.reason !== 'age' && row.age < 70).length
  const off = subset.filter(row => row.official).length
  const mar = subset.filter(row => row.married).length
  const mc = subset.reduce((sum, row) => sum + row.choices, 0) / Math.max(1, subset.length)
  const mi = subset.reduce((sum, row) => sum + row.idle, 0) / Math.max(1, subset.length)
  const me = Math.max(...subset.flatMap(row => row.top.map(([, n]) => n)), 0)
  console.log(`| ${mode.label} | ${subset.length} | ${death} | ${off} | ${mar} | ${mc.toFixed(1)} | ${mi.toFixed(1)} | ${me} |`)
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
