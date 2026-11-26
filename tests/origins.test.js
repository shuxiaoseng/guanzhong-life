import assert from 'node:assert/strict'
import test from 'node:test'
import { additionalHouseholds } from '../src/data/origin-households.js'
import { apprenticeships, familyApprenticeships } from '../src/data/origin-apprenticeships.js'
import { householdRows } from '../src/data/households.js'
import { familiesFor, originGroups } from '../src/data/calendar.js'
import { eraGroups, periodIdFor } from '../src/data/eras.js'
import { annualScene } from '../src/data/events/annual.js'
import { milestonesAt } from '../src/data/events/milestones.js'
import { dailyChoiceAt } from '../src/daily-life.js'
import { randomFor } from '../src/event-chances.js'
import { conclude, drawFamily, gameReducer, getLife, lifeKey, loadGame, saveGame } from '../src/game.js'
import { learnedLessons } from '../src/apprenticeships.js'
import { firstDayOfAge, lifeDate } from '../src/life-date.js'
import { eventsAtAge, outcomeFor } from '../src/life-events.js'
import { episodeEvent } from '../src/life-episodes.js'
import { originSceneAt } from '../src/origin-events.js'
import { currentOrigin, originPeople, resolveOrigin, updateOrigin } from '../src/origins.js'
import { youthDecisionFollowUpAt } from '../src/data/events/origin-decisions.js'
import { adultHousingLabel, housingAfter } from '../src/data/events/adult-housing.js'
import { adultDebtAt, outstandingDebts } from '../src/data/events/adult-debts.js'
import { environmentScene } from '../src/data/events/environment.js'
import { roleEventsAt } from '../src/story-events.js'

const empty = { active: null, runs: {} }
const birth = (dynasty, period, family, seed = 7) => gameReducer(empty,
  { type: 'birth', dynasty, period, category: 'any', family, seed })

function reload(game) {
  let json
  const storage = { getItem: () => json, setItem: (_, value) => { json = value } }
  saveGame(game, storage)
  return loadGame(storage)
}

function act(game, type, option) {
  const { state } = getLife(game)
  return gameReducer(game, { type, route: lifeKey(game.active), day: state.day, event: state.event?.id, option })
}

const defaultPick = event => event.id.startsWith('later-household@') ? 'wait' : event.options[0].id
function nextChoice(game, eventId, pick = defaultPick) {
  for (let step = 0; step < 250; step++) {
    const { state } = getLife(game)
    if (!state.pending && state.event?.id.startsWith(`${eventId}@`)) return game
    assert.ok(!state.finished, `Life ended before ${eventId}`)
    if (!state.born) game = act(game, 'grow')
    else if (state.pending) game = act(game, 'review')
    else if (state.event) game = act(game, 'choose', pick(state.event))
    else game = act(game, 'skip')
  }
  assert.fail(`Unreachable event ${eventId}`)
}

test('the open-ended catalog has valid families in every era and respects specific regimes', () => {
  const found = new Set()
  for (const [dynasty, groups] of Object.entries(eraGroups)) {
    for (const era of groups.flatMap(group => group.entries)) {
      for (let year = era.from; year <= era.to; year++) {
        const period = periodIdFor(era, year)
        for (const category of Object.keys(originGroups)) {
          const families = familiesFor(dynasty, period, category)
          assert.ok(families.length, `${dynasty} ${period} ${category}`)
          families.forEach(family => found.add(family.id))
        }
      }
    }
  }
  const catalogIds = [...householdRows.map(row => row[0]), ...additionalHouseholds.map(family => family.id)]
  assert.equal(new Set(catalogIds).size, catalogIds.length)
  assert.deepEqual(found, new Set(catalogIds))
  assert(!familiesFor('tang', 'kaiyuan').some(family => family.id === 'T67'))
  assert(familiesFor('tang', 'dazhong').some(family => family.id === 'T67'))
  assert(!familiesFor('tang', 'shenlong-zhou').some(family => family.id === 'T61'))
  assert(familiesFor('tang', 'shenlong').some(family => family.id === 'T61'))
  assert(!familiesFor('ming', 'hongguang').some(family => family.id === 'M73'))
  assert(familiesFor('ming', 'yongli').some(family => family.id === 'M73'))
})

test('ordinary random starts resolve a stable profile, while explicit legacy lives replay their original events', () => {
  const seed = Array.from({ length: 500 }, (_, n) => n).find(n =>
    drawFamily('tang', 'any', 'kaiyuan', () => randomFor(n, 'origin:family:tang:kaiyuan:any')).id === 'T11')
  assert.notEqual(seed, undefined)
  const first = birth('tang', 'kaiyuan', undefined, seed)
  assert.equal(getLife(first).family.id, 'T11')
  assert.deepEqual(getLife(first).family, getLife(birth('tang', 'kaiyuan', undefined, seed)).family)
  assert.deepEqual(originPeople(getLife(reload(first)).family), originPeople(getLife(first).family))
  assert.equal(getLife(nextChoice(first, 'origin-childhood')).state.age, 8)

  const legacy = nextChoice(birth('tang', 'kaiyuan', 'T11', seed), 'childhood')
  const recorded = reload(act(legacy, 'choose', 'learn'))
  assert.equal(getLife(recorded).family.origin, undefined)
  assert.equal(getLife(recorded).state.pending.event.id, 'childhood@744')
  assert.equal(getLife(recorded).state.pending.option.id, 'learn')
})

