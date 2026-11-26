import { activePursuits, growthAfter, growthSummary } from '../character-growth.js'
import { campaigns, categories, instructions } from '../data/campaigns.js'
import { changedMetrics, conclude, dateLabel, deathChance, formatAdjustment, getPressures, familyForRun, metricKeys, metrics, resolveEvent, successChance } from '../game.js'
import { familiesFor, historySoFar, originGroups } from '../data/calendar.js'
import { educationLabels } from '../education-policy.js'
import { bannerAt } from '../data/period-art.js'
import { warsSoFar } from '../data/war-periods.js'
import { eraGroups, eraNamesAt, getPeriod, periodIdFor } from '../data/eras.js'
import { palette as color } from './drawing.js'
import { civilDateLabel, skipLabel } from '../life-date.js'
import { originCareLabel, originPeople } from '../origins.js'
import { adultHousingLabel } from '../data/events/adult-housing.js'
import { adultCareerLabels } from '../data/events/adult-careers.js'
import { careerRoleLabel } from '../data/events/career-progression.js'
import { conductStandingLabel, dispositionLabels } from '../disposition.js'
import { deferredConductDebts } from '../data/events/conduct.js'
import { isLightDailyResult } from '../daily-life.js'

const choiceLabels = '甲乙丙丁戊'
const outline = color.deep

