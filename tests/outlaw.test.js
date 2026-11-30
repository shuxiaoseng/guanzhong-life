import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, checkDeath, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { setAge } from '../game/model.js'
import { lifeEnding } from '../game/ending.js'

const adult = (seed = 71) => setAge(createGame({ seed, year: 755, roleId: 'farmer' }), 20)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

test('a framed commoner can be jailed without damaging any official property', () => {
  let state = adult(79)
  state = step(state, 'common-false-accusation', 'resist')
  assert.equal(state.character.custody, 'prison')
  assert.equal(state.world.flags.framed, true)
  assert.deepEqual(state.character.record, [])
  assert.equal(state.character.health, 68)
})

test('the market errand is an opt-in entry to the official-property case', () => {
  let state = adult(69)
  state.world.location = 'market'
  assert.ok(availableOptions(getEvent('common-market-day'), state).some(option => option.id === 'county-errand'))
  state = step(state, 'common-market-day', 'county-errand')
  assert.ok(state.scheduled.some(item => item.eventId === 'common-official-property'))
  state = advance(state, 1)
  state = openNextEvent(state)
  assert.equal(state.pending.eventId, 'common-official-property')

  let watched = adult(68)
  watched.world.location = 'market'
  assert.ok(availableOptions(getEvent('common-market-day'), watched).some(option => option.id === 'watch-goods'))
  watched = step(watched, 'common-market-day', 'watch-goods')
  assert.ok(watched.scheduled.some(item => item.eventId === 'common-false-accusation'))
  watched = advance(watched, 1)
  watched = openNextEvent(watched)
  assert.equal(watched.pending.eventId, 'common-false-accusation')
})

test('the official-property case is available to a free adult in Guanzhong', () => {
  const state = adult(70)
  state.world.location = 'market'
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'common-official-property'))
})

test('paying for the official property ends the case without custody', () => {
  let state = adult(71)
  assert.equal(state.household.resources.money, 4)
  state = step(state, 'common-official-property', 'pay')
  assert.equal(state.character.custody, 'free')
  assert.deepEqual(state.character.record, [])
  assert.equal(state.world.flags['official-case'], true)
  assert.equal(state.world.flags['official-property-settled'], true)
  assert.equal(state.household.resources.money, 1)
})

test('the wrongful case can run from arrest to prison, confession and release', () => {
  let state = adult(72)
  state = step(state, 'common-official-property', 'arrest')
  assert.equal(state.character.custody, 'prison')
  assert.equal(state.character.custodyPlace, '县狱')
  assert.equal(state.world.flags['official-case'], true)
  assert.deepEqual(eligibleEvents(state).map(item => item.event.id), ['prison-arrival'])

  state = step(state, 'prison-arrival', 'endure')
  assert.ok(state.scheduled.some(item => item.eventId === 'prison-interrogation'))
  state = step(state, 'prison-interrogation', 'confess')
  assert.deepEqual(state.character.record, ['wrongful-conviction'])
  assert.ok(state.character.traits.includes('harbored-grievance'))
  assert.ok(state.scheduled.some(item => item.eventId === 'prison-release'))

  state = step(state, 'prison-release', 'out')
  assert.equal(state.character.custody, 'free')
  assert.equal(state.character.custodyPlace, null)
  assert.deepEqual(state.character.record, ['wrongful-conviction'])
  assert.ok(state.scheduled.some(item => item.eventId === 'after-prison'))
})

test('an innocent prisoner can endure the limit and leave without a record', () => {
  let state = adult(73)
  state = step(state, 'common-official-property', 'arrest')
  state = step(state, 'prison-arrival', 'endure')
  state = step(state, 'prison-interrogation', 'endure')
  assert.deepEqual(state.character.record, [])
  assert.equal(state.character.custody, 'prison')

  state = step(state, 'prison-release', 'out')
  assert.equal(state.character.custody, 'free')
  assert.deepEqual(state.character.record, [])

  const options = availableOptions(getEvent('after-prison'), state).map(option => option.id)
  assert.ok(options.includes('home-clean'))
  assert.ok(!options.includes('home-stained'))
  assert.ok(options.includes('join'))

  state = step(state, 'after-prison', 'home-clean')
  assert.equal(state.world.flags['returned-home'], true)
})

