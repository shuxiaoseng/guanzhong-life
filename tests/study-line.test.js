import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, createGame, eligibleEvents } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { createInitialState, migrateState, setAge } from '../game/model.js'

const teen = (seed = 141, age = 14) => setAge(createGame({ seed, year: 755, roleId: 'farmer' }), age)
const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })
const step = (state, eventId, optionId) => choose(pending(state, eventId), eventId, optionId)

test('study state starts empty and old saves get the default', () => {
  const state = createInitialState({ seed: 1 })
  assert.deepEqual(state.character.study, { stage: 'none', track: null, books: 0, teacherTrust: 0, patron: null, failCount: 0 })

  const old = createInitialState({ seed: 2 })
  delete old.character.study
  const migrated = migrateState(old)
  assert.equal(migrated.character.study.stage, 'none')
})

test('the window scene plants a teacher and a book errand', () => {
  let state = setAge(createGame({ seed: 142, year: 755, roleId: 'farmer' }), 8)
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'study-window'))
  state = step(state, 'study-window', 'listen')
  assert.equal(state.character.stats.learning, 23)
  assert.equal(state.character.study.stage, 'curious')
  assert.equal(state.people.teacher.name, '陈先生')
  assert.ok(state.scheduled.some(item => item.eventId === 'study-borrow'))
})

test('borrowing a book gives a book object and learning', () => {
  let state = setAge(createGame({ seed: 143, year: 755, roleId: 'farmer' }), 8)
  state = step(state, 'study-window', 'listen')
  state = step(state, 'study-borrow', 'borrow')
  assert.equal(state.objects.books.kind, 'books')
  assert.equal(state.character.study.books, 1)
  assert.equal(state.character.stats.learning, 27)
  assert.equal(state.people.bookseller.name, '胡掌柜')
})

test('the school path enters, studies classics, meets a rival and prepares', () => {
  let state = step(teen(144), 'common-life-crossroads', 'study')
  state = step(state, 'study-school', 'pay')
  assert.equal(state.character.study.stage, 'school')
  assert.equal(state.character.stats.learning, 28)
  assert.equal(state.character.study.teacherTrust, 5)
  assert.ok(state.scheduled.some(item => item.eventId === 'study-classics'))

  state = step(state, 'study-classics', 'classic')
  assert.equal(state.character.study.stage, 'classics')
  assert.equal(state.character.study.track, 'classic')
  assert.equal(state.character.stats.learning, 38)

  state = step(state, 'study-rival', 'spar')
  assert.equal(state.people.classmate.name, '李砚')
  assert.equal(state.character.stats.learning, 46)

  const options = availableOptions(getEvent('study-prefectural-prep'), state).map(option => option.id)
  assert.ok(options.includes('recommend'))
  state = step(state, 'study-prefectural-prep', 'recommend')
  assert.equal(state.character.study.stage, 'prefectural')
  assert.equal(state.world.flags['study-prefectural-ready'], true)
  assert.ok(state.scheduled.some(item => item.eventId === 'common-exam-notice'))
})

test('the focused study line can reach the prefectural sign-up gate', () => {
  let state = step(teen(145), 'common-life-crossroads', 'study')
  state = step(state, 'study-school', 'pay')
  state = step(state, 'study-classics', 'classic')
  state = step(state, 'study-rival', 'spar')
  state = step(state, 'study-prefectural-prep', 'recommend')
  assert.ok(state.character.stats.learning >= 55)

  const options = availableOptions(getEvent('common-exam-notice'), state).map(option => option.id)
  assert.ok(options.includes('jinshi'))
  assert.ok(options.includes('mingjing'))
  state = step(state, 'common-exam-notice', 'mingjing')
  assert.equal(state.world.flags['exam-registered'], true)
  assert.ok(state.scheduled.some(item => item.eventId === 'common-exam-pass'))
})

test('the capital scene is available after a prefectural pass', () => {
  const state = teen(146, 22)
  state.world.flags['exam-prefectural'] = true
  state.world.flags['path-study'] = true
  assert.ok(eligibleEvents(state).some(item => item.event.id === 'study-capital'))

  const capital = step(state, 'study-capital', 'caravan')
  assert.equal(capital.character.study.stage, 'capital')
  assert.equal(capital.character.study.patron, 'caravan')
  assert.ok(capital.scheduled.some(item => item.eventId === 'common-exam-capital'))
})