test('an adoption reveals only what is known, and a lost parent can regain contact without becoming a caretaker', () => {
  const orphan = getLife(birth('ming', 'wanli@1600', 'M64'))
  assert.deepEqual(orphan.state.parents, [])
  assert.deepEqual(orphan.state.origin.care, ['fosterFather', 'fosterMother'])
  assert.match(originPeople(orphan.family)[1][1], /已故/)

  for (const [dynasty, period, id, parent] of [
    ['tang', 'kaiyuan', 'T66', 'mother'],
    ['ming', 'wanli@1600', 'M68', 'father'],
  ]) {
    const born = birth(dynasty, period, id)
    const initial = getLife(born)
    const role = parent === 'mother' ? '生母' : '生父'
    assert.match(new Map(originPeople(initial.family)).get(role), parent === 'mother' ? /^不详$/ : /下落不明/)
    const child = nextChoice(born, 'origin-childhood')
    const youth = nextChoice(act(child, 'choose', 'outside'), 'origin-youth')
    assert(youth)
    const resumed = getLife(reload(act(youth, 'choose', 'trace')))
    assert.equal(resumed.state.origin.people[parent].status, 'alive')
    assert.equal(resumed.state.origin.people[parent].known, true)
    assert.deepEqual(resumed.state.origin.care, initial.state.origin.care)
    assert.notEqual(new Map(originPeople(resumed.family, resumed.state.origin)).get(role),
      new Map(originPeople(resumed.family)).get(role))
  }
})

test('a wealthy childhood can lead to different real work and adult choices', () => {
  const start = birth('ming', 'wanli@1600', 'M62')
  const optionsAfter = (first, second) => {
    const childhood = nextChoice(start, 'origin-childhood')
    const youth = nextChoice(act(childhood, 'choose', first), 'origin-youth')
    const livelihood = nextChoice(act(youth, 'choose', second), 'origin-livelihood')
    const choices = getLife(livelihood).state.event.options
    const recall = nextChoice(act(livelihood, 'choose', 'work'), 'origin-recall')
    return { choices, recall: getLife(recall).state.event.options[0].title }
  }
  const learned = optionsAfter('household', 'household')
  const spent = optionsAfter('outside', 'spend')
  assert.equal(learned.choices.find(option => option.id === 'take-family-business')?.role, '店主')
  assert.ok(spent.choices.some(option => option.id === 'clear-old-account'))
  assert.ok(!spent.choices.some(option => option.id === 'take-family-business'))
  assert.match(spent.recall, /欠账/)
  assert.notEqual(learned.recall, spent.recall)
})

test('every available household has an authored story or occupations to learn from', () => {
  const families = new Map()
  for (const [dynasty, groups] of Object.entries(eraGroups)) {
    for (const era of groups.flatMap(group => group.entries)) {
      for (let year = era.from; year <= era.to; year++) {
        const period = periodIdFor(era, year)
        for (const family of familiesFor(dynasty, period)) {
          if (!families.has(family.id)) families.set(family.id, resolveOrigin(family, dynasty, period, 7))
        }
      }
    }
  }
  assert.equal(families.size, householdRows.length + additionalHouseholds.length)
  assert.equal(Object.keys(familyApprenticeships).length, 113)
  const profiles = new Set()
  for (const family of families.values()) {
    const { id, origin, place, initial } = family
    if (origin.narrative) {
      assert.equal(origin.apprenticeships, undefined, id)
      for (const { lesson } of origin.narrative.paths) {
        if (lesson) assert.ok(apprenticeships[lesson.skill] && (lesson.label || origin.people[lesson.mentor]), id)
      }
    } else {
      assert.deepEqual(Object.keys(origin.apprenticeships), ['father', 'mother'], id)
      assert.ok(Object.values(origin.apprenticeships).every(skill => apprenticeships[skill]), id)
    }
    const year = 1600
    const status = { origin: currentOrigin(origin), stats: initial, place, completed: new Map() }
    const household = milestonesAt(origin.dynasty, family, 26, year, { ...status, stats: { ...initial, means: 0 }, rules: {} })[0]
    assert.equal(household.id, 'household', id)
    assert.ok(household.options.some(option => option.id === 'temporary'), id)
    assert.ok(!household.options.some(option => option.id === 'leave' || option.id === 'marry'), id)
    const childhood = originSceneAt(family, 8, year, status)
    for (const first of childhood.options) {
      const withChildhood = { ...status, completed: new Map([['origin-childhood', { option: first.id, lesson: first.originLesson && { ...first.originLesson, place } }]]) }
      const youth = originSceneAt(family, 12, year + 4, withChildhood)
      for (const second of youth.options) {
        const completed = new Map(withChildhood.completed)
        completed.set('origin-youth', { option: second.id, lesson: second.originLesson && { ...second.originLesson, place } })
        const options = originSceneAt(family, 16, year + 8, { ...status, completed }).options
        assert.equal(options.find(option => option.id === 'work')?.role, '雇工', id)
        assert.equal(options.find(option => option.id === 'market-trial')?.episode.data.workProfile, 'labor', id)
        for (const option of options) if (option.episode) profiles.add(option.episode.data.workProfile)
      }
    }
  }
  assert.equal(profiles.size, 18, [...profiles].join(', '))
})

