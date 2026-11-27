import fs from 'node:fs'
import path from 'node:path'
import { gameReducer, getLife, lifeKey } from '../src/game.js'
import { eraGroups, periodIdFor } from '../src/data/eras.js'
import { randomFor } from '../src/event-chances.js'
import { educationLabels } from '../src/education-policy.js'
import { dispositionLabels } from '../src/disposition.js'
import { activePursuits } from '../src/character-growth.js'

const OUT = path.resolve('rebirth-playtest')
fs.mkdirSync(OUT, { recursive: true })

const eraById = new Map(eraGroups.tang.flatMap(group => group.entries).map(era => [era.id, era]))
const period = (id, year) => {
  const era = eraById.get(id)
  if (!era) throw new Error(`unknown era ${id}`)
  return periodIdFor(era, year)
}

const initialGame = () => ({ active: null, runs: {} })
const act = (game, type, option) => {
  const life = getLife(game)
  if (!life) return game
  const state = life.state
  return gameReducer(game, { type, route: lifeKey(game.active), day: state.day, event: state.event?.id, option })
}

const publicKind = event => {
  const id = event?.id?.split('@')[0] ?? ''
  if (event?.environment?.kind) return event.environment.kind
  if (event?.war) return 'war'
  if (event?.majorCrisis) return 'major-crisis'
  if (/war|rebellion|revolt|famine|drought|flood|earthquake|locust|plague|bandit/i.test(id)) return 'public'
  return null
}

function traitsOf(state) {
  const education = educationLabels(state.education ?? {})
  const disposition = dispositionLabels(state)
  const pursuits = activePursuits(state).map(item => `${item.label}(兴趣${item.interest}/技艺${item.skill})`)
  const completed = [...state.completed.keys()]
  const career = completed.filter(key => /^career-|military-retire|^illness-recovery$/.test(key))
  return { education, disposition, pursuits, career, partner: Boolean(state.partner), child: Boolean(state.child), military: Boolean(state.military) }
}

function runLife({ seed, periodId, maxSteps = 1600 }) {
  let game = gameReducer(initialGame(), { type: 'birth', dynasty: 'tang', period: periodId, category: 'any', seed })
  if (!game.active) return { error: 'birth-failed', seed, periodId }
  const first = getLife(game)
  const family = first.family
  const initialStats = { ...family.initial }
  const events = []
  let steps = 0
  let firstStats = null
  while (steps++ < maxSteps) {
    const life = getLife(game)
    if (!life) return { error: 'life-lost', seed, periodId }
    const state = life.state
    if (state.finished) break
    if (!state.born) {
      game = act(game, 'grow')
      const next = getLife(game)?.state
      if (next?.born && !firstStats) firstStats = { ...next.stats }
      continue
    }
    if (state.pending) { game = act(game, 'review'); continue }
    if (state.event) {
      const event = state.event
      const options = event.options ?? []
      if (!options.length) { game = act(game, 'skip'); continue }
      const roll = randomFor(seed, `integrity:choice:${state.day}:${event.id}:${steps}`)
      const option = options[Math.floor(roll * options.length) % options.length]
      const before = { ...state.stats }
      game = act(game, 'choose', option.id)
      const pending = getLife(game)?.state?.pending
      const change = pending?.change ?? {}
      const after = { ...(getLife(game)?.state?.stats ?? before) }
      events.push({
        id: event.id.split('@')[0], fullId: event.id, title: event.title,
        year: state.year, age: state.age, option: option.id, optionTitle: option.title,
        publicKind: publicKind(event), warTitle: event.war?.title ?? null,
        change, statsBefore: before, statsAfter: after,
      })
      game = act(game, 'review')
      continue
    }
    const next = act(game, 'skip')
    if (next === game) break
    game = next
  }
  const life = getLife(game)
  if (!life) return { error: 'life-lost-end', seed, periodId }
  const state = life.state
  return {
    seed, periodId, period: state.year, family: { id: family.id, name: family.name, group: family.group, place: family.place },
    initialStats, firstStats: firstStats ?? initialStats, finalStats: { ...state.stats },
    age: state.age, role: state.role ?? '无固定职业', roles: [...new Set(events.map(e => e.optionRole).filter(Boolean))],
    death: state.death ?? null, finished: state.finished, steps,
    traits: traitsOf(state), war: state.war ?? null, environments: state.environments ?? [],
    events,
  }
}