export function drawScreen(ui, { game, life, view, dynasty, period, eraGroup, category, selected, entry, images, act, skippedDays }) {
  const { x, width, text, fill, border, paragraph, button, cover, wrap, fade } = ui
  const pad = 15
  const left = x + pad
  const wide = width - pad * 2
  let y = ui.top + 10

  function title(value, seal) {
    const lines = wrap(value, wide - (seal ? 44 : 0), 29, true)
    lines.forEach((line, index) => text(line, left, y + index * 35, 29, color.ink, true))
    if (seal) {
      border(x + width - pad - 34, y, 34, 34, color.red)
      border(x + width - pad - 31, y + 3, 28, 28, color.red)
      text(seal, x + width - pad - 17, y + 5, 24, color.red, true, 'center')
    }
    y += (lines.length - 1) * 35 + 41
  }

  function note(value, size = 16, tint = color.ink) {
    y += paragraph(value, left, y, wide - 8, size, tint)
  }

  function section(value) {
    fill(left, y + 2, 3, 16, color.red)
    text(value, left + 10, y, 17, color.deep, true)
    y += 26
  }

  function changes(change, keys, top, start = left, rowWidth = wide) {
    keys.forEach((key, index) => {
      const value = change[key]
      text(`${metrics[key].label} ${formatAdjustment(value)}`, start + rowWidth / 3 * (index % 3), top + Math.floor(index / 3) * 18, width <= 335 ? 11 : 12,
        value < 0 ? color.deep : color.green)
    })
  }

  function outcomeChanges(record) {
    const keys = changedMetrics(record.change)
    if (keys.length) {
      changes(record.change, keys, y + 4)
      y += Math.ceil(keys.length / 3) * 18 + 12
    }
    const growth = growthSummary(record.growth)
    if (growth) note(growth, 14, color.green)
    if (record.option.episodeStart) note('后续剧情还有结算', 14, color.muted)
  }

  function pressures(items) {
    if (!items.length) return
    section('往事回响')
    for (const item of items) note(item.text, 14, color.muted)
    y += 7
  }

  function deferredDebts(state, canRepay = false) {
    const debts = deferredConductDebts(state)
    if (!debts.length) return
    section(`待清旧账 · ${debts.length} 笔`)
    for (const debt of debts) {
      note(`${debt.victim} · ${debt.item} · ${debt.place} · 家计 ${debt.amount}`, 14)
      if (canRepay && debt.canPay) {
        button(left, y + 3, 114, 35, debt.local ? '当面补足' : '托人捎回', () => act('repay-matter', debt.id), { size: 14 })
        y += 43
      } else if (state.stats.means < debt.amount) note('家计不足', 13, color.muted)
    }
  }

  function history(event) {
    section('时代背景')
    note(event.history)
    if (event.source) {
      note(event.source.title, 13, color.muted)
      button(left, y + 3, 130, 39, '复制史料链接', () => act('source', event))
      if (event.story && wide >= 268) {
        button(left + 139, y + 3, 129, 39, '复制故事链接', () => act('source', { source: event.story }))
      }
      y += 50
    }
  }

  if (view === 'start') {
    title('到哪一朝过一生？', '生')
    note('先选朝代和出生年号，再查看当时有哪些家庭。')
    y += 8
    for (const item of campaigns) {
      const image = images[item.art]
      const h = 119
      fill(left, y, wide, h, color.red)
      if (image) cover(image, left, y, wide, h)
      fade(left, y, wide, h, '#241b12e6', '#241b1255', true)
      border(left, y, wide, h, color.rule)
      text(`${item.dynasty} · ${item.chapter}`, left + 12, y + 13, 23, color.panel, true)
      paragraph(item.description, left + 12, y + 48, wide - 24, 14, color.panel, 20)
      text('选择  ›', left + wide - 12, y + h - 25, 15, color.panel, true, 'right')
      ui.target(left, y, wide, h, () => act('dynasty', item.id))
      y += h + 12
    }
    if (Object.keys(game.runs).length) {
      button(left, y + 3, wide, 40, '续玩存档', () => act('view', 'saves'))
      y += 50
    }
    return y
  }

  if (view === 'period') {
    title('选择历史分期', '生')
    note('同一年可能有多个年号。进入后可选具体出生年份。', 14, color.muted)
    y += 8
    for (const group of eraGroups[dynasty]) {
      button(left, y, wide, 43, `${group.title} · ${group.entries.length} 项`, () => act('era-group', group.id))
      y += 52
    }
    return y
  }

  if (view === 'eras') {
    const group = eraGroups[dynasty].find(item => item.id === eraGroup)
    title(group.title, '生')
    const cell = (wide - 6) / 2
    for (const [index, item] of group.entries.entries()) {
      const dx = (index % 2) * (cell + 6)
      const dy = Math.floor(index / 2) * 74
      const xx = left + dx
      const yy = y + dy
      fill(xx, yy, cell, 66, color.panel)
      border(xx, yy, cell, 66)
      text(item.label, xx + 9, yy + 7, 18, color.deep, true)
      text(item.name, xx + 9, yy + 30, 13, color.ink)
      text(item.from === item.to ? `${item.from} 年` : `${item.from}–${item.to} 年`, xx + 9, yy + 46, 12, color.muted)
      ui.target(xx, yy, cell, 66, () => act('period', item.id))
    }
    return y + Math.ceil(group.entries.length / 2) * 74
  }

  if (view === 'years') {
    const era = getPeriod(dynasty, period)
    title(`${era.label} · 出生年份`, '岁')
    const cell = (wide - 12) / 3
    const count = era.to - era.from + 1
    for (let i = 0; i < count; i++) {
      const year = era.from + i
      const id = periodIdFor({ id: era.eraId, from: era.from }, year)
      const dx = (i % 3) * (cell + 6)
      const dy = Math.floor(i / 3) * 47
      button(left + dx, y + dy, cell, 40, `${year} 年`, () => act('year', id), { active: year === era.year })
    }
    return y + Math.ceil(count / 3) * 47
  }

  if (view === 'origin') {
    const era = getPeriod(dynasty, period)
    title('选择出身范围', '生')
    note(`${era.name} · ${era.era} · ${era.year} 年`, 15)
    if (era.note) note(era.note, 13, color.muted)
    if (era.from !== era.to) {
      button(left, y, wide, 39, '选择出生年份', () => act('view', 'years'))
      y += 47
    }
    const cell = (wide - 6) / 2
    for (const [index, [id, label]] of Object.entries(originGroups).entries()) {
      const dx = (index % 2) * (cell + 6)
      const dy = Math.floor(index / 2) * 46
      button(left + dx, y + dy, cell, 40, label, () => act('category', id), { active: id === category, size: 14 })
    }
    y += Math.ceil(Object.keys(originGroups).length / 2) * 46
    const count = familiesFor(dynasty, period, category).length
    if (!count) { note('这个范围暂无可投生家庭。可以换个范围或选全随机。', 14, color.muted); return y }
    button(left, y + 4, wide, 42, `查看可抽到的 ${count} 种家庭`, () => act('view', 'families'))
    return y + 52
  }

  if (view === 'families') {
    title('这个年号的家庭', '生')
    for (const family of familiesFor(dynasty, period, category)) {
      section(family.name)
      note(`${family.home ?? family.place}\n${family.originDetails?.narrative?.opening ?? `父亲  ${family.father}\n母亲  ${family.mother}`}`, 14, color.muted)
      y += 7
    }
    return y
  }

  if (view === 'saves') {
    title('续玩存档', '生')
    for (const [key, save] of Object.entries(game.runs)) {
      const [dynasty, segment, origin] = key.split(':')
      const period = origin ? segment : undefined
      const category = origin ?? segment
      const family = familyForRun(dynasty, category, period, save)
      if (!family) continue
      const era = getPeriod(dynasty, period)
      button(left, y, wide, 43, `${era?.era ?? '旧存档'} · ${family.name}`, () => act('resume', { dynasty, category, period }), { size: 14 })
      y += 50
    }
    return y
  }

  if (view === 'help') {
    title('玩法说明', '生')
    for (const line of instructions) {
      note(line)
      y += 9
    }
    return y
  }

  if (view === 'restart') {
    title('再投一世', '生')
    note('重新抽取这条出身线的家庭，将覆盖这一世的进度。也有可能抽到同一种家庭。')
    return y
  }

  const { campaign, family, state } = life

  if (view === 'history' || view === 'journal') {
    title(view === 'history' ? '风物志' : '人生手记', view === 'history' ? '史' : '录')
    if (view === 'journal') deferredDebts(state)
    const wars = view === 'history' ? warsSoFar(campaign.id, state) : []
    if (wars.length) {
      section('战争时间')
      for (const war of wars) {
        note(war.title, 15, color.deep)
        note(`${war.time} · ${state.absoluteDay <= war.through ? '仍在持续' : '已结束'}`, 14)
      }
    }
    const items = view === 'history' && state.year
      ? historySoFar(campaign.id, state) : state.events
    const current = items.find(event => event.id === entry) ?? items[items.length - 1]
    if (!current) { note('这里还没有记下的事情。'); return y }
    const grid = width < 360 ? 2 : 3
    const cellWidth = (wide - (grid - 1) * 5) / grid
    for (const [index, item] of items.entries()) {
      const dx = (index % grid) * (cellWidth + 5)
      const dy = Math.floor(index / grid) * 39
      button(left + dx, y + dy, cellWidth, 34, item.title, () => act('entry', item.id), { active: current.id === item.id, size: 13 })
    }
    y += Math.ceil(items.length / grid) * 39 + 12
    text(current.age == null ? `${current.year} 年` : dateLabel(current), left, y, 14, color.muted)
    y += 28
    if (view === 'history') history(current)
    else {
      const record = state.journal.find(item => item.event.id === current.id)
      if (record) {
        section(record.option.title)
        note(record.option.outcome)
        pressures(record.pressures)
        outcomeChanges(record)
      } else note('这段日子还未写入手记。')
    }
    return y
  }

  const banner = bannerAt(campaign, state, life.period)
  const image = images[banner.art] ?? images[campaign.art]
  const hero = Math.round(Math.min(width / 3.36, 150))
  fill(x, y, width, hero, '#564a37')
  if (image) cover(image, x, y, width, hero)
  fade(x, y + hero - 70, width, 70, '#2d241900', '#2d2419a6')
  text(banner.title, left, y + hero - 58, 34, color.panel, true)
  text(state.year ? dateLabel(state) : state.born ? dateLabel(state.event) : `出生 · ${family.place}`, left, y + hero - 21, 14, color.panel)
  y += hero + 8

  if (!state.born) {
    title('你出生了', '生')
    section([family.origin?.rank ?? originGroups[family.group] ?? categories[life.category]?.label, `家境${family.tier}`].filter(Boolean).join(' · '))
    note(family.name, 22, color.deep)
    if (life.period) {
      note(`${civilDateLabel(state)} · ${life.period.era} · ${family.origin?.home ?? family.place}`, 15, color.deep)
      if (family.origin?.title) note(family.origin.title, 14, color.muted)
      for (const [label, detail] of originPeople(family)) note(`${label}  ${detail}`, 15)
      const care = originCareLabel(family.origin)
      if (care) note(`眼下由${care}照料你。`, 14, color.muted)
      if (family.origin?.opening) note(family.origin.opening)
    } else note(family.intro)
    y += 10
  } else {
    note([family.name, `家境${family.tier}`, careerRoleLabel(state)].filter(Boolean).join(' · '), 14, color.muted)
    const housing = state.completed && adultHousingLabel(state)
    if (housing) note(housing, 14, color.deep)
    const traits = dispositionLabels(state)
    if (traits.length) note(`特质 · ${traits.join(' · ')}`, 14, color.deep)
    const standing = conductStandingLabel(state)
    if (standing) note(standing, 14, color.deep)
    y += 4
  }

  const half = (wide - 7) / 2
  const statKeys = metricKeys.filter(key => Number.isFinite(state.stats[key]))
  for (const [index, key] of statKeys.entries()) {
    const sx = left + index % 2 * (half + 7)
    const sy = y + Math.floor(index / 2) * 29
    const value = state.stats[key]
    fill(sx, sy, half, 25, '#f1e5d2')
    border(sx, sy, half, 25, color.light)
    text(metrics[key].label, sx + 6, sy + 6, 13)
    fill(sx + 38, sy + 10, half - 83, 5, color.light)
    fill(sx + 38, sy + 10, (half - 83) * value / 100, 5, color.red)
    text(value, sx + half - 5, sy + 5, 13, value < 25 ? color.red : color.ink, true, 'right')
  }
  y += Math.ceil(statKeys.length / 2) * 29 + 10

  if (!state.born) return y
  if (state.origin) {
    note(originPeople(family, state.origin).map(([label, detail]) => `${label}  ${detail}`).join('\n'), 13, color.muted)
  }
  const education = [...educationLabels(state.education), ...adultCareerLabels(family, state)]
  if (education.length) note(education.join(' · '), 14, color.deep)
  if (state.war) {
    note(`${state.war.title} · ${state.war.time} · ${state.war.local ? '本地战事' : '外地战事'}`, 14, color.deep)
  }
  if (state.environments?.length) {
    note(`当地灾情 · ${state.environments.map(item => `${item.title}${item.severe ? '（重）' : ''}`).join('、')}`, 14, color.deep)
  }
  if (state.familyLosses?.length) note(`已故亲人 · ${state.familyLosses.join('、')}`, 14, color.muted)
  for (const { label, interest, skill } of activePursuits(state)) {
    note(`${label} · 兴趣 ${interest} · 技艺 ${skill}`, 14, color.deep)
  }
  if (state.finished) {
    const ending = conclude(state)
    title(ending.title, '评')
    note(ending.description)
    if (ending.moments?.length) {
      section('回顾这一生')
      for (const { label, title: eventTitle, age, detail } of ending.moments) {
        note(Number.isInteger(age) ? `${age} 岁 · ${eventTitle}` : label, 15, color.deep)
        note(detail)
      }
    }
  } else if (state.pending) {
    const inline = isLightDailyResult(state.pending)
    title(state.pending.event.title, inline ? '遇' : '记')
    if (inline) note(state.pending.event.dilemma)
    section(inline ? '已记入手记' : '这一回的结果')
    note(state.pending.option.title, 15, color.deep)
    note(state.pending.option.outcome)
    for (const change of state.pending.dispositionChanges ?? []) note(change, 14, color.deep)
    pressures(state.pending.pressures)
    outcomeChanges(state.pending)
    if (state.pending.event.history) history(state.pending.event)
  } else if (!state.event) {
    title(civilDateLabel(state), '岁')
    const era = state.year === life.period.year ? life.period.era : eraNamesAt(campaign.id, state.year)
    if (era) note(era, 14, color.deep)
    if (state.progress) section(`${state.progress.title} · 第 ${state.progress.elapsed} 天`)
    if (state.daily) note(state.daily)
    for (const progress of state.progressList.slice(1)) {
      section(`${progress.title} · 第 ${progress.elapsed} 天`)
      if (progress.text) note(progress.text)
    }
    button(left, y + 4, 132, 38, '快进到抉择', () => act('skip'), { size: 14 })
    y += 49
    deferredDebts(state, true)
    if (state.recent.length) {
      section('近几日')
      for (const entry of [...state.recent].reverse()) note(`${entry.month} 月 ${entry.dayOfMonth} 日 · ${entry.text}`, 14, color.muted)
    }
  } else {
    title(state.event.title, '遇')
    if (skippedDays > 0) note(skipLabel(skippedDays), 14, color.deep)
    if (state.event.history && state.year) note(`史实年份 · ${state.year} 年${state.event.month ? ' · 当日遭遇为推演' : ''}`, 13, color.deep)
    if (state.event.war) note(`${state.event.war.title} · ${state.event.war.time}`, 14, color.deep)
    if (state.event.environment) note(`推演灾情 · ${state.event.environment.title}${state.event.environment.severe ? '（重）' : ''}`, 14, color.deep)
    if (state.event.episodeProgress) section(`${state.event.episodeProgress.title} · 第 ${state.event.episodeProgress.elapsed} 天`)
    note(state.event.dilemma)
    pressures(getPressures(state.event, state.journal))
    section('你怎么做？')
    for (const [index, option] of state.event.options.entries()) {
      const chosen = selected === option.id
      const idX = left + 15
      const copyX = left + 34
      const copyWidth = wide - 42
      const optionTitle = wrap(option.title, copyWidth - 7, 17, true)
      const chance = successChance(option, state)
      const odds = option.risk ? `本次死亡概率 ${deathChance(option, { ...state, age: state.event.age })}%（游戏设定）`
        : chance === null ? '' : `成功率 ${Math.round(chance)}%`
      const familyOdds = option.familyRiskPercent == null ? '' : `亲人遇难概率 ${option.familyRiskPercent}%`
      const description = [option.detail, odds, familyOdds, option.episodeStart ? '后续剧情还有结算' : ''].filter(Boolean).join(' · ')
      const detail = description ? wrap(description, copyWidth - 7, 13) : []
      const growth = growthSummary(growthAfter(state, option).change)
      const growthLines = growth ? wrap(growth, copyWidth - 7, 13) : []
      const result = !option.risk && chance === null && !option.exam && !option.fatal
        ? resolveEvent(state.stats, state.event, option, state.journal, state.rules?.statGrowth) : null
      const keys = result ? changedMetrics(result.change) : []
      const detailY = 9 + optionTitle.length * 22
      const growthY = detailY + detail.length * 17
      const metricsY = growthY + growthLines.length * 17 + 2
      const height = metricsY + (keys.length ? Math.ceil(keys.length / 3) * 18 + 7 : 10)
      fill(left, y, wide, height, chosen ? color.selected : color.panel)
      border(left, y, wide, height, chosen ? color.red : color.rule)
      fill(left + 29, y + 8, 1, height - 16, color.light)
      text(choiceLabels[index] ?? index + 1, idX, y + 11, 19, outline, true, 'center')
      optionTitle.forEach((line, i) => text(line, copyX + 2, y + 8 + 22 * i, 17, color.ink, true))
      detail.forEach((line, i) => text(line, copyX + 2, y + detailY + 17 * i, 13, color.muted))
      growthLines.forEach((line, i) => text(line, copyX + 2, y + growthY + 17 * i, 13, color.green))
      if (keys.length) changes(result.change, keys, y + metricsY, copyX + 2, copyWidth - 2)
      ui.target(left, y, wide, height, () => act('select', option.id))
      y += height + 7
    }
  }
  return y
}