test('failing the prefectural exam opens retry and teaching branches', () => {
  let state = teen(147, 20)
  state.world.flags['path-study'] = true
  state.world.flags['exam-failed'] = true

  const options = availableOptions(getEvent('study-after-fail'), state).map(option => option.id)
  assert.ok(options.includes('retry-prefectural'))
  assert.ok(options.includes('teach'))

  const retried = step(state, 'study-after-fail', 'retry-prefectural')
  assert.equal(retried.character.exam.stage, 'none')
  assert.equal(retried.character.study.stage, 'classics')
  assert.ok(retried.scheduled.some(item => item.eventId === 'study-prefectural-prep'))

  const taught = step(state, 'study-after-fail', 'teach')
  assert.equal(taught.character.role, 'teacher')
  assert.equal(taught.world.flags.teaching, true)
  assert.equal(taught.character.study.stage, 'done')
})

test('night reading can push learning past the old cap', () => {
  const state = teen(148, 20)
  state.character.stats.learning = 72
  assert.ok(availableOptions(getEvent('common-study'), state).some(option => option.id === 'study'))
  const studied = step(state, 'common-study', 'study')
  assert.equal(studied.character.stats.learning, 76)
})

test('the chosen track gates which exam subjects are offered', () => {
  const state = teen(149, 20)
  state.world.flags['path-study'] = true
  state.character.study.stage = 'classics'
  state.character.study.track = 'classic'
  state.character.stats.learning = 80
  state.character.stats.intellect = 50
  state.household.resources.money = 8

  let options = availableOptions(getEvent('common-exam-notice'), state).map(option => option.id)
  assert.ok(options.includes('jinshi'))
  assert.ok(options.includes('mingjing'))
  assert.ok(!options.includes('mingfa'))
  assert.ok(!options.includes('shu'))

  const law = { ...state, character: { ...state.character, study: { ...state.character.study, track: 'law' } } }
  options = availableOptions(getEvent('common-exam-notice'), law).map(option => option.id)
  assert.ok(options.includes('mingfa'))
  assert.ok(!options.includes('jinshi'))

  const scribe = { ...state, character: { ...state.character, stats: { ...state.character.stats, intellect: 60 }, study: { ...state.character.study, track: 'scribe' } } }
  options = availableOptions(getEvent('common-exam-notice'), scribe).map(option => option.id)
  assert.ok(options.includes('shu'))
  assert.ok(options.includes('suan'))
  assert.ok(!options.includes('jinshi'))
})

test('a student can drop out of classics or leave before the prefectural exam', () => {
  let state = teen(150, 16)
  state.character.study.stage = 'school'
  const dropped = step(state, 'study-classics', 'drop')
  assert.equal(dropped.character.study.stage, 'dropped')
  assert.equal(dropped.world.flags['study-dropout'], true)
  assert.equal(dropped.scheduled.some(item => item.eventId === 'study-rival'), false)

  let prep = teen(151, 18)
  prep.world.flags['path-study'] = true
  prep.character.study.stage = 'classics'
  prep.character.study.teacherTrust = 5
  const family = step(prep, 'study-prefectural-prep', 'family')
  assert.equal(family.character.study.stage, 'dropped')
  assert.equal(family.world.flags['study-family'], true)

  const clerk = step(prep, 'study-prefectural-prep', 'quit-clerk')
  assert.equal(clerk.character.study.stage, 'done')
  assert.equal(clerk.world.flags['study-clerk'], true)
})

test('a friendly classmate opens a capital option, a rival does not', () => {
  const state = teen(152, 20)
  state.world.flags['exam-prefectural'] = true
  state.world.flags['path-study'] = true
  state.people.classmate = { id: 'classmate', name: '李砚', role: '同窗', known: true, trust: 60, facts: { friendly: true } }
  let options = availableOptions(getEvent('study-capital'), state).map(option => option.id)
  assert.ok(options.includes('classmate'))

  const capital = step(state, 'study-capital', 'classmate')
  assert.equal(capital.character.study.patron, 'classmate')
  assert.ok(capital.scheduled.some(item => item.eventId === 'common-exam-capital'))

  const rival = { ...state, people: { ...state.people, classmate: { ...state.people.classmate, trust: 35, facts: { rival: true } } } }
  options = availableOptions(getEvent('study-capital'), rival).map(option => option.id)
  assert.ok(!options.includes('classmate'))
})

test('the law track can actually sit the law exam', () => {
  let state = step(teen(153), 'common-life-crossroads', 'study')
  state = step(state, 'study-school', 'pay')
  state = step(state, 'study-classics', 'law')
  state = step(state, 'study-rival', 'spar')
  state = step(state, 'study-prefectural-prep', 'recommend')
  const options = availableOptions(getEvent('common-exam-notice'), state).map(option => option.id)
  assert.ok(options.includes('mingfa'))
  assert.ok(!options.includes('jinshi'))
})