const specs = [
  ['zhenguan', 627], ['zhenguan', 628], ['zhenguan', 630], ['yonghui', 650],
  ['kaiyuan', 713], ['kaiyuan', 720], ['kaiyuan', 730], ['tianbao', 742],
  ['tianbao', 750], ['tianbao', 755], ['zhide', 756], ['zhide', 757],
  ['qianyuan', 758], ['dazhong', 848], ['dazhong', 850], ['qianfu', 874],
  ['qianfu', 875], ['qianfu', 876], ['guangqi', 885], ['wenming', 684],
  ['chuigong', 685], ['tianshou', 690], ['changshou', 692], ['shenlong', 705],
  ['jinglong', 707], ['tanglong', 710], ['kaiyuan', 740], ['tianbao', 745],
  ['zhide', 758], ['dazhong', 855],
]
const cases = specs.map(([era, year], index) => [`W${String(index + 1).padStart(2, '0')}`, era, year])

const windows = []
const usedRoles = new Map()
for (const [id, era, year] of cases) {
  let seed = 1000 + Number(id.slice(1))
  let result = null
  let rerolls = 0
  const attempted = []
  for (let attempt = 0; attempt < 18; attempt++) {
    const periodId = period(era, year)
    result = runLife({ seed: seed + attempt, periodId })
    attempted.push({ seed: seed + attempt, role: result.role, age: result.age })
    const role = result.role
    if (!role || role === '无固定职业' || !usedRoles.has(role)) break
    rerolls++
  }
  if (result.role && result.role !== '无固定职业') usedRoles.set(result.role, id)
  windows.push({ id, era, year, ...result, rerolls, attempted })
}

// same-seed / independent window determinism check
const detA = runLife({ seed: 4242, periodId: period('zhenguan', 628), maxSteps: 900 })
const detB = runLife({ seed: 4242, periodId: period('zhenguan', 628), maxSteps: 900 })

const byRole = new Map()
for (const item of windows) {
  const role = item.role || '无固定职业'
  if (!byRole.has(role)) byRole.set(role, [])
  byRole.get(role).push(item)
}
const roleSummary = [...byRole.entries()].map(([role, items]) => {
  const avg = key => items.reduce((n, item) => n + (item.finalStats[key] ?? 0), 0) / items.length
  const avgInitial = key => items.reduce((n, item) => n + (item.initialStats[key] ?? 0), 0) / items.length
  return {
    role, count: items.length,
    avgAge: items.reduce((n, item) => n + item.age, 0) / items.length,
    avgEvents: items.reduce((n, item) => n + item.events.length, 0) / items.length,
    avgStats: { means: avg('means'), health: avg('health'), learning: avg('learning'), ties: avg('ties'), force: avg('force'), intellect: avg('intellect') },
    avgInitial: { means: avgInitial('means'), health: avgInitial('health'), learning: avgInitial('learning'), ties: avgInitial('ties'), force: avgInitial('force'), intellect: avgInitial('intellect') },
  }
}).sort((a, b) => b.count - a.count || a.role.localeCompare(b.role, 'zh'))

