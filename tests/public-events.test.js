import test from 'node:test'
import assert from 'node:assert/strict'
import { advance, createGame, eligibleEvents } from '../game/engine.js'
import { setAge } from '../game/model.js'

test('the 755 war applies once to the right region and seeds a personal event', () => {
  const state = setAge(createGame({ seed: 41, year: 755, place: '关中', roleId: 'farmer' }), 20)
  const first = advance(state, 1)
  assert.deepEqual(first.world.public.map(item => item.id), ['an-shi-755'])
  assert.equal(first.world.flags['war-an-shi'], true)
  assert.equal(first.household.resources.food, state.household.resources.food - 1)
  assert.equal(first.household.resources.money, state.household.resources.money - 1)
  const second = advance(first, 1)
  assert.equal(second.world.public.length, 1)
  assert.ok(eligibleEvents(second).some(item => item.event.id === 'common-war-shortage'))
})

test('a place outside the public event region is not charged its local effect', () => {
  const state = setAge(createGame({ seed: 42, year: 755, place: '江南', roleId: 'farmer' }), 20)
  const next = advance(state, 1)
  assert.equal(next.world.public.length, 0)
  const jumped = advance(state, 360)
  assert.equal(jumped.world.public.length, 0)
  assert.equal(next.world.flags['war-an-shi'], undefined)
})

test('later policy and war events apply on year jumps, only once, and personal follow-ups expire after their historical window', () => {
  const state = setAge(createGame({ seed: 43, year: 755, place: '关中', roleId: 'farmer' }), 20)
  const at780 = advance(state, 25 * 360)
  assert.ok(at780.world.public.some(item => item.id === 'two-tax-780'))
  assert.equal(at780.world.flags['two-tax'], true)
  assert.ok(eligibleEvents(at780).some(item => item.event.id === 'common-tax-register'))

  const at783 = advance(at780, 3 * 360)
  assert.ok(at783.world.public.some(item => item.id === 'jingyuan-783'))
  assert.equal(at783.world.flags.jingyuan, true)
  assert.ok(eligibleEvents(at783).some(item => item.event.id === 'common-jingyuan'))

  const later = advance(at783, 2 * 360)
  const ids = later.world.public.map(item => item.id)
  assert.ok(ids.includes('an-shi-755'))
  assert.ok(ids.includes('two-tax-780'))
  assert.ok(ids.includes('jingyuan-783'))
  assert.equal(eligibleEvents(later).some(item => item.event.id === 'common-tax-register'), false)
  assert.equal(eligibleEvents(later).some(item => item.event.id === 'common-jingyuan'), false)
  const again = advance(later, 1)
  assert.equal(again.world.public.length, ids.length)
})

test('the 790 drought affects farmer and potter differently and opens relief', () => {
  const farmer = setAge(createGame({ seed: 44, year: 755, place: '关中', roleId: 'farmer' }), 20)
  const potter = setAge(createGame({ seed: 44, year: 755, place: '关中', roleId: 'potter' }), 20)
  const farmerLater = advance(farmer, 35 * 360)
  const potterLater = advance(potter, 35 * 360)
  assert.ok(farmerLater.world.public.some(item => item.id === 'drought-790'))
  assert.equal(farmerLater.objects.field.condition, 'drought')
  assert.equal(potterLater.objects.field?.condition, 'in-hand')
  assert.equal(potterLater.household.resources.money, 0)
  assert.ok(eligibleEvents(farmerLater).some(item => item.event.id === 'common-drought-relief'))
})

test('locust and flood add disaster and relief layers within their historical years', () => {
  const locust = setAge(createGame({ seed: 45, year: 755, place: '关中', roleId: 'farmer' }), 20)
  const locustLater = advance(locust, 29 * 360)
  assert.ok(locustLater.world.public.some(item => item.id === 'locust-784'))
  assert.ok(eligibleEvents(locustLater).some(item => item.event.id === 'common-locust-relief'))
  const locustExpired = advance(locustLater, 3 * 360)
  assert.equal(eligibleEvents(locustExpired).some(item => item.event.id === 'common-locust-relief'), false)
  const flood = setAge(createGame({ seed: 45, year: 755, place: '江南', roleId: 'farmer' }), 20)
  const floodLater = advance(flood, 38 * 360)
  const ids = floodLater.world.public.map(item => item.id)
  assert.ok(ids.includes('flood-792'))
  assert.ok(ids.includes('relief-792'))
  assert.ok(eligibleEvents(floodLater).some(item => item.event.id === 'common-flood-relief'))
  assert.ok(eligibleEvents(floodLater).some(item => item.event.id === 'common-relief-register'))
})