test('fleeing creates an escape state and can end in surrender', () => {
  let state = adult(74)
  state = step(state, 'common-official-property', 'flee')
  assert.equal(state.character.custody, 'escape')
  assert.equal(state.character.wanted, 1)
  assert.deepEqual(eligibleEvents(state).map(item => item.event.id), ['outlaw-road'])

  state = step(state, 'outlaw-road', 'surrender')
  assert.equal(state.character.custody, 'free')
  assert.equal(state.character.wanted, 0)
  assert.deepEqual(state.character.record, ['escape'])
  assert.equal(state.world.flags.released, true)

  const options = availableOptions(getEvent('after-prison'), state).map(option => option.id)
  assert.ok(options.includes('home-stained'))
  assert.ok(!options.includes('home-clean'))
})

test('the grievance trait can substitute for force when joining the bandits', () => {
  const state = adult(80)
  state.character.custody = 'bandit'
  state.character.traits = ['harbored-grievance']
  const options = availableOptions(getEvent('bandit-initiation'), state).map(option => option.id)
  assert.ok(options.includes('prove'))
})

test('the hearing offers compensation, witnesses and the road to prison', () => {
  let state = adult(75)
  state = step(state, 'common-official-property', 'plead')
  assert.ok(state.scheduled.some(item => item.eventId === 'common-magistrate-hearing'))

  let options = availableOptions(getEvent('common-magistrate-hearing'), state).map(option => option.id)
  assert.ok(options.includes('pay'))
  assert.ok(options.includes('argue'))
  assert.ok(!options.includes('witness'))

  state.character.stats.ties = 60
  options = availableOptions(getEvent('common-magistrate-hearing'), state).map(option => option.id)
  assert.ok(options.includes('witness'))

  state = step(state, 'common-magistrate-hearing', 'argue')
  assert.equal(state.character.custody, 'prison')
  assert.equal(state.world.flags['wrongful-case'], true)
})

test('the wronged can go from release to the bandit camp and be amnestied', () => {
  let state = adult(76)
  state = step(state, 'common-official-property', 'arrest')
  state = step(state, 'prison-arrival', 'endure')
  state = step(state, 'prison-interrogation', 'confess')
  state = step(state, 'prison-release', 'out')

  state = step(state, 'after-prison', 'join')
  assert.equal(state.character.custody, 'bandit')
  assert.equal(state.character.wanted, 1)
  assert.ok(state.character.record.includes('banditry'))

  state = step(state, 'bandit-initiation', 'join')
  assert.equal(state.character.wanted, 2)
  assert.equal(state.world.flags.joined, true)

  state = step(state, 'bandit-raid', 'grain')
  assert.equal(state.character.wanted, 3)
  assert.ok(state.scheduled.some(item => item.eventId === 'bandit-heat'))

  state = step(state, 'bandit-heat', 'amnesty')
  assert.equal(state.character.custody, 'free')
  assert.equal(state.character.wanted, 0)
  assert.equal(state.world.flags.amnestied, true)
  assert.deepEqual(state.character.record, ['wrongful-conviction', 'banditry'])

  state = step(state, 'after-bandit', 'home')
  assert.equal(state.world.flags['returned-home'], true)
})

test('a wronged but free life still records the case in the ending', () => {
  const state = adult(78)
  state.character.record = ['wrongful-conviction']
  state.character.health = 0
  const dead = checkDeath(state)
  const ending = lifeEnding(dead)
  assert.equal(ending.title, '伤病没有再起来')
  assert.equal(ending.facts.find(([key]) => key === '案底')[1], '冤狱')
  assert.ok(ending.facts.find(([key]) => key === '传下')[1].includes('案底'))
})

test('a bandit death records the camp, wanted level and both case entries', () => {
  const state = adult(77)
  state.character.custody = 'bandit'
  state.character.custodyPlace = '山寨'
  state.character.wanted = 3
  state.character.record = ['wrongful-conviction', 'banditry']
  state.character.health = 0

  const dead = checkDeath(state)
  const ending = lifeEnding(dead)
  assert.equal(ending.title, '亡命途中')
  assert.equal(ending.facts.find(([key]) => key === '境况')[1], '亡命 · 山寨')
  assert.equal(ending.facts.find(([key]) => key === '通缉')[1], '3 级')
  assert.equal(ending.facts.find(([key]) => key === '案底')[1], '冤狱、盗案')
  assert.ok(ending.facts.find(([key]) => key === '传下')[1].includes('山寨'))
})
