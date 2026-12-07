import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame } from '../game/engine.js'
import { availableOptions, resolveEvent } from '../game/events.js'
import { setAge } from '../game/model.js'
import { oxStory } from '../game/content/story/ox.js'

// 这份测试不碰注册表：牛线还没接进 game/content/story/index.js，
// 所以自己把 pending 打开，并把 oxStory 作为 content 传给 choose。
const content = { library: { events: oxStory } }
const storyById = new Map(oxStory.map(event => [event.id, event]))

const storyGame = (seed = 601) => {
  const base = createGame({ seed, year: 739, roleId: 'farmer' })
  return { ...base, story: { line: 'ox', scene: 'story-ox-child', seeds: ['ox'], history: [], done: false, interrupts: ['story-war-755','story-tax-780','story-jingyuan-783','story-locust-784','story-drought-790','story-flood-792','story-family-marriage','story-family-child'] } }
}
const openScene = (state, id) => ({ ...state, pending: { eventId: id, openedDay: state.clock.day } })
const take = (state, id, optionId) => {
  const next = choose(openScene(state, id), id, optionId, content)
  assert.ok(next, `${id}/${optionId} should be chooseable`)
  return next
}
const optionIds = (state, id) => availableOptions(storyById.get(id), state).map(option => option.id)
const hanCount = text => (text.match(/[\u4e00-\u9fff]/g) ?? []).length

const AGE_BANDS = {
  'story-ox-child': [5, 9],
  'story-ox-teen': [12, 15],
  'story-ox-young': [16, 19],
  'story-ox-adult': [25, 30],
  'story-ox-middle': [35, 45],
  'story-ox-old-cow': [46, 55],
  'story-ox-calf': [52, 59],
  'story-ox-old': [60, 85],
}

test('the ox line is eight authored scenes, from story-ox-child to story-ox-old', () => {
  assert.deepEqual(
    oxStory.map(event => event.id),
    ['story-ox-child', 'story-ox-teen', 'story-ox-young', 'story-ox-adult', 'story-ox-middle', 'story-ox-old-cow', 'story-ox-calf', 'story-ox-old'],
  )
  for (const event of oxStory) {
    assert.equal(event.story, true, `${event.id} must be a story scene`)
    assert.equal(event.line, 'ox', `${event.id} must belong to the ox line`)
    assert.deepEqual(event.roles, ['farmer'])
    assert.ok(['fiction', 'inference'].includes(event.basis), `${event.id} needs a fiction/inference basis`)
    assert.ok(event.historyNote && event.historyNote.length > 20, `${event.id} needs a historyNote`)
    assert.ok(event.title)
    const [min, max] = AGE_BANDS[event.id]
    assert.equal(event.requires?.ageMin, min, `${event.id} ageMin`)
    assert.equal(event.requires?.ageMax, max, `${event.id} ageMax`)
    const han = hanCount(resolveEvent(event, storyGame()).text)
    assert.ok(han >= 100 && han <= 180, `${event.id} text is ${han} Chinese characters, want 100-180`)
    assert.ok(event.options.length >= 2 && event.options.length <= 6, `${event.id} has ${event.options.length} options`)
    const ids = event.options.map(option => option.id)
    assert.deepEqual(ids, [...new Set(ids)], `${event.id} option ids unique`)
    for (const option of event.options) {
      assert.ok(option.title && option.outcome, `${event.id}/${option.id} needs title and outcome`)
      assert.ok(Number.isInteger(option.days), `${event.id}/${option.id} needs integer days`)
      assert.ok(Array.isArray(option.effects) && option.effects.length, `${event.id}/${option.id} needs effects`)
      assert.ok('next' in option, `${event.id}/${option.id} needs an explicit next`)
      if (option.next !== null) {
        assert.ok(storyById.has(option.next), `${event.id}/${option.id} next ${option.next} does not exist`)
      }
    }
  }
})

test('only the last scene ends the line, and every next is explicit', () => {
  for (const event of oxStory) {
    const terminal = event.options.filter(option => option.next === null)
    if (event.id === 'story-ox-old') {
      assert.equal(terminal.length, event.options.length, 'every old-age option closes the line')
    } else {
      assert.equal(terminal.length, 0, `${event.id} must point forward`)
    }
  }
})

test('every gate in the line can be produced by the line itself', () => {
  const flags = new Set()
  const obligations = []
  for (const event of oxStory) {
    for (const option of event.options) {
      for (const effect of option.effects) {
        if (effect.type === 'flag') flags.add(effect.key)
        if (effect.type === 'obligation') obligations.push({ kind: effect.kind, status: effect.status ?? 'open' })
      }
    }
  }
  const gates = []
  const walk = node => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) return node.forEach(walk)
    if (node.flag) gates.push({ flag: node.flag })
    if (node.notFlag) gates.push({ flag: node.notFlag })
    if (node.obligation) gates.push({ obligation: node.obligation })
    for (const [key, value] of Object.entries(node)) {
      if (key === 'flag' || key === 'notFlag' || key === 'obligation') continue
      walk(value)
    }
  }
  for (const event of oxStory) for (const option of event.options) walk(option.requires)
  assert.ok(gates.length > 0)
  for (const gate of gates) {
    if (gate.flag) {
      assert.ok(flags.has(gate.flag), `gate flag ${gate.flag} is never set in the ox line`)
      continue
    }
    const { kind, status } = gate.obligation
    assert.ok(
      obligations.some(item => (!kind || item.kind === kind) && (!status || item.status === status)),
      `gate obligation ${kind}/${status} is never produced in the ox line`,
    )
  }
})