test('both dynasties let ferry children follow either parent, work elsewhere and use only recorded lessons', () => {
  for (const [dynasty, period, id, seed] of [
    ['tang', 'kaiyuan', 'T10', 56], ['ming', 'wanli@1600', 'M17', 28],
  ]) {
    const childhood = nextChoice(birth(dynasty, period, undefined, seed), 'origin-childhood')
    assert.equal(getLife(childhood).family.id, id)
    const follow = parent => {
      const youth = nextChoice(act(childhood, 'choose', parent), 'origin-youth')
      const livelihood = nextChoice(act(youth, 'choose', parent), 'origin-livelihood')
      const work = act(livelihood, 'choose', 'work')
      assert.equal(getLife(work).state.role, '雇工')
      const adult = nextChoice(work, 'origin-recall')
      return { livelihood: getLife(livelihood), adult, ...getLife(reload(adult)) }
    }
    const boat = follow('father')
    const accounts = follow('mother')
    assert.equal(boat.livelihood.state.event.options.find(option => option.id === 'ferry').episodeStart.resolution.role, '船工')
    const ledgerOption = accounts.livelihood.state.event.options.find(option => option.id === 'ferryLedger')
    assert.equal(ledgerOption.episodeStart?.resolution.role, '账房')
    assert(!accounts.livelihood.state.event.options.some(option => option.id === 'ferry'))
    assert.equal(boat.state.event.options[0].id, 'ferry')
    assert.equal(accounts.state.event.options[0].id, 'ferryLedger')
    assert.ok(learnedLessons(boat.state).every(lesson => lesson.mentor === 'father'))

    const youth = nextChoice(act(childhood, 'choose', 'father'), 'origin-youth')
    const mixed = getLife(nextChoice(act(youth, 'choose', 'mother'), 'origin-livelihood')).state
    assert.ok(['ferry', 'ferryLedger'].every(skill => mixed.event.options.some(option => option.id === skill)))

    const otherPlace = boat.state.place === '江南' ? '洛阳' : '江南'
    assert.equal(originSceneAt(boat.family, 24, boat.state.year, { ...boat.state, place: otherPlace }), null)
    const canAskBoat = state => annualScene('accident', boat.family, 24, state).options.some(option => option.id === 'ferryman')
    assert.equal(canAskBoat(boat.state), true)
    assert.equal(canAskBoat({ ...boat.state, place: otherPlace }), false)
    const used = getLife(reload(act(boat.adult, 'choose', 'ferry'))).state
    assert.equal(canAskBoat(used), false)

    const prior = new Map(accounts.state.completed)
    prior.delete('daily-copy-receipt')
    const overseasAccounts = { ...accounts.state, completed: prior, place: otherPlace, role: '雇工', episodes: [],
      stats: { ...accounts.state.stats, intellect: 0 }, rules: { dailyChoices: { 'daily-copy-receipt': 100 } } }
    const event = dailyChoiceAt(seed, { age: 24, day: accounts.state.day }, { family: accounts.family, status: overseasAccounts })
    assert.ok(event?.options.some(option => option.id === 'old-ledger'))
    const optionsAt34 = milestonesAt(dynasty, accounts.family, 34, accounts.state.year + 10, accounts.state)
      .find(candidate => candidate.id === 'family-path').options
    assert.ok(optionsAt34.some(option => option.id === 'ferryLedger'))
    assert(!optionsAt34.some(option => option.id === 'ferry'))
  }
})

test('the Tang ferry trial separates starting, verifying, finishing and accepting the next job across reloads', () => {
  const childhood = nextChoice(birth('tang', 'kaiyuan', undefined, 56), 'origin-childhood')
  const youth = nextChoice(act(childhood, 'choose', 'mother'), 'origin-youth')
  const livelihood = nextChoice(act(youth, 'choose', 'mother'), 'origin-livelihood')
  const initial = getLife(livelihood).state
  const started = reload(act(livelihood, 'choose', 'ferryLedger'))
  assert.equal(getLife(started).state.stats.means, initial.stats.means)
  assert.equal(getLife(started).state.role, initial.role)

  const review = nextChoice(started, 'episode-ferryLedgerTrial-review')
  const reviewed = getLife(review).state
  assert.equal(reviewed.day, initial.day + 2)
  const verified = reload(act(review, 'choose', 'check'))
  assert.equal(getLife(verified).state.stats.means, reviewed.stats.means - 2)
  assert.equal(getLife(verified).state.completed.has('ferry-ledger-trial-completed'), false)
  const settle = nextChoice(verified, 'episode-ferryLedgerTrial-settle')
  const finished = reload(act(settle, 'choose', 'submit'))
  const { family, period, state } = getLife(finished)
  assert.equal(state.day, initial.day + 4)
  assert.equal(state.role, '账房')
  assert.equal(state.completed.get('ferry-ledger-trial-completed').place, state.place)
  assert.equal(state.episodes.some(episode => episode.kind === 'ferryLedgerTrial'), false)

  const again = nextChoice(finished, 'ferry-ledger-return')
  const offer = getLife(reload(again)).state
  assert.equal(offer.day, state.day + 7)
  assert.match(offer.event.title, /沈船家/)
  const paid = getLife(reload(act(again, 'choose', 'accept'))).state
  assert.ok(paid.stats.means > offer.stats.means)
  assert.equal(paid.completed.get('ferry-ledger-return').option, 'accept')
  const declined = getLife(reload(act(again, 'choose', 'decline'))).state
  assert.equal(declined.stats.means, offer.stats.means)
  assert.equal(declined.completed.get('ferry-ledger-return').option, 'decline')

  const returnAt = (status, elapsed) => {
    const date = lifeDate(period, state.day + elapsed)
    return eventsAtAge('tang', period, family, date.age, status, 56, date)
      .find(event => event.id.startsWith('ferry-ledger-return@'))
  }
  const moved = { ...state, place: state.place === '江南' ? '洛阳' : '江南' }
  assert.equal(returnAt(moved, 7), undefined)
  assert.equal(returnAt({ ...state, episodes: [{ kind: 'relocation' }] }, 7), undefined)
  assert.equal(returnAt(state, 6), undefined)
  assert.ok(returnAt(state, 21))
  assert.equal(returnAt(state, 22), undefined)
  assert.equal(returnAt(paid, 8), undefined)
  assert.equal(returnAt(declined, 8), undefined)
  const recall = originSceneAt(family, 24, period.year + 24, moved)
  assert.equal(recall.options[0].id, 'reconcile-tried-ledger')
  assert.equal(getLife(nextChoice(again, 'origin-recall')).state.event.options[0].id, 'reconcile-tried-ledger')

  const quit = reload(act(review, 'choose', 'quit'))
  const quitState = getLife(quit).state
  assert.equal(quitState.role, '雇工')
  assert.equal(quitState.completed.has('ferry-ledger-trial-completed'), false)
  assert.equal(returnAt(quitState, 7), undefined)
  assert.equal(originSceneAt(family, 24, period.year + 24, quitState).options[0].id, 'ferryLedger')

  const trial = getLife(started).state.episodes.find(episode => episode.kind === 'ferryLedgerTrial')
  const interrupted = episodeEvent(trial, lifeDate(period, initial.day + 2), { ...getLife(started).state, place: moved.place }, 56, 'tang')
  assert.deepEqual(interrupted.options.map(option => option.id), ['leave-town'])
  assert.equal(interrupted.options[0].completes, undefined)
})

