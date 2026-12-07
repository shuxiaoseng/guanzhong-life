import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, currentEvent } from '../game/engine.js'
import { availableOptions, matches, resolveEvent, validateEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { setAge } from '../game/model.js'

const ids = ['life-epidemic', 'life-night-theft', 'life-corvee']

test('three hardship scenes are registered, sourced and role-aware', () => {
  for (const id of ids) {
    const event = getEvent(id)
    assert.ok(event, `${id} registered`)
    assert.deepEqual(validateEvent(event), [], id)
    assert.equal(event.basis, 'inference', id)
    assert.ok(event.source?.title && event.source?.quote, `${id} source`)
    assert.ok(event.historyNote && event.historyNote.length > 30, `${id} historyNote`)
    assert.ok(event.chancePerLife > 0 && event.chancePerLife < 1, `${id} chance`)
    for (const role of ['farmer', 'potter']) {
      const state = setAge(createGame({ seed: 5, year: 780, roleId: role }), 40)
      state.household.resources.food = 5
      state.household.resources.money = 5
      const view = currentEvent({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
      const length = [...view.text].length
      assert.ok(length >= 90 && length <= 150, `${id}/${role} text ${length}`)
      assert.ok(!view.text.includes('/'), `${id}/${role} slash`)
      assert.ok(view.options.length >= 2 && view.options.length <= 3, `${id}/${role} options`)
      for (const option of view.options) {
        assert.ok(Number.isInteger(option.days) && option.days <= 60, `${id}/${option.id} days`)
        assert.ok(option.title && option.outcome, `${id}/${option.id}`)
        assert.ok(Array.isArray(option.effects) && option.effects.length, `${id}/${option.id} effects`)
      }
    }
  }
})

test('差役按农户/陶工写不同的忙季，不写错行', () => {
  const corvee = getEvent('life-corvee')
  const farmer = resolveEvent(corvee, setAge(createGame({ seed: 6, year: 780, roleId: 'farmer' }), 40)).text
  const potter = resolveEvent(corvee, setAge(createGame({ seed: 6, year: 780, roleId: 'potter' }), 40)).text
  assert.match(farmer, /粟/)
  assert.doesNotMatch(farmer, /装窑/)
  assert.match(potter, /装窑/)
  assert.doesNotMatch(potter, /收粟/)
})

test('横祸的准入：疫病可落到独居者，夜盗要有粮，差役限丁年', () => {
  const solitary = setAge(createGame({ seed: 7, year: 780, roleId: 'farmer' }), 30)
  solitary.household.children = []
  solitary.household.partnerId = null
  assert.equal(matches(getEvent('life-epidemic').requires, solitary), true)

  const hungry = setAge(createGame({ seed: 8, year: 780, roleId: 'farmer' }), 30)
  hungry.household.resources.food = 0
  assert.equal(matches(getEvent('life-night-theft').requires, hungry), false)
  hungry.household.resources.food = 2
  assert.equal(matches(getEvent('life-night-theft').requires, hungry), true)

  assert.equal(matches(getEvent('life-corvee').requires, setAge(createGame({ seed: 9, year: 780, roleId: 'farmer' }), 20)), false)
  assert.equal(matches(getEvent('life-corvee').requires, setAge(createGame({ seed: 9, year: 780, roleId: 'farmer' }), 30)), true)
  assert.ok(availableOptions(getEvent('life-corvee'), setAge(createGame({ seed: 9, year: 780, roleId: 'farmer' }), 30)).length >= 1)
})

test('雇役价钱随家计浮动', () => {
  const rich = setAge(createGame({ seed: 11, year: 780, roleId: 'potter' }), 40)
  rich.household.resources.money = 9
  const richView = currentEvent({ ...rich, pending: { eventId: 'life-corvee', openedDay: rich.clock.day } })
  const richHire = richView.options.find(option => option.id === 'hire')
  assert.equal(richHire.effects.find(effect => effect.type === 'resource').delta, -4)

  const poor = setAge(createGame({ seed: 12, year: 780, roleId: 'farmer' }), 40)
  poor.household.resources.money = 3
  const poorView = currentEvent({ ...poor, pending: { eventId: 'life-corvee', openedDay: poor.clock.day } })
  assert.equal(poorView.options.find(option => option.id === 'hire').effects.find(effect => effect.type === 'resource').delta, -3)

})

test('横祸选择在终卷留下回响', () => {
  const cases = [
    ['epidemic-nursed', '疫病那年'],
    ['epidemic-shared', '分了一半'],
    ['epidemic-shut', '闭门不出'],
    ['thief-chased', '提棍追出去'],
    ['thief-reported', '报过官'],
    ['thief-let-go', '装作没看见'],
    ['corvee-served', '应役去了二十日'],
    ['corvee-hired', '雇人代了役'],
    ['corvee-evaded', '托病躲过一回'],
  ]
  for (const [flag, phrase] of cases) {
    const state = setAge(createGame({ seed: 10, year: 800, roleId: 'farmer' }), 70)
    state.world.flags[flag] = true
    state.character.alive = false
    state.character.death = { reason: 'age', year: 800, age: 70, place: state.world.place, season: 'spring' }
    const ending = lifeEnding(state)
    assert.ok(ending.facts.some(([, text]) => typeof text === 'string' && text.includes(phrase)), flag)
  }
})
