// 状态模型：单角色、单家户、可序列化。没有数据库；存档就是这份 JSON。
export const SCHEMA_VERSION = 1

export const STAGES = [
  { id: 'infant', label: '幼年', fromAge: 0, toAge: 2, agency: 'carer' },
  { id: 'child', label: '孩童', fromAge: 3, toAge: 7, agency: 'guided' },
  { id: 'youth', label: '少年', fromAge: 8, toAge: 14, agency: 'trying' },
  { id: 'young', label: '青年', fromAge: 15, toAge: 29, agency: 'adult' },
  { id: 'middle', label: '中年', fromAge: 30, toAge: 59, agency: 'adult' },
  { id: 'elder', label: '老年', fromAge: 60, toAge: 200, agency: 'elder' },
]

// 依唐人“下寿六十、中寿七十、上寿八十”的生命尺度，把极寿硬上限设在八十五岁。
// 康健低的人在六十岁后会更早油尽灯枯；到了这里则无论康健多高都必定寿终。
export const MAX_AGE = 85

export const stageForAge = age => STAGES.find(stage => age >= stage.fromAge && age <= stage.toAge) ?? STAGES.at(-1)

export const seasonForMonth = month => month <= 2 ? 'spring' : month <= 5 ? 'summer' : month <= 8 ? 'autumn' : 'winter'

export const clone = value => {
  if (typeof structuredClone === 'function') return structuredClone(value)
  return JSON.parse(JSON.stringify(value))
}

export function createInitialState({
  seed = 1,
  year = 755,
  month = 1,
  place = '关中',
  legalStatus = '良人',
  registrationStatus = 'registered',
  registrationBasis = 'father-household-game-default',
  householdId = 'h-father',
  roleId = 'farmer',
  roleTags = ['farm', 'land'],
  survival = false,
} = {}) {
  const dayOfMonth = 1
  return {
    schemaVersion: SCHEMA_VERSION,
    seed: seed >>> 0,
    survival,
    clock: { day: 0, year, month, dayOfMonth, season: seasonForMonth(month) },
    character: {
      id: 'player', name: '无名', age: 0, birthYear: year, birthPlace: place, stage: 'infant', health: 70, energy: 100, reputation: 30,
      alive: true, death: null,
      custody: 'free', custodyPlace: null, wanted: 0, record: [],
      stats: { learning: 20, craft: 0, ties: 50, force: 40, intellect: 40 },
      traits: [], interests: [], conditions: [], skills: {}, role: roleId, roleTags: [...roleTags],
      exam: { track: null, stage: 'none', attempts: 0, result: null },
      study: { stage: 'none', track: null, books: 0, teacherTrust: 0, patron: null, failCount: 0 },
      office: { status: 'none', title: null, rank: null, grade: null, merit: 0, evaluations: 0, since: null },
    },
    household: {
      id: householdId, place, legalStatus,
      registration: { householdId, status: registrationStatus, basis: registrationBasis },
      members: ['player', 'father', 'mother'],
      partnerId: null, children: [], childBirthYear: null,
      resources: { money: 4, food: 5, seed: 3, debt: 0 },
    },
    world: { place, year, season: seasonForMonth(month), location: 'home', flags: {}, public: [], events: [] },
    people: {
      father: { id: 'father', name: '父亲', role: 'farmer', trust: 60, known: true, needs: [], facts: {} },
      mother: { id: 'mother', name: '母亲', role: 'weaver', trust: 60, known: true, needs: [], facts: {} },
    },
    objects: {
      field: { id: 'field', kind: 'field', condition: 'in-hand', stock: 0, tags: ['farm', 'land'] },
      home: { id: 'home', kind: 'house', condition: 'standing', tags: ['home'] },
    },
    obligations: {},
    scheduled: [],
    eventState: { counts: {}, lastDay: {}, lastDailyDay: 0, seen: [] },
    pending: null,
    story: { line: null, scene: null, seeds: [], history: [], done: false, resume: null, interrupts: [] },
    journal: [],
    contentVersion: '0.1.0',
  }
}

export function advanceClock(clock, days = 1) {
  let { day, year, month, dayOfMonth } = clock
  day += Math.max(0, Math.floor(days))
  dayOfMonth += Math.max(0, Math.floor(days))
  while (dayOfMonth > 30) { dayOfMonth -= 30; month += 1 }
  while (month > 12) { month -= 12; year += 1 }
  return { day, year, month, dayOfMonth, season: seasonForMonth(month) }
}

