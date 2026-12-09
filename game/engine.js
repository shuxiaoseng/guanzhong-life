import { advanceClock, clone, createInitialState, MAX_AGE, seasonForMonth, stageForAge } from './model.js'
import { applyEffects, availableOptions, matches, resolveEvent } from './events.js'
import { heritageEventActive, heritageShareFor } from './class-tags.js'
import { events, getEvent, roleProfile, roleProfiles, storyEvents } from './content/index.js'
import { dailyHash, formatYearHouseholdLine, pickDailyVignette } from './content/daily-life.js'
import { publicEvents } from './content/world/index.js'
import { resetAnnualPayments, settleYear } from './survival.js'

// FNV-1a：同一存档、同一天、同一事件得到同一个抽签，方便复现。
function randomFor(seed, key) {
  let hash = 2166136261 ^ seed
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return ((hash >>> 0) % 100000) / 100000
}

// 一生只会结束一次：伤病把康健耗到零，或活到寿终年龄。
// 临终事件留下的 peaceful-passing 旗标优先于康健归零；六十八岁以后在自由身、
// 又非缺粮而死的康健归零，也算高龄油尽灯枯的寿终，而不是青壮年的伤病不起。
export function checkDeath(state) {
  if (state.character.alive === false) return state
  const age = state.character.age
  const peaceful = state.world.flags?.['peaceful-passing'] === true
  const famine = state.world.lastSettlement?.flags?.some(flag => flag.startsWith('缺粮')) ?? false
  const oldAgeExhaustion = state.character.health <= 0
    && age >= 68
    && (state.character.custody ?? 'free') === 'free'
    && !famine
  let reason = null
  if (peaceful || age >= MAX_AGE) reason = 'age'
  else if (state.character.health <= 0) reason = oldAgeExhaustion ? 'age' : 'illness'
  if (!reason) return state
  const season = state.clock.season
  const death = { reason, year: state.clock.year, age, place: state.world.place, season }
  state.character.alive = false
  state.character.death = death
  state.pending = null
  const outcome = reason === 'age'
    ? oldAgeExhaustion || peaceful
      ? `你活到 ${age} 岁，年事已高，精力耗尽，在${state.world.place}安然走完了一生。`
      : `你活到 ${age} 岁，在${state.world.place}走完了一生。`
    : `伤病拖到 ${age} 岁这一年，终究没能再起来。`
  state.journal = [...state.journal, {
    day: state.clock.day, year: death.year, season,
    eventId: 'life-end', optionId: reason,
    title: reason === 'age' ? '寿终' : '伤病不起',
    outcome,
    deltas: 0,
  }]
  return state
}

function custodyAllows(event, state) {
  const custody = state.character?.custody ?? 'free'
  if (event.custody == null) return custody === 'free'
  const allowed = Array.isArray(event.custody) ? event.custody : [event.custody]
  return allowed.includes(custody)
}

function campAllows(event, state) {
  return !state.world.flags?.['in-camp'] || event.story || event.roles?.includes('soldier')
}

function eventAllowed(event, state) {
  if (!event || !Array.isArray(event.options) || !event.options.length) return false
  if (event.chancePerLife != null && randomFor(state.seed, event.id) >= event.chancePerLife) return false
  if (!custodyAllows(event, state) || !campAllows(event, state)) return false
  if (event.location) {
    const location = state.world.location ?? 'home'
    const allowed = Array.isArray(event.location) ? event.location : [event.location]
    if (!allowed.includes(location)) return false
  }
  if (event.stages && !event.stages.includes(state.character.stage)) return false
  const season = event.calendarSeason ? seasonForMonth(state.clock.month) : state.world.season
  if (event.seasons && !event.seasons.includes(season)) return false
  if (event.places && !event.places.includes(state.world.place)) return false
  const originRole = state.character?.originRole ?? state.character?.birthRole
  const retainedRoles = new Set([state.character.role])
  // 历史打断按出身判定：寒门农户、陶工入仕后仍要能撞上 880 等大事，
  // 正文与选项再由 effectiveClassTags 自动走 status:official 的官署视角。
  if (event.interrupt === true) retainedRoles.add(originRole)
  else if (originRole === 'wealthy' || originRole === 'gentry') retainedRoles.add(originRole)
  if (event.roles && !event.roles.some(role => retainedRoles.has(role))) return false
  if (event.roleTags && !event.roleTags.some(tag => (state.character.roleTags ?? []).includes(tag))) return false
  if (!matches(event.requires, state)) return false
  if (!availableOptions(event, state).length) return false
  const count = state.eventState.counts[event.id] ?? 0
  if (count >= (event.maxPerLife ?? Infinity)) return false
  const last = state.eventState.lastDay[event.id]
  if (last != null && state.clock.day - last < (event.cooldownDays ?? 0)) return false
  return true
}

