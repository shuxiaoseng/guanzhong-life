import assert from 'node:assert/strict'
import test from 'node:test'
import { lifeChances } from '../src/data/life-config.js'
import { educationPolicyAt, donationOpen } from '../src/education-policy.js'
import { policyExamScene } from '../src/data/events/education.js'
import { educationEpisodeScene } from '../src/data/events/episodes/education.js'
import { gameReducer, getLife, lifeKey, loadGame } from '../src/game.js'
import { familiesFor } from '../src/data/calendar.js'
import { milestonesAt } from '../src/data/events/milestones.js'
import { calendarDay, firstDayOfAge } from '../src/life-date.js'
import { adultCareerEventsAt } from '../src/data/events/adult-careers.js'
import { currentOrigin, resolveOrigin } from '../src/origins.js'

function fixture({ dynasty = 'ming', period = 'wanli@1600', family = 'M31', age = 16, rules = {} } = {}) {
  let game = gameReducer({ active: null, runs: {} }, { type: 'birth', dynasty, period, category: 'any', family, seed: 7 })
  const route = lifeKey(game.active)
  const start = getLife(game).period
  const configuration = {
    ...lifeChances, history: {}, roleEvents: {}, dailyChoices: {}, seriousIllness: [], banditry: null, environment: null,
    parentLoss: { father: { fromAge: 200 }, mother: { fromAge: 200 } },
    wartime: { globalImpactPercent: 0 }, sideJob: { ...lifeChances.sideJob, percent: 0 },
    accident: { ...lifeChances.accident, road: { fromAge: 200, percent: 0 } },
    ...rules,
  }
  Object.assign(game.runs[route], { birthDay: 0, dailyFrom: 0, born: true, age,
    day: firstDayOfAge({ year: start.year }, age), chances: [{ fromAge: 0, rules: configuration }] })
  const state = () => getLife(game).state
  const act = (type, option) => {
    const current = state()
    const next = gameReducer(game, { type, option, route, day: current.day, event: current.event?.id })
    assert.notEqual(next, game, current.event?.title)
    game = next
  }
  const jump = age => Object.assign(game.runs[route], {
    age, day: firstDayOfAge({ year: start.year }, age + 1) - 1,
  })
  return { state, act, jump, game: () => game, start }
}

function reach(run, prefix) {
  for (let step = 0; step < 45; step++) {
    const state = run.state()
    if (!state.pending && state.event?.id.startsWith(prefix)) return
    if (state.pending) run.act('review')
    else if (state.event) run.act('choose', state.event.options[0].id)
    else run.act('skip')
  }
  assert.fail(`Could not reach ${prefix}`)
}

test('period policy, academic qualification and family funds constrain the exam options', () => {
  const status = { rules: lifeChances, stats: { means: 4, learning: 70, ties: 20 }, education: {} }
  const options = (dynasty, year) => policyExamScene(dynasty, 22, year, status).options
  assert(!options('ming', 1630).some(option => option.exam))
  status.education.shengyuan = true
  assert(!options('ming', 1630).some(option => option.exam))
  status.stats.ties = 60
  assert(options('ming', 1630).some(option => option.id === 'borrow'))
  assert(!options('ming', 1630).some(option => option.id === 'attempt'))
  status.stats.means = 40
  assert(options('ming', 1630).some(option => option.id === 'attempt'))
  assert(options('tang', 736).some(option => option.exam === 'tang-mingjing'))
  assert(educationPolicyAt('ming', 1630, lifeChances).examCost > educationPolicyAt('ming', 1500, lifeChances).examCost)
})

test('older scholars can enter school and subsequent exam years coexist with family milestones', () => {
  const family = familiesFor('ming', 'wanli@1599').find(family => family.id === 'M31')
  const status = { rules: lifeChances, role: '读书人', education: {}, military: false,
    stats: { means: 50, learning: 70, ties: 60 } }
  assert(milestonesAt('ming', family, 32, 1631, status).some(event => event.id === 'school-entry-32'))
  status.education.shengyuan = true
  const events = milestonesAt('ming', family, 34, 1633, status)
  assert(events.some(event => event.id === 'exam-34'))
  assert(events.some(event => event.id === 'family-path'))
  status.role = '代书'
  status.education.juren = true
  assert(!milestonesAt('ming', family, 34, 1633, status).some(event => event.id === 'exam-34'))
})