test('birth paths across both dynasties lead to different trials and an independent market job', () => {
  const cases = [
    { dynasty: 'tang', periodId: 'kaiyuan', id: 'T10', seed: 56, learn: 'father', start: 'ferry', profile: 'ferry', task: /系缆/, role: '船工' },
    { dynasty: 'tang', periodId: 'dazhong', id: 'T60', seed: 65, learn: 'household', start: 'household', profile: 'wood', task: /榫头/, role: '匠人' },
    { dynasty: 'ming', periodId: 'wanli@1600', id: 'M60', seed: 168, learn: 'household', start: 'household', profile: 'ledger', task: /已付和欠付/, role: '店主' },
    { dynasty: 'ming', periodId: 'wanli@1600', id: 'M60', seed: 168, learn: 'outside', start: 'outside', profile: 'print', task: /原稿校出漏字/, role: '书坊伙计' },
    { dynasty: 'ming', periodId: 'wanli@1600', id: 'M63', seed: 23, learn: 'outside', start: 'market-trial', profile: 'labor', task: /分批送走/, role: '雇工' },
  ]
  for (const { dynasty, periodId, id, seed, learn, start, profile, task, role } of cases) {
    const childhood = nextChoice(birth(dynasty, periodId, undefined, seed), 'origin-childhood')
    assert.equal(getLife(childhood).family.id, id)
    const youth = nextChoice(act(childhood, 'choose', learn), 'origin-youth')
    const livelihood = nextChoice(act(youth, 'choose', learn), 'origin-livelihood')
    assert.equal(getLife(act(livelihood, 'choose', 'work')).state.role, '雇工')
    const started = reload(act(livelihood, 'choose', start))
    const initial = getLife(started).state
    assert.equal(initial.completed.has('origin-work-completed'), false)
    const review = nextChoice(started, 'episode-originWorkTrial-check')
    const onTrial = getLife(review).state
    assert.match(onTrial.event.options.find(option => option.id === 'try').title, task)
    assert.equal(onTrial.role, initial.role)

    const quit = getLife(reload(act(review, 'choose', 'quit'))).state
    assert.equal(quit.role, '雇工')
    assert.equal(quit.completed.has('origin-work-completed'), false)
    const settle = nextChoice(act(review, 'choose', 'try'), 'episode-originWorkTrial-settle')
    const finished = reload(act(settle, 'choose', 'finish'))
    const { family, period, state } = getLife(finished)
    assert.equal(state.role, role)
    assert.equal(state.completed.get('origin-work-completed').work, profile)
    const returnAt = (current, elapsed) => {
      const date = lifeDate(period, state.day + elapsed)
      return eventsAtAge(dynasty, period, family, date.age, current, seed, date)
        .find(event => event.id.startsWith('origin-work-return@'))
    }
    const moved = { ...state, place: state.place === '江南' ? '洛阳' : '江南' }
    assert.equal(returnAt(quit, 7), undefined)
    assert.equal(returnAt(moved, 7), undefined)
    assert.equal(returnAt(state, 22), undefined)
    assert.equal(originSceneAt(family, 24, period.year + 24, moved).options[0].id, 'use-work-experience')

    const offered = nextChoice(finished, 'origin-work-return')
    const paid = getLife(reload(act(offered, 'choose', 'accept'))).state
    assert.ok(paid.stats.means > getLife(offered).state.stats.means)
    assert.equal(returnAt(paid, 8), undefined)
  }
})

test('family business and spending on credit are separate choices with different later obligations', () => {
  const childhood = nextChoice(birth('ming', 'wanli@1600', 'M62'), 'origin-childhood')
  const youth = nextChoice(act(childhood, 'choose', 'household'), 'origin-youth')
  const decision = nextChoice(act(youth, 'choose', 'household'), 'origin-livelihood')
  const { family, period, state } = getLife(decision)
  const business = getLife(reload(act(decision, 'choose', 'take-family-business'))).state
  assert.equal(business.role, '店主')
  assert.equal(business.episodes.some(episode => episode.kind === 'originWorkTrial'), false)
  assert.equal(youthDecisionFollowUpAt(family, lifeDate(period, state.day + 90), business), null)

  const borrowed = reload(act(decision, 'choose', 'live-on-family-credit'))
  const early = getLife(borrowed).state
  assert.ok(early.stats.ties > state.stats.ties)
  assert.equal(youthDecisionFollowUpAt(family, lifeDate(period, state.day + 89), early), null)
  const bill = nextChoice(borrowed, 'origin-youth-obligation')
  assert.equal(getLife(bill).state.day, state.day + 90)
  const deferred = reload(act(bill, 'choose', 'defer'))
  const adult = nextChoice(deferred, 'origin-youth-amends')
  assert.match(getLife(adult).state.event.title, /旧账|欠账/)
  const paid = getLife(reload(act(bill, 'choose', 'repay'))).state
  const age24 = lifeDate(period, firstDayOfAge(period, 24))
  assert.equal(youthDecisionFollowUpAt(family, age24, paid), null)

  const noKeeper = updateOrigin(state.origin, { loseParent: '母亲' }, 16)
  assert.equal(originSceneAt(family, 16, state.year, { ...state, origin: noKeeper }).options
    .some(option => option.id === 'take-family-business' || option.id === 'live-on-family-credit'), false)
})

