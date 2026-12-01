// 生成/校验四线故事图：node scripts/story-map.mjs > docs/故事线路线图.md
import { storyEvents } from '../game/content/story/index.js'

const lines = ['water', 'ox', 'grain', 'study']
const lineLabels = { water: '水线', ox: '牛线', grain: '粮线', study: '学线' }
const byId = new Map(storyEvents.map(event => [event.id, event]))
const graphId = id => id.replace(/[^a-zA-Z0-9_]/g, '_')
const age = event => {
  const min = event.requires?.ageMin
  const max = event.requires?.ageMax
  return min == null && max == null ? '任意' : `${min ?? '—'}–${max ?? '—'}`
}
const nextOf = option => option.resume ? 'resume' : option.next ?? 'END'
const errors = []
for (const event of storyEvents) {
  for (const option of event.options) {
    if (option.next && !byId.has(option.next)) errors.push(`${event.id}/${option.id} -> missing ${option.next}`)
  }
}

console.log('# 农户故事线路线图')
console.log('')
console.log('自动生成：`node scripts/story-map.mjs > docs/故事线路线图.md`。')
console.log('')
console.log('读图说明：实线是作者指定的 `next`；`resume` 表示外部事件结束后回原线；`END` 表示本线结束、交回普通生活。')
console.log('')
console.log('## 总览')
console.log('')
console.log('```text')
console.log('出生 story-farmer-birth')
console.log('  └─ 六岁 story-farmer-child')
lines.forEach((line, index) => {
  const branch = index === lines.length - 1 ? '      └─' : '      ├─'
  console.log(`${branch} ${lineLabels[line]}`)
})
console.log('```')
console.log('')

for (const line of lines) {
  const events = storyEvents.filter(event => event.line === line)
  if (!events.length) continue
  console.log(`## ${lineLabels[line]}`)
  console.log('')
  console.log('| 场景 | 年龄 | 选项 → 下一幕 |')
  console.log('|---|---|---|')
  for (const event of events) {
    const options = event.options.map(option => `\`${option.id}\` → \`${nextOf(option)}\``).join('<br>')
    console.log(`| \`${event.id}\` | ${age(event)} | ${options} |`)
  }
  console.log('')
  console.log('```mermaid')
  console.log('flowchart TD')
  for (const event of events) {
    console.log(`  ${graphId(event.id)}[\"${event.id}<br>${age(event)}\"]`)
    for (const option of event.options) {
      if (option.next && byId.has(option.next)) console.log(`  ${graphId(event.id)} -->|${option.id}| ${graphId(option.next)}`)
      else if (option.resume) console.log(`  ${graphId(event.id)} -.->|resume| ${graphId(event.id)}_resume[回到原线]`)
      else if (!option.next) console.log(`  ${graphId(event.id)} -->|${option.id}| ${graphId(event.id)}_end[${lineLabels[line]}结束]`)
    }
  }
  console.log('```')
  console.log('')
}

const interrupts = storyEvents.filter(event => event.interrupt)
console.log('## 外部事件中断')
console.log('')
console.log('| 事件 | 年份 | 地区 | 年龄 | 概率 | 出口 |')
console.log('|---|---|---|---|---|---|')
for (const event of interrupts) {
  const options = event.options.map(option => `${option.id}→${nextOf(option)}`).join('、')
  console.log(`| \`${event.id}\` | ${event.requires?.year ?? '—'} | ${(event.places ?? []).join('/') || '—'} | ${age(event)} | ${event.chancePerLife ?? '—'} | ${options} |`)
}
console.log('')

console.log('## 分支预算')
console.log('')
console.log('| 线 | 幕数 | 选项数 | 带 next 的出口 | 最大选项 |')
console.log('|---|---|---|---|---|')
for (const line of lines) {
  const events = storyEvents.filter(event => event.line === line)
  const options = events.flatMap(event => event.options)
  console.log(`| ${lineLabels[line]} | ${events.length} | ${options.length} | ${options.filter(option => option.next || option.resume).length} | ${Math.max(...events.map(event => event.options.length))} |`)
}
console.log('')
console.log('## 生成校验')
console.log('')
if (errors.length) {
  console.log('**发现问题：**')
  for (const error of errors) console.log(`- ${error}`)
  process.exitCode = 1
} else {
  console.log('- 所有 `next` 目标都存在。')
  console.log(`- 四线共 ${storyEvents.filter(event => event.line).length} 个故事幕，${interrupts.length} 个中断。`)
}
