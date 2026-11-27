import { dailyText } from './data/life-config.js'
import { dailyScenes, dailySceneAliases, everydayDailyScenes, infantDailyScenes } from './data/daily-scenes.js'
import { dailyChoices, mildIllnessScene } from './data/events/daily-choices.js'
import { tangOriginDailyChoices, tangOriginDailyScenes } from './data/tang-origin-dailies.js'
import { randomFor } from './event-chances.js'
import { matches } from './story-events.js'
import { calendarDay } from './life-date.js'
import { drawOpportunity, opportunityPercent, ordinaryOpportunityReady } from './ordinary-opportunities.js'
import { careerRetirement } from './data/events/career-progression.js'

const byRole = {
  店主: 'shopkeeper',
  行商: 'merchant',
  农人: 'farmer',
  匠人: 'artisan',
  读书人: 'scholar',
  书坊伙计: 'scholar',
  代书: 'scholar',
  塾师: 'scholar',
  举人: 'scholar',
  贡举及第者: 'scholar',
  明经及第者: 'scholar',
  教谕: 'scholar',
  学正: 'scholar',
  教授: 'scholar',
  主簿: 'official',
  县丞: 'official',
  知县: 'official',
  县令: 'official',
  县尉: 'official',
  掌书记: 'official',
  判官: 'official',
  侍御史: 'official',
  低阶文官: 'official',
  幕府书手: 'clerk',
  医者: 'healer',
  乐工: 'performer',
  艺人: 'performer',
  通译: 'interpreter',
  账房: 'clerk',
  军需书手: 'clerk',
  入伙者: 'outlaw',
  雇工: 'laborer',
  乡里雇工: 'laborer',
  船工: 'water',
  樵夫: 'mountain',
}

export function dailyLife(seed, age, status) {
  let pool = careerRetirement(status) ? 'ordinary' : byRole[status.role] ?? 'ordinary'
  if (age <= 2) pool = 'infant'
  else if (age <= 15) pool = 'child'
  else if (status.military) pool = 'military'
  else if (age >= 68 && (pool === 'ordinary' || randomFor(seed, `daily-theme:${age}`) < 0.4)) pool = 'elder'
  else if (status.child && randomFor(seed, `daily-theme:${age}`) < 0.25) pool = 'household'

  const entries = dailyText[pool]?.length ? dailyText[pool] : dailyText.ordinary
  if (!entries.length) return ''
  const index = Math.floor(randomFor(seed, `daily:${age}`) * entries.length)
  return entries[index]
}

export function dailyLifeOn(seed, date, context, previous) {
  if (context.status.origin && date.age <= 2) {
    const carer = infantCarer(seed, date, context.status.origin)
    const entries = legacyInfantScenes.map(template => template.replace('{carer}', carer)).filter(item => item !== previous)
    return entries[Math.floor(randomFor(seed, `infant-text:${date.day}`) * entries.length)]
  }
  const well = wellFollowUp(date, context)
  if (well) return well
  const pools = eligiblePools(date, context).flatMap(({ text, weight }) => {
    const entries = text.filter(item => item !== previous)
    return entries.length ? [{ entries, weight }] : []
  })
  if (!pools.length) return dailyLife(seed, date.age, context.status)
  let draw = randomFor(seed, `day-theme:${date.day}`) * pools.reduce((total, pool) => total + pool.weight, 0)
  const pool = pools.find(({ weight }) => (draw -= weight) < 0) ?? pools[pools.length - 1]
  return pool.entries[Math.floor(randomFor(seed, `day-text:${date.day}`) * pool.entries.length)]
}

const legacyInfantScenes = ['eaves', 'nap', 'reach', 'tuck'].map(id => infantDailyScenes[id])
const expandedDailyScenes = [...dailyScenes, ...everydayDailyScenes]
const dailyEntryByText = new Map([...expandedDailyScenes, ...tangOriginDailyScenes].flatMap(({ text, theme }) => text.map(line => [line, {
  text: line, dailyId: dailySceneAliases[line] ?? `day-${randomFor(0, line)}`, dailyTheme: theme,
}])))

function infantCarer(seed, date, origin) {
  const { people, care } = origin ?? { people: {}, care: [] }
  return people[care[Math.floor(randomFor(seed, `infant-care:${date.day}`) * care.length)]]?.label ?? '家人'
}

