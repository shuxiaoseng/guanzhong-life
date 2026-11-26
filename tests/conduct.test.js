import assert from 'node:assert/strict'
import test from 'node:test'
import { lifeChances } from '../src/data/life-config.js'
import { conductAt, deferredConductDebts } from '../src/data/events/conduct.js'
import { gameReducer, getLife, lifeKey, conclude, loadGame, saveGame } from '../src/game.js'
import { calendarDay, lifeDate } from '../src/life-date.js'
import { dispositionLabels } from '../src/disposition.js'

function act(game, type, option, matter) {
  const { state } = getLife(game)
  return gameReducer(game, { type, route: lifeKey(game.active), day: state.day, event: state.event?.id, option, matter })
}

function reload(game) {
  let json
  const storage = { getItem: () => json, setItem: (_, value) => { json = value } }
  saveGame(game, storage)
  return loadGame(storage)
}

function dateGame(game, year, month, day) {
  const route = lifeKey(game.active)
  const { period } = getLife(game)
  const date = lifeDate(period, calendarDay(year, month, day) - calendarDay(period.year))
  return { ...game, runs: { [route]: { ...game.runs[route], day: date.day, age: date.age } } }
}

function fixture(year, month, day, { familyCase = true, ties, role } = {}) {
  const game = gameReducer({ active: null, runs: {} }, { type: 'birth', dynasty: 'ming',
    period: 'wanli@1608', category: 'any', family: 'M76', seed: 7 })
  const route = lifeKey(game.active)
  const run = game.runs[route]
  const rules = { ...lifeChances, history: {}, milestones: {}, adultCareers: false, roleEvents: {}, dailyChoices: {},
    seriousIllness: [], sideJob: { ...lifeChances.sideJob, percent: 0 }, wartime: null,
    parentLoss: { father: { fromAge: 200 }, mother: { fromAge: 200 } },
    environment: { ...lifeChances.environment, householdPercent: 0 },
    personality: { ...lifeChances.personality, yanRoadCasePercent: familyCase ? 100 : 0 } }
  Object.assign(run, { birthDay: 0, dailyFrom: 0, born: true, chances: [{ fromAge: 0, rules }] })
  if (role || ties != null) {
    const date = lifeDate(getLife(game).period, calendarDay(1625, 1, 1) - calendarDay(1608))
    const id = 'test-prior-work@1625'
    const option = { id: 'work', title: '在外做工', outcome: '接下短工。', role,
      effects: ties == null ? {} : { ties: ties - getLife(game).family.initial.ties } }
    run.decisions = [{ age: date.age, day: date.day, event: id, option: 'work',
      scene: { ...date, id, title: '先前的活', place: '关中', options: [option], authored: true } }]
    run.reviewed = 1
  }
  return dateGame(game, year, month, day)
}

function choose(game, event, option) {
  const { state } = getLife(game)
  assert.equal(state.event?.id.split('@')[0], event)
  const chosen = act(game, 'choose', option)
  assert.notEqual(chosen, game)
  return act(chosen, 'review')
}

test('same seed relief changes one household’s trust and records a loan or a shortfall', () => {
  const start = fixture(1628, 4, 3, { familyCase: false })
  const sent = choose(start, 'relief-load', 'deliver')
  const borrowed = choose(start, 'relief-load', 'ask')
  const kept = choose(start, 'relief-load', 'keep')
  const state = game => getLife(game).state
  assert.equal(state(sent).disposition.matters['relief-load'].state, 'trusted')
  assert.equal(state(borrowed).disposition.matters['relief-load'].state, 'loan')
  assert.equal(state(reload(kept)).disposition.matters['relief-load'].state, 'unreported')
  assert.equal(state(kept).stats.means, state(sent).stats.means + 6.4)
  assert.deepEqual(dispositionLabels(state(kept)), [])
  const inquiry = dateGame(kept, 1628, 5, 3)
  assert.match(state(inquiry).event.dilemma, /沈家/)
  const repaired = choose(inquiry, 'conduct-matter-relief-load', 'repair')
  assert.equal(state(reload(repaired)).disposition.matters['relief-load'].state, 'repaired')
  assert.equal(conclude({ ...state(repaired), death: { cause: '离世', description: '这一生终了。' } })
    .moments.some(moment => moment.label === '仍牵涉的人'), false)

  const refused = choose(fixture(1628, 4, 3, { familyCase: false, ties: 8 }), 'relief-load', 'ask')
  const decided = choose(refused, 'relief-load-answer', 'deliver')
  assert.equal(state(decided).disposition.matters['relief-load'].state, 'trusted')
})

test('deferred conduct debts stay listed and can be settled once after reload', () => {
  const start = fixture(1628, 4, 3, { familyCase: false })
  const kept = choose(start, 'relief-load', 'keep')
  const inquiry = dateGame(kept, 1628, 5, 3)
  const deferred = choose(inquiry, 'conduct-matter-relief-load', 'defer')
  const oneYearLater = reload(dateGame(deferred, 1629, 5, 4))
  const { state } = getLife(oneYearLater)
  assert.equal(state.event, null)
  assert.deepEqual(deferredConductDebts(state).map(({ id, canPay, local }) => [id, canPay, local]), [['relief-load', true, true]])
  const payment = act(oneYearLater, 'repay-matter', null, 'relief-load')
  const paid = getLife(reload(payment)).state
  assert.equal(paid.pending.event.id.split('@')[0], 'conduct-repay-relief-load')
  assert.equal(paid.stats.means, state.stats.means - 8)
  assert.deepEqual(deferredConductDebts(paid), [])
  const reviewed = act(payment, 'review')
  assert.equal(act(reviewed, 'repay-matter', null, 'relief-load'), reviewed)
})