test('a Ming scholar earns student status before taking the late-Ming exam through normal choices', () => {
  const enrollment = { ...lifeChances.optionSuccess['ming-school-entry'], basePercent: 100, minPercent: 100, maxPercent: 100, weights: {} }
  const run = fixture({ rules: {
    optionSuccess: { ...lifeChances.optionSuccess, 'ming-school-entry': enrollment },
    exam: Object.fromEntries(['ming', 'ming-huishi'].map(id => [id, { basePercent: 100, minPercent: 100, maxPercent: 100, weights: {} }])),
  } })
  const { state, act, jump } = run
  jump(16)
  act('choose', 'school')
  act('review')
  act('skip')
  act('choose', 'ask')
  act('review')
  act('skip')
  act('choose', 'agree')
  act('review')
  jump(18)
  assert.equal(state().event.title, '先取得生员资格')
  act('choose', 'enter')
  act('review')
  act('skip')
  act('choose', 'hear')
  assert.equal(state().education.shengyuan, true)
  assert.equal(getLife(loadGame({ getItem: () => JSON.stringify(run.game()) })).state.education.shengyuan, true)
  act('review')
  jump(21)
  assert.equal(state().event.title, '核乡试资格与盘缠')
  const means = state().stats.means
  act('choose', 'attempt')
  assert.equal(state().stats.means, means - 16)
  act('review')
  act('skip')
  assert.equal(state().event.title, '到了考地，先安排食宿')
  act('choose', 'save')
  act('review')
  act('skip')
  act('choose', 'refuse')
  act('review')
  act('skip')
  act('choose', 'steady')
  act('review')
  act('skip')
  assert.equal(state().role, '读书人')
  act('choose', 'read')
  assert.equal(state().role, '举人')
  assert.equal(state().education.juren, true)
  reach(run, 'ming-juren-visitors@')
  act('choose', 'greet')
  reach(run, 'ming-juren-direction@')
  act('choose', 'teach')
  assert.equal(state().role, '塾师')
  assert.equal(state().education.juren, true)
  reach(run, 'ming-juren-pupil@')
  act('choose', 'renew')
  reach(run, 'ming-huishi-')
  assert.equal(state().month, 2)
  assert.equal((state().year - 5) % 3, 0)
  act('choose', 'attempt')
  for (const [node, option] of [['inn', 'save'], ['access', 'verify'], ['sitting', 'steady'], ['results', 'read'], ['passed', 'palace']]) {
    reach(run, `episode-exam-${node}@`)
    act('choose', option)
  }
  const restored = getLife(loadGame({ getItem: () => JSON.stringify(run.game()) })).state
  assert.equal(restored.education.mingJinshi, true)
  assert.equal(restored.role, '塾师')
  reach(run, 'ming-jinshi-office@')
  act('choose', 'take')
  reach(run, 'career-first-duty@')
  assert.equal(state().role, '低阶文官')
})

test('Ming solicitation follows its configured chance, can be refused, and payment is a real cost', () => {
  const base = educationPolicyAt('ming', 1630, lifeChances)
  const episode = { kind: 'exam', node: 'access', exam: 'ming', key: 'exam-22@1630' }
  const state = { stats: { means: 20 } }
  assert(!educationEpisodeScene({ ...episode, educationPolicy: { ...base, solicitationPercent: 0 } }, {}, state, 7)
    .options.some(option => option.id === 'pay-broker'))
  const scene = educationEpisodeScene({ ...episode, educationPolicy: { ...base, solicitationPercent: 100 } }, {}, state, 7)
  assert(scene.options.some(option => option.id === 'refuse'))
  assert.equal(scene.options.find(option => option.id === 'pay-broker').effects.means, -8)
})

