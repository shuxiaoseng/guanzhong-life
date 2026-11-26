export const metrics = {
  means: { label: '家计' },
  health: { label: '康健' },
  learning: { label: '见识' },
  ties: { label: '人缘' },
  force: { label: '武力' },
  intellect: { label: '智力' },
}
export const metricKeys = Object.keys(metrics)
const round = value => Math.round(value * 100) / 100
export const changedMetrics = change => metricKeys.filter(key => Number.isFinite(change[key]) && change[key] !== 0)
export const formatAdjustment = value => {
  const rounded = Math.round(value * 10) / 10
  return rounded > 0 ? `+${rounded}` : `−${Math.abs(rounded)}`
}
export const formatStat = value => Math.round(value)

export function limitStats(stats, growth) {
  if (!growth) return stats
  return Object.fromEntries(Object.entries(stats).map(([key, value]) => [key, Math.min(growth.ceiling, value)]))
}

function positiveGain(before, amount, curve, ceiling) {
  const { rate } = curve
  const softFrom = Math.min(curve.softFrom, ceiling - 1)
  const gain = amount * rate
  const straight = Math.min(gain, Math.max(0, softFrom - before))
  const remaining = gain - straight
  if (!remaining) return straight
  const gap = ceiling - before - straight
  return straight + gap * -Math.expm1(-remaining / (ceiling - softFrom))
}

export function getPressures(event, journal) {
  return (event.pressures ?? []).filter(pressure =>
    journal.some(entry => entry.event.id === pressure.event && entry.option.id === pressure.option)
  )
}

export function resolveEvent(stats, event, option, journal, growth) {
  const pressures = getPressures(event, journal)
  const next = {}
  const change = {}
  const practice = {
    ...(option.skills?.calligraphy ? { intellect: 1 } : {}),
    ...(option.skills?.martial ? { force: 1 } : {}),
    ...((option.effects?.learning ?? 0) >= 3 ? { intellect: (option.skills?.calligraphy ? 2 : 1) } : {}),
    ...((option.effects?.means ?? 0) >= 4 && (option.effects?.health ?? 0) < 0 ? { force: (option.skills?.martial ? 2 : 1) } : {}),
  }
  for (const key of metricKeys) {
    if (!Number.isFinite(stats[key])) continue
    const carried = pressures.reduce((total, pressure) => total + (pressure.effects[key] ?? 0), 0)
    const ceiling = growth?.ceiling ?? 100
    const before = Math.min(stats[key], ceiling)
    const amount = carried + (option.effects[key] ?? 0) + (practice[key] ?? 0)
    const curve = growth?.stats[key]
    const delta = amount > 0 && curve
      ? Math.max(positiveGain(before, amount, curve, ceiling), curve.rate > 0 ? growth.minimumGain ?? 0 : 0)
      : amount
    next[key] = round(Math.max(0, Math.min(ceiling, before + delta)))
    change[key] = round(next[key] - before)
  }
  return { event, option, pressures, stats: next, change }
}