test('a renewed inquiry requires a previous shortfall and later means to pay', () => {
  const start = fixture(1628, 4, 3, { familyCase: false })
  const deferred = choose(dateGame(choose(start, 'relief-load', 'keep'), 1628, 5, 3),
    'conduct-matter-relief-load', 'defer')
  const { family, state } = getLife(dateGame(deferred, 1629, 5, 4))
  const id = 'relief-load'
  const matter = { ...state.disposition.matters[id], deferredWithoutFunds: true }
  const earlierShortfall = { ...state, disposition: { ...state.disposition, matters: { [id]: matter } } }
  const lookup = status => conductAt('ming', family, state, status, 7)
  assert.equal(lookup(state), null)
  assert.equal(lookup({ ...earlierShortfall, stats: { ...state.stats, means: 0 } }), null)
  assert.equal(lookup(earlierShortfall)?.options[0].id, 'repair')
})

test('two independent wage choices form traits and later contrary choices can remove them', () => {
  let game = fixture(1626, 4, 10, { role: '雇工', familyCase: false })
  game = choose(game, 'wage-share-0', 'hold')
  assert.deepEqual(dispositionLabels(getLife(game).state), [])
  game = choose(dateGame(game, 1626, 5, 10), 'conduct-matter-wage-share-0', 'repair')
  game = choose(dateGame(game, 1633, 4, 10), 'wage-share-1', 'hold')
  assert.deepEqual(dispositionLabels(getLife(game).state), ['乘隙取利'])
  assert.deepEqual(dispositionLabels(getLife(reload(game)).state), ['乘隙取利'])
  game = choose(dateGame(game, 1633, 5, 10), 'conduct-matter-wage-share-1', 'repair')
  game = choose(dateGame(game, 1642, 4, 10), 'wage-share-2', 'settle')
  game = choose(dateGame(game, 1642, 8, 10), 'conduct-matter-wage-share-2', 'decline')
  game = choose(dateGame(game, 1649, 4, 10), 'wage-share-3', 'settle')
  assert.deepEqual(dispositionLabels(getLife(game).state), ['守约'])
  game = choose(dateGame(game, 1649, 8, 10), 'conduct-matter-wage-share-3', 'decline')
  game = dateGame(game, 1657, 4, 10)
  const { state } = getLife(game)
  assert.ok(state.event?.options.some(option => option.id === 'guarantee'), state.event?.id)
})

test('same family loss allows seeking evidence, being cleared, and joining or leaving without confusing the outcomes', () => {
  const game = fixture(1628, 4, 3)
  const state = game => getLife(game).state
  const staying = choose(game, 'family-levy-loss', 'evidence')
  assert(!state(staying).parents.includes('父亲'))
  assert.equal(state(reload(staying)).role, '雇工')
  const established = fixture(1628, 4, 3, { role: '匠人' })
  assert.equal(state(reload(choose(established, 'family-levy-loss', 'stay'))).role, '匠人')
  const appeal = choose(dateGame(staying, 1628, 4, 18), 'family-levy-appeal', 'submit')
  assert.equal(state(dateGame(appeal, 1628, 6, 17)).event.id.split('@')[0], 'family-levy-appeal-result')
  const moved = choose(game, 'family-levy-loss', 'leave')
  assert.equal(state(moved).place, '内陆')
  const questions = dateGame(moved, 1628, 4, 15)
  const cleared = choose(questions, 'family-levy-question', 'witness')
  const suspected = choose(questions, 'family-levy-question', 'wait')
  assert.equal(state(cleared).disposition.standing.authority, 'cleared')
  assert.equal(state(suspected).disposition.standing.authority, 'suspected')
  assert.deepEqual(dispositionLabels(state(suspected)), [])
  const invite = dateGame(suspected, 1628, 4, 27)
  const shelter = choose(invite, 'family-levy-group', 'shelter')
  assert.equal(state(dateGame(shelter, 1628, 5, 7)).event.id.split('@')[0], 'family-levy-shelter-end')
  const joined = choose(invite, 'family-levy-group', 'join')
  const harm = choose(dateGame(joined, 1628, 5, 17), 'family-levy-harm', 'take-part')
  assert.equal(state(harm).disposition.standing.authority, 'pursued')
  assert.deepEqual(dispositionLabels(state(harm)), [])
  const exitDay = dateGame(harm, 1628, 7, 17)
  const exit = conductAt('ming', getLife(exitDay).family, state(exitDay), state(exitDay), 7)
  assert.equal(exit.id, 'family-levy-exit')
  const home = choose(exitDay, 'family-levy-exit', 'return')
  const replay = state(reload(home))
  assert.equal(replay.place, '关中')
  assert.equal(replay.role, '雇工')
  assert.equal(replay.disposition.standing.group, 'left')
  assert.equal(replay.disposition.standing.authority, 'pursued')
  assert.equal(replay.disposition.matters['family-levy-harm'].state, 'known')
  const ending = conclude({ ...replay, death: { cause: '离世', description: '这一生终了。' } })
  assert(ending.moments.some(moment => moment.detail.includes('方成')))
  assert(ending.moments.some(moment => moment.detail.includes('回到原籍')))
})