test('a farmer can walk the whole ox line from child to old', () => {
  let state = storyGame(601)
  const path = [
    [5, 'story-ox-child', 'water', 'story-ox-teen'],
    [12, 'story-ox-teen', 'borrow', 'story-ox-young'],
    [16, 'story-ox-young', 'return', 'story-ox-adult'],
    [25, 'story-ox-adult', 'share', 'story-ox-middle'],
    [35, 'story-ox-middle', 'treat', 'story-ox-old-cow'],
    [46, 'story-ox-old-cow', 'keep', 'story-ox-calf'],
    [52, 'story-ox-calf', 'cut', 'story-ox-old'],
  ]
  for (const [age, id, optionId, next] of path) {
    state = setAge(state, age)
    assert.equal(state.story.scene, id)
    assert.ok(storyById.has(id), `${id} must exist`)
    assert.ok(optionIds(state, id).includes(optionId), `${id} should offer ${optionId}`)
    const before = state.story.history.length
    state = take(state, id, optionId)
    assert.equal(state.story.history.length, before + 1, `${id} leaves a history entry`)
    assert.equal(state.story.history.at(-1).scene, id)
    assert.equal(state.story.scene, next, `${id}/${optionId} goes to ${next}`)
    assert.equal(state.story.done, false)
    // 新节奏：故事幕只走事件本身的自然耗时，不再用 days 硬跨到下一幕的年龄段；
    // 幕与幕之间的年月交给引擎按岁时节律穿插日常事件。
    assert.ok(
      state.character.age >= age && state.character.age - age <= 1,
      `${id}/${optionId} jumps from ${age} to ${state.character.age}`,
    )
  }

  assert.equal(state.story.scene, 'story-ox-old')
  state.household.children = ['child']
  const lastOptions = optionIds(state, 'story-ox-old')
  assert.ok(lastOptions.length >= 2)
  state = take(state, 'story-ox-old', 'teach')
  assert.equal(state.story.scene, null)
  assert.equal(state.story.done, true)
  assert.equal(state.world.flags['child-learns-ox'], true)
  assert.equal(state.people.child.trust, 62)
  assert.equal(state.objects.ox.condition, 'remembered')
  assert.match(state.story.history.map(entry => entry.outcome).join(' '), /牛/)
})

test('returning the ox work and defaulting lead to different middle and old options', () => {
  const run = (seed, youngOptionId) => {
    let state = storyGame(seed)
    state = setAge(state, 5)
    state = take(state, 'story-ox-child', 'water')
    state = setAge(state, 12)
    state = take(state, 'story-ox-teen', 'borrow')
    assert.equal(state.obligations['ox-loan'].status, 'open')
    state = setAge(state, 16)
    state = take(state, 'story-ox-young', youngOptionId)
    state = setAge(state, 25)
    state = take(state, 'story-ox-adult', 'share')
    return state
  }

  const kept = run(701, 'return')
  const defaulted = run(702, 'delay')

  // 上一幕还了工 / 没还工，落成不同的状态。
  assert.equal(kept.world.flags['kept-ox-promise'], true)
  assert.equal(kept.world.flags['ox-promise-defaulted'], undefined)
  assert.equal(kept.obligations['ox-loan'].status, 'settled')
  assert.equal(kept.people.neighbor.trust, 66)

  assert.equal(defaulted.world.flags['ox-promise-defaulted'], true)
  assert.equal(defaulted.world.flags['kept-ox-promise'], undefined)
  assert.equal(defaulted.obligations['ox-loan'].status, 'overdue')
  assert.equal(defaulted.people.neighbor.trust, 44)

  // 中年：还工的人能开口请邻家一起救牛；失约的人只能折价卖牛抵账。
  const keptMiddle = optionIds(kept, 'story-ox-middle')
  const defaultedMiddle = optionIds(defaulted, 'story-ox-middle')
  assert.notDeepEqual(keptMiddle, defaultedMiddle)
  assert.ok(keptMiddle.includes('neighbor'), 'kept worker can ask the neighbour for help')
  assert.ok(!keptMiddle.includes('shorted'))
  assert.ok(defaultedMiddle.includes('shorted'), 'a broken promise leaves only the butcher')
  assert.ok(!defaultedMiddle.includes('neighbor'))

  let keptOld = take(kept, 'story-ox-middle', 'neighbor')
  let defaultedOld = take(defaulted, 'story-ox-middle', 'shorted')
  keptOld = setAge(keptOld, 60)
  defaultedOld = setAge(defaultedOld, 60)

  // 晚年：还工的人由邻家后生来扶犁；失约的人自己拄杖去补工。
  const keptOldOptions = optionIds(keptOld, 'story-ox-old')
  const defaultedOldOptions = optionIds(defaultedOld, 'story-ox-old')
  assert.notDeepEqual(keptOldOptions, defaultedOldOptions)
  assert.ok(keptOldOptions.includes('neighbor-call'))
  assert.ok(!keptOldOptions.includes('redeem'))
  assert.ok(defaultedOldOptions.includes('redeem'))
  assert.ok(!defaultedOldOptions.includes('neighbor-call'))
  assert.ok(keptOldOptions.includes('teach') && defaultedOldOptions.includes('teach'), 'the ox line always ends by teaching')
})