test('paid donations can complete registration after a closure, while a new payment is blocked', () => {
  const rules = { ...lifeChances, educationPolicies: { ...lifeChances.educationPolicies,
    donation: { ...lifeChances.educationPolicies.donation, percent: 100 } } }
  const run = fixture({ family: 'M12', age: 32, rules: { ...rules, milestones: {}, roleEvents: { 'ming-candidate-post': 100 } } })
  const { state, act } = run
  act('skip')
  assert.equal(state().event.title, '纳资入监的事例还开着')
  act('choose', 'verify')
  act('review')
  act('skip')
  const before = state().stats.means
  act('choose', 'pay')
  assert.equal(state().stats.means, before - 35)
  assert(!state().education.jiansheng)
  act('review')
  act('skip')
  act('choose', 'candidate')
  assert(state().education.jiansheng && state().education.candidate)
  const loaded = loadGame({ getItem: () => JSON.stringify(run.game()) })
  assert(getLife(loaded).state.education.jiansheng)
  act('review')
  run.jump(33)
  assert.equal(state().event.id.split('@')[0], 'ming-candidate-post')
  act('choose', 'accept')
  act('review')
  act('skip')
  act('choose', 'take-post')
  assert.equal(state().role, '低阶文官')
  assert.equal(state().education.candidate, false)
  assert(donationOpen({ year: 1632, month: 6 }, rules))
  assert(!donationOpen({ year: 1633, month: 1 }, rules))
  const closed = educationEpisodeScene({ kind: 'ming-donation', node: 'payment' }, { year: 1633, month: 1 }, { rules, stats: { means: 99 } }, 7)
  assert(!closed.options.some(option => option.id === 'pay'))
})

test('borrowed funds and the two Tang subjects persist through the normal exam and save replay', () => {
  for (const [path, role] of [['borrow', '贡举及第者'], ['attempt-mingjing', '明经及第者']]) {
    const passing = { basePercent: 100, minPercent: 100, maxPercent: 100, weights: {} }
    const run = fixture({ dynasty: 'tang', period: 'kaiyuan', family: 'T41', rules: {
      exam: { tang: passing, 'tang-mingjing': passing },
    } })
    const { act, jump, state } = run
    jump(16)
    act('choose', 'school')
    act('review')
    act('skip')
    act('choose', 'ask')
    act('review')
    act('skip')
    act('choose', 'agree')
    act('review')
    jump(22)
    assert.equal(state().event.title, '州县举送与贡举科目')
    act('choose', path)
    if (path === 'borrow') assert.equal(state().education.examLoan, true)
    const restored = getLife(loadGame({ getItem: () => JSON.stringify(run.game()) })).state
    assert.equal(restored.episode.educationPolicy.id, 'tang-gongju')
    act('review')
    act('skip')
    act('choose', 'save')
    act('review')
    act('skip')
    assert.equal(state().event.title, '投牒以后，是否投行卷')
    act('choose', 'self')
    act('review')
    act('skip')
    act('choose', 'steady')
    act('review')
    act('skip')
    act('choose', 'read')
    assert.equal(state().role, role)
    act('review')
    act('skip')
    assert.equal(state().event.title, '及第以后，还须另候选官')
    act('choose', 'return')
    reach(run, 'tang-career-selection@')
    assert.equal(state().role, role)
    act('choose', 'register')
    reach(run, 'tang-career-review@')
    act('choose', 'take')
    assert.equal(state().role, '低阶文官')
    assert.ok(state().education.tangDegree)
  }
})

