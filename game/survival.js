import { kilnHandedOff } from './content/events/roles/potter.js'
import { realmGrainPriceForYear, resolveYearImpact } from './content/world/index.js'
import { roleProfile } from './content/roles/index.js'
import { matches } from './events.js'

// 年度结算：只负责“这一年怎么过”，死亡由 engine.checkDeath 统一处理。
function randomFor(seed, key) {
  let hash = 2166136261 ^ seed
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return ((hash >>> 0) % 100000) / 100000
}

const roleIncome = {
  farmer: { food: 3, money: 1 },
  potter: { food: 0, money: 4 },
  clerk: { food: 3, money: 5 },
  teacher: { food: 1, money: 3 },
  official: { food: 2, money: 3 },
  soldier: { food: 2, money: 2 },
}

export function resetAnnualPayments(state) {
  state.world.flags ??= {}
  for (const key of ['tax-paid', 'tax-reported', 'tax-evaded-this-year', 'rent-paid', 'reputation-gained-this-year']) {
    state.world.flags[key] = false
  }
}

function assetScaleFor(state, originRole) {
  const factor = cond => cond === 'sold' ? 0 : cond === 'mortgaged' ? 0.5 : 1
  if (originRole === 'wealthy') {
    const estate = factor(state.objects?.estate?.condition)
    const shop = factor(state.objects?.shop?.condition)
    return 0.6 * estate + 0.4 * shop
  }
  if (originRole === 'merchant') {
    const shop = factor(state.objects?.shop?.condition)
    const warehouse = state.objects?.warehouse ? factor(state.objects.warehouse.condition) : shop
    const caravan = state.objects?.caravan ? factor(state.objects.caravan.condition) : shop
    return Math.round((0.5 * shop + 0.25 * warehouse + 0.25 * caravan) * 100) / 100
  }
  if (originRole === 'gentry') {
    const mansion = state.objects?.mansion?.condition
    return mansion === 'sold' ? 0.5 : mansion === 'mortgaged' ? 0.75 : 1
  }
  if (originRole === 'aristocrat') {
    const hall = state.objects?.['ancestral-hall']?.condition
    return hall === 'sold' ? 0.65 : hall === 'mortgaged' ? 0.8 : 1
  }
  if (originRole === 'farmer') {
    const field = state.objects?.field?.condition
    return field === 'sold' ? 0.4 : field === 'mortgaged' ? 0.7 : 1
  }
  return 1
}

function yearNote(state, year, age, tax, flags) {
  const note = {
    year,
    age,
    food: state.household.resources.food,
    money: state.household.resources.money,
    health: state.character.health,
    tax,
    flags,
    text: flags.length ? flags.join('；') : '这一年过去了，家里没有出大事。',
  }
  state.world.yearNotes = [...(state.world.yearNotes ?? []), note].slice(-12)
  state.world.lastSettlement = note
}

