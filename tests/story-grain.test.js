import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame } from '../game/engine.js'
import { availableOptions, resolveEvent, textFor } from '../game/events.js'
import { setAge } from '../game/model.js'
import { grainStory } from '../game/content/story/grain.js'

// 测试直接 import grainStory，并把它作为显式内容传给 engine；
// 不依赖 story/index.js 的注册顺序，也不靠事件池抽选。
const byId = new Map(grainStory.map(event => [event.id, event]))
const content = { events: grainStory, getEvent: id => byId.get(id) }

const fresh = (seed = 601) => {
  const state = createGame({ seed, year: 739, roleId: 'farmer' })
  return {
    ...state,
    story: { line: 'grain', scene: 'story-grain-child', seeds: ['grain'], history: [], done: false },
  }
}

const withPending = (state, id) => ({
  ...state,
  pending: { eventId: id, openedDay: state.clock.day },
})

const step = (state, id, optionId) => {
  const next = choose(withPending(state, id), id, optionId, content)
  assert.ok(next, `choose ${id}/${optionId} should resolve`)
  return next
}

const at = (state, age, id, optionId) => step(setAge(state, age), id, optionId)

const optionsAt = (state, id) => availableOptions(byId.get(id), state).map(option => option.id)

const keepPath = () => {
  let state = at(fresh(611), 6, 'story-grain-child', 'pick-seed')
  state = at(state, 13, 'story-grain-teen', 'keep')
  state = at(state, 17, 'story-grain-keep', 'plant')
  state = at(state, 18, 'story-grain-market', 'store')
  return state
}

const sellPath = () => {
  let state = at(fresh(612), 6, 'story-grain-child', 'pick-seed')
  state = at(state, 13, 'story-grain-teen', 'sell')
  state = at(state, 17, 'story-grain-sold', 'borrow')
  state = at(state, 18, 'story-grain-market', 'market')
  return state
}

const lendPath = () => {
  let state = at(fresh(613), 8, 'story-grain-child', 'ask-door')
  state = at(state, 13, 'story-grain-teen', 'lend')
  state = at(state, 17, 'story-grain-lent', 'accept')
  state = at(state, 18, 'story-grain-market', 'cart')
  return state
}

test('grain story is a complete, self-contained chain of acts', () => {
  assert.ok(Array.isArray(grainStory))
  assert.equal(grainStory[0].id, 'story-grain-child')
  assert.equal(grainStory.at(-1).id, 'story-grain-old')

  const ids = grainStory.map(event => event.id)
  assert.equal(new Set(ids).size, ids.length, 'event ids are unique')
  assert.ok(ids.every(id => id.startsWith('story-grain-')), 'all ids stay in the grain namespace')

  for (const event of grainStory) {
    assert.equal(event.story, true, `${event.id} is a story event`)
    assert.equal(event.line, 'grain', `${event.id} belongs to the grain line`)
    assert.deepEqual(event.roles, ['farmer'], `${event.id} is a farmer line`)
    assert.ok(['fiction', 'inference'].includes(event.basis), `${event.id} needs a fictional/inferred basis`)
    assert.ok(event.historyNote && event.historyNote.length >= 10, `${event.id} needs a history note`)
    const length = [...textFor(event, fresh())].length
    assert.ok(length >= 100 && length <= 180, `${event.id} text is ${length} chars, expected 100-180`)
    assert.ok(event.options.length >= 2 && event.options.length <= 3, `${event.id} needs 2-3 options`)

    const optionIds = new Set()
    for (const option of event.options) {
      assert.ok(option.id && !optionIds.has(option.id), `${event.id} option ids are unique`)
      optionIds.add(option.id)
      assert.ok(option.title, `${event.id}/${option.id} needs a title`)
      assert.ok(option.outcome, `${event.id}/${option.id} needs an outcome`)
      assert.ok('next' in option, `${event.id}/${option.id} must declare next explicitly`)
      if (option.next != null) assert.ok(byId.has(option.next), `${event.id}/${option.id} -> missing ${option.next}`)
    }
  }

  const terminals = grainStory.filter(event => event.options.some(option => option.next === null))
  assert.deepEqual(terminals.map(event => event.id), ['story-grain-old'], 'only the old scene ends the line')
  assert.ok(grainStory.at(-1).options.every(option => option.next === null), 'every old option ends the line')
  for (const event of grainStory.slice(0, -1)) {
    assert.ok(event.options.every(option => option.next != null), `${event.id} must lead somewhere`)
  }
})