function eligiblePools(date, context) {
  const dated = { ...context, ...date }
  const common = context.status.rules?.everydayLifeExpansion ? expandedDailyScenes : dailyScenes
  const scenes = context.dynasty === 'tang' && context.status.rules?.tangOriginStories ? [...common, ...tangOriginDailyScenes] : common
  return scenes.filter(({ ages, months, when, weight }) => weight > 0
    && (!ages || (date.age >= ages[0] && date.age <= ages[1]))
    && (!months || months.includes(date.month)) && matches(when, dated))
}

function wellFollowUp(date, context) {
  return matches({ localAfter: { event: 'daily-well-turn-agreed', wait: 3, within: 3 } }, { ...context, ...date })
    ? '到了井边，周家把桶往旁边挪了挪。照前几日议好的轮次，这一趟该你先提水。' : ''
}

export const dailyHistoryDays = 14

export function dailyEntryOn(seed, date, context, recent) {
  if (!context.status.rules?.dailyVariety) return { text: dailyLifeOn(seed, date, context, recent.at(-1)?.text) }
  if (date.age > 2) {
    const well = wellFollowUp(date, context)
    if (well) return { text: well }
  }

  const infant = date.age <= 2
  const carer = infant ? infantCarer(seed, date, context.status.origin) : null
  const entries = infant
    ? Object.entries(infantDailyScenes).map(([id, template]) => ({
      text: template.replace('{carer}', carer), dailyId: `infant-${id}`, dailyTheme: 'infant', weight: 1,
    }))
    : eligiblePools(date, context).flatMap(({ text, weight }) => text.map(line => ({
      ...dailyEntryByText.get(line), weight: weight / text.length,
    })))
  if (!entries.length) return { text: dailyLife(seed, date.age, context.status) }

  const lastSeen = new Map()
  const themes = new Set()
  for (const item of recent) {
    const elapsed = date.day - item.day
    if (elapsed < 1 || elapsed > dailyHistoryDays) continue
    const entry = item.dailyId ? item : dailyEntryByText.get(item.text)
    const id = entry?.dailyId ?? item.text
    lastSeen.set(id, Math.min(elapsed, lastSeen.get(id) ?? Infinity))
    if (elapsed <= 3 && entry?.dailyTheme) themes.add(entry.dailyTheme)
  }
  const since = entry => lastSeen.get(entry.dailyId) ?? lastSeen.get(entry.text) ?? Infinity
  const fresh = entries.filter(entry => since(entry) > 7)
  const oldest = fresh.length ? Infinity : Math.max(...entries.map(since))
  const candidates = (fresh.length ? fresh : entries.filter(entry => since(entry) === oldest)).map(entry => ({
    ...entry, weight: entry.weight * (since(entry) <= dailyHistoryDays ? 0.3 : 1)
      * (!infant && themes.has(entry.dailyTheme) ? 0.6 : 1),
  }))
  let draw = randomFor(seed, `day-variety:${date.day}`) * candidates.reduce((sum, entry) => sum + entry.weight, 0)
  const { text, dailyId, dailyTheme } = candidates.find(({ weight }) => (draw -= weight) < 0) ?? candidates.at(-1)
  return { text, dailyId, dailyTheme }
}

function qualifiesForMildIllness(date, status, rules) {
  if (date.age < rules.fromAge || status.stats.health > rules.maxHealth) return false
  const recovery = status.completed.get('illness-recovery')
  if (recovery && date.day - recovery.day < (status.rules.illnessHealth?.recoveryDays ?? 30)) return false
  const since = date.day - rules.daysBelow
  const history = status.healthHistory ?? []
  const previous = status.completed.get('mild-illness-handled')
  for (let index = history.length - 1; index >= 0; index--) {
    const { day, health } = history[index]
    if (health > rules.maxHealth) return false
    if (day <= since) {
      if (!previous) return true
      // Only a recovery followed by a new stretch of low health can recur.
      return history.slice(0, index).some(entry => entry.day >= previous.day && entry.health >= rules.recoveredHealth)
    }
  }
  return false
}

const consequentialOption = option => {
  if (option.effects && Object.values(option.effects).some(value => value)) return true
  return Boolean(option.success || option.exam || option.risk || option.fatal || option.skills
    || option.conduct || option.completes || option.episodeStart || option.episodeNext
    || option.partner || option.child || option.role || option.military || option.originLesson
    || option.place || option.adultHousing || option.education || option.death)
}
const isFlavorChoice = event => (event.options ?? []).every(option => !consequentialOption(option))
const inlineOptionFields = new Set(['id', 'title', 'outcome', 'detail', 'effects', 'when'])
const inlineOption = option => Object.keys(option).every(key => inlineOptionFields.has(key))
  && Object.values(option.effects ?? {}).every(delta => Math.abs(delta) <= 4)