const NODE_EVENT_IDS = new Set([
  'common-life-crossroads', 'common-marriage', 'life-wedding-feast',
  'common-child', 'common-second-child', 'common-child-loss', 'life-birth-register',
  'life-parent-illness', 'common-mourning', 'official-mourning', 'gentry-mourning-leave',
  'life-spouse-companion', 'life-spouse-loss',
  'wealthy-household-split', 'wealthy-funeral-plot',
  'infant-recovered', 'infant-lingering',
  'common-exam-notice', 'common-exam-capital', 'common-exam-waiting', 'study-capital', 'common-scholar-gathering',
  'common-war-shortage', 'common-tax-register', 'common-jingyuan',
  'common-drought-relief', 'common-locust-relief', 'common-flood-relief', 'common-settle-old-debt',
  'crisis-quake-shock', 'crisis-amnesty-decree', 'crisis-prosperity-feast',
  'crisis-war-requisition', 'crisis-era-famine',
  'farmer-two-tax-register', 'farmer-jingyuan-rumor', 'farmer-locust-784',
  'farmer-drought-790', 'farmer-flood-relief-792', 'farmer-capital-recruit',
  'official-retire', 'soldier-retire', 'soldier-retired-land',
  'potter-elder-legacy', 'farmer-elder-handover', 'teacher-successor', 'gentry-elder-gaoshen',
  'elder-child-marriage', 'elder-grandchild', 'elder-old-friend', 'elder-will-ledger',
  'elder-winter-hearth', 'elder-spring-eaves', 'elder-frail-winter',
  'elder-seventy-banquet', 'elder-eighty-sun',
  'common-rest',
])

const SEASONAL_SHARED_IDS = new Set([
  'life-zhonghe', 'life-duanwu', 'life-new-year', 'life-chongyang',
  'life-cold-food-grave', 'life-village-she',
  'life-temple-fair', 'life-temple-porridge',
  'life-epidemic', 'life-night-theft',
  'life-corvee', 'life-boundary-dispute', 'life-boundary-harvest',
  'life-harmonious-purchase', 'life-fled-neighbor-bao', 'life-two-tax-commute',
])

export function eligibleEvents(state, content = { library: { events, roleProfiles } }) {
  if (state.character?.alive === false) return []
  const library = content.library ?? content
  const profiles = library.roleProfiles ?? roleProfiles
  const profile = profiles[state.character.role] ?? null
  const originRole = state.character?.originRole ?? state.character?.birthRole
  const originProfile = (originRole === 'wealthy' || originRole === 'gentry')
    ? (profiles[originRole] ?? null)
    : null
  const candidates = []
  for (const item of state.scheduled ?? []) {
    if (item.dueDay > state.clock.day) continue
    const event = (library.getEvent ?? getEvent)(item.eventId)
    if (eventAllowed(event, state)) candidates.push({ event, scheduled: item, priority: 100 })
  }
  const originAllowedIds = (originProfile && originRole !== state.character.role)
    ? (originProfile.heritagePool ?? originProfile.dailyEvents ?? []).filter(id => heritageEventActive(id, state))
    : (originProfile?.dailyEvents ?? [])
  const ids = new Set([...(profile?.dailyEvents ?? []), ...originAllowedIds])
  for (const event of library.events ?? events) {
    if (event.story) continue
    if (event.roles?.length) {
      if (!ids.has(event.id)) continue
    } else if (event.common === false) continue
    if (!eventAllowed(event, state)) continue
    candidates.push({ event, priority: event.priority ?? 10 })
  }
  const seen = new Set()
  let pool = candidates
  if (state.world.location === 'market' && state.character.custody === 'free') {
    const local = candidates.filter(item => item.scheduled || item.event.location)
    const regular = local.filter(item => !item.event.fallback)
    pool = regular.length ? regular : local
  }
  return pool.filter(candidate => {
    if (seen.has(candidate.event.id)) return false
    seen.add(candidate.event.id)
    return true
  })
}