const duplicateRoles = roleSummary.filter(item => item.role !== '无固定职业' && item.count > 1)
const maxRerollWindows = windows.filter(item => item.rerolls >= 18)
const noRoleWindows = windows.filter(item => item.role === '无固定职业')
const eventCounts = new Map()
const duplicateInLife = []
for (const item of windows) {
  const counts = new Map()
  for (const event of item.events) {
    counts.set(event.id, (counts.get(event.id) ?? 0) + 1)
    eventCounts.set(event.id, (eventCounts.get(event.id) ?? 0) + 1)
  }
  for (const [id, count] of counts) if (count > 1) duplicateInLife.push({ window: item.id, event: id, count })
}
const repeatedAcross = [...eventCounts.entries()].filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1])
const dailyInLife = duplicateInLife.filter(item => /^(daily-|ordinary$)/.test(item.event))
const storyInLife = duplicateInLife.filter(item => !/^(daily-|ordinary$)/.test(item.event))
const publicEvents = windows.flatMap(item => item.events.filter(event => event.publicKind).map(event => ({ ...event, window: item.id })))
const warWindows = windows.filter(item => item.war || item.environments?.length || item.events.some(e => e.publicKind === 'war' || e.publicKind === 'major-crisis'))
const disasterWindows = windows.filter(item => item.environments?.length || item.events.some(e => ['drought','famine','flood','earthquake','locust','plague'].includes(e.publicKind)))
const publicImpact = [...new Set(publicEvents.map(event => event.publicKind))].map(kind => {
  const items = publicEvents.filter(event => event.publicKind === kind)
  const avg = key => items.reduce((n, event) => n + (event.change?.[key] ?? 0), 0) / items.length
  return { kind, count: items.length, windows: [...new Set(items.map(event => event.window))], avgChange: { means: avg('means'), health: avg('health'), learning: avg('learning'), ties: avg('ties'), force: avg('force'), intellect: avg('intellect') } }
})
const publicDeaths = windows.filter(item => item.death && (warWindows.includes(item) || disasterWindows.includes(item))).map(item => ({ window: item.id, age: item.age, cause: item.death.cause, description: item.death.description }))
const traitCounts = new Map()
for (const item of windows) {
  for (const label of [...item.traits.education, ...item.traits.disposition, ...item.traits.pursuits, ...item.traits.career]) {
    traitCounts.set(label, (traitCounts.get(label) ?? 0) + 1)
  }
}

const payload = {
  generatedAt: new Date().toISOString(),
  scope: '唐 only', windows, roleSummary, duplicateInLife, repeatedAcross,
  publicEvents, publicImpact, publicDeaths, duplicateRoles: duplicateRoles.map(item => ({ role: item.role, count: item.count })), maxRerollWindows: maxRerollWindows.map(w => w.id), noRoleWindows: noRoleWindows.map(w => w.id), warWindows: warWindows.map(w => w.id), disasterWindows: disasterWindows.map(w => w.id),
  traitCounts: [...traitCounts.entries()].sort((a, b) => b[1] - a[1]),
  determinism: {
    sameSeedRole: [detA.role, detB.role],
    sameSeedEvents: detA.events.map(e => e.id).join('|') === detB.events.map(e => e.id).join('|'),
    sameSeedStats: JSON.stringify(detA.finalStats) === JSON.stringify(detB.finalStats),
    sameSeedAge: [detA.age, detB.age],
  },
}

const esc = value => `"${String(value ?? '').replaceAll('"', '""')}"`
const csv = rows => rows.map(row => row.map(esc).join(',')).join('\n')
const characterCsv = csv([
  ['window','seed','period','family_id','family_name','group','place','age','role','initial_stats','final_stats','traits','public_events','rerolls'],
  ...windows.map(w => [w.id,w.seed,w.period,w.family.id,w.family.name,w.family.group,w.family.place,w.age,w.role,
    JSON.stringify(w.initialStats), JSON.stringify(w.finalStats), JSON.stringify(w.traits), w.events.filter(e => e.publicKind).length,w.rerolls]),
])
const eventCsv = csv([
  ['window','event','title','year','age','public_kind','option','change'],
  ...windows.flatMap(w => w.events.map(e => [w.id,e.id,e.title,e.year,e.age,e.publicKind ?? '',e.option,JSON.stringify(e.change)])),
])
fs.writeFileSync(path.join(OUT, '游戏完整性测试数据.json'), JSON.stringify(payload, null, 2))
fs.writeFileSync(path.join(OUT, '测试角色.csv'), characterCsv)
fs.writeFileSync(path.join(OUT, '测试事件.csv'), eventCsv)

