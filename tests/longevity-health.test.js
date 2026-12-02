import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance, advanceToNextEvent, checkDeath, choose, createGame, eligibleEvents, openNextEvent,
} from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { MAX_AGE, setAge } from '../game/model.js'

const elderAt = (age, { seed = 91, health = 60, survival = true } = {}) => {
  const state = setAge(createGame({ seed, year: 750, roleId: 'farmer', survival }), age)
  state.character.health = health
  state.household.resources = { money: 8, food: 8, seed: 3, debt: 0 }
  return state
}

const lifespanAtSixty = (seed, health) => {
  let state = elderAt(60, { seed, health })
  let guard = 0
  while (state.character.alive && guard < 40) {
    state = advance(state, 360)
    guard += 1
  }
  return state
}

test('MAX_AGE is 85 and higher health at sixty buys at least eight more years', () => {
  assert.equal(MAX_AGE, 85)

  for (const seed of [1, 2, 3, 7, 42]) {
    const robust = lifespanAtSixty(seed, 85)
    const frail = lifespanAtSixty(seed, 22)

    assert.equal(robust.character.alive, false, `seed ${seed} robust life should end`)
    assert.equal(frail.character.alive, false, `seed ${seed} frail life should end`)
    assert.ok(robust.character.age <= MAX_AGE, `seed ${seed} exceeded MAX_AGE`)
    assert.ok(frail.character.age <= MAX_AGE, `seed ${seed} exceeded MAX_AGE`)
    assert.ok(
      robust.character.age - frail.character.age >= 8,
      `seed ${seed}: healthy lived ${robust.character.age}, frail lived ${frail.character.age}`,
    )
  }
})

test('old-age decline events are strictly gated by age and health', () => {
  const healthy = elderAt(62, { seed: 92, health: 65 })
  healthy.world.season = 'winter'
  healthy.clock.season = 'winter'
  const healthyIds = eligibleEvents(healthy).map(item => item.event.id)
  assert.ok(!healthyIds.includes('elder-frail-winter'), 'health 65 must not enter winter decline')
  assert.ok(!healthyIds.includes('elder-lamp-low'), 'health 65 must not reach the deathbed scene')

  const dying = elderAt(62, { seed: 93, health: 14 })
  // 即使当日已经开过普通日常，urgent 临终事件也必须直通。
  dying.eventState.lastDailyDay = dying.clock.day
  const opened = openNextEvent(dying)
  assert.equal(opened.pending?.eventId, 'elder-lamp-low')

  const passed = choose(opened, 'elder-lamp-low', 'gather-kin')
  assert.equal(passed.character.alive, false)
  assert.equal(passed.character.death.reason, 'age')
  assert.equal(passed.pending, null)
  assert.equal(passed.world.flags['peaceful-passing'], true)
  assert.equal(passed.world.flags['final-words-spoken'], true)
  assert.equal(passed.journal.at(-1).title, '寿终')

  const ending = lifeEnding(passed)
  assert.ok(ending.facts.some(([key, value]) => key === '临终' && value.includes('交代')))
  const endingLength = [...ending.text].length
  assert.ok(endingLength >= 90 && endingLength <= 160, `ending length ${endingLength}`)
})

test('hold-on restores health exactly once and marks the life as held on', () => {
  const dying = elderAt(62, { seed: 94, health: 14 })
  const beforeMoney = dying.household.resources.money
  const opened = openNextEvent(dying)
  assert.equal(opened.pending?.eventId, 'elder-lamp-low')
  assert.ok(availableOptions(getEvent('elder-lamp-low'), opened).some(option => option.id === 'hold-on'))

  const held = choose(opened, 'elder-lamp-low', 'hold-on')
  assert.equal(held.character.alive, true)
  assert.equal(held.character.health, 26)
  assert.equal(held.household.resources.money, beforeMoney - 2)
  assert.equal(held.world.flags['elder-held-on'], true)

  const options = availableOptions(getEvent('elder-lamp-low'), held)
  assert.ok(options.some(option => option.id === 'gather-kin'), 'the deathbed scene can return')
  assert.ok(!options.some(option => option.id === 'hold-on'), 'hold-on must only be used once in a life')
})

test('eighty-five is a hard ceiling for high health and for pure event advancement', () => {
  for (const survival of [true, false]) {
    let state = elderAt(80, { seed: 95, health: 999, survival })
    let guard = 0
    while (state.character.alive && guard < 100) {
      state = advance(state, 30)
      guard += 1
    }
    assert.equal(state.character.alive, false, `survival ${survival} should end`)
    assert.equal(state.character.age, MAX_AGE, `survival ${survival} ended at ${state.character.age}`)
    assert.equal(state.character.death.reason, 'age')
    assert.ok(state.character.age <= MAX_AGE)
  }
})

test('old-age exhaustion at sixty-eight is peaceful, while famine death stays illness', () => {
  const exhausted = elderAt(68, { seed: 96, health: 0 })
  const peaceful = checkDeath(exhausted)
  assert.equal(peaceful.character.alive, false)
  assert.equal(peaceful.character.death.reason, 'age')
  assert.match(peaceful.journal.at(-1).outcome, /年事已高|安然/)

  const famine = elderAt(68, { seed: 97, health: 0 })
  famine.world.lastSettlement = { flags: ['缺粮 2 份，伤身'] }
  const starved = checkDeath(famine)
  assert.equal(starved.character.death.reason, 'illness')
})

const playLife = seed => {
  let state = createGame({ seed, year: 739, roleId: 'farmer', story: 'farmer', survival: true })
  for (let guard = 0; guard < 900 && state.character.alive; guard += 1) {
    state = openNextEvent(state)
    if (!state.pending) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    const event = getEvent(state.pending.eventId)
    const options = availableOptions(event, state)
    if (!options.length) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    state = choose(state, event.id, options[0].id)
    state = openNextEvent(state)
    if (!state.pending && state.character.alive) {
      state = openNextEvent(advanceToNextEvent(state, undefined, MAX_AGE))
    }
  }
  return state
}

test('thirty survival lives spread across old age instead of all dying at seventy', () => {
  const lives = Array.from({ length: 30 }, (_, index) => playLife(1000 + index))
  const ages = lives.map(state => state.character.age)

  assert.ok(lives.every(state => state.character.alive === false), 'all thirty lives must end')
  assert.ok(ages.every(age => age <= MAX_AGE), `ages exceeded cap: ${ages.join(',')}`)

  const lateAges = ages.filter(age => age >= 60)
  assert.ok(new Set(lateAges).size >= 6, `only ${new Set(lateAges).size} distinct old-age endings`)
  const seventy = ages.filter(age => age === 70).length
  assert.ok(seventy / ages.length <= 0.25, `${seventy} of ${ages.length} died at exactly seventy`)
  assert.ok(ages.some(age => age > 70), 'some lives should reach past seventy')
  assert.ok(ages.some(age => age < 70), 'some frail lives should end in their sixties')
})