export function pickEvent(state, content = { library: { events, roleProfiles } }) {
  const candidates = eligibleEvents(state, content)
  if (!candidates.length) return null
  const library = content?.library ?? content ?? { events, roleProfiles }
  const profiles = library.roleProfiles ?? roleProfiles
  const profile = profiles?.[state.character?.role] ?? null
  const originRole = state.character?.originRole ?? state.character?.birthRole
  const originProfile = (originRole === 'wealthy' || originRole === 'gentry') && originRole !== state.character?.role
    ? (profiles?.[originRole] ?? null)
    : null

  const primaryIds = new Set(profile?.identityPool ?? [])
  const heritageIds = new Set(
    (originProfile?.heritagePool ?? [])
      .filter(id => !primaryIds.has(id) && heritageEventActive(id, state)),
  )

  const journal = state.journal ?? []
  const recentIds = new Set(journal.slice(-8).map(entry => entry.eventId))
  const candidateById = new Map(candidates.map(candidate => [candidate.event.id, candidate.event]))
  const recentFamilies = new Set(journal.slice(-4)
    .map(entry => (candidateById.get(entry.eventId) ?? getEvent(entry.eventId))?.family)
    .filter(Boolean))

  const fresh = candidates.filter(candidate => candidate.scheduled || !recentIds.has(candidate.event.id))
  const exactPool = fresh.length ? fresh : candidates

  const isCausal = candidate => Boolean(
    candidate.scheduled
    || candidate.event.interrupt === true
    || candidate.event.urgent === true
    || candidate.event.tier === 'causal'
    || (candidate.priority ?? candidate.event.priority ?? 10) >= 62,
  )
  const isNode = candidate => Boolean(
    candidate.event.tier === 'node'
    || NODE_EVENT_IDS.has(candidate.event.id),
  )
  const isIdentity = candidate => Boolean(
    candidate.event.tier === 'identity'
    || primaryIds.has(candidate.event.id)
    || heritageIds.has(candidate.event.id)
    || SEASONAL_SHARED_IDS.has(candidate.event.id),
  )

  const causalPool = exactPool.filter(isCausal)
  const nodePool = causalPool.length ? [] : exactPool.filter(isNode)
  const identityPool = (causalPool.length || nodePool.length) ? [] : exactPool.filter(isIdentity)

  let tierKey = 'ambient'
  let tierPool = exactPool
  if (causalPool.length) {
    tierKey = 'causal'
    tierPool = causalPool
  } else if (nodePool.length) {
    tierKey = 'node'
    tierPool = nodePool
  } else if (identityPool.length) {
    tierKey = 'identity'
    tierPool = identityPool
  }

  const varied = tierPool.filter(candidate => candidate.scheduled || !candidate.event.family || !recentFamilies.has(candidate.event.family))
  const pool = varied.length ? varied : tierPool

  // 在因果层(T0)与环境兜底层(T3，如自定义微库测试)保留同最高优先组抽取；
  // 在节点层(T1)与身份专属池层(T2)彻底取消 1~2 点 priority 互相碾压，整池按权重抽取。
  let active = pool
  if (tierKey === 'causal' || (tierKey === 'ambient' && !profile?.identityPool)) {
    const maxPriority = Math.max(...pool.map(candidate => candidate.priority))
    active = pool.filter(candidate => candidate.priority === maxPriority)
  }

  const baseWeights = active.map(candidate => {
    const count = state.eventState?.counts?.[candidate.event.id] ?? 0
    const raw = Math.max(0.5, (candidate.event.weight ?? 1) / (1 + count * 0.05))
    const source = primaryIds.has(candidate.event.id)
      ? 'primary'
      : heritageIds.has(candidate.event.id)
        ? 'heritage'
        : 'other'
    return { candidate, raw, source }
  })

  let heritageScale = 1
  if (tierKey === 'identity') {
    const share = heritageShareFor(state)
    const primarySum = baseWeights.filter(item => item.source === 'primary').reduce((s, item) => s + item.raw, 0)
    const heritageSum = baseWeights.filter(item => item.source === 'heritage').reduce((s, item) => s + item.raw, 0)
    if (share > 0 && share < 1 && primarySum > 0 && heritageSum > 0) {
      heritageScale = (primarySum / heritageSum) * (share / (1 - share))
    }
  }

  const weighted = baseWeights.map(item => ({
    candidate: item.candidate,
    weight: item.source === 'heritage' ? item.raw * heritageScale : item.raw,
  }))
  const total = weighted.reduce((sum, item) => sum + item.weight, 0)
  let draw = randomFor(state.seed + state.clock.day, `event:${state.clock.day}:${active.map(candidate => candidate.event.id).join(',')}`) * total
  for (const item of weighted) {
    draw -= item.weight
    if (draw < 0) return item.candidate.event
  }
  return weighted.at(-1)?.candidate.event ?? null
}

