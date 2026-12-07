import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame } from '../game/engine.js'
import { availableOptions, matches, textFor, validateEvent } from '../game/events.js'
import { setAge } from '../game/model.js'
import { studyStory } from '../game/content/story/study.js'

// 直接 import studyStory，只在本文件里做一张查表；不改 content/index.js 的注册表。
const byId = new Map(studyStory.map(event => [event.id, event]))
const library = { library: { events: studyStory, getEvent: id => byId.get(id) } }

// 学线六段年龄窗口：child → teen → young → adult → middle → old。
const AGE_WINDOWS = {
  'story-study-child': [5, 9],
  'story-study-teen': [12, 15],
  'story-study-young': [16, 19],
  'story-study-classics': [16, 19],
  'story-study-exam': [20, 30],
  'story-study-capital': [20, 30],
  'story-study-result': [20, 30],
  'story-study-office': [20, 30],
  'story-study-teach': [20, 30],
  'story-study-clerk': [20, 30],
  'story-study-home': [20, 30],
  'story-study-child-book': [35, 45],
  'story-study-school': [46, 55],
  'story-study-son-exam': [52, 59],
  'story-study-old': [60, 85],
}

const start = (seed = 601) => {
  const state = createGame({ seed, year: 739, roleId: 'farmer' })
  return { ...state, story: { line: 'study', scene: 'story-study-child', seeds: ['study'], history: [], done: false } }
}

const step = (state, eventId, optionId) =>
  choose({ ...state, pending: { eventId, openedDay: state.clock.day } }, eventId, optionId, library)

// 进入下一幕：换年龄后，用事件自己的 requires 复核窗口，再确认这一幕有可选项。
const enter = (state, age) => {
  const next = setAge(state, age)
  const scene = byId.get(next.story.scene)
  assert.ok(scene, `story points at undeclared scene ${next.story.scene}`)
  assert.ok(matches(scene.requires, next), `${scene.id} cannot open at age ${age}`)
  assert.ok(availableOptions(scene, next).length > 0, `${scene.id} has no available option at age ${age}`)
  return next
}

const walk = (state, path) => {
  let current = state
  for (const [eventId, optionId, age] of path) {
    assert.equal(current.story.scene, eventId, `expected scene ${eventId}`)
    const next = step(current, eventId, optionId)
    assert.ok(next, `${eventId}/${optionId} was not selectable`)
    current = age == null ? next : enter(next, age)
  }
  return current
}

const atLearning = (state, value) => ({
  ...state,
  character: { ...state.character, stats: { ...state.character.stats, learning: value } },
})
const optionIds = (eventId, state) => availableOptions(byId.get(eventId), state).map(option => option.id)

const OPENING = [
  ['story-study-child', 'listen', 12],
  ['story-study-teen', 'borrow', 16],
  ['story-study-young', 'pay', 17],
]
const TO_EXAM = track => [...OPENING, ['story-study-classics', track, 20]]
const TO_RESULT = track => [...TO_EXAM(track), ['story-study-exam', track === 'classic' ? 'subject-classic' : track === 'law' ? 'subject-law' : 'subject-scribe', 21], ['story-study-capital', 'classmate', 22]]

test('学线每一幕都是独立的 story 场景：显式 next、文本 100–180 字、basis 与 historyNote 齐全', () => {
  assert.equal(studyStory[0].id, 'story-study-child')
  assert.equal(studyStory.at(-1).id, 'story-study-old')
  assert.equal(new Set(studyStory.map(event => event.id)).size, studyStory.length)

  for (const event of studyStory) {
    assert.deepEqual(validateEvent(event), [], event.id)
    assert.equal(event.story, true, event.id)
    assert.equal(event.line, 'study', event.id)
    assert.deepEqual(event.roles, ['farmer'], event.id)
    assert.ok(['fiction', 'inference'].includes(event.basis), `${event.id} needs basis fiction/inference`)
    assert.ok(event.historyNote && event.historyNote.length >= 20, `${event.id} needs a historyNote`)
    const [ageMin, ageMax] = AGE_WINDOWS[event.id]
    const sample = setAge(createGame({ seed: 601, year: 739, roleId: 'farmer' }), Math.min(ageMax, ageMin + 2))
    const length = [...textFor(event, sample).replace(/\s/g, '')].length
    assert.ok(length >= 100 && length <= 180, `${event.id} text is ${length} chars`)
    for (const option of event.options) {
      assert.ok(Object.hasOwn(option, 'next'), `${event.id}/${option.id} needs an explicit next`)
      if (option.next === null) continue
      assert.ok(byId.has(option.next), `${event.id}/${option.id} -> ${option.next}`)
      assert.notEqual(option.next, event.id, `${event.id}/${option.id} loops to itself`)
    }
  }

  for (const option of byId.get('story-study-old').options) assert.equal(option.next, null, 'old is the last scene')
})

