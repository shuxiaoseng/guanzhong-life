// 事件模板与条件/效果解释器。模板是内容；状态永远只有一份普通 JSON。
import { lawAction } from './law.js'
import { effectiveClassTags, originOf } from './class-tags.js'
const has = (list, value) => Array.isArray(list) && list.includes(value)

// 新灾年旗标走 world.crisisUntil；旧档与旧单测仍可能只写了单个灾年 flag。
const CRISIS_LEGACY_FLAGS = {
  'crisis:war': 'war-an-shi',
  'crisis:drought': 'drought-790',
  'crisis:locust': 'locust-784',
  'crisis:flood': 'flood-792',
}

export const hasChild = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child)

// 已成家既认家户里的配偶，也兼容只写了 married 旗标的旧档与剧情状态。
export const isMarried = state => Boolean(state.household?.partnerId || state.world?.flags?.married)

export const hasLivingParent = state => ['father', 'mother']
  .some(id => state.people?.[id] && state.people[id].dead !== true)

// 子女年龄：新档用添子当年的 clock.year；旧档没有记录时，按父母二十四岁得子推算，
// 这样既不让旧档卡死，也不会把六十岁的角色算成有幼儿。
export function childAgesOf(state) {
  const children = state.household?.children ?? []
  if (!children.length) return []
  const year = state.clock?.year ?? state.world?.year
  const fallback = (state.character?.birthYear ?? year) + 24
  const fallbackYear = Number.isInteger(state.household?.childBirthYear)
    ? state.household.childBirthYear
    : fallback
  return children.map(id => {
    const birthYear = state.people?.[id]?.birthYear
    return year - (Number.isInteger(birthYear) ? birthYear : fallbackYear)
  })
}

export function resolveChild(state, { minAge, maxAge, role = 'eldest', unmarried = false, filter = null } = {}) {
  const children = state.household?.children ?? []
  if (!children.length) return null
  const year = state.clock?.year ?? state.world?.year ?? 0
  const fallback = (state.character?.birthYear ?? year) + 24
  const fallbackYear = Number.isInteger(state.household?.childBirthYear)
    ? state.household.childBirthYear
    : fallback
  const entries = children.map(id => {
    const birthYear = state.people?.[id]?.birthYear
    return { id, age: year - (Number.isInteger(birthYear) ? birthYear : fallbackYear) }
  }).filter(entry => (minAge == null || entry.age >= minAge)
    && (maxAge == null || entry.age <= maxAge)
    && (!unmarried || state.people?.[entry.id]?.facts?.married !== true)
    && (!filter || filter(entry)))
  if (!entries.length) return null
  entries.sort((a, b) => a.age - b.age)
  if (role === 'youngest' || role === 'any') return entries[0].id
  return entries.at(-1).id
}

// 单一“孩子”的口径仍是最大的那个，供文案与旧事件使用；
// 年龄条件另用 childAgesOf 判断“有没有任一孩子满足”。
export function childAgeOf(state) {
  const ages = childAgesOf(state)
  return ages.length ? Math.max(...ages) : null
}