test('school, a private introduction and a wage advance read distinct means and commitments', () => {
  const schoolChild = nextChoice(birth('tang', 'kaiyuan', undefined, 43), 'origin-childhood')
  assert.equal(getLife(schoolChild).family.id, 'T41')
  const schoolYouth = nextChoice(act(schoolChild, 'choose', 'mother'), 'origin-youth')
  const decision = nextChoice(act(schoolYouth, 'choose', 'mother'), 'origin-livelihood')
  const { family, period, state } = getLife(decision)
  const reader = getLife(act(decision, 'choose', 'study-with-family')).state
  assert.equal(reader.role, '读书人')
  assert.equal(reader.episodes.some(episode => episode.kind === 'originWorkTrial'), false)
  const introduced = act(decision, 'choose', 'ask-for-introduction')
  assert.equal(getLife(introduced).state.role, '代书')
  const obligation = nextChoice(introduced, 'origin-youth-obligation')
  assert.equal(getLife(obligation).state.day, state.day + 45)
  const honor = getLife(reload(act(obligation, 'choose', 'honor'))).state
  const decline = getLife(reload(act(obligation, 'choose', 'decline'))).state
  const age24 = lifeDate(period, firstDayOfAge(period, 24))
  assert.equal(youthDecisionFollowUpAt(family, age24, honor).options[0].id, 'take-copies')
  assert.equal(youthDecisionFollowUpAt(family, age24, decline), null)
  const deceased = updateOrigin(state.origin, { loseParent: '父亲' }, 16)
  assert.ok(!originSceneAt(family, 16, state.year, { ...state, origin: deceased }).options.some(option => option.id === 'ask-for-introduction'))

  const child = nextChoice(birth('ming', 'wanli@1600', undefined, 23), 'origin-childhood')
  assert.equal(getLife(child).family.id, 'M63')
  const youth = nextChoice(act(child, 'choose', 'outside'), 'origin-youth')
  const wages = nextChoice(act(youth, 'choose', 'outside'), 'origin-livelihood')
  const start = getLife(wages)
  const former = getLife(act(wages, 'choose', 'take-wage-advance')).state
  assert.ok(former.stats.means > start.state.stats.means)
  const mature = lifeDate(start.period, start.state.day + 60)
  assert.equal(youthDecisionFollowUpAt(start.family, mature, getLife(act(wages, 'choose', 'work')).state), null)
  assert.ok(youthDecisionFollowUpAt(start.family, mature, former).options.some(option => option.id === 'honor'))
  assert.equal(youthDecisionFollowUpAt(start.family, mature, { ...former, place: '洛阳', stats: { ...former.stats, means: 1 } })
    .options.map(option => option.id).join(), 'defer')
})

test('a child raised by an uncle can help at home or follow a real family lead', () => {
  const child = nextChoice(birth('tang', 'dazhong', undefined, 65), 'origin-childhood')
  const youth = nextChoice(act(child, 'choose', 'outside'), 'origin-youth')
  const decision = nextChoice(act(youth, 'choose', 'outside'), 'origin-livelihood')
  const { family, period, state } = getLife(decision)
  assert.equal(family.id, 'T60')
  const stayed = getLife(reload(act(decision, 'choose', 'stay-with-caregiver'))).state
  assert.equal(stayed.completed.get('origin-livelihood').caregiver, 'uncle')
  const age24 = lifeDate(period, firstDayOfAge(period, 24))
  assert.match(youthDecisionFollowUpAt(family, age24, stayed).title, /舅父/)
  const sought = act(decision, 'choose', 'follow-family-lead')
  const news = nextChoice(sought, 'origin-youth-kin-news')
  assert.equal(getLife(news).state.day, state.day + 35)
  const heard = getLife(reload(act(news, 'choose', 'listen'))).state.origin
  assert.equal(heard.people.father.status, 'alive')
  assert.deepEqual(heard.care, ['uncle'])
})

function settleAt26(game, option) {
  const started = reload(act(game, 'choose', option))
  const prepare = nextChoice(started, 'episode-household-prepare')
  const settling = nextChoice(act(prepare, 'choose', 'borrow'), 'episode-household-settle')
  return reload(act(settling, 'choose', 'settle-home'))
}

test('local renting takes effect on settlement, and the renewal choice changes what can be done at 34', () => {
  const begin = birth('tang', 'kaiyuan', undefined, 56)
  const house = nextChoice(begin, 'household')
  const initial = getLife(house).state
  assert.equal(initial.age, 26)
  assert.equal(getLife(reload(act(house, 'choose', 'leave'))).state.housing, undefined)
  const arrived = settleAt26(house, 'leave')
  const lodged = getLife(arrived).state
  assert.equal(lodged.housing.kind, 'rent')
  assert.equal(lodged.place, initial.place)
  assert.equal(lodged.housing.place, initial.place)
  const renew = nextChoice(arrived, 'adult-housing-pressure')
  assert.match(getLife(renew).state.event.title, /续租/)

  for (const [selected, expected] of [['renew', 'stay-in-rental'], ['defer-rent', 'clear-rent']]) {
    const future = nextChoice(reload(act(renew, 'choose', selected)), 'family-path')
    const { state } = getLife(future)
    assert.equal(state.age, 34)
    assert.ok(state.event.options.some(option => option.id === expected), selected)
    assert.ok(!state.event.options.some(option => ['clear-rent', 'stay-in-rental'].includes(option.id) && option.id !== expected), selected)
    if (selected === 'defer-rent') {
      assert.match(adultHousingLabel(state), /旧租未清/)
      const cleared = getLife(reload(act(future, 'choose', expected))).state
      assert.doesNotMatch(adultHousingLabel(cleared), /旧租未清/)
      const late = nextChoice(act(future, 'choose', 'second'), 'adult-old-debt-rent')
      const lateState = getLife(late).state
      const paid = getLife(reload(act(late, 'choose', 'pay'))).state
      assert.equal(lateState.age, 35)
      assert.equal(paid.stats.means, lateState.stats.means - 8)
      assert.doesNotMatch(adultHousingLabel(paid), /旧租未清/)
    }
  }
})