test('the four age bands and branch scenes line up with young/middle/old stages', () => {
  const bands = {
    'story-grain-child': [5, 9],
    'story-grain-teen': [12, 15],
    'story-grain-keep': [16, 19],
    'story-grain-sold': [16, 19],
    'story-grain-lent': [16, 19],
    'story-grain-market': [16, 19],
    'story-grain-rent-tax': [25, 30],
    'story-grain-famine': [35, 45],
    'story-grain-debt': [35, 45],
    'story-grain-granary': [46, 55],
    'story-grain-split': [50, 57],
    'story-grain-old': [60, 85],
  }
  assert.deepEqual([...byId.keys()], Object.keys(bands), 'no unlisted scene sneaks into the chain')
  for (const [id, [ageMin, ageMax]] of Object.entries(bands)) {
    assert.equal(byId.get(id).requires?.ageMin, ageMin, `${id} ageMin`)
    assert.equal(byId.get(id).requires?.ageMax, ageMax, `${id} ageMax`)
  }
})

test('every scene is reachable from child and has an unconditional way out', () => {
  const reached = new Set(['story-grain-child'])
  const queue = ['story-grain-child']
  while (queue.length) {
    const event = byId.get(queue.shift())
    for (const option of event.options) {
      if (option.next == null || reached.has(option.next)) continue
      assert.ok(byId.has(option.next), `${event.id} points at ${option.next}`)
      reached.add(option.next)
      queue.push(option.next)
    }
  }
  assert.deepEqual([...reached].sort(), [...byId.keys()].sort(), 'all scenes are linked from the child start')

  for (const event of grainStory) {
    assert.ok(
      event.options.some(option => !option.requires),
      `${event.id} needs at least one unconditional option so a poor household is not soft-locked`,
    )
  }
})

test('grain flags stay inside the grain line and no market ticket is used for grain', () => {
  const flags = new Set()
  for (const event of grainStory) {
    for (const option of event.options) {
      for (const effect of option.effects ?? []) {
        if (effect.type === 'flag') flags.add(effect.key)
      }
    }
  }

  for (const key of flags) {
    assert.ok(!/water/i.test(key), `${key} looks like a water-line flag`)
    assert.ok(!key.startsWith('ox-'), `${key} looks like an ox-line flag`)
  }
  for (const key of ['seed-reserved', 'sold-seed', 'lent-harvest', 'grain-owed', 'sold-harvest', 'stored-grain', 'county-cart-contact']) {
    assert.ok(flags.has(key), `expected grain state ${key}`)
  }

  const prose = grainStory.flatMap(event => [false, true].flatMap(hasChild => {
    const state = fresh()
    state.world.flags.child = hasChild
    const scene = resolveEvent(event, state)
    return [scene.title, scene.text, ...scene.options.flatMap(option => [option.title, option.outcome])]
  }))
  assert.ok(prose.every(text => !text.includes('市券')), '粮食买卖不写市券')
})

