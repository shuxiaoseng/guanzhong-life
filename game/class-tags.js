// 三轴正交身份标签派生：不落盘，每次从 state 实时推导，零旧档迁移成本。
// 供公共事件文案/选项适配与终卷结局回响使用。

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
  else if (originRole === 'clerk') tags.push('origin:clerk')
  else if (originRole === 'merchant') tags.push('origin:merchant')
  else if (originRole === 'aristocrat') tags.push('origin:aristocrat')
  else if (originRole === 'monk') tags.push('origin:monk')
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
  if (role === 'clerk') tags.push('status:clerk')
  if (role === 'merchant') tags.push('status:merchant')
  if (role === 'aristocrat') tags.push('status:aristocrat')
  if (role === 'monk' || state?.household?.legalStatus === '僧道') tags.push('status:monk')
  if (role === 'farmer' || role === 'potter') tags.push('status:commoner')

  const isElite = ELITE_ORIGINS.has(originRole)
    || isOfficial
    || isRetiredOfficial
    || isMourningOfficial

  tags.push(isElite ? 'household:elite' : 'household:commoner')
  if (role === 'merchant' || (originRole === 'merchant' && !isElite && !state?.world?.flags?.['merchant-deregistered'])) {
    tags.push('household:merchant')
  }
  if (role === 'aristocrat' || originRole === 'aristocrat') {
    tags.push('household:old-clan')
  }

  const isClergy = state?.household?.legalStatus === '僧道' && !state?.world?.flags?.['monk-laicized']
  if (isClergy) {
    tags.push('household:clergy')
  }

  if (originRole === 'gentry' || isOfficial || isRetiredOfficial || isClergy) {
    tags.push('household:exempt-corvee')
  }

  if (!ELITE_ORIGINS.has(originRole) && isOfficial) tags.push('path:self-made-official')
  if (originRole === 'clerk' && isOfficial) tags.push('path:clerk-to-official')
  if (state?.world?.flags?.['path:merchant-patron'] || state?.world?.flags?.['merchant-patron']) tags.push('path:merchant-patron')
  if (originRole === 'wealthy' && isOfficial) tags.push('path:merchant-official')
  if (originRole === 'gentry' && isOfficial) tags.push('path:gentry-official')
  if ((originRole === 'aristocrat' && isOfficial) || state?.world?.flags?.['path:clan-reborn']) tags.push('path:clan-reborn')
  if (state?.world?.flags?.['path:laicized-scholar'] || (originRole === 'monk' && state?.world?.flags?.['monk-laicized'] && (role === 'teacher' || isOfficial))) {
    tags.push('path:laicized-scholar')
  }
  if (ELITE_ORIGINS.has(originRole) && role === 'teacher') tags.push('path:elite-teacher')

  return tags
}