export function matches(condition, state) {
  if (!condition) return true
  if (Array.isArray(condition)) return condition.every(item => matches(item, state))
  if (condition.all && !condition.all.every(item => matches(item, state))) return false
  if (condition.any && !condition.any.some(item => matches(item, state))) return false
  if (condition.not && matches(condition.not, state)) return false
  if (condition.yearMax != null && state.clock.year > condition.yearMax) return false
  if (condition.yearMin != null && state.clock.year < condition.yearMin) return false
  if (condition.month != null && state.clock.month !== condition.month) return false
  if (condition.yearsSinceEvent) {
    const { id, years } = condition.yearsSinceEvent
    const day = state.eventState.lastDay[id]
    if (day == null || state.clock.day - day < years * 360) return false
  }
  if (condition.year != null && condition.year !== state.clock.year) return false
  if (condition.interest && !has(state.character.interests, condition.interest)) return false
  if (condition.healthCondition && !has(state.character.conditions, condition.healthCondition)) return false
  if (condition.stage && !has(condition.stage, state.character.stage)) return false
  if (condition.classTags) {
    const tags = effectiveClassTags(state)
    const expected = Array.isArray(condition.classTags) ? condition.classTags : [condition.classTags]
    if (!expected.some(tag => tags.includes(tag))) return false
  }
  if (condition.roleTags && !condition.roleTags.some(tag => state.character.roleTags?.includes(tag))) return false
  if (condition.roles && !has(condition.roles, state.character.role)) return false
  if (condition.place && condition.place !== state.world.place) return false
  if (condition.location) {
    const location = state.world.location ?? 'home'
    const expected = Array.isArray(condition.location) ? condition.location : [condition.location]
    if (!expected.includes(location)) return false
  }
  if (condition.season && !has(condition.season, state.world.season)) return false
  if (condition.legalStatus && condition.legalStatus !== state.household.legalStatus) return false
  if (condition.registrationStatus && condition.registrationStatus !== state.household.registration.status) return false
  if (condition.law) {
    const { action, result = 'allowed', with: withStatus, form } = condition.law
    const actual = lawAction(state, action, { with: withStatus, form })
    if (actual.result !== result) return false
  }
  if (condition.flag && !state.world.flags[condition.flag]) return false
  if (condition.crisis) {
    const expected = Array.isArray(condition.crisis) ? condition.crisis : [condition.crisis]
    const year = state.clock?.year ?? state.world?.year ?? 0
    const flags = state.world?.flags ?? {}
    const active = expected.some(tag => {
      const until = state.world?.crisisUntil?.[tag]
      if (until != null && Number(until) >= year) return true
      const legacyFlag = CRISIS_LEGACY_FLAGS[tag]
      return Boolean(legacyFlag && flags[legacyFlag])
    })
    if (!active) return false
  }
  if (condition.married != null && isMarried(state) !== condition.married) return false
  if (condition.notFlag && (state.world.flags[condition.notFlag]
    || (condition.notFlag === 'married' && isMarried(state)))) return false
  if (condition.parentAlive != null && hasLivingParent(state) !== condition.parentAlive) return false
  if (condition.unmarriedChildAgeMin != null) {
    const ages = childAgesOf(state)
    const children = state.household?.children ?? []
    const hasUnmarried = children.some((id, index) =>
      ages[index] >= condition.unmarriedChildAgeMin && state.people?.[id]?.facts?.married !== true)
    if (!hasUnmarried) return false
  }
  if (condition.minChildAge != null || condition.maxChildAge != null) {
    const ages = childAgesOf(state)
    if (!ages.length) return false
    if (condition.minChildAge != null && condition.maxChildAge != null) {
      if (!ages.some(age => age >= condition.minChildAge && age <= condition.maxChildAge)) return false
    } else if (condition.minChildAge != null && !ages.some(age => age >= condition.minChildAge)) return false
    else if (condition.maxChildAge != null && !ages.some(age => age <= condition.maxChildAge)) return false
  }
  if (condition.trait && !has(state.character.traits, condition.trait)) return false
  if (condition.notTrait && has(state.character.traits, condition.notTrait)) return false
  if (condition.record && !has(state.character.record, condition.record)) return false
  if (condition.notRecord && has(state.character.record, condition.notRecord)) return false
  if (condition.hasRecord != null && Boolean(state.character.record?.length) !== condition.hasRecord) return false
  if (condition.custody) {
    const custody = state.character.custody ?? 'free'
    const expected = Array.isArray(condition.custody) ? condition.custody : [condition.custody]
    if (!expected.includes(custody)) return false
  }
  if (condition.notCustody) {
    const custody = state.character.custody ?? 'free'
    const excluded = Array.isArray(condition.notCustody) ? condition.notCustody : [condition.notCustody]
    if (excluded.includes(custody)) return false
  }
  if (condition.minWanted != null && (state.character.wanted ?? 0) < condition.minWanted) return false
  if (condition.maxWanted != null && (state.character.wanted ?? 0) > condition.maxWanted) return false
  if (condition.minReputation != null && (state.character.reputation ?? 0) < condition.minReputation) return false
  if (condition.maxReputation != null && (state.character.reputation ?? 0) > condition.maxReputation) return false
  if (condition.examStage && (state.character.exam?.stage ?? 'none') !== condition.examStage) return false
  if (condition.examTrack && (state.character.exam?.track ?? null) !== condition.examTrack) return false
  if (condition.officeStatus && (state.character.office?.status ?? 'none') !== condition.officeStatus) return false
  if (condition.minOfficeMerit != null && (state.character.office?.merit ?? 0) < condition.minOfficeMerit) return false
  if (condition.maxOfficeMerit != null && (state.character.office?.merit ?? 0) > condition.maxOfficeMerit) return false
  if (condition.minEvaluations != null && (state.character.office?.evaluations ?? 0) < condition.minEvaluations) return false
  if (condition.ageMin != null && state.character.age < condition.ageMin) return false
  if (condition.ageMax != null && state.character.age > condition.ageMax) return false
  if (condition.minHealth != null && state.character.health < condition.minHealth) return false
  if (condition.maxHealth != null && state.character.health > condition.maxHealth) return false
  if (condition.minResource && Object.entries(condition.minResource).some(([key, value]) => (state.household.resources[key] ?? 0) < value)) return false
  if (condition.maxResource && Object.entries(condition.maxResource).some(([key, value]) => (state.household.resources[key] ?? 0) > value)) return false
  if (condition.minStat && Object.entries(condition.minStat).some(([key, value]) => (state.character.stats[key] ?? 0) < value)) return false
  if (condition.maxStat && Object.entries(condition.maxStat).some(([key, value]) => (state.character.stats[key] ?? 0) > value)) return false
  if (condition.studyStage) {
    const stage = state.character.study?.stage ?? 'none'
    const expected = Array.isArray(condition.studyStage) ? condition.studyStage : [condition.studyStage]
    if (!expected.includes(stage)) return false
  }
  if (condition.studyTrack) {
    const track = state.character.study?.track ?? null
    const expected = Array.isArray(condition.studyTrack) ? condition.studyTrack : [condition.studyTrack]
    if (!expected.includes(track)) return false
  }
  if (condition.minStudyTeacher != null && (state.character.study?.teacherTrust ?? 0) < condition.minStudyTeacher) return false
  if (condition.minStudyBooks != null && (state.character.study?.books ?? 0) < condition.minStudyBooks) return false
  if (condition.minSkill && Object.entries(condition.minSkill).some(([key, value]) => (state.character.skills?.[key] ?? 0) < value)) return false
  if (condition.maxSkill && Object.entries(condition.maxSkill).some(([key, value]) => (state.character.skills?.[key] ?? 0) > value)) return false
  if (condition.object) {
    const object = state.objects[condition.object.id]
    if (condition.object.exists === false && object) return false
    if (condition.object.exists !== false && !object) return false
    if (condition.object.condition && object?.condition !== condition.object.condition) return false
  }
  if (condition.relation) {
    const person = state.people[condition.relation.id]
    if (!person || (condition.relation.minTrust != null && person.trust < condition.relation.minTrust)) return false
  }
  if (condition.obligation) {
    const found = Object.values(state.obligations).some(item =>
      (!condition.obligation.kind || item.kind === condition.obligation.kind)
      && (!condition.obligation.status || item.status === condition.obligation.status))
    if (!found) return false
  }
  return true
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value))
}