test('late stock and ledger settlements keep the original place and remaining balance', () => {
  const date = { age: 36, day: 13200, absoluteDay: 40000 }
  const status = { place: '江南', stats: { means: 18 }, rules: { adultDebtSettlement: true }, completed: new Map() }
  const { completed } = status
  const source = { place: '关中', age: 33, day: 12200 }
  assert.equal(adultDebtAt(date, status), null)
  completed.set('adult-housing-pressure', { ...source, option: 'commit-stock' })
  completed.set('adult-ledger-shortage', { ...source, option: 'cover' })
  completed.set('adult-ledger-debt', { ...source, day: 12400, option: 'collect' })
  const stock = adultDebtAt(date, status)
  assert.equal(stock.options[0].id, 'send-payment')
  assert.equal(stock.options[0].effects.means, -11)
  completed.set('family-path', { ...source, option: 'send-stock-money' })
  const ledger = adultDebtAt(date, status)
  assert.equal(ledger.options[0].id, 'send-collection')
  assert.equal(ledger.options[0].effects.means, 4)
  completed.set('adult-ledger-debt', { ...source, day: 12400, option: 'extend' })
  assert.equal(adultDebtAt(date, status).options[0].effects.means, 8)
  completed.set('adult-ledger-tail-settled', source)
  assert.equal(adultDebtAt(date, status), null)
})

test('a shop receivable survives relocation and cannot be collected twice', () => {
  const source = { option: 'lend', place: '关中', age: 34, day: 12400 }
  const completed = new Map([['shop-credit', source]])
  const rules = { ordinaryOpportunities: {}, adultDebtSettlement: true, roleEvents: { 'shop-credit-due': 100 } }
  const status = { role: '店主', place: '关中', completed, stats: { means: 18 }, rules }
  const context = { age: 35, family: {}, status }
  assert.equal(roleEventsAt(context, 7)[0].id, 'shop-credit-due')
  completed.set('last-move', { day: 12500, place: '关中' })
  status.place = '江南'
  assert.deepEqual(roleEventsAt(context, 7), [])
  const date = { age: 36, day: 13200, absoluteDay: 40000 }
  assert.equal(adultDebtAt(date, status).options[0].id, 'send-collection')
  assert.equal(adultDebtAt(date, status).options[0].effects.means, 14)
  completed.set('shop-credit-due', { ...source, option: 'collect', day: 12600 })
  assert.equal(adultDebtAt(date, status).options[0].effects.means, 7)
  completed.set('shop-credit-settled', source)
  assert.equal(adultDebtAt(date, status), null)
})