export function storyGapSummary(state, event) {
  if (!event?.story || event.interrupt) return ''
  const history = state.story?.history ?? []
  const prev = [...history].reverse().find(entry => !entry.interrupt) ?? history[history.length - 1]
  if (!prev || ['story-farmer-birth', 'story-potter-birth', 'story-wealthy-birth', 'story-gentry-birth'].includes(prev.scene)) return ''
  const journal = state.journal ?? []
  const prevYear = Number.isInteger(prev.year)
    ? prev.year
    : [...journal].reverse().find(entry => entry.eventId === prev.scene)?.year
  const nowYear = state.clock?.year
  if (!Number.isInteger(prevYear) || !Number.isInteger(nowYear)) return ''
  const gap = nowYear - prevYear
  if (gap < 5) return ''

  const between = journal.filter(entry => entry.year > prevYear && entry.year <= nowYear && entry.eventId !== 'life-end')
  const ids = new Set(between.map(entry => entry.eventId))
  const clauses = []
  const pub = (state.world?.public ?? []).find(item => item.year > prevYear && item.year <= nowYear)
  if (pub?.title) clauses.push(`外头经历过${pub.title}`)
  if (ids.has('common-marriage') || ids.has('story-family-marriage')) clauses.push('家里成了亲')
  if (ids.has('common-child') || ids.has('common-second-child') || ids.has('story-family-child')) clauses.push('屋里添了人丁')
  if (ids.has('common-child-loss')) clauses.push('送走过一个年幼的孩子')
  if (ids.has('common-mourning') || ids.has('official-mourning')) clauses.push('办过家里长辈的丧事')
  if (ids.has('life-spouse-loss')) clauses.push('老伴先走了一步')
  if (ids.has('life-epidemic')) clauses.push('村里过过一场疫病')
  if (ids.has('life-corvee')) clauses.push('应过一回官差')
  if (ids.has('life-night-theft')) clauses.push('夜里遭过一回贼')
  if (ids.has('life-new-year')) clauses.push('守过几回岁')
  if (ids.has('official-evaluation')) clauses.push('在衙门里过了几回岁终考课')
  else if (ids.has('soldier-drill') || ids.has('soldier-pay')) clauses.push('在军营里操演领饷')
  else if (ids.has('teacher-tuition') || ids.has('teacher-poor-pupil')) clauses.push('在村塾里教过几拨孩子')
  else if (ids.has('potter-firing') || ids.has('potter-order')) clauses.push('窑火断断续续烧过几回')
  else if (ids.has('farmer-harvest') || ids.has('farmer-sow')) clauses.push('田里一季季播了又收')
  if (!clauses.length) {
    if ((state.household?.children?.length ?? 0) > 0) clauses.push('孩子一年年长高')
    else if (state.objects?.kiln && !state.world?.flags?.['potter-story-sold']) clauses.push('窑棚里的活没有断')
    else if (state.objects?.field && !state.world?.flags?.['sold-field']) clauses.push('田里的活没有断')
    else clauses.push('日子按着春去秋来往前挪')
  }
  return `距上一回「${prev.title}」已过 ${gap} 年。这几年里，${clauses.slice(0, 3).join('，')}。`
}

