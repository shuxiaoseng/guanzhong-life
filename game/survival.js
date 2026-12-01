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
  potter: { food: 0, money: 2 },
  teacher: { food: 0, money: 1 },
  official: { food: 0, money: 2 },
}

function yearNote(state, year, age, before, tax, flags) {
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
  const income = roleIncome[role] ?? { food: 0, money: 0 }
  const children = state.household.children?.length ?? 0
  const need = 2 + Math.floor(children / 2)
  const tax = 2 + Math.floor(children / 2)
  const before = {
    food: state.household.resources.food,
    money: state.household.resources.money,
    health: state.character.health,
  }
  const flags = []

  const goodHarvest = role === 'farmer' && randomFor(state.seed, `harvest:${year}`) < 0.35
  state.household.resources.food += income.food + (goodHarvest ? 1 : 0)
  state.household.resources.money += income.money + (state.story?.scene && role === 'farmer' ? 1 : 0)

  if (state.household.resources.food < need) {
    const short = need - state.household.resources.food
    const buy = Math.min(short, Math.max(0, state.household.resources.money))
    state.household.resources.money -= buy
    state.household.resources.food += buy
    const still = need - state.household.resources.food
    state.household.resources.food = Math.max(0, state.household.resources.food - need)
    if (still > 0) {
      state.character.health -= still * 3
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
    state.character.health -= 1
    state.character.reputation = Math.max(0, state.character.reputation - 1)
    flags.push(`欠税 ${unpaid} 份`)
  }

  if (age >= 50) state.character.health -= 1
  if (age >= 60) state.character.health -= 1
  if (age >= 65) state.character.health -= 1

  const illnessChance = age >= 60 ? 0.06 : age >= 40 ? 0.025 : 0.004
  if (randomFor(state.seed, `survival-illness:${year}`) < illnessChance) {
    state.character.health -= 8
    flags.push('病了一冬')
  }

  if (flags.length && !state.character.conditions.includes('year-hardship')) {
    state.character.conditions.push('year-hardship')
  }
  if (!flags.length) state.character.conditions = state.character.conditions.filter(condition => condition !== 'year-hardship')

  if (goodHarvest) flags.push('收成好')
  state.household.resources.food = Math.min(6, Math.max(0, state.household.resources.food))
  if (state.story?.scene && role === 'farmer') state.character.health = Math.min(100, state.character.health + 1)
  yearNote(state, year, age, before, tax, flags)
  return state
}

export function settleYears(state, fromYear, toYear) {
  if (!state.survival) return state
  let next = state
  for (let year = fromYear + 1; year <= toYear; year += 1) {
    next = settleYear(next, year)
    if (next.character.health <= 0) break
  }
  return next
}