function softGain(current, delta, from) {
  if (delta <= 0 || current < from) return delta
  const room = Math.max(0, 100 - current)
  if (room === 0) return 0
  return Math.max(1, Math.round((delta * room) / (100 - from)))
}

function addObligation(next, effect) {
  const id = effect.id ?? `obligation-${Object.keys(next.obligations).length + 1}`
  next.obligations[id] = {
    id, kind: effect.kind ?? 'promise', status: effect.status ?? 'open',
    creditor: effect.creditor ?? null, debtor: effect.debtor ?? 'player',
    amount: effect.amount ?? 0, item: effect.item ?? '', dueDay: effect.dueDay ?? null,
    note: effect.note ?? '',
  }
}

// 先结算一笔未结欠约；同债主、同类别优先，其次按到期先后。
function settleObligation(next, effect) {
  const open = Object.values(next.obligations)
    .filter(item => item.status !== 'settled' && item.status !== 'closed')
    .filter(item => !effect.id || item.id === effect.id)
    .filter(item => !effect.kind || item.kind === effect.kind)
    .filter(item => !effect.creditor || item.creditor === effect.creditor)
    .sort((a, b) => (a.dueDay ?? Infinity) - (b.dueDay ?? Infinity))
  const target = open[0]
  if (!target) return null
  target.status = effect.status ?? 'settled'
  target.settledDay = next.clock?.day ?? target.settledDay ?? null
  return target
}