export function currentEvent(state, content) {
  if (state.character?.alive === false) return null
  if (!state.pending) return null
  const event = (content?.library ?? content ?? { events }).events?.find(item => item.id === state.pending.eventId) ?? getEvent(state.pending.eventId)
  if (!event || !custodyAllows(event, state) || !campAllows(event, state)) return null
  const resolved = resolveEvent(event, state)
  resolved.options = resolved.options.map(option => ({ ...option, effects: choiceEffects(option, state) }))
  return resolved
}

function choiceEffects(option, state) {
  // 排期条件仍由 applyEffects 在执行到该效果时判断；effects 允许按状态现算（如雇役价钱）。
  const raw = typeof option.effects === 'function' ? option.effects(state) : (option.effects ?? [])
  return raw.filter(effect => effect?.type === 'schedule' || matches(effect?.when, state))
}

function nextStoryInterruptYear(state, targetYear) {
  if (!state.story?.scene || targetYear <= state.clock.year) return null
  const seen = new Set(state.story.interrupts ?? [])
  let next = null
  for (const event of storyEvents) {
    const eventYear = event.year ?? event.requires?.year
    if (!event.interrupt || seen.has(event.id) || !eventYear) continue
    if (eventYear <= state.clock.year || eventYear > targetYear) continue
    if (event.places && !event.places.includes(state.world.place)) continue
    if (event.roles) {
      const originRole = state.character?.originRole ?? state.character?.birthRole
      const retainedRoles = new Set([state.character.role])
      if (event.interrupt === true) retainedRoles.add(originRole)
      else if (originRole === 'wealthy' || originRole === 'gentry') retainedRoles.add(originRole)
      if (!event.roles.some(role => retainedRoles.has(role))) continue
    }
    if (event.chancePerLife != null && randomFor(state.seed, event.id) >= event.chancePerLife) continue
    const age = eventYear - state.character.birthYear
    if (event.requires?.ageMin != null && age < event.requires.ageMin) continue
    if (event.requires?.ageMax != null && age > event.requires.ageMax) continue
    // 用目标年份探一次前置条件：已入伍者不该再被 756 的逃难幕截断时间。
    const probe = {
      ...state,
      clock: { ...state.clock, year: eventYear },
      world: { ...state.world, year: eventYear },
      character: { ...state.character, age, stage: stageForAge(age).id },
    }
    if (!matches(event.requires, probe)) continue
    if (next == null || eventYear < next) next = eventYear
  }
  return next
}

