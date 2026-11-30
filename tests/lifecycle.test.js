import test from 'node:test'
import assert from 'node:assert/strict'
import { events, roleProfile, roleProfiles } from '../game/content/index.js'
import { advance, choose, createGame, eligibleEvents, openNextEvent } from '../game/engine.js'
import { availableOptions } from '../game/events.js'
import { setAge } from '../game/model.js'

function adult(roleId = 'farmer', extra = {}) {
  return setAge(createGame({ seed: 31, year: 755, roleId, ...extra }), 20)
}

const pending = (state, eventId) => ({ ...state, pending: { eventId, openedDay: state.clock.day } })

test('marriage is filtered by legal status and creates a known spouse and child', () => {
  const marriage = events.find(event => event.id === 'common-marriage')
  const commoner = adult()
  assert.ok(availableOptions(marriage, commoner).some(option => option.id === 'marry-free'))
  const wed = choose(pending(commoner, 'common-marriage'), 'common-marriage', 'marry-free')
  assert.equal(wed.world.flags.married, true)
  assert.equal(wed.household.partnerId, 'spouse')
  assert.equal(wed.people.spouse.known, true)

  const child = choose(pending(wed, 'common-child'), 'common-child', 'care')
  assert.deepEqual(child.household.children, ['child'])
  assert.equal(child.world.flags.child, true)
  assert.equal(child.people.child.known, true)

  const servile = adult('farmer', { legalStatus: '私奴婢' })
  assert.deepEqual(availableOptions(marriage, servile).map(option => option.id), ['pending', 'wait'])
})

test('a prepared commoner can attempt the exam and the result follows the learning threshold', () => {
  const state = adult()
  state.character.stats.learning = 80
  state.character.stats.intellect = 50
  state.household.resources.money = 8
  const attempted = choose(pending(state, 'common-exam-notice'), 'common-exam-notice', 'jinshi')
  assert.equal(attempted.world.flags['exam-registered'], true)
  assert.ok(attempted.scheduled.some(item => item.eventId === 'common-exam-pass'))
  assert.ok(attempted.scheduled.some(item => item.eventId === 'common-exam-fail'))
  const later = advance(attempted, 13)
  const result = openNextEvent(later)
  assert.equal(result.pending.eventId, 'common-exam-pass')
  const prefectural = choose(result, 'common-exam-pass', 'accept')
  assert.equal(prefectural.world.flags['exam-prefectural'], true)
  assert.equal(prefectural.world.flags['exam-passed'], undefined)
  const capital = choose(pending(prefectural, 'common-exam-capital'), 'common-exam-capital', 'attempt')
  const finalResult = openNextEvent(advance(capital, 13))
  assert.equal(finalResult.pending.eventId, 'common-exam-final-pass')
  const passed = choose(finalResult, 'common-exam-final-pass', 'accept')
  assert.equal(passed.world.flags['exam-passed'], true)
  assert.ok(passed.character.traits.includes('exam-passed'))
})

test('study can raise the learning used by the exam', () => {
  const state = adult()
  const studied = choose(pending(state, 'common-study'), 'common-study', 'study')
  assert.equal(studied.character.stats.learning, state.character.stats.learning + 3)
  assert.equal(studied.character.health, state.character.health - 1)
})

test('pass and market events are gated by the Tang capability rules', () => {
  const pass = events.find(event => event.id === 'common-pass')
  const market = events.find(event => event.id === 'common-market-contract')
  const commoner = adult()
  const servile = adult('farmer', { legalStatus: '私奴婢' })
  assert.ok(availableOptions(pass, commoner).some(option => option.id === 'apply'))
  assert.equal(availableOptions(pass, servile).length, 0)
  assert.ok(availableOptions(market, commoner).some(option => option.id === 'contract'))
  assert.equal(availableOptions(market, servile).length, 0)
})

test('borrowing an ox creates a return obligation and a later work event', () => {
  const state = adult()
  const borrowed = choose(pending(state, 'farmer-ox-loan'), 'farmer-ox-loan', 'borrow')
  assert.equal(borrowed.obligations['ox-loan'].status, 'open')
  assert.equal(borrowed.scheduled[0].eventId, 'farmer-ox-return')
  const later = advance(borrowed, 21)
  const opened = openNextEvent(later)
  assert.equal(opened.pending.eventId, 'farmer-ox-return')
  const returned = choose(opened, 'farmer-ox-return', 'work')
  assert.equal(returned.obligations['ox-loan'].status, 'settled')
})

test('a private slave can be released, then marriage and exam become available', () => {
  const servile = adult('farmer', { legalStatus: '私奴婢' })
  const released = choose(pending(servile, 'common-release'), 'common-release', 'release-work')
  assert.equal(released.household.legalStatus, '良人')
  assert.equal(released.household.registration.status, 'pending')
  assert.equal(released.world.flags.released, true)
  const registered = choose(pending(released, 'common-registration-check'), 'common-registration-check', 'register')
  assert.equal(registered.household.registration.status, 'registered')
  const marriage = events.find(event => event.id === 'common-marriage')
  assert.ok(availableOptions(marriage, registered).some(option => option.id === 'marry-free'))
})