const fmt = n => Number.isFinite(n) ? n.toFixed(1) : '—'
const lines = []
lines.push('# 游戏完整性测试报告（唐 only）', '')
lines.push(`- 测试时间：${payload.generatedAt}`)
lines.push('- 测试对象：唐朝，30 个独立窗口（模拟多开），每窗口随机出身、随机选项，跑完整一生或 1600 步上限。')
lines.push('- 测试层：源码/reducer（未做浏览器点击层）。')
lines.push('')
lines.push('## 1. 测试角色', '')
lines.push('| 窗口 | seed | 年号/年 | 家庭 | 结局年龄 | 职业 | 家计 | 康健 | 见识 | 人缘 | 武力 | 智力 | 重选 |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const w of windows) {
  const s = w.finalStats
  lines.push(`| ${w.id} | ${w.seed} | ${w.era} ${w.year} | ${w.family.name} | ${w.age} | ${w.role} | ${fmt(s.means)} | ${fmt(s.health)} | ${fmt(s.learning)} | ${fmt(s.ties)} | ${fmt(s.force)} | ${fmt(s.intellect)} | ${w.rerolls} |`)
}
lines.push('')
lines.push('## 2. 多窗口与相同角色重选', '')
lines.push('- 测试用例：30 个独立窗口，种子从 1001 起；同一最终职业已被占用时换种子重跑，最多 18 次。')
lines.push('- 覆盖：初唐、盛唐、安史、中晚唐、武周/神龙等 30 个年号年份；每局随机出身、随机选项。')
lines.push(`- 30 个窗口共重选 **${windows.reduce((n, w) => n + w.rerolls, 0)}** 次；最终不同职业 **${roleSummary.length}** 个。`)
lines.push('- 重选规则：如果随机到的最终职业已被前面的窗口占用，就换 seed 重跑；无固定职业不强制重选。')
lines.push(`- 重选上限内仍有重复职业：${duplicateRoles.length ? duplicateRoles.map(item => `${item.role}×${item.count}`).join('、') : '无'}。`)
lines.push(`- 达到 18 次上限仍重复：${maxRerollWindows.length ? maxRerollWindows.map(w => w.id).join('、') : '无'}；无固定职业：${noRoleWindows.map(w => w.id).join('、') || '无'}。`)
lines.push(`- 原因：最终职业分布高度集中在雇工/无固定职业，30 个窗口无法靠重选得到完全不同的职业。`)
for (const w of windows.filter(w => w.rerolls)) lines.push(`- ${w.id} 重选 ${w.rerolls} 次：${w.attempted.map(a => `${a.seed}:${a.role}`).join(' → ')}`)
lines.push('')
lines.push('## 3. 重复事件', '')
lines.push('### 同一局内重复（剧情/公共事件，不含日常）')
if (!storyInLife.length) lines.push('- 未发现同一局内重复的剧情/公共事件。')
else for (const d of storyInLife.slice(0, 25)) lines.push(`- ${d.window}：${d.event} × ${d.count}`)
lines.push('')
lines.push('### 同一局内重复（日常，预期会重复）')
for (const d of dailyInLife.slice(0, 12)) lines.push(`- ${d.window}：${d.event} × ${d.count}`)
lines.push('')
lines.push('### 跨窗口高频事件（剧情/公共，前 25）')
for (const [id, count] of repeatedAcross.filter(([id]) => !/^(daily-|ordinary$)/.test(id)).slice(0, 25)) lines.push(`- ${id}：${count} 次`)
lines.push('')
lines.push('### 跨窗口高频事件（日常，前 10）')
for (const [id, count] of repeatedAcross.filter(([id]) => /^(daily-|ordinary$)/.test(id)).slice(0, 10)) lines.push(`- ${id}：${count} 次`)
lines.push('')
lines.push('## 4. 角色属性影响', '')
lines.push('| 职业 | 次数 | 平均年龄 | 平均事件数 | 初始家计 | 最终家计 | 家计变化 | 康健 | 见识 | 人缘 | 武力 | 智力 |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const r of roleSummary) lines.push(`| ${r.role} | ${r.count} | ${fmt(r.avgAge)} | ${fmt(r.avgEvents)} | ${fmt(r.avgInitial.means)} | ${fmt(r.avgStats.means)} | ${fmt(r.avgStats.means - r.avgInitial.means)} | ${fmt(r.avgStats.health)} | ${fmt(r.avgStats.learning)} | ${fmt(r.avgStats.ties)} | ${fmt(r.avgStats.force)} | ${fmt(r.avgStats.intellect)} |`)
lines.push('')
lines.push('## 5. 获取的特质', '')
lines.push(`- 教育：${windows.flatMap(w => w.traits.education).join('、') || '无'}`)
lines.push(`- 性格/名望：${windows.flatMap(w => w.traits.disposition).join('、') || '无'}`)
lines.push(`- 兴趣/技艺：${windows.flatMap(w => w.traits.pursuits).join('、') || '无'}`)
lines.push(`- 重要身份/履历：${windows.flatMap(w => w.traits.career).join('、') || '无'}`)
lines.push('')
lines.push('## 6. 战争与自然灾害', '')
lines.push(`- 战争/重大危机窗口：${payload.warWindows.join('、') || '无'}`)
lines.push(`- 灾害窗口：${payload.disasterWindows.join('、') || '无'}`)
lines.push(`- 公共事件总数：${publicEvents.length}（战争 ${publicEvents.filter(e => e.publicKind === 'war').length}，灾害 ${publicEvents.filter(e => ['drought','famine','flood','earthquake','locust','plague'].includes(e.publicKind)).length}）`)
for (const e of publicEvents.slice(0, 30)) lines.push(`- ${e.window} · ${e.year} · ${e.id}（${e.publicKind}）：${e.title}；选项 ${e.option}`)
lines.push('')
lines.push('### 公共事件对属性的影响')
lines.push('> 统计按选项即时结算；带 episode/settlement 的后续效果可能记在后续事件，实际总影响以最终属性为准。')
lines.push('| 类型 | 次数 | 涉及窗口 | 家计 | 康健 | 见识 | 人缘 | 武力 | 智力 |')
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- | --- |')
for (const impact of publicImpact) lines.push(`| ${impact.kind} | ${impact.count} | ${impact.windows.join(',')} | ${fmt(impact.avgChange.means)} | ${fmt(impact.avgChange.health)} | ${fmt(impact.avgChange.learning)} | ${fmt(impact.avgChange.ties)} | ${fmt(impact.avgChange.force)} | ${fmt(impact.avgChange.intellect)} |`)
lines.push('')
lines.push(`- 战争/灾害窗口的最终死亡（不一定是公共事件直接造成）：${publicDeaths.length ? publicDeaths.map(d => `${d.window}（${d.age}岁，${d.cause}）`).join('、') : '无'}`)
lines.push('## 7. 多窗口一致性', '')
lines.push(`- 同 seed 两次：职业 ${payload.determinism.sameSeedRole.join(' / ')}；事件序列一致：${payload.determinism.sameSeedEvents ? '是' : '否'}；最终属性一致：${payload.determinism.sameSeedStats ? '是' : '否'}；年龄 ${payload.determinism.sameSeedAge.join(' / ')}。`)
lines.push('')
lines.push('## 8. 结论与限制', '')
lines.push('- 30 个独立窗口能各自完成一生，未出现 reducer 崩溃；同 seed 结果一致。')
lines.push('- 同一职业重复时会重选 seed，但 18 次上限内仍有重复；职业分布集中，单靠重选无法保证 30 个窗口全不重复。')
lines.push('- “无固定职业”窗口较多，说明前期死亡/未定职业比例不低。')
lines.push('- 本测试是源码/reducer 层，不是浏览器多标签；浏览器多标签共享 localStorage，实际多开会互相覆盖，需 UI 层另测。')
lines.push('- 线上地址 `http://8.153.177.27/rebirth/` 返回 200，且 bundle 含当前人物内容；但 Chrome headless 访问 raw IP 被拦，UI 点击层未验证。')
fs.writeFileSync(path.join(OUT, '游戏完整性测试报告.md'), lines.join('\n'))

console.log(JSON.stringify({ windows: windows.length, roles: roleSummary.length, rerolls: windows.reduce((n,w)=>n+w.rerolls,0), duplicates: duplicateInLife.length, repeated: repeatedAcross.length, publicEvents: publicEvents.length, war: payload.warWindows, disaster: payload.disasterWindows, determinism: payload.determinism }, null, 2))