export function openNextEvent(state, content) {
  if (state.character?.alive === false) return state.pending ? { ...state, pending: null } : state
  if (state.character.health <= 0 || state.character.age >= MAX_AGE) return checkDeath(clone(state))
  if (state.pending) return currentEvent(state, content) ? state : { ...state, pending: null }
  // 成年开局的第一幕是人物出场，先让玩家选定本行/县里/读书/从军，再让 755 募兵打断。
  const opening = state.story?.scene === 'story-adult-start' && (state.story.history?.length ?? 0) === 0
  if ((state.story?.scene || state.story?.done) && !state.story.resume && !opening) {
    const seen = new Set(state.story.interrupts ?? [])
    const interrupt = storyEvents.find(event => event.interrupt && !seen.has(event.id) && eventAllowed(event, state))
    if (interrupt) {
      const next = clone(state)
      next.story = {
        ...next.story,
        resume: next.story.scene,
        scene: interrupt.id,
        interrupts: [...(next.story.interrupts ?? []), interrupt.id],
      }
      next.pending = { eventId: interrupt.id, openedDay: next.clock.day, story: true }
      next.eventState.counts[interrupt.id] = (next.eventState.counts[interrupt.id] ?? 0) + 1
      next.eventState.lastDay[interrupt.id] = next.clock.day
      return next
    }
  }
  if (state.story?.scene) {
    const scene = getEvent(state.story.scene)
    const ageMin = scene?.requires?.ageMin
    if (scene && (ageMin == null || state.character.age >= ageMin)) {
      // 故事线被历史中断耽搁时，允许越过 ageMax；年龄未到 ageMin 则让位给普通日常。
      const relaxed = {
        ...scene,
        roles: undefined,
        requires: scene.requires?.ageMax == null
          ? scene.requires
          : { ...scene.requires, ageMax: undefined },
      }
      if (eventAllowed(relaxed, state)) {
        const next = clone(state)
        next.pending = { eventId: scene.id, openedDay: next.clock.day, story: true }
        next.eventState.counts[scene.id] = (next.eventState.counts[scene.id] ?? 0) + 1
        next.eventState.lastDay[scene.id] = next.clock.day
        return next
      }
    }
  }
  const event = pickEvent(state, content)
  if (!event) return state
  const dueScheduled = (state.scheduled ?? []).some(item => item.eventId === event.id && item.dueDay <= state.clock.day)
  // 集市里的连续场景是同一趟出门的延续，不另起一桩“日常”。
  const marketContinuation = state.world.location === 'market' && event.location != null
  const ordinary = state.survival === true && !dueScheduled && !marketContinuation
  // 临终一类 urgent 事件直通，不受老年 360 天的日常节律拦截。
  const urgent = event.urgent === true
  // 岁时节律：青壮年大半年至一年一桩，老年一年至多一桩。故事、中断、排期、集市连续场景与 urgent 事件不受此限。
  const gap = state.character.stage === 'elder' ? 360 : 240
  const lastDailyDay = state.eventState.lastDailyDay ?? 0
  if (ordinary && !urgent && state.clock.day - lastDailyDay < gap) return state
  const next = clone(state)
  next.scheduled = next.scheduled.filter(item => !(item.eventId === event.id && item.dueDay <= next.clock.day))
  next.pending = { eventId: event.id, openedDay: next.clock.day, scheduled: true }
  next.eventState.counts[event.id] = (next.eventState.counts[event.id] ?? 0) + 1
  next.eventState.lastDay[event.id] = next.clock.day
  if (ordinary && !urgent) next.eventState.lastDailyDay = next.clock.day
  return next
}

export function choose(state, eventId, optionId, content) {
  if (state.character?.alive === false) return null
  if (!state.pending || state.pending.eventId !== eventId) return null
  const event = (content?.library ?? content ?? { events }).events?.find(item => item.id === eventId) ?? getEvent(eventId)
  if (!event || !custodyAllows(event, state) || !campAllows(event, state)) return null
  const option = availableOptions(event, state).find(item => item.id === optionId)
  if (!option) return null
  const originId = state.character?.originRole ?? state.character?.birthRole ?? state.character?.role
  const eliteScoped = Array.isArray(event.roles) && (event.roles.includes('wealthy') || event.roles.includes('gentry'))
  const costScale = eliteScoped
    ? 1
    : Math.max(roleProfile(originId)?.costScale ?? 1, roleProfile(state.character?.role)?.costScale ?? 1)
  let next = applyEffects(state, choiceEffects(option, state), { costScale })
  next = { ...next, pending: null }
  const outcome = typeof option.outcome === 'function' ? option.outcome(next) : option.outcome
  const optionTitle = typeof option.title === 'function' ? option.title(state) : option.title
  if (event.interrupt) {
    const resume = next.story?.resume ?? null
    const scene = option.next ?? resume
    next.story = {
      ...(next.story ?? {}),
      history: [...(next.story?.history ?? []), {
        scene: event.id, title: resolveEvent(event, state).title, optionId,
        option: optionTitle, outcome, year: state.clock.year, age: state.character.age, interrupt: true,
      }],
      scene,
      resume: option.next ? resume : null,
    }
    if (state.story?.done === true && !scene) next.story.done = true
  } else if (event.story) {
    const resume = option.resume ? next.story?.resume ?? null : null
    next.story = {
      ...(next.story ?? {}),
      history: [...(next.story?.history ?? []), {
        scene: event.id, title: resolveEvent(event, state).title, optionId,
        option: optionTitle, outcome, year: state.clock.year, age: state.character.age,
      }],
      line: option.line ?? next.story?.line ?? null,
      scene: option.next ?? resume,
      resume: option.next ? next.story?.resume ?? null : null,
      done: !option.next && !option.resume,
    }
  }
  let days = typeof option.days === 'function' ? option.days(state) : (option.days ?? 1)
  if (event.story || event.interrupt) {
    const targetYear = advanceClock(state.clock, days).year
    const cutYear = nextStoryInterruptYear(state, targetYear)
    if (cutYear != null && cutYear > state.clock.year) {
      const offset = (state.clock.month - 1) * 30 + (state.clock.dayOfMonth - 1)
      days = Math.max(0, (cutYear - state.clock.year) * 360 - offset)
    }
  }
  const choiceIndex = next.journal.length
  next.journal = [...next.journal, {
    day: state.clock.day, year: state.clock.year, season: state.clock.season, eventId, optionId, title: resolveEvent(event, state).title,
    outcome,
    deltas: 0,
  }]
  next.world = { ...next.world, recentDaily: null }
  next = advanceTime(next, days)
  next.journal[choiceIndex].deltas = next.clock.day - state.clock.day
  return next
}