test('a full run walks child -> teen -> keep -> market -> tax -> famine -> granary -> old', () => {
  let state = fresh(621)
  assert.equal(state.story.scene, 'story-grain-child')
  assert.equal(state.story.line, 'grain')

  state = at(state, 6, 'story-grain-child', 'pick-seed')
  assert.equal(state.story.scene, 'story-grain-teen')

  state = at(state, 13, 'story-grain-teen', 'keep')
  assert.equal(state.story.scene, 'story-grain-keep')
  assert.equal(state.world.flags['seed-reserved'], true)

  state = at(state, 17, 'story-grain-keep', 'plant')
  assert.equal(state.story.scene, 'story-grain-market')

  state = at(state, 18, 'story-grain-market', 'cart')
  assert.equal(state.story.scene, 'story-grain-rent-tax')
  assert.equal(state.world.flags['county-cart-contact'], true)

  state = at(state, 26, 'story-grain-rent-tax', 'pay')
  assert.equal(state.story.scene, 'story-grain-famine')

  state = at(state, 38, 'story-grain-famine', 'hold')
  assert.equal(state.story.scene, 'story-grain-granary')
  assert.equal(state.world.flags['field-kept'], true)

  state = at(state, 48, 'story-grain-granary', 'repair')
  assert.equal(state.story.scene, 'story-grain-split')
  assert.equal(state.world.flags['granary-repaired'], true)

  state = at(state, 52, 'story-grain-split', 'together')
  assert.equal(state.story.scene, 'story-grain-old')
  assert.equal(state.world.flags['grain-household-together'], true)

  assert.deepEqual(optionsAt(state, 'story-grain-old'), ['pass', 'settle', 'cart'])
  state = at(state, 62, 'story-grain-old', 'pass')
  assert.equal(state.story.done, true)
  assert.equal(state.story.scene, null)
  assert.equal(state.pending, null)
  assert.equal(state.character.alive, true)
  assert.equal(state.world.flags['grain-line-kept'], true)

  assert.deepEqual(
    state.story.history.map(entry => entry.scene),
    ['story-grain-child', 'story-grain-teen', 'story-grain-keep', 'story-grain-market', 'story-grain-rent-tax', 'story-grain-famine', 'story-grain-granary', 'story-grain-split', 'story-grain-old'],
  )
  assert.ok(state.story.history.every(entry => entry.option && entry.outcome))
})

test('keeping seed and selling seed diverge in middle age and old age', () => {
  let keep = keepPath()
  keep = at(keep, 26, 'story-grain-rent-tax', 'pay')
  assert.deepEqual(optionsAt(keep, 'story-grain-rent-tax'), ['pay', 'report'], 'a seed-keeping household has no old grain debt to defer for')
  keep = at(keep, 38, 'story-grain-famine', 'sell')
  assert.equal(keep.story.scene, 'story-grain-granary')
  keep = at(keep, 48, 'story-grain-granary', 'repair')
  keep = at(keep, 52, 'story-grain-split', 'together')
  assert.equal(keep.story.scene, 'story-grain-old')
  assert.equal(keep.world.flags['sold-field'], true)
  assert.equal(keep.world.flags['grain-field-kept'], undefined)
  const keepOld = optionsAt(keep, 'story-grain-old')

  let sell = sellPath()
  assert.deepEqual(optionsAt(sell, 'story-grain-rent-tax'), ['pay', 'defer', 'report'], 'selling seed opens the old-debt road')
  sell = at(sell, 26, 'story-grain-rent-tax', 'defer')
  assert.equal(sell.story.scene, 'story-grain-debt')
  sell = at(sell, 38, 'story-grain-debt', 'labor')
  assert.equal(sell.story.scene, 'story-grain-granary')
  sell = at(sell, 48, 'story-grain-granary', 'repair')
  sell = at(sell, 52, 'story-grain-split', 'together')
  assert.equal(sell.story.scene, 'story-grain-old')
  assert.equal(sell.world.flags['debt-labor'], true)
  assert.equal(sell.world.flags['grain-field-kept'], true)
  const sellOld = optionsAt(sell, 'story-grain-old')

  assert.notEqual(keep.story.history.at(-3).scene, sell.story.history.at(-3).scene, 'different middle scene')
  assert.deepEqual(keepOld, ['pass'], 'no grain debt, no cart: only the granary handover')
  assert.deepEqual(sellOld, ['pass', 'settle'], 'the seed loan leaves one old account to settle')
  assert.notDeepEqual(keepOld, sellOld)

  const settled = at(sell, 62, 'story-grain-old', 'settle')
  assert.equal(settled.story.done, true)
  assert.equal(settled.world.flags['grain-debt-settled'], true)
})