export function setAge(state, age) {
  const next = clone(state)
  next.character.age = Math.max(0, Math.floor(age))
  next.character.birthYear = next.clock.year - next.character.age
  next.character.stage = stageForAge(next.character.age).id
  return next
}

export function validateState(state) {
  const errors = []
  if (!state || typeof state !== 'object') return ['state must be an object']
  if (state.schemaVersion !== SCHEMA_VERSION) errors.push('schemaVersion mismatch')
  if (!Number.isInteger(state.seed)) errors.push('seed must be an integer')
  if (!state.clock || !Number.isInteger(state.clock.day)) errors.push('clock.day missing')
  if (!state.character || !state.character.stage) errors.push('character.stage missing')
  if (!Number.isInteger(state.character?.birthYear)) errors.push('character.birthYear missing')
  if (typeof state.character?.custody !== 'string') errors.push('character.custody missing')
  if (!Number.isInteger(state.character?.wanted)) errors.push('character.wanted missing')
  if (!Array.isArray(state.character?.record)) errors.push('character.record must be an array')
  if (!state.character?.study || typeof state.character.study !== 'object') errors.push('character.study missing')
  if (!state.household?.registration) errors.push('household.registration missing')
  if (!state.household?.legalStatus) errors.push('household.legalStatus missing')
  if (!Array.isArray(state.journal)) errors.push('journal must be an array')
  return errors
}

export function serializeState(state) {
  return JSON.stringify(state)
}

// 旧原型里的中文职名，读档时并到注册过的身份 id。
const legacyRoleIds = { '塾师': 'teacher', '低阶文官': 'official' }

export function migrateState(value) {
  const state = clone(value)
  state.household ??= {}
  state.character ??= {}
  state.character.interests ??= []
  state.character.conditions ??= []
  state.character.energy ??= 100
  state.character.alive ??= true
  state.character.death ??= null
  state.character.custody ??= 'free'
  state.character.custodyPlace ??= null
  state.character.wanted ??= 0
  state.character.record ??= []
  state.character.birthPlace ??= '关中'
  if (legacyRoleIds[state.character.role]) state.character.role = legacyRoleIds[state.character.role]
  state.character.reputation ??= 30
  state.character.stats ??= {}
  state.character.stats.craft ??= 0
  state.character.exam ??= { track: null, stage: 'none', attempts: 0, result: null }
  state.character.study ??= { stage: 'none', track: null, books: 0, teacherTrust: 0, patron: null, failCount: 0 }
  state.character.office ??= { status: 'none', title: null, rank: null, grade: null, merit: 0, evaluations: 0, since: null }
  state.household.partnerId ??= null
  state.household.children ??= []
  // 旧档只有 children 名单，没有出生年。按“二十四岁得子”的保守推定补一个年份，
  // 让子女年龄从读档第一天起就有可计算的依据；新档由添子效果写入真实年份。
  state.household.childBirthYear ??= null
  if ((state.household.children?.length ?? 0) > 0 && !Number.isInteger(state.household.childBirthYear)) {
    state.household.childBirthYear = (state.character.birthYear ?? state.clock?.year ?? 0) + 24
  }
  state.world ??= {}
  state.world.location ??= 'home'
  state.world.public ??= []
  state.world.yearNotes ??= []
  state.survival ??= false
  state.eventState ??= { counts: {}, lastDay: {}, seen: [] }
  state.eventState.counts ??= {}
  state.eventState.lastDay ??= {}
  state.eventState.lastDailyDay ??= 0
  state.eventState.seen ??= []
  state.story ??= { line: null, scene: null, seeds: [], history: [], done: false }
  state.story.history ??= []
  state.story.resume ??= null
  state.story.interrupts ??= []
  return state
}

export function deserializeState(text) {
  const parsed = typeof text === 'string' ? JSON.parse(text) : clone(text)
  const state = migrateState(parsed)
  const errors = validateState(state)
  if (errors.length) throw new Error(`invalid save: ${errors.join(', ')}`)
  return state
}

// 人缘只展示真正打过交道的人，不画一张无限扩张的关系网。
export function relationshipRoster(state, limit = 8) {
  return Object.values(state.people ?? {})
    .filter(person => person.known !== false)
    .sort((a, b) => (b.trust ?? 0) - (a.trust ?? 0))
    .slice(0, limit)
}

export const resourceOf = (state, key) => state.household?.resources?.[key] ?? 0
export const statOf = (state, key) => state.character?.stats?.[key] ?? 0