function appliedPublic(state, id) {
  return (state.world.public ?? []).some(item => item.id === id)
}

function applyPublicEvents(source) {
  let state = source
  for (const event of publicEvents) {
    if (event.year !== state.clock.year) continue
    if (event.regions && !event.regions.includes(state.world.place)) continue
    if (appliedPublic(state, event.id)) continue
    const effects = [...(event.effects ?? []), ...(event.localEffects?.[state.world.place] ?? []), ...(event.roleEffects?.[state.character.role] ?? [])]
    state = applyEffects(state, effects)
    if (event.annualImpact?.crisisTag) {
      const duration = event.annualImpact.durationYears ?? 2
      state.world.crisisUntil = {
        ...(state.world.crisisUntil ?? {}),
        [event.annualImpact.crisisTag]: event.year + (duration - 1),
      }
    }
    state.world.public = [...(state.world.public ?? []), { id: event.id, title: event.title, year: event.year, tags: event.tags ?? [] }]
  }
  return state
}

function updateClock(next, days) {
  next.clock = advanceClock(next.clock, days)
  next.character.age = Math.max(0, next.clock.year - next.character.birthYear)
  next.character.stage = stageForAge(next.character.age).id
  next.world.year = next.clock.year
  next.world.season = next.clock.season
}

function recordAmbientDaily(next, { settledYear = false } = {}) {
  if (next.character?.alive === false || next.character.age < 3) return
  next.world.dailyLogs ??= []
  const seasons = ['spring', 'summer', 'autumn', 'winter']
  const sampleSeason = settledYear
    ? seasons[dailyHash(next.seed, next.clock.year * 7 + 3) % 4]
    : (next.clock?.season ?? 'autumn')
  const used = new Set(next.world.dailyLogs.slice(-16).map(item => item.id).filter(Boolean))
  const probe = settledYear
    ? {
      ...next,
      clock: { ...next.clock, season: sampleSeason },
      world: { ...next.world, season: sampleSeason },
    }
    : next
  const vignette = pickDailyVignette(probe, next.clock.year, used)
  const yearLine = settledYear && next.survival === true && next.world.lastSettlement
    ? formatYearHouseholdLine(next, next.world.lastSettlement)
    : ''
  if (!vignette && !yearLine) return
  const entry = {
    day: next.clock.day,
    year: next.clock.year,
    age: next.character.age,
    season: sampleSeason,
    id: vignette?.id ?? null,
    text: vignette?.text ?? '',
    yearLine,
    basis: vignette?.basis ?? 'inference',
    historyNote: vignette?.historyNote ?? '',
  }
  next.world.dailyLogs = [...next.world.dailyLogs, entry].slice(-90)
  next.world.recentDaily = entry
}

