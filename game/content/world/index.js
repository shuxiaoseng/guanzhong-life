import { publicEvents } from './tang.js'

export { publicEvents }
export { eraPeriodForYear, formatTangYear, reignTitleForYear } from './reigns.js'

export const publicEventById = new Map(publicEvents.map(event => [event.id, event]))
export const getPublicEvent = id => publicEventById.get(id) ?? null

const DEFAULT_IMPACT = {
  harvestScale: 1,
  farmerFoodDelta: 0,
  suppressGoodHarvest: false,
  grainPrice: 1,
  tradeScale: 1,
  taxDelta: 0,
}

// 把某年、某地生效的公共事件 annualImpact 汇总成一份年度宏观口径。
// 事件自带的 regions 仍是第一层门槛；harvestRegions 只约束收成相关字段，
// 粮价、商路与税负等市场/制度影响按事件地区生效。
export function resolveYearImpact(year, place) {
  const impact = { ...DEFAULT_IMPACT, notes: [] }
  for (const event of publicEvents) {
    if (event.year !== year) continue
    if (event.regions && !event.regions.includes(place)) continue
    const annual = event.annualImpact
    if (!annual) continue

    const harvestApplies = !annual.harvestRegions || annual.harvestRegions.includes(place)
    if (harvestApplies) {
      if (annual.harvestScale != null) impact.harvestScale *= annual.harvestScale
      if (annual.farmerFoodDelta != null) impact.farmerFoodDelta += annual.farmerFoodDelta
      if (annual.eliteFoodScale != null) {
        impact.eliteFoodScale = impact.eliteFoodScale == null
          ? annual.eliteFoodScale
          : Math.min(impact.eliteFoodScale, annual.eliteFoodScale)
      }
      if (annual.suppressGoodHarvest) impact.suppressGoodHarvest = true
      if (annual.note) impact.notes.push(annual.note)
    }
    if (annual.grainPrice != null) impact.grainPrice = Math.max(impact.grainPrice, annual.grainPrice)
    if (annual.tradeScale != null) impact.tradeScale *= annual.tradeScale
    if (annual.taxDelta != null) impact.taxDelta += annual.taxDelta
  }
  return impact
}

// 兵灾、旱蝗与大水年的米价是跨州县联动的；旧结算也按全唐灾年抬价。
// 地方收成仍由 resolveYearImpact 按事件地区判定，这里只补市场层面的同年最高粮价。
export function realmGrainPriceForYear(year) {
  let price = 1
  for (const event of publicEvents) {
    if (event.year !== year) continue
    const value = event.annualImpact?.grainPrice
    if (value != null) price = Math.max(price, value)
  }
  return price
}