test('lending grain and never lending it produce different old-age options', () => {
  let lend = lendPath()
  assert.equal(lend.world.flags['lent-harvest'], true)
  assert.equal(lend.world.flags['grain-owed'], true)
  assert.deepEqual(optionsAt(lend, 'story-grain-rent-tax'), ['pay', 'defer', 'report'])
  lend = at(lend, 26, 'story-grain-rent-tax', 'defer')
  assert.equal(lend.story.scene, 'story-grain-debt')
  lend = at(lend, 38, 'story-grain-debt', 'delay')
  assert.equal(lend.story.scene, 'story-grain-granary')
  lend = at(lend, 48, 'story-grain-granary', 'repair')
  lend = at(lend, 52, 'story-grain-split', 'together')
  assert.equal(lend.story.scene, 'story-grain-old')
  const lendOld = optionsAt(lend, 'story-grain-old')
  assert.deepEqual(lendOld, ['pass', 'settle', 'cart'], 'the unreturned grain and the county cart both remain')
  assert.equal(lend.world.flags['grain-debt-open'], true)

  let noLend = keepPath()
  noLend = at(noLend, 26, 'story-grain-rent-tax', 'report')
  noLend = at(noLend, 38, 'story-grain-famine', 'sell')
  noLend = at(noLend, 48, 'story-grain-granary', 'repair')
  noLend = at(noLend, 52, 'story-grain-split', 'together')
  assert.equal(noLend.world.flags['lent-harvest'], undefined)
  assert.equal(noLend.world.flags['grain-owed'], undefined)
  assert.equal(noLend.world.flags['county-cart-contact'], undefined)
  assert.deepEqual(optionsAt(noLend, 'story-grain-old'), ['pass'], 'no grain debt and no cart: only the handover')

  const settled = at(lend, 62, 'story-grain-old', 'settle')
  assert.equal(settled.world.flags['grain-debt-settled'], true)
  assert.equal(settled.story.done, true)
})

test('going to the county with the cart leaves its own old-age scene option', () => {
  let cart = lendPath()
  cart = at(cart, 26, 'story-grain-rent-tax', 'pay')
  cart = at(cart, 38, 'story-grain-famine', 'hold')
  assert.ok(optionsAt(cart, 'story-grain-old').includes('cart'))
  cart.household.children = ['child']
  cart = at(cart, 62, 'story-grain-old', 'cart')
  assert.equal(cart.world.flags['cart-child-legacy'], true)
  assert.equal(cart.story.done, true)

  let stay = keepPath()
  stay = at(stay, 26, 'story-grain-rent-tax', 'pay')
  stay = at(stay, 38, 'story-grain-famine', 'hold')
  assert.ok(!optionsAt(stay, 'story-grain-old').includes('cart'))
  assert.equal(stay.world.flags['county-cart-contact'], undefined)
  assert.equal(stay.world.flags['sold-harvest'], undefined)
  assert.equal(stay.world.flags['stored-grain'], true)
})

test('returning the whole loan closes the old account that a partial return keeps open', () => {
  const runToOld = (optionId, seed) => {
    let state = at(fresh(seed), 8, 'story-grain-child', 'ask-door')
    state = at(state, 13, 'story-grain-teen', 'lend')
    state = at(state, 17, 'story-grain-lent', optionId)
    state = at(state, 18, 'story-grain-market', 'store')
    state = at(state, 26, 'story-grain-rent-tax', 'report')
    state = at(state, 38, 'story-grain-famine', 'sell')
    return state
  }

  const paid = runToOld('full', 631)
  assert.equal(paid.world.flags['grain-returned-full'], true)
  assert.equal(paid.world.flags['grain-owed'], undefined)
  assert.deepEqual(optionsAt(paid, 'story-grain-old'), ['pass'], 'a full return leaves no grain debt to settle')

  const partial = runToOld('accept', 632)
  assert.equal(partial.world.flags['grain-returned-partial'], true)
  assert.equal(partial.world.flags['grain-owed'], true)
  assert.deepEqual(optionsAt(partial, 'story-grain-old'), ['pass', 'settle'], 'a partial return keeps the old account open')
})