export function settleYear(state, year) {
  const age = Math.max(0, year - state.character.birthYear)
  const role = state.character.role
  const originRole = state.character.originRole ?? state.character.birthRole ?? role
  const eliteOrigin = originRole === 'wealthy' || originRole === 'gentry'
  const worldFlags = state.world.flags
  const inCamp = worldFlags?.['in-camp'] === true
  const retiredSoldier = worldFlags?.['soldier-retired'] === true
  const farming = role === 'farmer' && !inCamp && !retiredSoldier
  const firingPotter = (role === 'potter' || state.story?.line === 'potter') && !matches(kilnHandedOff, state)
  const profile = roleProfile(role)
  const originProfile = roleProfile(originRole)
  const householdProfile = eliteOrigin ? originProfile : profile
  const assetScale = assetScaleFor(state, originRole)
  const yearImpact = resolveYearImpact(year, state.world.place)

  let income
  if (inCamp) {
    income = roleIncome.soldier
  } else if (retiredSoldier) {
    income = { food: 2, money: 1 }
  } else if (eliteOrigin && role !== originRole) {
    const base = originProfile?.annualIncome ?? { food: 0, money: 0 }
    const career = profile?.annualIncome ?? roleIncome[role] ?? { food: 0, money: 0 }
    income = {
      food: Math.round(base.food * 0.7 * assetScale) + career.food,
      money: Math.round(base.money * 0.7 * assetScale) + career.money,
    }
  } else {
    const raw = profile?.annualIncome ?? roleIncome[role] ?? { food: 0, money: 0 }
    income = assetScale === 1
      ? raw
      : { food: Math.round(raw.food * assetScale), money: Math.round(raw.money * assetScale) }
  }
  // 陶工、富室与商贾的现钱收益随当年商路、市面一起涨落。
  const tradeSensitive = ['potter', 'wealthy', 'merchant'].includes(role) || ['potter', 'wealthy', 'merchant'].includes(originRole)
  if (yearImpact.tradeScale !== 1 && tradeSensitive) {
    income = { ...income, money: Math.round(income.money * yearImpact.tradeScale) }
  }

  const isClergy = state.household?.legalStatus === '僧道' && !worldFlags?.['monk-laicized']
  const children = isClergy ? 0 : (state.household.children?.length ?? 0)
  const baseNeed = householdProfile?.annualNeed ?? 2
  const need = baseNeed + Math.floor(children / 2)
  const taxRelief = (worldFlags?.['tax-paid'] ? 2 : 0) + (worldFlags?.['tax-reported'] ? 1 : 0)
  const officialPrivilege = role === 'official' || state.character.office?.status === 'serving'
  const isMerchant = role === 'merchant' || (originRole === 'merchant' && !worldFlags?.['merchant-deregistered'])
  const merchantTax780 = isMerchant && year >= 780
    ? (worldFlags?.['merchant-tax-settled-780'] ? 1 : (worldFlags?.['merchant-mode-caravan'] ? 2 : 1))
    : 0
  const rawTaxExtra = (householdProfile?.taxExtra ?? 0) + merchantTax780
  const taxExtra = officialPrivilege ? Math.floor(rawTaxExtra * 0.5) : rawTaxExtra
  const baseTax = (inCamp || isClergy) ? 0 : Math.max(0, need + taxExtra - taxRelief)
  const tax = (inCamp || isClergy) ? 0 : Math.max(0, baseTax + yearImpact.taxDelta)
  const rawUpkeep = isClergy ? 0 : ((householdProfile?.annualUpkeep ?? 0) + Math.floor(children / 2) * (householdProfile?.upkeepPerChild ?? 0))
  const upkeep = (inCamp || isClergy) ? 0 : (eliteOrigin && role !== originRole ? Math.round(rawUpkeep * 0.45) : rawUpkeep)
  const flags = []
  const priorDebt = state.household.resources.debt ?? 0

  // 年度宏观影响来自公共事件的 annualImpact：旱蝗兵水与商路、税负都走同一份口径。
  const goodHarvest = farming && !yearImpact.suppressGoodHarvest && randomFor(state.seed, `harvest:${year}`) < 0.35
  let harvestFood = income.food
  if (farming) harvestFood += yearImpact.farmerFoodDelta
  else if (eliteOrigin && yearImpact.eliteFoodScale != null) harvestFood *= yearImpact.eliteFoodScale
  harvestFood = Math.max(0, Math.round(harvestFood * yearImpact.harvestScale))

  // 高户未成年前由父母掌家：不从 0 岁起往个人钱袋堆满整庄盈余。
  const moneyBefore = state.household.resources.money
  state.household.resources.food += harvestFood + (goodHarvest ? 1 : 0)
  state.household.resources.money += income.money + (state.story?.scene && farming ? 1 : 0)
  if (state.story?.scene && farming && !yearImpact.suppressGoodHarvest) state.household.resources.food += 1
  if (yearImpact.notes.length && (farming || eliteOrigin)) flags.push(...yearImpact.notes)

  let stillHungry = false
  if (state.household.resources.food < need) {
    const short = need - state.household.resources.food
    const faminePrice = Math.max(yearImpact.grainPrice, realmGrainPriceForYear(year))
    const buy = Math.min(short, Math.floor(Math.max(0, state.household.resources.money) / faminePrice))
    state.household.resources.money -= buy * faminePrice
    state.household.resources.food += buy
    const still = need - state.household.resources.food
    state.household.resources.food = Math.max(0, state.household.resources.food - need)
    if (still > 0) {
      stillHungry = true
      state.character.health -= still * 4
      flags.push(`缺粮 ${still} 份，伤身`)
    }
  } else {
    state.household.resources.food -= need
  }

  if (state.household.resources.money >= tax) {
    state.household.resources.money -= tax
  } else {
    const unpaid = tax - state.household.resources.money
    state.household.resources.money = 0
    state.household.resources.debt += unpaid
    state.character.reputation = Math.max(0, state.character.reputation - 1)
    flags.push(`欠税 ${unpaid} 份`)
  }

  if (upkeep > 0) {
    if (state.household.resources.money >= upkeep) {
      state.household.resources.money -= upkeep
    } else {
      const shortUpkeep = upkeep - state.household.resources.money
      state.household.resources.money = 0
      state.household.resources.debt += shortUpkeep
      flags.push(`门户用度亏空 ${shortUpkeep} 份`)
    }
  }

  if (eliteOrigin && age < 16 && state.household.resources.money > moneyBefore + 1) {
    state.household.resources.money = moneyBefore + 1
  }

  // 有余钱自动抵扣旧欠；陈年旧欠加收耗羡，累高后触发里正登门催科。
  const reserve = householdProfile?.cashReserve ?? 1
  const surplus = Math.max(0, state.household.resources.money - reserve)
  const repay = Math.min(state.household.resources.debt ?? 0, surplus)
  if (repay > 0) {
    state.household.resources.money -= repay
    state.household.resources.debt -= repay
    flags.push(`清偿旧欠 ${repay} 份`)
  }
  const remainingPriorDebt = Math.min(priorDebt, state.household.resources.debt ?? 0)
  if (remainingPriorDebt >= 6 && remainingPriorDebt < 36) {
    const surcharge = Math.min(2, Math.ceil(remainingPriorDebt * 0.05))
    state.household.resources.debt += surcharge
    flags.push(`旧欠耗羡 ${surcharge} 份`)
  }
  const currentDebt = state.household.resources.debt ?? 0
  if (currentDebt >= 10) {
    state.character.reputation = Math.max(0, state.character.reputation - 1)
  }
  if (currentDebt >= 18) {
    state.scheduled ??= []
    if (!state.scheduled.some(item => item.eventId === 'common-debt-collector')) {
      state.scheduled.push({
        eventId: 'common-debt-collector',
        dueDay: (state.clock?.day ?? 0) + 30,
        reason: '积欠催科',
      })
    }
  }
  if (currentDebt >= 35 && stillHungry) {
    state.character.health -= 2
  }

  // 高名声需要持续善举维护，否则缓步回落到乡里常态。
  if ((state.character.reputation ?? 0) > 60 && !worldFlags?.['reputation-gained-this-year']) {
    state.character.reputation = Math.max(60, state.character.reputation - 1)
  }

  if (!inCamp && firingPotter && age >= 30 && randomFor(state.seed, `kiln-hazard:${year}`) < 0.03) {
    state.character.health -= 18
    flags.push('窑烟伤肺')
  }

  const drain = profile?.lifestyleDrain ?? (eliteOrigin ? householdProfile?.lifestyleDrain : null)
  if (!inCamp && age >= 35 && age < 70 && drain) {
    const rate = age >= 50 ? (drain.heavy ?? 0) : (drain.light ?? 0)
    const loss = Math.floor(rate) + ((rate % 1 >= 0.5 && year % 2 === 0) ? 1 : 0)
    if (loss > 0) state.character.health -= loss
  }

  // 晚年不是一刀切：越往后，一年的自然亏损越重，康健高低才真正拉开寿命。
  if (age >= 75) {
    state.character.health -= 6
    if (randomFor(state.seed, `aging-75:${year}`) < 0.5) state.character.health -= 2
  } else if (age >= 68) {
    state.character.health -= 4
    if (randomFor(state.seed, `aging-68:${year}`) < 0.5) state.character.health -= 1
  } else if (age >= 60) {
    state.character.health -= 2
    if (randomFor(state.seed, `aging-60:${year}`) < 0.5) state.character.health -= 1
  } else if (age >= 50) {
    state.character.health -= 1
  }

  // 高龄冬病更凶；农户稳健基线保持 1.0，非农户与积欠高压处境按风险系数放大。
  const risk = Math.max(profile?.hardshipRisk ?? 1, eliteOrigin ? (householdProfile?.hardshipRisk ?? 1) : 1)
  const baseIllness = age >= 72 ? 0.18 : age >= 60 ? 0.12 : age >= 40 ? 0.07 : 0.005
  const debtRisk = risk > 1 ? Math.min(0.05, Math.max(0, currentDebt - 12) * 0.002) : 0
  const illnessChance = Math.min(0.35, baseIllness * risk + debtRisk)
  if (randomFor(state.seed, `survival-illness:${year}`) < illnessChance) {
    state.character.health -= age >= 72 ? 10 : age >= 60 ? 9 : 10
    flags.push('病了一冬')
  }

  if (flags.length && !state.character.conditions.includes('year-hardship')) {
    state.character.conditions.push('year-hardship')
  }
  if (!flags.length) state.character.conditions = state.character.conditions.filter(condition => condition !== 'year-hardship')

  if (goodHarvest) flags.push('收成好')
  state.household.resources.food = Math.min(12, Math.max(0, state.household.resources.food))
  resetAnnualPayments(state)
  yearNote(state, year, age, tax, flags)
  return state
}
