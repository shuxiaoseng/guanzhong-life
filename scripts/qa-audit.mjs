import fs from 'node:fs'
import path from 'node:path'
import { roleEvents } from '../src/data/events/index.js'
import { lifeChances } from '../src/data/life-config.js'
import { careerLadders } from '../src/data/events/career-progression.js'

const src = fs.readFileSync('src/daily-life.js', 'utf8')
const byRole = {}
for (const m of src.matchAll(/^\s*([^\s:]+):\s*'([^']+)',?$/gm)) byRole[m[1]] = m[2]

const roleMap = JSON.parse(fs.readFileSync('docs/qa/角色职业线数据/role-map.json', 'utf8'))
const roles = new Set(roleMap.roles.map(r => r.role))
const allEvents = roleEvents
const ids = new Map()
const issues = []
const warnings = []

for (const event of allEvents) {
  ids.set(event.id, (ids.get(event.id) ?? 0) + 1)
  const config = lifeChances.roleEvents?.[event.id]
  if (config == null) issues.push(`事件 **${event.id}** 没有 roleEvents 概率配置`)
  else if (config === 0) warnings.push(`事件 **${event.id}** 概率为 0（可能禁用）`)
  if (!event.options?.length) issues.push(`事件 **${event.id}** 没有选项`)
  for (const option of event.options ?? []) {
    if (option.role && !roles.has(option.role)) issues.push(`事件 **${event.id}** 选项 ${option.id} 转职到未知角色 **${option.role}**`)
  }
  if (event.ages && (event.ages[0] > event.ages[1])) issues.push(`事件 **${event.id}** 年龄区间反了`)
}
for (const [id, count] of ids) if (count > 1) issues.push(`事件 ID 重复：**${id}** × ${count}`)

const dailyMissing = []
for (const role of roles) {
  if (!byRole[role] && role !== '军士') dailyMissing.push(role)
}

const careerRoles = new Set()
for (const map of Object.values(careerLadders)) for (const role of Object.keys(map)) careerRoles.add(role)
const careerDailyMissing = [...careerRoles].filter(role => !byRole[role])

for (const role of roles) {
  const row = roleMap.roles.find(r => r.role === role)
  if (row && !row.daily && role !== '军士') warnings.push(`角色 **${role}** 的 role-summary daily 为空`)
}

const special = roleMap.families.filter(f => f.special).length
const lines = [
  '# lead 静态审计',
  '',
  `- 角色：${roles.size}`,
  `- roleEvents 数组：${allEvents.length}`,
  `- role-event 挂接行：${roleMap.events.length}`,
  `- 家庭：${roleMap.families.length}；有 special：${special}`,
  `- byRole 日常池映射：${Object.keys(byRole).length}`,
  '',
  '## 阻断/逻辑问题',
  '',
  ...(issues.length ? issues.map(x => `- ${x}`) : ['- 无']),
  '',
  '## 日常池缺口',
  '',
  ...(dailyMissing.length ? dailyMissing.map(x => `- 角色 **${x}** 没有 byRole 映射，会回退 ordinary`) : ['- 无']),
  '',
  '## 迁线角色日常池',
  '',
  ...(careerDailyMissing.length ? careerDailyMissing.map(x => `- **${x}** 没有 byRole 映射`) : ['- 无']),
  '',
  '## 提示',
  '',
  ...(warnings.length ? warnings.map(x => `- ${x}`) : ['- 无']),
  '',
  '> 该脚本只做静态检查；“事件是否真的在游戏里出现、选项结算、存档/回放”仍需浏览器或固定 seed 验证。',
]
fs.writeFileSync('docs/qa/results/lead-static-audit.md', lines.join('\n'))
console.log(lines.join('\n'))
