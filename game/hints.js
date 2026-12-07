// 选项提示：只告诉玩家“大致代价”，不暴露具体数值。
const MAX_HINTS = 3

function add(hints, text) {
  if (text && !hints.includes(text)) hints.push(text)
}

export function optionHints(option) {
  const hints = []
  // 按状态现算的效果（如雇役价钱）在预览里无法取值，先给一个“要花钱”的保守提示。
  const effects = typeof option?.effects === 'function'
    ? [{ type: 'resource', key: 'money', delta: -1 }]
    : (option?.effects ?? [])
  for (const effect of effects) {
    if (effect.type === 'resource') {
      if (effect.key === 'money' && effect.delta < 0) add(hints, '要花钱')
      if (effect.key === 'money' && effect.delta > 0) add(hints, '得现钱')
      if (effect.key === 'food' && effect.delta < 0) add(hints, '耗粮')
      if (effect.key === 'food' && effect.delta > 0) add(hints, '添粮')
      if (effect.key === 'seed' && effect.delta < 0) add(hints, '耗种')
      if (effect.key === 'debt' && effect.delta > 0) add(hints, '添债')
    }
    if (effect.type === 'health') {
      if (effect.delta < 0) add(hints, '伤身')
      if (effect.delta > 0) add(hints, '养身')
    }
    if (effect.type === 'stat') {
      if (effect.key === 'ties' && effect.delta < 0) add(hints, '伤人情')
      if (effect.key === 'ties' && effect.delta > 0) add(hints, '结人缘')
      if (effect.key === 'reputation' && effect.delta < 0) add(hints, '伤名声')
      if (effect.key === 'reputation' && effect.delta > 0) add(hints, '长名声')
      if (['learning', 'intellect', 'force', 'craft'].includes(effect.key) && effect.delta > 0) add(hints, '长本事')
    }
    if (effect.type === 'reputation') {
      if (effect.delta < 0) add(hints, '伤名声')
      if (effect.delta > 0) add(hints, '长名声')
    }
    if (effect.type === 'skill' && effect.delta > 0) add(hints, '长本事')
    if (effect.type === 'obligation') {
      if (effect.settleFirst || effect.status === 'settled' || effect.status === 'closed') add(hints, '了结旧约')
      else if (effect.kind === 'favor') add(hints, '欠人情')
      else add(hints, '欠债')
    }
    if (effect.type === 'location' || effect.type === 'place') add(hints, '换地方')
    if (effect.type === 'schedule') add(hints, '牵出后事')
    if (effect.type === 'custody') add(hints, '惹官司')
    if (effect.type === 'clearRecord' || (effect.type === 'record' && (effect.clear || effect.remove))) add(hints, '洗清案底')
    else if (effect.type === 'wanted' || effect.type === 'record') add(hints, '背案底')
    if (effect.type === 'role') add(hints, '换身份')
    if (effect.type === 'object') add(hints, '添物件')
    if (effect.type === 'person') {
      if (effect.value?.facts?.grudge || effect.value?.facts?.rival) add(hints, '得罪人')
      else if ((effect.value?.trust ?? 0) >= 55 || effect.value?.facts?.helped) add(hints, '结人缘')
    }
  }
  const requires = option?.requires ?? {}
  if (requires.minResource?.money) add(hints, '要本钱')
  if (requires.minResource?.food) add(hints, '要粮')
  if (requires.minResource?.seed) add(hints, '要种')
  if (requires.minStat?.ties) add(hints, '要人缘')
  if (requires.minStat?.learning) add(hints, '要本事')
  if (requires.relation) add(hints, '要用熟人')
  if (requires.object) add(hints, '要物件')
  if (requires.law) add(hints, '要过官')
  if (requires.obligation) add(hints, '要还旧约')

  if (option?.hint) {
    const custom = Array.isArray(option.hint) ? option.hint : [option.hint]
    for (const text of custom) add(hints, text)
  }
  return hints.slice(0, MAX_HINTS)
}