test('adult opportunities distinguish an official family, a local family shop and a military register', () => {
  const period = 'wanli@1600'
  const families = familiesFor('ming', period)
  const date = { age: 28, day: 11000, month: 4, absoluteDay: calendarDay(1628, 4, 1), year: 1628 }
  const stateFor = (id, overrides) => {
    const family = resolveOrigin(families.find(item => item.id === id), 'ming', period, 7)
    const status = { rules: lifeChances, completed: new Map(), education: {}, military: false, place: family.place,
      origin: currentOrigin(family.origin), stats: { means: 28, learning: 68, ties: 52 }, ...overrides }
    return { status, family, events: (day = date, state = status) => adultCareerEventsAt('ming', family, day, state) }
  }
  const degree = { day: date.day - 30 }
  const scholar = { education: { juren: true }, completed: new Map([['degree-juren', degree]]) }
  const poor = stateFor('M31', scholar)
  const connected = stateFor('M36', scholar)
  const options = (events, id) => events.find(event => event.id === id)?.options ?? []
  assert(options(poor.events(), 'ming-juren-visitors').some(choice => choice.id === 'sponsor'))
  assert(!options(poor.events(), 'ming-juren-visitors').some(choice => choice.id === 'introduction'))
  assert(options(connected.events(), 'ming-juren-visitors').some(choice => choice.id === 'introduction'))
  assert(!options(connected.events(date, { ...connected.status, place: '河西' }), 'ming-juren-visitors').some(choice => choice.id === 'introduction'))

  const sponsored = new Map([...scholar.completed, ['ming-juren-visitors', { day: date.day - 240, option: 'sponsor', place: poor.family.place }],
    ['ming-juren-direction', { option: 'school-post', day: date.day - 200 }]])
  assert(options(poor.events(date, { ...poor.status, completed: sponsored }), 'ming-juren-obligation').some(choice => choice.id === 'review'))
  sponsored.set('degree-huishi-failed', { day: date.day - 400 })
  assert(options(poor.events(date, { ...poor.status, completed: sponsored }), 'ming-juren-school-post').some(choice => choice.role === '教谕'))

  const clerk = stateFor('M62', { role: '账房' })
  const wageClerk = stateFor('M31', { role: '账房' })
  assert(options(clerk.events(), 'adult-ledger-client').some(choice => choice.id === 'family'))
  assert(!options(wageClerk.events(), 'adult-ledger-client').some(choice => choice.id === 'family'))
  const relocated = { ...clerk.status, place: '河西', role: '雇工',
    completed: new Map([['adult-ledger-client', { option: 'family', place: clerk.family.place, day: date.day - 250 }]]) }
  assert.deepEqual(options(clerk.events(date, relocated), 'adult-ledger-new-town').map(choice => choice.id), ['outside', 'decline'])

  const military = stateFor('M41', { role: '雇工' })
  const notice = options(military.events(), 'ming-household-service')
  assert(notice.some(choice => choice.id === 'contribute'))
  assert(!notice.some(choice => choice.military))
  assert(!wageClerk.events().some(event => event.id === 'ming-household-service'))
  const replacement = { ...military.status, origin: { ...military.status.origin, people: {
    ...military.status.origin.people, father: { known: true, status: 'dead' },
  } }, completed: new Map([['ming-household-service', { option: 'verify', day: date.day - 365 }]]) }
  const response = options(military.events(date, replacement), 'ming-household-replacement')
  assert(response.some(choice => choice.id === 'report' && choice.military === true))
  assert(response.some(choice => choice.id === 'petition' && choice.military === undefined))

  const worker = { ...wageClerk.status, role: '雇工', completed: new Map([['daylabor-referral',
    { option: 'take', place: wageClerk.family.place, day: date.day - 121 }]]) }
  assert(options(wageClerk.events(date, worker), 'adult-long-work').some(choice => choice.id === 'renew'))
  assert(!wageClerk.events(date, { ...worker, place: '河西' }).some(event => event.id === 'adult-long-work'))
})

test('a Ming military family stays civilian until the player reports for a confirmed vacancy', () => {
  const run = fixture({ family: 'M41', age: 24, rules: {
    parentLoss: { father: { fromAge: 28, startPercent: 100, perYear: 0, maxPercent: 100 }, mother: { fromAge: 200 } },
  } })
  reach(run, 'ming-household-service@')
  run.act('choose', 'verify')
  assert.equal(run.state().military, false)
  reach(run, 'bereavement-父亲@')
  run.act('choose', 'send')
  reach(run, 'ming-household-replacement@')
  assert.equal(run.state().military, false)
  run.act('choose', 'report')
  const restored = getLife(loadGame({ getItem: () => JSON.stringify(run.game()) })).state
  assert.equal(restored.role, '军士')
  assert.equal(restored.military, true)
})