export function applyEffects(source, effects = [], options = {}) {
  const state = JSON.parse(JSON.stringify(source))
  const costScale = Number(options?.costScale ?? 1)
  for (const effect of effects) {
    if (!effect || !effect.type) continue
    switch (effect.type) {
      case 'resource': {
        const key = effect.key
        const rawDelta = Number(effect.delta ?? 0)
        const delta = key === 'money' && rawDelta < 0 && !effect.rawMoney && costScale > 1
          ? -Math.ceil(-rawDelta * costScale)
          : rawDelta
        state.household.resources[key] = Math.max(0, (state.household.resources[key] ?? 0) + delta)
        break
      }
      case 'stat': {
        const key = effect.key
        const current = state.character.stats[key] ?? 0
        const rawDelta = Number(effect.delta ?? 0)
        const delta = key === 'learning' ? softGain(current, rawDelta, 80) : rawDelta
        state.character.stats[key] = clamp(current + delta, 0, 100)
        break
      }
      case 'health':
        state.character.health = clamp(state.character.health + Number(effect.delta ?? 0), 0, 100)
        break
      case 'reputation': {
        const current = state.character.reputation ?? 0
        const rawDelta = Number(effect.delta ?? 0)
        const delta = softGain(current, rawDelta, 70)
        if (rawDelta > 0) state.world.flags['reputation-gained-this-year'] = true
        state.character.reputation = clamp(current + delta, 0, 100)
        break
      }
      case 'custody':
        state.character.custody = effect.value ?? 'free'
        state.character.custodyPlace = effect.value && effect.value !== 'free' ? (effect.place ?? null) : null
        break
      case 'wanted': {
        const current = state.character.wanted ?? 0
        state.character.wanted = clamp(effect.value != null ? Number(effect.value) : current + Number(effect.delta ?? 1), 0, 5)
        break
      }
      case 'record':
        state.character.record ??= []
        if (effect.clear || effect.remove) {
          const remove = new Set([effect.id, ...(effect.ids ?? [])].filter(Boolean))
          if (remove.size) state.character.record = state.character.record.filter(id => !remove.has(id))
          else state.character.record = []
        } else if (effect.id && !state.character.record.includes(effect.id)) {
          state.character.record.push(effect.id)
        }
        break
      case 'clearRecord': {
        state.character.record ??= []
        const remove = new Set([effect.id, ...(effect.ids ?? [])].filter(Boolean))
        state.character.record = remove.size
          ? state.character.record.filter(id => !remove.has(id))
          : []
        break
      }
      case 'flag':
        state.world.flags[effect.key] = effect.value ?? true
        break
      case 'legalStatus':
        state.household.legalStatus = effect.value
        break
      case 'registration':
        state.household.registration = { ...state.household.registration, ...effect.value }
        break
      case 'household': {
        const patch = { ...(effect.value ?? {}) }
        if (patch.addChild) {
          delete patch.addChild
          const existing = [...(state.household.children ?? [])]
          let n = existing.length + 1
          let id = n === 1 ? 'child' : `child-${n}`
          while (existing.includes(id) || state.people[id]?.dead) {
            n += 1
            id = `child-${n}`
          }
          existing.push(id)
          patch.children = existing
          const members = [...(state.household.members ?? [])]
          if (!members.includes(id)) members.push(id)
          patch.members = members
          state.people[id] = {
            id,
            name: existing.length === 1 ? '孩子' : existing.length === 2 ? '次孩' : '幼孩',
            role: '幼儿',
            trust: 65,
            known: true,
            birthYear: state.clock?.year ?? null,
          }
          state.world.flags.child = true
        }
        if (patch.loseChild) {
          const requested = patch.loseChild
          delete patch.loseChild
          const existing = [...(state.household.children ?? [])]
          const lostId = typeof requested === 'string' && existing.includes(requested)
            ? requested
            : existing.pop()
          patch.children = existing.filter(id => id !== lostId)
          if (lostId) {
            patch.members = (state.household.members ?? []).filter(id => id !== lostId)
            if (state.people[lostId]) state.people[lostId] = { ...state.people[lostId], dead: true }
            patch.lostChildren = (state.household.lostChildren ?? 0) + 1
          }
          if (patch.children.length === 0) {
            patch.childBirthYear = null
            state.world.flags.child = false
          }
        }
        if (patch.addMarriedChild) {
          const childId = patch.addMarriedChild
          delete patch.addMarriedChild
          const list = [...(state.household.marriedChildIds ?? [])]
          if (childId && !list.includes(childId)) list.push(childId)
          patch.marriedChildIds = list
          patch.marriedChildId = childId ?? patch.marriedChildId ?? null
        }
        // 成家只追加在世成员：不覆盖旧名单，也不把已故长辈重新写回户口。
        if (Array.isArray(patch.members)) {
          const current = (state.household.members ?? []).filter(id => !state.people[id]?.dead)
          const additions = patch.members.filter(id => !state.people[id]?.dead)
          patch.members = [...new Set([...current, ...additions])]
        }
        // 所有设 children 的效果都在这里记下添子当年的年份；同一个孩子只认第一次。
        if (Array.isArray(patch.children) && patch.children.length && patch.childBirthYear === undefined) {
          patch.childBirthYear = Number.isInteger(state.household.childBirthYear)
            ? state.household.childBirthYear
            : state.clock?.year ?? null
        }
        state.household = { ...state.household, ...patch }
        break
      }
      case 'exam':
        state.character.exam = { ...(state.character.exam ?? {}), ...effect.value }
        break
      case 'location':
        state.world.location = effect.value ?? 'home'
        break
      case 'study':
        state.character.study = { ...(state.character.study ?? {}), ...(effect.value ?? {}) }
        break
      case 'office': {
        const office = state.character.office ?? { status: 'none', merit: 0, evaluations: 0 }
        const patch = { ...(effect.value ?? {}) }
        if (typeof effect.merit === 'number') patch.merit = Math.max(0, (office.merit ?? 0) + effect.merit)
        if (typeof effect.evaluations === 'number') patch.evaluations = Math.max(0, (office.evaluations ?? 0) + effect.evaluations)
        state.character.office = { ...office, ...patch }
        break
      }
      case 'role':
        if (state.character.role && state.character.role !== effect.id) {
          state.character.career ??= { entries: [] }
          state.character.career.entries ??= []
          state.character.career.entries.push({
            from: state.character.role,
            to: effect.id,
            year: state.clock?.year ?? null,
          })
        }
        state.character.role = effect.id
        state.character.roleTags = [...(effect.tags ?? state.character.roleTags ?? [])]
        break
      case 'object':
        state.objects[effect.id] = { ...(state.objects[effect.id] ?? { id: effect.id }), ...effect.value }
        break
      case 'person':
        state.people[effect.id] = { known: true, ...(state.people[effect.id] ?? { id: effect.id }), ...effect.value }
        break
      case 'mourning': {
        // 父母丧一生最多两次：common-mourning 与 official-mourning 共用同一组旗标。
        const count = Number(state.world.flags['mourning-count'] ?? 0)
        if (count >= 2) break
        state.world.flags['mourning-count'] = count + 1
        state.world.flags[count === 0 ? 'mourning-once' : 'mourning-twice'] = true
        const parentId = ['father', 'mother'].find(id => state.people[id] && state.people[id].dead !== true)
        if (parentId) {
          state.world.flags['last-mourned-parent'] = parentId
          state.world.flags['succession-age'] ??= state.character.age
          state.people[parentId] = {
            ...state.people[parentId], dead: true, deathYear: state.clock?.year ?? null,
          }
          state.household.members = (state.household.members ?? []).filter(id => id !== parentId)
        }
        break
      }
      case 'obligation':
        if (effect.settleFirst) settleObligation(state, effect)
        else if (effect.id && state.obligations[effect.id] && (effect.status || effect.settle)) {
          const { type, settleFirst, settle, ...patch } = effect
          state.obligations[effect.id] = {
            ...state.obligations[effect.id], ...patch,
            status: effect.settle ? 'settled' : effect.status,
          }
        } else addObligation(state, effect)
        break
      case 'schedule': {
        if (effect.when && !matches(effect.when, state)) break
        // 年度排期（如岁终考课）只保留一条未来项：先清掉已到期没开成的旧项，
        // 已有未来同 eventId 时不再追加，免得守丧起复与考课本身各排一次、同年开两回。
        if (effect.unique) {
          // 旧档可能已排了两条；先折叠成“最早的一条未过期项”（到期当天也保留），
          // 再判断是否还要排新的一条。已过期的项在守丧等场景里开不出来，直接丢弃。
          const same = state.scheduled.filter(item => item.eventId === effect.eventId)
          if (same.length) {
            const keep = same.filter(item => item.dueDay >= state.clock.day).sort((a, b) => a.dueDay - b.dueDay)[0] ?? null
            state.scheduled = state.scheduled.filter(item => item.eventId !== effect.eventId)
            if (keep) state.scheduled.push(keep)
          }
          if (state.scheduled.some(item => item.eventId === effect.eventId)) break
        }
        state.scheduled.push({ eventId: effect.eventId, dueDay: state.clock.day + Math.max(0, effect.inDays ?? 1), reason: effect.reason ?? '' })
        break
      }
      case 'interest':
      case 'healthCondition': {
        const field = effect.type === 'interest' ? 'interests' : 'conditions'
        const records = state.character[field] ??= []
        if (!records.includes(effect.id)) records.push(effect.id)
        break
      }
      case 'trait':
        if (!state.character.traits.includes(effect.id)) state.character.traits.push(effect.id)
        break
      case 'skill': {
        const key = effect.id ?? effect.key
        state.character.skills ??= {}
        state.character.skills[key] = Math.min(10, Math.max(0, (state.character.skills[key] ?? 0) + Number(effect.delta ?? 1)))
        break
      }
      case 'place':
        state.world.place = effect.value
        state.household.place = effect.value
        break
      default:
        throw new Error(`unknown effect type: ${effect.type}`)
    }
  }
  return state
}