test('the exam subject choice records jinshi or mingjing before the result', () => {
  const state = adult()
  state.character.stats.learning = 70
  state.character.stats.intellect = 50
  state.household.resources.money = 6
  const notice = events.find(event => event.id === 'common-exam-notice')
  assert.ok(availableOptions(notice, state).some(option => option.id === 'jinshi'))
  assert.ok(availableOptions(notice, state).some(option => option.id === 'mingjing'))
  const mingjing = choose(pending(state, 'common-exam-notice'), 'common-exam-notice', 'mingjing')
  assert.equal(mingjing.world.flags['exam-track-mingjing'], true)
  assert.equal(mingjing.world.flags['exam-track-jinshi'], undefined)
  assert.ok(mingjing.scheduled.some(item => item.eventId === 'common-exam-pass'))
})

test('after passing, waiting and office entry become a separate life stage', () => {
  const state = adult()
  state.world.flags['exam-passed'] = true
  const waiting = choose(pending(state, 'common-exam-waiting'), 'common-exam-waiting', 'seek')
  assert.equal(waiting.world.flags['office-seeking'], true)
  const office = choose(pending(waiting, 'common-office-entry'), 'common-office-entry', 'take')
  assert.equal(office.world.flags['office-entry'], true)
  assert.equal(office.character.role, 'official')
})

test('mourning pauses the exam and ends with a separate recovery event', () => {
  const state = adult()
  state.character.stats.learning = 80
  state.character.stats.intellect = 50
  const mourning = choose(pending(state, 'common-mourning'), 'common-mourning', 'observe')
  assert.equal(mourning.world.flags.mourning, true)
  const notice = events.find(event => event.id === 'common-exam-notice')
  assert.equal(availableOptions(notice, mourning).some(option => option.id === 'jinshi'), true)
  const later = advance(mourning, 751)
  const ended = openNextEvent(later)
  assert.equal(ended.pending.eventId, 'common-mourning-end')
  const recovered = choose(ended, 'common-mourning-end', 'return')
  assert.equal(recovered.world.flags.mourning, false)
})

test('mingfa, shu and suan are available as Tang exam subjects; xiucai is not offered', () => {
  const state = adult()
  state.character.stats.learning = 60
  state.character.stats.intellect = 60
  state.household.resources.money = 8
  const notice = events.find(event => event.id === 'common-exam-notice')
  const ids = availableOptions(notice, state).map(option => option.id)
  assert.ok(ids.includes('mingfa'))
  assert.ok(ids.includes('shu'))
  assert.ok(ids.includes('suan'))
  assert.ok(!ids.includes('xiucai'))
  const suan = choose(pending(state, 'common-exam-notice'), 'common-exam-notice', 'suan')
  assert.equal(suan.character.exam.track, 'suan')
  assert.equal(suan.character.exam.stage, 'registered')
})

test('an official serves, is evaluated, and may be promoted after three years of service', () => {
  const state = adult()
  const entry = choose(pending(state, 'common-office-entry'), 'common-office-entry', 'take')
  assert.equal(entry.character.office.status, 'serving')
  assert.equal(entry.character.office.title, '县尉')

  const evaluate = (before) => {
    let year = before
    year = choose(pending(year, 'official-duties'), 'official-duties', 'farm')
    year = choose(pending(year, 'official-duties'), 'official-duties', 'law')
    const grade = year.character.office.merit >= 4 ? 'accept-good' : year.character.office.merit >= 1 ? 'accept-mid' : 'accept-low'
    return choose(pending(year, 'official-evaluation'), 'official-evaluation', grade)
  }

  let office = evaluate(entry)
  assert.equal(office.character.office.evaluations, 1)
  assert.equal(office.character.office.merit, 0)
  office = evaluate(office)
  office = evaluate(office)
  assert.equal(office.character.office.evaluations, 3)

  const transfer = choose(pending(office, 'official-transfer'), 'official-transfer', 'promote')
  assert.equal(transfer.character.office.title, '县丞')
  assert.equal(transfer.character.office.evaluations, 0)
})

test('a graduate can take the teacher identity without losing the common events', () => {
  const state = adult()
  state.character.exam = { track: 'jinshi', stage: 'passed', attempts: 1, result: 'pass' }
  const taught = choose(pending(state, 'common-exam-waiting'), 'common-exam-waiting', 'teach')
  assert.equal(taught.character.role, 'teacher')
  assert.equal(roleProfile('teacher').label, '塾师')
  assert.ok(eligibleEvents(taught).length > 0)
  assert.equal(roleProfiles.farmer.startable, true)
  assert.equal(roleProfiles.teacher.startable, undefined)
})

test('an official who loses a parent leaves office and later returns', () => {
  const state = adult()
  const entry = choose(pending(state, 'common-office-entry'), 'common-office-entry', 'take')
  const mourning = choose(pending(entry, 'official-mourning'), 'official-mourning', 'leave')
  assert.equal(mourning.character.office.status, 'mourning')
  const later = advance(mourning, 751)
  const returned = openNextEvent(later)
  assert.equal(returned.pending.eventId, 'official-return')
  const back = choose(returned, 'official-return', 'return')
  assert.equal(back.character.office.status, 'serving')
})

test('a non-official mourning event does not fire for serving officials', () => {
  const state = adult()
  const entry = choose(pending(state, 'common-office-entry'), 'common-office-entry', 'take')
  assert.equal(eligibleEvents(entry).some(item => item.event.id === 'common-mourning'), false)
})
