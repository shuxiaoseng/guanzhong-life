import assert from 'node:assert/strict'
import test from 'node:test'
import { advance, advanceUntilEvent, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { deserializeState, setAge } from '../game/model.js'

const ids = state => eligibleEvents(state).map(entry => entry.event.id)
const pick = (state, option) => choose(state, state.pending.eventId, option)

test('the local lean year reaches infant care and both mutually exclusive outcomes in normal play', () => {
  const results = new Set()
  for (let seed = 1; seed <= 32; seed++) {
    let s = openNextEvent(createGame({ year: 789, seed, roleId: seed % 2 ? 'farmer' : 'potter' }))
    s = advanceUntilEvent(pick(s, 'aunt'), undefined, 360)
    assert.equal(s.pending.eventId, 'infant-dry-spring')
    s = openNextEvent(pick(s, 'help'))
    results.add(s.pending.eventId)
    const lingering = s.pending.eventId === 'infant-lingering'
    s = pick(s, lingering ? 'notice' : 'play')
    s = deserializeState(JSON.stringify(s))
    assert.equal(ids(s).some(id => ['infant-lingering','infant-recovered'].includes(id)), false)
    assert.equal(ids(setAge(s, 5)).includes('child-long-walk'), lingering)
    s = openNextEvent(advance(s, 180))
    while (s.pending.eventId !== 'infant-grain-return') s = openNextEvent(pick(s, getEvent(s.pending.eventId).options[0].id))
    assert.equal(pick(s, 'work').obligations['infant-grain'].status, 'settled')
  }
  assert.deepEqual([...results].sort(), ['infant-lingering', 'infant-recovered'])
})

test('infant shortage requires local current exposure, limited stores and an appropriate age', () => {
  for (const [year, place, age, food] of [[790,'河西',1,2],[791,'关中',1,2],[790,'关中',3,2],[790,'关中',1,5]]) {
    const s = setAge(createGame({ year, place }), age)
    s.world.flags['drought-790'] = true
    s.household.resources.food = food
    assert.ok(!ids(s).includes('infant-dry-spring'))
  }
})

test('both families can develop multiple interests and use them again after loading and growing up', () => {
  for (const roleId of ['farmer','potter']) {
    let s = setAge(createGame({ roleId }), 3)
    const option = roleId === 'farmer' ? 'water' : 'mud'
    s = pick(openNextEvent(s), option)
    s = pick(openNextEvent(setAge(s, 5)), 'count')
    assert.equal(s.character.interests.length, 2)
    s = openNextEvent(setAge(deserializeState(JSON.stringify(s)), 6))
    assert.equal(s.pending.eventId, 'child-try-again')
    assert.ok(availableOptions(getEvent(s.pending.eventId), s).some(o => o.id === 'tally'))
    const grown = setAge(s, 20)
    const [event, choice] = roleId === 'farmer' ? ['farmer-irrigation','survey'] : ['potter-order','check-base']
    assert.ok(availableOptions(getEvent(event), grown).some(o => o.id === choice))
    delete grown.character.interests
    delete grown.character.conditions
    const old = deserializeState(JSON.stringify(grown))
    assert.deepEqual(old.character.conditions, [])
    assert.ok(!availableOptions(getEvent(event), old).some(o => o.id === choice))
  }
})
