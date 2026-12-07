import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, currentEvent } from '../game/engine.js'
import { matches, validateEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { lifeEnding } from '../game/ending.js'
import { setAge } from '../game/model.js'

const ids = ['life-boundary-dispute', 'life-temple-fair', 'life-wedding-feast', 'life-boundary-harvest', 'life-temple-porridge']

test('three side scenes are registered, sourced and playable for farmer and potter', () => {
  for (const id of ids) {
    const event = getEvent(id)
    assert.ok(event, `${id} registered`)
    assert.deepEqual(validateEvent(event), [], id)
    assert.equal(event.basis, 'inference', id)
    assert.ok(event.source?.title && event.source?.quote, `${id} source`)
    assert.ok(event.historyNote && event.historyNote.length > 30, `${id} historyNote`)
    for (const role of ['farmer', 'potter']) {
      const state = setAge(createGame({ seed: 21, year: 780, roleId: role }), 24)
      state.household.resources.food = 5
      state.household.resources.money = 5
      state.world.flags.married = true
      state.world.flags['drought-790'] = true
      state.world.flags['temple-fair-went'] = true
      state.world.flags['boundary-surveyed'] = true
      const view = currentEvent({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
      const length = [...view.text].length
      assert.ok(length >= 90 && length <= 150, `${id}/${role} text ${length}`)
      assert.ok(!view.text.includes('/'), `${id}/${role}`)
      assert.equal(view.options.length, 3, `${id}/${role}`)
      for (const option of view.options) {
        assert.ok(Number.isInteger(option.days) && option.days <= 60, `${id}/${option.id} days`)
        assert.ok(option.title && option.outcome, `${id}/${option.id}`)
        assert.ok(Array.isArray(option.effects) && option.effects.length, `${id}/${option.id} effects`)
      }
    }
  }
})

test('田界只对自田户开放；寺院空手去不扣粮；婚宴只开一次', () => {
  const farmer = setAge(createGame({ seed: 22, year: 780, roleId: 'farmer' }), 30)
  assert.equal(matches(getEvent('life-boundary-dispute').requires, farmer), true)
  const potter = setAge(createGame({ seed: 23, year: 780, roleId: 'potter' }), 30)
  assert.equal(matches(getEvent('life-boundary-dispute').requires, potter), false)
  farmer.world.flags['sold-field'] = true
  assert.equal(matches(getEvent('life-boundary-dispute').requires, farmer), false)

  const temple = setAge(createGame({ seed: 24, year: 780, roleId: 'farmer' }), 30)
  temple.household.resources.food = 0
  const view = currentEvent({ ...temple, pending: { eventId: 'life-temple-fair', openedDay: temple.clock.day } })
  const attend = view.options.find(option => option.id === 'attend')
  assert.ok(attend, 'empty-handed attendance must remain available')
  assert.equal(attend.effects.some(effect => effect.type === 'resource' && effect.key === 'food'), false)

  const followUp = getEvent('life-boundary-harvest')
  assert.equal(matches(followUp.requires, setAge(createGame({ seed: 28, year: 780, roleId: 'farmer' }), 30)), false)
  const afterDispute = setAge(createGame({ seed: 28, year: 780, roleId: 'farmer' }), 30)
  afterDispute.world.flags['boundary-yielded'] = true
  assert.equal(matches(followUp.requires, afterDispute), true)

  const porridge = getEvent('life-temple-porridge')
  const drought = setAge(createGame({ seed: 29, year: 790, roleId: 'farmer' }), 30)
  drought.world.flags['drought-790'] = true
  assert.equal(matches(porridge.requires, drought), false)
  drought.world.flags['temple-fair-attended'] = true
  assert.equal(matches(porridge.requires, drought), true)

  const wedding = getEvent('life-wedding-feast')
  assert.equal(wedding.maxPerLife, 1)
  assert.equal(matches(wedding.requires, setAge(createGame({ seed: 25, year: 780, roleId: 'farmer' }), 22)), false)
  const married = setAge(createGame({ seed: 25, year: 780, roleId: 'farmer' }), 22)
  married.world.flags.married = true
  assert.equal(matches(wedding.requires, married), true)
})

test('成亲会排一场婚宴，且侧线选择在终卷有回响', () => {
  const state = setAge(createGame({ seed: 26, year: 760, roleId: 'farmer' }), 20)
  state.world.flags.married = false
  const pending = { ...state, pending: { eventId: 'common-marriage', openedDay: state.clock.day } }
  const married = choose(pending, 'common-marriage', 'marry-free')
  assert.ok(married.scheduled.some(item => item.eventId === 'life-wedding-feast'))

  const cases = [
    ['boundary-surveyed', '量过田界'], ['boundary-yielded', '让了一步'], ['boundary-filed', '递过状'],
    ['temple-fair-went', '随喜过半升米'], ['temple-fair-attended', '空手去帮过忙'], ['temple-fair-skipped', '没有去'],
    ['wedding-full', '两桌酒'], ['wedding-simple', '两坛薄酒'], ['wedding-gift-kept', '礼钱留给'],
    ['boundary-made-up', '收下了'], ['boundary-returned', '送回去'], ['boundary-cold', '没有再说一句话'],
    ['temple-relief-taken', '领过一碗'], ['temple-relief-helped', '换回一碗稠的'], ['temple-relief-skipped', '没有停'],
  ]
  for (const [flag, phrase] of cases) {
    const dead = setAge(createGame({ seed: 27, year: 800, roleId: 'farmer' }), 70)
    dead.world.flags[flag] = true
    dead.character.alive = false
    dead.character.death = { reason: 'age', year: 800, age: 70, place: dead.world.place, season: 'spring' }
    const ending = lifeEnding(dead)
    assert.ok(ending.facts.some(([, text]) => typeof text === 'string' && text.includes(phrase)), flag)
  }
})