test('每一幕都能从 story-study-child 沿着显式 next 走到', () => {
  const seen = new Set()
  const queue = ['story-study-child']
  while (queue.length) {
    const id = queue.pop()
    if (seen.has(id)) continue
    seen.add(id)
    const event = byId.get(id)
    assert.ok(event, `next points at missing scene ${id}`)
    for (const option of event.options) if (option.next) queue.push(option.next)
  }
  assert.deepEqual([...seen].sort(), studyStory.map(event => event.id).sort())
})

test('六段年龄窗口按 child→teen→young→adult→middle→old 排开，窗口两端都能开', () => {
  assert.deepEqual(AGE_WINDOWS, Object.fromEntries(Object.keys(AGE_WINDOWS).map(id => {
    const event = byId.get(id)
    assert.ok(event, id)
    return [id, [event.requires?.ageMin, event.requires?.ageMax]]
  })))

  for (const [id, [min, max]] of Object.entries(AGE_WINDOWS)) {
    for (const age of [min, max]) {
      const state = setAge(start(700), age)
      assert.ok(matches(byId.get(id).requires, state), `${id} rejects age ${age}`)
      assert.ok(optionIds(id, state).length > 0, `${id} has no option at age ${age}`)
    }
  }
})

test('从私塾窗外一路走到晚年书箱，最后 next: null 收束这条线', () => {
  const seedState = start(605)
  seedState.household.resources.money = 10
  const beforeOld = walk(seedState, [
    ['story-study-child', 'listen', 12],
    ['story-study-teen', 'borrow', 16],
    ['story-study-young', 'pay', 17],
    ['story-study-classics', 'classic', 20],
    ['story-study-exam', 'subject-classic', 21],
    ['story-study-capital', 'classmate', 22],
    ['story-study-result', 'office', 23],
    ['story-study-office', 'county', 35],
    ['story-study-child-book', 'school', 48],
    ['story-study-school', 'county', 52],
    ['story-study-son-exam', 'fund', 60],
  ])
  assert.equal(beforeOld.story.scene, 'story-study-old')
  assert.equal(beforeOld.character.age, 60)
  assert.equal(beforeOld.story.history.length, 11)

  const done = step(beforeOld, 'story-study-old', 'keep')
  assert.ok(done)
  assert.equal(done.story.done, true)
  assert.equal(done.story.scene, null)
  assert.equal(done.pending, null)
  assert.equal(done.story.line, 'study')
  assert.equal(done.story.history.length, 12)
  assert.equal(done.story.history.at(-1).scene, 'story-study-old')
  assert.ok(done.journal.some(entry => entry.eventId === 'story-study-old' && entry.title === '独自打开旧书箱'))

  // 学线只写自己的 study-story-* 旗标，不碰既有事件在用的旗标。
  for (const key of ['path-study', 'study-window-seen', 'study-schooled', 'exam-registered', 'exam-failed']) {
    assert.equal(done.world.flags[key], undefined, `${key} should not be written by the study story`)
  }
  assert.ok(Object.keys(done.world.flags).some(key => key.startsWith('study-story-')))
})

test('选经决定州县试能报的科目：经只报经，律只报律，书算只报书算，杂览两边都够不着经', () => {
  assert.deepEqual(optionIds('story-study-exam', walk(start(602), TO_EXAM('classic'))), ['subject-classic', 'harvest'])
  assert.deepEqual(optionIds('story-study-exam', walk(start(603), TO_EXAM('law'))), ['subject-law', 'harvest'])
  assert.deepEqual(optionIds('story-study-exam', walk(start(604), TO_EXAM('scribe'))), ['subject-scribe', 'harvest'])
  assert.deepEqual(optionIds('story-study-exam', walk(start(606), TO_EXAM('mixed'))), ['subject-law', 'subject-scribe', 'harvest'])

  // 不专经就读不出进士/明经这一科的门。
  for (const track of ['law', 'scribe', 'mixed']) {
    assert.ok(!optionIds('story-study-exam', walk(start(610), TO_EXAM(track))).includes('subject-classic'), track)
  }
})

test('放榜按识字分岔：69 分只剩落第三路，70 分才入官', () => {
  const result = walk(start(607), TO_RESULT('classic'))
  assert.equal(result.story.scene, 'story-study-result')

  assert.deepEqual(optionIds('story-study-result', atLearning(result, 69)), ['teach', 'clerk', 'home'])
  assert.deepEqual(optionIds('story-study-result', atLearning(result, 70)), ['office'])
  assert.deepEqual(optionIds('story-study-result', atLearning(result, 20)), ['teach', 'clerk', 'home'])
})

