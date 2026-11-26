export function wartimeRulesFor(war, rules) {
  return { ...rules, ...rules?.wars?.[war.id] }
}

export function warImpactPercent(war, status, family) {
  const rules = wartimeRulesFor(war, status.rules.wartime)
  if (rules.globalImpactPercent != null) return rules.globalImpactPercent
  const scope = war.local ? 'local' : 'indirect'
  const base = rules.impactPercent?.[scope] ?? 0
  const trade = ['店主', '行商', '船工'].includes(status.role) || (!status.role && family.group === 'trade')
  const occupation = status.military ? 'military' : trade ? 'trade' : 'ordinary'
  const multiplier = rules.occupationMultiplier?.[occupation] ?? 1
  return Math.min(100, Math.max(0, base * multiplier))
}