test('the same birth records repayment, continued debt, moving and childhood death in the ending', () => {
  const seed = 72
  const start = birth('tang', 'kaiyuan', undefined, seed)
  const debtEvent = 'adult-old-debt-youth'
  const chooseSafely = (event, state) => {
    const id = event.id.split('@')[0]
    const intended = {
      illness: 'physician', 'origin-livelihood': 'take-wage-advance', 'origin-youth-obligation': 'defer',
      'origin-youth-amends': 'pass', household: 'share', 'later-household': 'wait', [debtEvent]: 'postpone',
    }[id]
    const options = event.options.filter(option => !outcomeFor(option, state, event, seed).death)
      .sort((a, b) => Number(Boolean(a.episode && !b.episode)) - Number(Boolean(b.episode && !a.episode))
        + Number(Boolean(a.military || a.place)) - Number(Boolean(b.military || b.place)))
    return options.find(option => option.id === intended)?.id ?? options[0]?.id ?? event.options[0].id
  }
  const advanceLife = (game, until, selection = chooseSafely) => {
    for (let step = 0; step < 1200; step++) {
      const { state } = getLife(game)
      if (until(state)) return game
      assert.ok(!state.finished, 'Life ended before the test reached its next branch')
      if (!state.born) game = act(game, 'grow')
      else if (state.pending) game = act(game, 'review')
      else if (state.event) game = act(game, 'choose', selection(state.event, state))
      else game = act(game, 'skip')
    }
    assert.fail('Life did not reach its next branch')
  }
  const byEvent = id => state => !state.pending && state.event?.id.startsWith(`${id}@`)
  const fork = advanceLife(start, state => state.event?.id === 'illness@743' && !state.pending, chooseSafely)
  const early = advanceLife(act(fork, 'choose', 'home'), state => state.finished, (event, state) =>
    event.options.find(option => option.id === 'work')?.id ?? chooseSafely(event, state))
  const shortLife = getLife(reload(early)).state
  assert.equal(shortLife.age, 7)
  assert.equal(conclude(shortLife).title, '病重离世')
  assert.ok(conclude(shortLife).moments.length)
  assert.ok(conclude(shortLife).moments.every(moment => moment.age <= shortLife.age
    && shortLife.journal.some(entry => !entry.option.death && entry.option.outcome === moment.detail)))

  const age34 = advanceLife(act(fork, 'choose', 'physician'), byEvent('family-path'), chooseSafely)
  const oldRules = age34.runs[lifeKey(age34.active)].chances[0].rules
  const { adultDebtSettlement: omitted, ...legacyRules } = oldRules
  const run = age34.runs[lifeKey(age34.active)]
  const legacy = { ...age34, runs: { [lifeKey(age34.active)]: { ...run, chances: [{ fromAge: 0, rules: legacyRules }] } } }
  const clearedAt34 = reload(act(legacy, 'choose', 'clear-youth-bill'))
  const afterAge35 = advanceLife(clearedAt34, state => state.age >= 35, chooseSafely)
  assert.equal(outstandingDebts(getLife(afterAge35).state).some(debt => debt.id === 'youth'), false)
  assert.ok(!byEvent(debtEvent)(getLife(afterAge35).state))

  const local = advanceLife(reload(act(legacy, 'choose', 'second')), byEvent(debtEvent), chooseSafely)
  const { state: due } = getLife(local)
  assert.equal(due.age, 35)
  assert.deepEqual(due.event.options.map(option => option.id), ['pay', 'postpone'])
  const noFunds = { ...due, stats: { ...due.stats, means: 11 } }
  assert.deepEqual(adultDebtAt(due, noFunds).options.map(option => option.id), ['postpone'])

  const paid = reload(act(local, 'choose', 'pay'))
  assert.equal(Math.round((due.stats.means - getLife(paid).state.stats.means) * 100), 1200)
  const ongoing = reload(act(local, 'choose', 'postpone'))
  assert.equal(getLife(ongoing).state.stats.means, due.stats.means)
  const nextBill = advanceLife(ongoing, byEvent(debtEvent), chooseSafely)
  assert.ok(getLife(nextBill).state.age > 35)

  const moved = advanceLife(reload(act(age34, 'choose', 'move-for-work')), byEvent(debtEvent), chooseSafely)
  const newHome = getLife(moved).state
  assert.equal(newHome.place, '江南')
  assert.match(newHome.event.dilemma, /关中/)
  assert.deepEqual(newHome.event.options.map(option => option.id), ['send-payment', 'postpone'])
  const sent = reload(act(moved, 'choose', 'send-payment'))
  assert.equal(Math.round((newHome.stats.means - getLife(sent).state.stats.means) * 100), 1200)

  for (const [branch, owed, movedAway] of [[paid, false, false], [nextBill, true, false], [sent, false, true]]) {
    const ended = reload(advanceLife(branch, state => state.finished, chooseSafely))
    const { state } = getLife(ended)
    const { moments } = conclude(state)
    assert.equal(outstandingDebts(state).some(debt => debt.id === 'youth'), owed)
    assert.equal(moments.some(moment => moment.label === '未了的账' && moment.detail.includes('少年旧账')), owed)
    assert.equal(state.journal.filter(entry => entry.event.id.startsWith(debtEvent)
      && entry.option.id !== 'postpone').length, owed ? 0 : 1)
    assert.equal(moments.some(moment => moment.label === '迁居' && moment.detail.includes('江南')), movedAway)
    assert.ok(moments.length >= 2 && moments.length <= 3)
  }
})

test('a shared budget changes the later choices and temporary lodging still gives a way to stay', () => {
  const start = nextChoice(birth('tang', 'kaiyuan', undefined, 56), 'household')
  const partnered = settleAt26(start, 'marry')
  const budget = nextChoice(partnered, 'adult-housing-pressure')
  const idsAt34 = game => getLife(nextChoice(game, 'family-path')).state.event.options.map(option => option.id)
  const savedForHome = idsAt34(act(budget, 'choose', 'reserve'))
  assert.ok(savedForHome.includes('keep-partner-home'))
  assert.ok(!savedForHome.includes('share-duties'))
  const workedLonger = idsAt34(act(budget, 'choose', 'renegotiate'))
  assert.ok(workedLonger.includes('share-duties'))
  assert.ok(!workedLonger.includes('keep-partner-home'))

  const borrowed = nextChoice(settleAt26(start, 'temporary'), 'adult-housing-pressure')
  assert.ok(idsAt34(act(borrowed, 'choose', 'find-work')).includes('stay-temporary'))
})

test('sharing an uncle’s home or taking work changes the later care choices', () => {
  const start = birth('tang', 'dazhong', undefined, 65)
  const child = nextChoice(start, 'origin-childhood')
  const youth = nextChoice(act(child, 'choose', 'household'), 'origin-youth')
  const work = nextChoice(act(youth, 'choose', 'household'), 'origin-livelihood')
  const home = nextChoice(act(work, 'choose', 'stay-with-caregiver'), 'household')
  assert.match(getLife(home).state.event.options.find(option => option.id === 'share').title, /舅父/)
  const shared = settleAt26(home, 'share')
  assert.equal(getLife(shared).state.housing.relative, 'uncle')
  const help = nextChoice(shared, 'adult-housing-pressure')
  assert.match(getLife(help).state.event.dilemma, /舅父/)
  const stayHere = event => event.id.startsWith('neighbor-moving@') ? 'stay' : event.options[0].id
  const ids = (choiceId, pick) => getLife(nextChoice(act(help, 'choose', choiceId), 'family-path', pick)).state.event.options.map(option => option.id)
  assert.ok(ids('care', stayHere).includes('arrange-care'))
  assert.ok(!ids('renegotiate', stayHere).includes('arrange-care'))
  assert.ok(!ids('care').includes('arrange-care'))
})