export const isLightDailyResult = entry => Boolean(entry?.event.inlineResult
  && !entry.option.death && !entry.pressures.length && !entry.dispositionChanges?.length)

export function dailyChoiceAt(seed, date, context) {
  const { status } = context
  const { dailyChoices: chances, dailyChoiceMinGap, dailyChoiceRepeatDays = 0 } = status.rules
  if (status.episodes?.length || !chances) return null
  const last = status.completed.get('last-daily-choice')
  const ordinaryRules = Number.isInteger(date.absoluteDay) && status.rules.ordinaryOpportunities
  const onCooldown = dailyChoiceMinGap && last && date.day - last.day < dailyChoiceMinGap
  if (onCooldown && !ordinaryRules) return null
  const monthKey = `${date.year}:${date.month}`
  let ordinaryOpen = false
  if (ordinaryRules) {
    const start = calendarDay(date.year, date.month)
    const length = calendarDay(date.year, date.month + 1) - start
    ordinaryOpen = date.absoluteDay === start + Math.floor(randomFor(seed, `ordinary-daily-day:${monthKey}`) * length)
      && ordinaryOpportunityReady(status, date)
      && randomFor(seed, `ordinary-daily-window:${monthKey}`) * 100 < opportunityPercent(ordinaryRules.dailyMonth, date.age)
  }
  const dated = { ...context, ...date }
  const candidates = []
  const ordinary = []
  const choices = context.dynasty === 'tang' && status.rules.tangOriginStories ? [...dailyChoices, ...tangOriginDailyChoices] : dailyChoices
  for (const original of choices) {
    const mildIllness = original.id === mildIllnessScene.id ? status.rules.mildIllness : null
    const event = mildIllness ? mildIllnessScene : original
    if ((status.authority ?? 0) >= 2 && !event.official) continue
    const earned = ordinaryRules && event.when?.localAfter
    if (onCooldown && !earned) continue
    const pooled = ordinaryRules && !mildIllness && !earned
    if (pooled && !ordinaryOpen) continue
    const percent = chances[event.id] ?? 0
    if (percent <= 0 || (event.ages && (date.age < event.ages[0] || date.age > event.ages[1]))) continue
    if (event.months && !event.months.includes(date.month)) continue
    const previous = status.completed.get(event.id)
    const maxPerLife = event.dailyMax ?? 3
    if (previous && (previous.count ?? 1) >= maxPerLife) continue
    const cooldown = mildIllness?.cooldown ?? (event.cooldown ?? 1) + (event.when?.localAfter ? 0 : dailyChoiceRepeatDays)
    if (previous && date.day - previous.day < Math.max(1, cooldown)) continue
    if ((!pooled && randomFor(seed, `daily-choice:${event.id}:${date.day}`) * 100 >= percent) || !matches(event.when, dated)
      || (event.unless && matches(event.unless, dated))) continue
    if (mildIllness && !qualifiesForMildIllness(date, status, mildIllness)) continue
    const options = event.options.filter(option => matches(option.when, dated))
    if (!options.length) continue
    if (isFlavorChoice({ ...event, options })) continue
    if (pooled) {
      ordinary.push({ event: { ...event, options, ordinaryOpportunity: true }, weight: percent, previous })
      continue
    }
    if (earned) return { ...event, ...date, id: `${event.id}@${date.day}`, place: status.place, authored: true, dailyChoice: true }
    candidates.push({ event, options, previous })
    if (!dailyChoiceMinGap) break
  }
  const unseen = dailyChoiceRepeatDays ? candidates.filter(({ previous }) => !previous) : []
  const pool = unseen.length ? unseen : candidates
  const pick = pool[Math.floor(randomFor(seed, `daily-choice-pick:${date.day}`) * pool.length)]
  const newOrdinary = ordinary.filter(candidate => !candidate.previous)
  const pooledPick = !pick && drawOpportunity(newOrdinary.length ? newOrdinary : ordinary, seed, `ordinary-daily-pick:${monthKey}`)
  const event = pick?.event || pooledPick
  if (!event) return null
  const options = pick?.options ?? event.options
  const inlineResult = Boolean(event.ordinaryOpportunity && options.every(inlineOption))
  return { ...event, ...date, id: `${event.id}@${date.day}`, place: status.place, authored: true, dailyChoice: true, inlineResult, options }
}
