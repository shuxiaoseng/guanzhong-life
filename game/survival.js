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
  teacher: { food: 1, money: 3 },
  official: { food: 2, money: 3 },
  soldier: { food: 2, money: 2 },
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

  // 贞元六年（790）关辅大旱：农户当年只收一份残粮，没有好收成，也没有故事线的额外口粮补贴。
  const drought790 = year === 790 && state.world.place === '关中'
  const goodHarvest = role === 'farmer' && !drought790 && randomFor(state.seed, `harvest:${year}`) < 0.35
  const harvestFood = drought790 && role === 'farmer' ? Math.max(0, income.food - 2) : income.food
  state.household.resources.food += harvestFood + (goodHarvest ? 1 : 0)
  state.household.resources.money += income.money + (state.story?.scene && role === 'farmer' ? 1 : 0)
  if (state.story?.scene && role === 'farmer' && !drought790) state.household.resources.food += 1
  if (drought790 && role === 'farmer') flags.push('关辅大旱，只收一点残粮')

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
    state.character.reputation = Math.max(0, state.character.reputation - 1)
    flags.push(`欠税 ${unpaid} 份`)
  }

  if ((role === 'potter' || state.story?.line === 'potter') && age >= 30 && randomFor(state.seed, `kiln-hazard:${year}`) < 0.03) {
    state.character.health -= 15
    flags.push('窑烟伤肺')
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

  // 高龄冬病更凶：七十二岁以后概率抬到 0.18，六十至七十一岁维持 0.12。
  const illnessChance = age >= 72 ? 0.18 : age >= 60 ? 0.12 : age >= 40 ? 0.07 : 0.005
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
