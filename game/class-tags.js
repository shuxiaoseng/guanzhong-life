// 三轴正交身份标签派生与复合身份池配比：不落盘，每次从 state 实时推导，零旧档迁移成本。

const ELITE_ORIGINS = new Set(['wealthy', 'gentry'])

export function originOf(state) {
  return state?.character?.originRole
    ?? state?.character?.birthRole
    ?? state?.character?.role
    ?? 'farmer'
}

export function effectiveClassTags(state) {
  const originRole = originOf(state)
  const role = state?.character?.role ?? originRole
  const officeStatus = state?.character?.office?.status ?? 'none'
  const examStage = state?.character?.exam?.stage ?? 'none'
  const tags = []

  if (originRole === 'wealthy') tags.push('origin:wealthy')
  else if (originRole === 'gentry') tags.push('origin:gentry')
  else tags.push('origin:commoner')

  const isOfficial = role === 'official' || officeStatus === 'serving'
  const isRetiredOfficial = officeStatus === 'retired'
  const isMourningOfficial = officeStatus === 'mourning'

  if (isOfficial) tags.push('status:official')
  if (isRetiredOfficial) tags.push('status:retired-official')
  if (isMourningOfficial) tags.push('status:mourning-official')
  if (role === 'teacher') tags.push('status:teacher')
  if (role === 'teacher' || examStage !== 'none') tags.push('status:scholar')
  if (role === 'soldier') tags.push('status:soldier')
  if (role === 'wealthy') tags.push('status:wealthy')
  if (role === 'gentry') tags.push('status:gentry')
  if (role === 'farmer' || role === 'potter') tags.push('status:commoner')

  const isElite = ELITE_ORIGINS.has(originRole)
    || isOfficial
    || isRetiredOfficial
    || isMourningOfficial

  tags.push(isElite ? 'household:elite' : 'household:commoner')

  if (originRole === 'gentry' || isOfficial || isRetiredOfficial) {
    tags.push('household:exempt-corvee')
  }

  if (!ELITE_ORIGINS.has(originRole) && isOfficial) tags.push('path:self-made-official')
  if (originRole === 'wealthy' && isOfficial) tags.push('path:merchant-official')
  if (originRole === 'gentry' && isOfficial) tags.push('path:gentry-official')
  if (ELITE_ORIGINS.has(originRole) && role === 'teacher') tags.push('path:elite-teacher')

  return tags
}

// 复合身份的门第回声池目标占比（现职池占比 = 1 - share）
export const HERITAGE_SHARES = {
  'teacher@wealthy': 0.35,
  'teacher@gentry': 0.40,
  'official@wealthy': 0.30,
  'official@gentry': 0.30,
  'soldier@wealthy': 0.25,
  'soldier@gentry': 0.25,
}

export function heritageShareFor(state) {
  const originRole = originOf(state)
  const role = state?.character?.role ?? originRole
  if (!ELITE_ORIGINS.has(originRole) || originRole === role) return 0
  return HERITAGE_SHARES[`${role}@${originRole}`] ?? 0.30
}

// 富室/官宦若在主线中已变卖远庄或铺面，动态剔除不再成立的门第回声事件
export function heritageEventActive(eventId, state) {
  const flags = state?.world?.flags ?? {}
  if (flags['wealthy-story-sold-far']) {
    if (eventId === 'wealthy-rent-collect' || eventId === 'wealthy-canal-turn' || eventId === 'wealthy-harvest-hands') {
      return false
    }
  }
  if (state?.objects?.shop?.condition === 'lost' || state?.objects?.shop?.condition === 'sold') {
    if (eventId === 'wealthy-shop-ledger') return false
  }
  if (flags['in-camp']) {
    // 军营驻防期间不触发亲自回庄/赴宴类门第日常
    if (!['wealthy-shop-ledger', 'gentry-patron-visit', 'gentry-clan-mourning'].includes(eventId)) {
      return false
    }
  }
  return true
}