function advanceTime(state, days) {
  let next = checkDeath(state)
  const span = Math.max(0, Math.floor(days))
  const targetDay = next.clock.day + span
  let crossedYear = false
  while (next.character.alive !== false && next.clock.day < targetDay) {
    const { year, month, dayOfMonth } = next.clock
    const daysUntilNewYear = (13 - month) * 30 - dayOfMonth + 1
    updateClock(next, Math.min(daysUntilNewYear, targetDay - next.clock.day))
    if (next.clock.year !== year) {
      crossedYear = true
      next = applyPublicEvents(next)
      if (next.survival === true) next = settleYear(next, next.clock.year)
      else resetAnnualPayments(next)
      next = checkDeath(next)
      if (next.character.alive !== false) recordAmbientDaily(next, { settledYear: true })
    }
  }
  if (!crossedYear && span >= 60 && next.character.alive !== false && !next.world.recentDaily) {
    if (next.world.dailyLogs?.at(-1)?.year !== next.clock.year) {
      recordAmbientDaily(next, { settledYear: false })
    }
  }
  return next
}

export function advance(state, days = 1) {
  if (state.character?.alive === false) return clone(state)
  let next = checkDeath(clone(state))
  if (next.character.alive !== false) next = applyPublicEvents(next)
  return advanceTime(next, days)
}

export function advanceToNextEvent(state, content, maxYears = MAX_AGE) {
  let next = state
  // 平时每隔九十日看一次，但这期间有排期到点时先停下查看。
  const limit = state.clock.day + Math.floor(maxYears * 360)
  while (next.clock.day < limit) {
    let days = Math.min(90, limit - next.clock.day)
    for (const item of next.scheduled ?? []) {
      const wait = item.dueDay - next.clock.day
      if (wait > 0) days = Math.min(days, wait)
    }
    next = advance(next, days)
    if (next.character.alive === false) return next
    next = openNextEvent(next, content)
    if (next.pending) return next
  }
  return next
}

export function advanceUntilEvent(state, content, maxDays = 30) {
  let next = state
  for (let days = 0; days < maxDays; days += 1) {
    if (next.pending) return next
    next = advance(next, 1)
    if (next.character.alive === false) return next
    next = openNextEvent(next, content)
    if (next.pending || next.character.alive === false) return next
  }
  return next
}

export function createGame(options = {}) {
  const state = createInitialState(options)
  const profile = roleProfile(state.character.role)
  if (profile) {
    state.character.roleTags = [...profile.tags]
    state.people.father.role = profile.id
    if (profile.initial) {
      const init = profile.initial
      if (init.grade != null) state.household.grade = init.grade
      if (init.resources) state.household.resources = { ...state.household.resources, ...init.resources }
      if (init.stats) state.character.stats = { ...state.character.stats, ...init.stats }
      if (init.reputation != null) state.character.reputation = init.reputation
      if (init.people) {
        for (const [id, patch] of Object.entries(init.people)) {
          state.people[id] = { ...(state.people[id] ?? { id, known: true, needs: [], facts: {} }), ...patch, id }
        }
      }
      if (Array.isArray(init.members)) state.household.members = [...init.members]
    }
    for (const id of profile.objects ?? []) state.objects[id] ??= { id, kind: id, condition: 'new', tags: [] }
  }
  if (options.story) {
    const starts = { farmer: 'story-farmer-birth', adult: 'story-adult-start', potter: 'story-potter-birth' }
    const scene = (options.story === profile?.id && profile?.storyStart)
      ? profile.storyStart
      : (starts[options.story] ?? 'story-farmer-birth')
    const line = options.story === 'adult'
      ? 'adult'
      : (options.story === profile?.id && profile?.storyLine !== undefined)
        ? profile.storyLine
        : (options.story === 'potter' ? 'potter' : null)
    state.story = {
      line,
      scene,
      seeds: ['water', 'ox', 'grain', 'study'], history: [], done: false, resume: null, interrupts: [],
    }
  }
  return state
}

export { randomFor }
