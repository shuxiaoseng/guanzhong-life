const labels = { promise: '守约', profit: '乘隙取利', kin: '护短' }
export const dispositionLabels = state => Object.keys(labels).filter(id => state.disposition?.active[id]).map(id => labels[id])
const authorityLabels = { suspected: '官府待查', cleared: '旧嫌已核清', pursued: '官府追查' }
export const conductStandingLabel = state => authorityLabels[state.disposition?.standing.authority]
export const conductMatterId = id => `conduct-matter-${id}`

export function recordConduct(status, event, option) {
  const conduct = option.conduct
  if (!conduct || option.death) return []
  const state = status.disposition
  const changes = []
  if (conduct.matter) {
    const { id, ...fields } = conduct.matter
    const matter = { place: event.place, ...state.matters[id], ...fields }
    if (option.id === 'defer' && event.id.split('@')[0] === conductMatterId(id)) {
      matter.deferredWithoutFunds = status.stats.means < matter.amount
    }
    state.matters[id] = matter
  }
  if (conduct.standing) Object.assign(state.standing, conduct.standing)
  for (const [id, direction] of Object.entries(conduct.evidence ?? {})) {
    const evidence = state.evidence[id] ??= { seen: [], recent: [] }
    const incident = conduct.incident ?? event.id.split('@')[0]
    if (evidence.seen.includes(incident)) continue
    evidence.seen.push(incident)
    evidence.recent = evidence.recent.filter(item => event.age - item.age < status.rules.personality.evidenceYears)
    evidence.recent.push({ direction, age: event.age })
    const active = Boolean(state.active[id])
    const needed = active ? -1 : 1
    if (evidence.recent.filter(item => item.direction === needed).length < status.rules.personality.evidenceCount) continue
    state.active[id] = !active
    evidence.recent = []
    changes.push(active ? `这次的选择让「${labels[id]}」逐渐淡去。` : `这些年的选择让你有了「${labels[id]}」的特质。`)
  }
  return changes
}