export const valueFor = (value, state) => typeof value === 'function' ? value(state) : value
export const textFor = (event, state) => {
  const originRole = originOf(state)
  const role = state?.character?.role ?? originRole
  if (event.heritageText && originRole !== role) {
    const hVal = event.heritageText
    if (typeof hVal !== 'object' || hVal === null) return valueFor(hVal, state)
    const hKey = [`${role}@${originRole}`, role, originRole].find(key => hVal[key] != null)
    if (hKey || hVal.default != null) return valueFor(hVal[hKey] ?? hVal.default, state)
  }
  const value = event.text
  if (typeof value !== 'object' || value === null) return valueFor(value, state)
  const classTags = effectiveClassTags(state)
  const specific = classTags.filter(tag =>
    tag.startsWith('path:') || tag === 'origin:gentry' || tag === 'origin:wealthy' || tag === 'status:official' || tag === 'status:retired-official')
  const broad = classTags.filter(tag => !specific.includes(tag))
  const tags = [...specific, role, ...(state?.character?.roleTags ?? []), originRole, ...broad]
  const key = tags.find(tag => tag && value[tag] != null)
  return valueFor(value[key] ?? value.default ?? '', state)
}
export const titleFor = (event, state) => typeof event.title === 'object'
  ? textFor({ text: event.title }, state)
  : valueFor(event.title, state)