test('a confirmed move or a disaster changes housing at any age, and only a matching recovery restores it', () => {
  const start = getLife(birth('tang', 'kaiyuan', undefined, 56)).state
  const housing = { kind: 'rent', place: start.place, day: 1 }
  const status = { ...start, housing }
  const flood = { kind: 'flood', id: 'test-flood', severe: true }
  const choice = environmentScene(flood, {}, 70, status).options[0]
  assert.equal(choice.displaceHousing, true)
  const displaced = housingAfter(status, choice, { id: 'test-flood@880', day: 20 })
  assert.equal(displaced.kind, 'temporary')
  assert.equal(displaced.damaged.incident, 'test-flood@880')
  assert.equal(housingAfter({ ...status, housing: displaced }, { housingRecovery: 'restore' }, { id: 'other', episodeKey: 'other', day: 22 }), displaced)
  const restored = housingAfter({ ...status, housing: displaced }, { housingRecovery: 'restore' }, { id: 'repair', episodeKey: 'test-flood@880', day: 40 })
  assert.equal(restored.kind, 'rent')
  const moved = housingAfter(status, { place: '江南' }, { id: 'move', day: 30 })
  assert.deepEqual(moved, { kind: 'temporary', place: '江南', day: 30 })
  const quake = { kind: 'earthquake', id: 'test-quake', severe: true }
  assert.deepEqual(environmentScene(quake, {}, 70, { ...status, partner: true }).relativesAtRisk.map(person => person.name), ['伴侣'])
  const shared = { ...status, housing: { ...housing, kind: 'shared', relative: 'mother' } }
  assert.deepEqual(environmentScene(quake, {}, 70, shared).relativesAtRisk.map(person => person.name), ['母亲'])

  const old = { ...start, completed: new Map([['household', { option: 'share' }]]) }
  assert.equal(housingAfter(old, { episodeStart: {} }, { id: 'household@800', day: 1 }), undefined)
  const legacy = housingAfter(old, { episodeFinish: true }, { id: 'finish', episodeKey: 'household@800', day: 8 })
  assert.deepEqual(legacy, { kind: 'shared', place: start.place, day: 8 })
})

test('a former family shopkeeper can choose life beside the shop and previously unpaid credit stays payable', () => {
  const child = nextChoice(birth('ming', 'wanli@1600', 'M62'), 'origin-childhood')
  const youth = nextChoice(act(child, 'choose', 'household'), 'origin-youth')
  const youngAdult = nextChoice(act(youth, 'choose', 'household'), 'origin-livelihood')
  const besideShop = nextChoice(act(youngAdult, 'choose', 'take-family-business'), 'household')
  assert.ok(getLife(besideShop).state.event.options.some(option => option.id === 'stay-by-shop'))
  const settled = settleAt26(besideShop, 'stay-by-shop')
  assert.equal(getLife(settled).state.housing.kind, 'shop')
  const buyStock = nextChoice(settled, 'adult-housing-pressure')
  assert.ok(getLife(buyStock).state.event.options.some(option => option.id === 'commit-stock'))
  const fork = pick => getLife(nextChoice(act(buyStock, 'choose', pick), 'family-path')).state.event.options
  assert.ok(fork('reserve').some(option => option.id === 'keep-family-counter'))
  assert.ok(fork('commit-stock').some(option => option.id === 'clear-stock'))

  const obligation = nextChoice(act(youngAdult, 'choose', 'live-on-family-credit'), 'origin-youth-obligation')
  const beforeAmends = nextChoice(act(obligation, 'choose', 'defer'), 'origin-youth-amends')
  const withoutShop = nextChoice(act(beforeAmends, 'choose', 'pass'), 'household')
  assert.match(getLife(withoutShop).state.event.dilemma, /旧账/)
  assert.ok(!getLife(withoutShop).state.event.options.some(option => option.id === 'stay-by-shop'))
  const late = nextChoice(settleAt26(withoutShop, 'leave'), 'family-path')
  assert.ok(getLife(late).state.event.options.some(option => option.id === 'clear-youth-bill'))
  assert.doesNotMatch(adultHousingLabel(getLife(reload(act(late, 'choose', 'clear-youth-bill'))).state), /少年欠账未清/)
})

test('a lost caregiver stops teaching but recorded skills remain, and living foster parents appear at 47', () => {
  const { family, state } = getLife(birth('ming', 'wanli@1600', 'M64'))
  const elders = status => milestonesAt('ming', family, 47, 1647, status).find(event => event.id === 'elders')
  const withChild = { ...state, child: true }
  assert.match(elders(withChild).dilemma, /养父、养母/)
  assert.ok(milestonesAt('ming', family, 47, 1647, withChild).some(event => event.id === 'child-path'))

  const origin = updateOrigin(state.origin, { originChange: { fosterFather: { status: 'dead' } } }, 10)
  const bereaved = { ...state, origin, completed: new Map([['origin-childhood', {
    lesson: { skill: 'binding', mentor: 'fosterFather', label: '养父', place: state.place },
  }]]) }
  assert.equal(originSceneAt(family, 12, 1612, bereaved).options.some(option => option.id === 'fosterFather'), false)
  assert.match(originSceneAt(family, 16, 1616, bereaved).options.find(option => option.id === 'binding').title, /另找一份活/)
  assert.match(elders(bereaved).dilemma, /养母/)
  assert.doesNotMatch(elders(bereaved).dilemma, /养父/)
  const noElders = updateOrigin(origin, { originChange: { fosterMother: { status: 'dead' } } }, 15)
  assert.equal(elders({ ...state, origin: noElders }), undefined)
})

test('older origin saves replay a childhood decision without granting a new lesson', () => {
  const start = birth('tang', 'kaiyuan', undefined, 56)
  const key = lifeKey(start.active)
  const { apprenticeships: _, ...origin } = start.runs[key].origin.origin
  const run = start.runs[key]
  const oldStart = { ...start, runs: { [key]: { ...run, origin: { ...run.origin, origin } } } }
  const childhood = nextChoice(oldStart, 'origin-childhood')
  const recorded = getLife(reload(act(childhood, 'choose', 'household')))
  assert.equal(recorded.state.pending.option.id, 'household')
  assert.deepEqual(learnedLessons(recorded.state), [])
  assert.equal(recorded.state.completed.get('origin-childhood').lesson, undefined)
})
