import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, checkDeath, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions, matches } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { MAX_AGE, setAge } from '../game/model.js'
import { lifeEnding } from '../game/ending.js'

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const pick = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

test('a farmer can learn, sow, tend, water, harvest and store one season', () => {
  let state = setAge(createGame({ seed: 11, year: 755, roleId: 'farmer' }), 10)
  state = pick(state, 'farmer-youth-follow', 'seed')
  assert.equal(state.character.skills.farm, 1)
  assert.ok(matches({ minSkill: { farm: 1 } }, state))

  state = setAge(state, 20)
  state = pick(state, 'farmer-sow', 'millet')
  assert.equal(state.world.flags['field-sown'], true)
  assert.equal(state.household.resources.seed, 2)
  assert.ok(state.scheduled.some(item => item.eventId === 'farmer-irrigation'))

  state = pick(state, 'farmer-tend', 'weed')
  assert.equal(state.world.flags['field-tended'], true)

  state = pick(state, 'farmer-irrigation', 'open')
  assert.equal(state.world.flags['field-watered'], true)
  assert.ok(state.scheduled.some(item => item.eventId === 'farmer-harvest'))

  state = pick(state, 'farmer-harvest', 'store-good')
  assert.equal(state.world.flags.harvested, true)
  assert.equal(state.world.flags['field-watered'], false)
  assert.equal(state.world.flags['field-sown'], false)

  state = pick(state, 'farmer-storage', 'store')
  assert.equal(state.world.flags['stored-grain'], true)
})

test('a farmer can recover seed from food when the seed bag is empty', () => {
  const state = setAge(createGame({ seed: 12, year: 755, roleId: 'farmer' }), 20)
  state.household.resources.seed = 0
  state.household.resources.food = 3
  const event = getEvent('farmer-seed-select')
  assert.ok(availableOptions(event, state).some(option => option.id === 'from-food'))
  const recovered = pick(state, 'farmer-seed-select', 'from-food')
  assert.equal(recovered.household.resources.seed, 2)
  assert.equal(recovered.household.resources.food, 1)

  const empty = setAge(createGame({ seed: 13, year: 755, roleId: 'farmer' }), 20)
  empty.household.resources.seed = 0
  empty.household.resources.food = 0
  assert.ok(availableOptions(getEvent('farmer-seed-select'), empty).some(option => option.id === 'borrow-seed'))
  const borrowed = pick(empty, 'farmer-seed-select', 'borrow-seed')
  assert.equal(borrowed.household.resources.seed, 1)
  assert.equal(borrowed.obligations['seed-loan'].status, 'open')
})

test('rest recovers health when the body is worn down', () => {
  const state = setAge(createGame({ seed: 15, year: 755, roleId: 'farmer' }), 20)
  state.character.health = 40
  const rested = pick(state, 'common-rest', 'rest')
  assert.equal(rested.character.health, 45)
})

test('owning an ox changes the sowing choices', () => {
  const state = setAge(createGame({ seed: 14, year: 755, roleId: 'farmer' }), 20)
  state.objects.ox = { id: 'ox', kind: 'ox', condition: 'bought', tags: ['farm'] }
  assert.ok(availableOptions(getEvent('farmer-sow'), state).some(option => option.id === 'ox-plough'))
  const sown = pick(state, 'farmer-sow', 'ox-plough')
  assert.equal(sown.world.flags['field-tended'], true)
  assert.equal(sown.household.resources.seed, 2)
  assert.ok(sown.scheduled.some(item => item.eventId === 'farmer-irrigation'))
})

test('a potter can wedge, form, fire and deliver one batch', () => {
  let state = setAge(createGame({ seed: 21, year: 755, roleId: 'potter' }), 10)
  state = pick(state, 'potter-youth-clay', 'wheel')
  assert.equal(state.character.skills.kiln, 1)

  state = setAge(state, 20)
  state = pick(state, 'potter-wedge', 'fine')
  assert.equal(state.world.flags['clay-ready'], true)
  assert.equal(state.world.flags['fine-clay'], true)

  state = pick(state, 'potter-form', 'bowls')
  assert.equal(state.world.flags.greenware, true)
  assert.equal(state.world.flags['clay-ready'], false)
  assert.ok(state.scheduled.some(item => item.eventId === 'potter-firing'))

  state = pick(state, 'potter-firing', 'fire')
  assert.equal(state.world.flags['potter-fired'], true)
  assert.equal(state.world.flags.greenware, false)
  assert.ok(state.scheduled.some(item => item.eventId === 'potter-order'))

  state.world.flags['own-kiln'] = true
  assert.ok(availableOptions(getEvent('potter-order'), state).some(option => option.id === 'sell-kiln'))
  state = pick(state, 'potter-order', 'sell')
  assert.equal(state.objects.kiln.condition, 'fired')
})

test('season and prerequisite gates keep the profession loops ordered', () => {
  const winter = setAge(createGame({ seed: 31, year: 755, roleId: 'farmer' }), 20)
  winter.world.season = 'winter'
  assert.ok(!eligibleEvents(winter).some(item => item.event.id === 'farmer-sow'))

  const noGreenware = setAge(createGame({ seed: 32, year: 755, roleId: 'potter' }), 20)
  assert.ok(!eligibleEvents(noGreenware).some(item => item.event.id === 'potter-firing'))

  const noClay = setAge(createGame({ seed: 33, year: 755, roleId: 'potter' }), 20)
  assert.ok(!eligibleEvents(noClay).some(item => item.event.id === 'potter-form'))
})

test('farmer and potter endings record the trade each left behind', () => {
  let farmer = setAge(createGame({ seed: 41, year: 755, roleId: 'farmer' }), 65)
  farmer = pick(farmer, 'farmer-elder-handover', 'teach')
  assert.equal(farmer.world.flags['farmer-master'], true)
  farmer.character.health = 0
  const deadFarmer = checkDeath(farmer)
  assert.equal(deadFarmer.character.alive, false)
  const farmerEnding = lifeEnding(deadFarmer)
  assert.ok(farmerEnding.facts.find(([key]) => key === '传下')[1].includes('辨种'))

  let potter = setAge(createGame({ seed: 42, year: 755, roleId: 'potter' }), 65)
  potter.world.flags.apprentice = true
  potter = pick(potter, 'potter-elder-legacy', 'teach')
  assert.equal(potter.world.flags['potter-master'], true)
  potter.character.health = 0
  const deadPotter = checkDeath(potter)
  const potterEnding = lifeEnding(deadPotter)
  assert.ok(potterEnding.facts.find(([key]) => key === '传下')[1].includes('火候'))
})

test('both starting trades can live to old age without a dead end', () => {
  const play = (roleId, seed) => {
    let state = createGame({ seed, year: 755, roleId })
    let guard = 0
    while (state.character.alive && state.character.age < MAX_AGE && guard < 30000) {
      state = openNextEvent(state)
      if (state.pending) {
        const event = getEvent(state.pending.eventId)
        const options = availableOptions(event, state)
        assert.ok(options.length, `no available option for ${event.id}`)
        state = choose(state, event.id, options[0].id)
      } else {
        state = advance(state, 30)
      }
      guard += 1
    }
    return state
  }

  for (const [roleId, seed] of [['farmer', 1], ['potter', 2]]) {
    const state = play(roleId, seed)
    assert.ok(state.character.age >= 60 && state.character.age <= MAX_AGE, roleId)
    assert.equal(state.character.alive, false, roleId)
    assert.equal(state.character.death.reason, 'age', roleId)
    assert.equal(lifeEnding(state).title, '寿终', roleId)
  }
})