test('落第教书、记账、回乡是三条不同的后续场景', () => {
  const result = walk(start(608), TO_RESULT('classic'))
  const failed = atLearning(result, 62)
  const teaching = step(failed, 'story-study-result', 'teach')
  const clerking = step(failed, 'story-study-result', 'clerk')
  const home = step(failed, 'story-study-result', 'home')

  assert.ok(teaching && clerking && home)
  assert.equal(teaching.story.scene, 'story-study-teach')
  assert.equal(clerking.story.scene, 'story-study-clerk')
  assert.equal(home.story.scene, 'story-study-home')
  assert.deepEqual([teaching, clerking, home].map(state => state.story.history.at(-1).optionId), ['teach', 'clerk', 'home'])
  assert.equal(teaching.world.flags['study-story-fail-teach'], true)
  assert.equal(clerking.world.flags['study-story-fail-clerk'], true)
  assert.equal(home.world.flags['study-story-fail-home'], true)

  const village = walk(teaching, [['story-study-teach', 'village', 35]])
  assert.equal(village.world.flags['study-story-teacher-village'], true)
  assert.equal(village.story.scene, 'story-study-child-book')
})

test('入官与落第教书、回田至少走出两条不同的走向', () => {
  const result = walk(start(609), TO_RESULT('classic'))
  const office = step(atLearning(result, 72), 'story-study-result', 'office')
  const teaching = step(atLearning(result, 56), 'story-study-result', 'teach')
  const home = step(atLearning(result, 56), 'story-study-result', 'home')

  assert.equal(office.story.scene, 'story-study-office')
  assert.equal(office.world.flags['study-story-passed'], true)
  assert.equal(office.world.flags['study-story-failed'], undefined)
  assert.equal(teaching.world.flags['study-story-failed'], true)
  assert.notEqual(office.story.scene, teaching.story.scene)
  assert.notEqual(teaching.story.scene, home.story.scene)

  // 入官后做什么，仍由当年选的那一科决定。
  const classicOffice = walk(office, [['story-study-office', 'county', 35]])
  assert.deepEqual(optionIds('story-study-office', office), ['county', 'wait'])
  assert.equal(classicOffice.story.scene, 'story-study-child-book')
  assert.equal(classicOffice.world.flags['study-story-office-county'], true)

  const lawResult = walk(start(611), TO_RESULT('law'))
  const lawOffice = step(atLearning(lawResult, 72), 'story-study-result', 'office')
  assert.deepEqual(optionIds('story-study-office', lawOffice), ['law-post', 'wait'])
})

test('赴京的四条门路各自留下关系、钱或欠约，晚年还能写回一封信', () => {
  const exam = step(walk(start(613), TO_EXAM('classic')), 'story-study-exam', 'subject-classic')
  const capital = { ...exam, character: { ...exam.character, stats: { ...exam.character.stats, ties: 60 } } }
  assert.deepEqual(optionIds('story-study-capital', capital), ['caravan', 'relative', 'classmate', 'letter'])

  const caravan = step(capital, 'story-study-capital', 'caravan')
  const relative = step(capital, 'story-study-capital', 'relative')
  const classmate = step(capital, 'story-study-capital', 'classmate')
  const letter = step(capital, 'story-study-capital', 'letter')
  for (const state of [caravan, relative, classmate, letter]) {
    assert.ok(state)
    assert.equal(state.story.scene, 'story-study-result')
    assert.ok(state.character.study.patron)
  }
  // 车马门路只攒一点盘缠；新节奏下赴京不再跨年，公共事件不会额外补钱。
  assert.equal(caravan.household.resources.money, capital.household.resources.money + 1)
  assert.ok(Object.values(relative.obligations).some(item => item.id === 'study-story-kin-favor' && item.status === 'open'))
  assert.equal(classmate.people.classmate.trust, 56)
  assert.equal(letter.people.teacher.trust, 60)
  assert.equal(letter.world.flags['study-story-capital-letter'], true)

  // 赴京的门路到晚年还能读回来：同窗/旧信留下一条“回信”选项。
  const late = walk(classmate, [
    ['story-study-result', 'office', 23],
    ['story-study-office', 'county', 35],
    ['story-study-child-book', 'field', 48],
    ['story-study-school', 'field', 52],
    ['story-study-son-exam', 'stop', 60],
  ])
  assert.ok(optionIds('story-study-old', late).includes('reply-letter'))
  const replied = step(late, 'story-study-old', 'reply-letter')
  assert.ok(replied)
  assert.equal(replied.world.flags['study-story-letter-back'], true)
  assert.equal(replied.story.done, true)
})

test('州县试与秋收冲突：先收秋就不赴京，直接回田', () => {
  const exam = walk(start(612), OPENING)
  const skipped = step(exam, 'story-study-exam', 'harvest')
  assert.ok(skipped)
  assert.equal(skipped.story.scene, 'story-study-home')
  assert.equal(skipped.world.flags['study-story-missed-exam'], true)
  assert.equal(skipped.world.flags['study-story-sat'], undefined)
  assert.ok(optionIds('story-study-home', skipped).includes('field'))
  // 回田这一幕仍在学线里，能把书箱带到晚年。
  const home = enter(skipped, 20)
  const field = walk(home, [['story-study-home', 'field', 35]])
  assert.equal(field.story.scene, 'story-study-child-book')
})