export function availableOptions(event, state) {
  return (event.options ?? []).filter(option => matches(option.requires, state))
}

export function resolveEvent(event, state) {
  return {
    ...event,
    title: titleFor(event, state),
    text: textFor(event, state),
    options: availableOptions(event, state).map(option => ({
      ...option,
      title: valueFor(option.title, state),
      outcome: valueFor(option.outcome, state),
    })),
  }
}

export function validateEvent(event) {
  const errors = []
  if (!event || typeof event !== 'object') return ['event must be an object']
  if (!event.id) errors.push('event.id missing')
  if (!event.title) errors.push(`${event.id}.title missing`)
  if (!event.text) errors.push(`${event.id}.text missing`)
  if (!Array.isArray(event.options) || !event.options.length) errors.push(`${event.id}.options empty`)
  const ids = new Set()
  for (const option of event.options ?? []) {
    if (!option.id) errors.push(`${event.id}: option.id missing`)
    if (ids.has(option.id)) errors.push(`${event.id}: duplicate option ${option.id}`)
    ids.add(option.id)
    if (!option.title) errors.push(`${event.id}.${option.id}.title missing`)
    if (!option.outcome) errors.push(`${event.id}.${option.id}.outcome missing`)
    if (option.days != null && typeof option.days !== 'function'
      && (!Number.isInteger(option.days) || option.days < 0)) errors.push(`${event.id}.${option.id}.days invalid`)
    if (option.effects && !Array.isArray(option.effects) && typeof option.effects !== 'function') errors.push(`${event.id}.${option.id}.effects must be an array or function`)
  }
  return errors
}
