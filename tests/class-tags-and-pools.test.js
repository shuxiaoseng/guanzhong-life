import test from 'node:test'
import assert from 'node:assert/strict'
import { effectiveClassTags } from '../game/class-tags.js'
import { createGame, eligibleEvents, pickEvent } from '../game/engine.js'
import { availableOptions, resolveEvent, validateEvent } from '../game/events.js'
import { eventsById, getEvent, roleProfiles } from '../game/content/index.js'
import { setAge } from '../game/model.js'

const A_CLASS_COMMONER_ONLY = [
  'common-market-day', 'common-go-market', 'market-toll-entry', 'wrongful-market-toll',
  'common-life-crossroads', 'common-county-trip', 'common-rain', 'life-corvee',
  'life-boundary-dispute', 'life-boundary-harvest', 'common-pass', 'common-jingyuan',
  'common-study', 'common-adult-study', 'study-window', 'study-borrow', 'study-school',
  'common-drought-relief', 'common-locust-relief', 'common-flood-relief', 'common-relief-register',
  'common-famine-shortage', 'life-harmonious-purchase', 'life-fled-neighbor-bao', 'life-two-tax-commute',
  'infant-dry-spring', 'infant-grain-return',
]

const slash = /[\/／]/
const anachronism = /算盘|银子|棉布|棉花|八股|玉米|辣椒/

test('effectiveClassTags derives origin, status, household and composite path tags orthogonally', () => {
  const farmer = setAge(createGame({ seed: 1, year: 760, roleId: 'farmer' }), 28)
  assert.ok(effectiveClassTags(farmer).includes('origin:commoner'))
  assert.ok(effectiveClassTags(farmer).includes('household:commoner'))
  assert.ok(!effectiveClassTags(farmer).includes('household:elite'))
  assert.ok(!effectiveClassTags(farmer).includes('household:exempt-corvee'))

  const wealthy = setAge(createGame({ seed: 2, year: 760, roleId: 'wealthy' }), 28)
  assert.ok(effectiveClassTags(wealthy).includes('origin:wealthy'))
  assert.ok(effectiveClassTags(wealthy).includes('household:elite'))
  assert.ok(!effectiveClassTags(wealthy).includes('household:exempt-corvee'))

  const gentry = setAge(createGame({ seed: 3, year: 760, roleId: 'gentry' }), 28)
  assert.ok(effectiveClassTags(gentry).includes('origin:gentry'))
  assert.ok(effectiveClassTags(gentry).includes('household:elite'))
  assert.ok(effectiveClassTags(gentry).includes('household:exempt-corvee'))

  const wealthyTeacher = structuredClone(wealthy)
  wealthyTeacher.character.role = 'teacher'
  assert.ok(effectiveClassTags(wealthyTeacher).includes('origin:wealthy'))
  assert.ok(effectiveClassTags(wealthyTeacher).includes('status:teacher'))
  assert.ok(effectiveClassTags(wealthyTeacher).includes('household:elite'))
  assert.ok(effectiveClassTags(wealthyTeacher).includes('path:elite-teacher'))

  const selfMadeOfficial = structuredClone(farmer)
  selfMadeOfficial.character.role = 'official'
  selfMadeOfficial.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 1 }
  assert.ok(effectiveClassTags(selfMadeOfficial).includes('origin:commoner'))
  assert.ok(effectiveClassTags(selfMadeOfficial).includes('status:official'))
  assert.ok(effectiveClassTags(selfMadeOfficial).includes('household:elite'))
  assert.ok(effectiveClassTags(selfMadeOfficial).includes('household:exempt-corvee'))
  assert.ok(effectiveClassTags(selfMadeOfficial).includes('path:self-made-official'))
})

test('27 peasant, market-stall and corvee events never leak into wealthy, gentry or official pools', () => {
  const ages = [1, 5, 12, 19, 32, 48, 65]
  const seasons = ['spring', 'summer', 'autumn', 'winter']

  for (const roleId of ['wealthy', 'gentry']) {
    for (const age of ages) {
      for (const season of seasons) {
        const state = setAge(createGame({ seed: 50 + age, year: 790, roleId }), age)
        state.world.season = season
        state.clock.season = season
        state.household.resources.food = 1
        state.world.flags = {
          ...state.world.flags,
          'drought-790': true, 'locust-784': true, 'flood-792': true,
          'relief-792': true, 'two-tax': true, jingyuan: true,
        }
        const ids = new Set(eligibleEvents(state).map(item => item.event.id))
        for (const forbidden of A_CLASS_COMMONER_ONLY) {
          assert.ok(!ids.has(forbidden), `${roleId}@${age}/${season} leaked ${forbidden}`)
        }

        if (age >= 25) {
          const asTeacher = structuredClone(state)
          asTeacher.character.role = 'teacher'
          const teacherIds = new Set(eligibleEvents(asTeacher).map(item => item.event.id))
          for (const forbidden of A_CLASS_COMMONER_ONLY) {
            assert.ok(!teacherIds.has(forbidden), `${roleId}->teacher@${age}/${season} leaked ${forbidden}`)
          }
        }
      }
    }
  }

  const servingOfficial = setAge(createGame({ seed: 99, year: 790, roleId: 'farmer' }), 35)
  servingOfficial.character.role = 'official'
  servingOfficial.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 1 }
  servingOfficial.household.resources.food = 1
  servingOfficial.world.flags['drought-790'] = true
  servingOfficial.world.flags['two-tax'] = true
  const officialIds = new Set(eligibleEvents(servingOfficial).map(item => item.event.id))
  for (const forbidden of A_CLASS_COMMONER_ONLY) {
    assert.ok(!officialIds.has(forbidden), `serving official leaked ${forbidden}`)
  }
})

test('4-tier funnel draws across lower and higher priorities inside identityPool while respecting causal and node tiers', () => {
  const mk = (id, priority, extra = {}) => ({
    id, priority, weight: 5, title: id, text: '寻常一日。',
    options: [{ id: 'ok', title: '应下', outcome: '过去了。', effects: [] }],
    ...extra,
  })
  const lowIdentity = mk('role-low', 22)
  const highIdentity = mk('role-high', 38)
  const ambient = mk('common-ambient', 15)
  const customLib = (...evts) => ({
    library: {
      events: evts,
      getEvent: id => evts.find(e => e.id === id) ?? null,
      roleProfiles: {
        wealthy: {
          dailyEvents: ['role-low', 'role-high'],
          identityPool: ['role-low', 'role-high'],
        },
      },
    },
  })

  const drawn = new Set()
  for (let seed = 1; seed <= 40; seed++) {
    const s = setAge(createGame({ seed, year: 760, roleId: 'wealthy' }), 30)
    const picked = pickEvent(s, customLib(lowIdentity, highIdentity, ambient))
    drawn.add(picked.id)
  }
  assert.ok(drawn.has('role-low'), 'priority 22 identity event should not be crushed by priority 38')
  assert.ok(drawn.has('role-high'), 'priority 38 identity event should also draw')
  assert.ok(!drawn.has('common-ambient'), 'ambient event yields to identityPool when identity events are available')

  const nodeEvt = mk('elder-grandchild', 54, { tier: 'node' })
  const sNode = setAge(createGame({ seed: 7, year: 760, roleId: 'wealthy' }), 65)
  assert.equal(pickEvent(sNode, customLib(lowIdentity, highIdentity, nodeEvt)).id, 'elder-grandchild')

  const scheduledTarget = mk('chain-next', 100, { common: false })
  const sCausal = setAge(createGame({ seed: 7, year: 760, roleId: 'wealthy' }), 65)
  sCausal.scheduled = [{ eventId: 'chain-next', dueDay: 0 }]
  assert.equal(pickEvent(sCausal, customLib(lowIdentity, nodeEvt, scheduledTarget)).id, 'chain-next')
})

test('all seven identityPools and two heritagePools point to valid non-story events without slashes or anachronisms', () => {
  for (const [roleId, profile] of Object.entries(roleProfiles)) {
    assert.ok(Array.isArray(profile.identityPool) && profile.identityPool.length >= 10, `${roleId} identityPool should have >= 10 events, got ${profile.identityPool?.length}`)
    for (const id of profile.identityPool) {
      const event = eventsById.get(id)
      assert.ok(event, `${roleId}.identityPool missing ${id}`)
      assert.notEqual(event.story, true, `${id} must not be a story scene`)
      assert.deepEqual(validateEvent(event), [], id)
      assert.ok(!slash.test(typeof event.title === 'string' ? event.title : ''), `${id} title slash`)
    }
  }

  for (const eliteId of ['wealthy', 'gentry']) {
    const heritage = roleProfiles[eliteId].heritagePool ?? []
    assert.ok(heritage.length >= 6, `${eliteId} heritagePool should have >= 6 events`)
    for (const id of heritage) {
      assert.ok(eventsById.has(id), `${eliteId}.heritagePool missing ${id}`)
    }
  }
  for (const officeOnly of ['gentry-court-memorial', 'gentry-selection-review', 'gentry-faction-rumor']) {
    assert.ok(!roleProfiles.gentry.heritagePool.includes(officeOnly), `${officeOnly} must stay out of gentry.heritagePool`)
  }

  // Verify every new role/official event resolves to 90-150 chars with no slash or anachronism
  const sampleByRole = {
    wealthy: setAge(createGame({ seed: 11, year: 780, roleId: 'wealthy' }), 38),
    gentry: setAge(createGame({ seed: 12, year: 780, roleId: 'gentry' }), 38),
    teacher: setAge(createGame({ seed: 13, year: 780, roleId: 'teacher' }), 45),
    official: setAge(createGame({ seed: 14, year: 780, roleId: 'official' }), 40),
    soldier: setAge(createGame({ seed: 15, year: 780, roleId: 'soldier' }), 34),
  }
  sampleByRole.official.character.office = { status: 'serving', title: '县令', rank: '从七品下', grade: 6, merit: 2, evaluations: 2 }

  const legacyShortIds = new Set([
    'teacher-tuition', 'teacher-county-school', 'teacher-student-exam', 'teacher-old-books',
    'official-duties', 'official-salary', 'official-transfer', 'official-famine-collection', 'official-favor-case',
    'soldier-drill', 'soldier-pay-delay', 'soldier-comrade-letter', 'soldier-old-wound', 'soldier-retired-home',
  ])

  for (const roleId of ['wealthy', 'gentry', 'teacher', 'official', 'soldier']) {
    for (const id of roleProfiles[roleId].identityPool) {
      const event = getEvent(id)
      const age = event.stages?.includes('child') && !event.stages?.includes('young')
        ? 5
        : event.stages?.includes('youth') && !event.stages?.includes('young')
          ? 12
          : 42
      const sample = structuredClone(sampleByRole[roleId])
      sample.character.age = age
      sample.household.children = ['child']
      sample.household.childBirthYear = sample.clock.year - 15
      sample.people.child = { id: 'child', name: '孩子', birthYear: sample.clock.year - 15, facts: {} }
      const view = resolveEvent(event, sample)
      const len = Array.from(view.text).length
      if (!legacyShortIds.has(id)) {
        assert.ok(len >= 90 && len <= 150, `${id} text length ${len}`)
      }
      for (const str of [view.title, view.text, ...view.options.flatMap(o => [o.title, o.outcome])]) {
        assert.ok(!slash.test(str), `${id} contains slash: ${str}`)
        assert.ok(!anachronism.test(str), `${id} contains anachronism: ${str}`)
      }
      assert.ok(view.options.length >= 2, `${id} should offer >= 2 options`)
    }
  }
})

test('composite elite->teacher and elite->official pools blend primary and heritage draws and switch to heritageText', () => {
  let primaryHits = 0
  let heritageHits = 0
  const teacherIds = new Set(roleProfiles.teacher.identityPool)
  const wealthyHeritage = new Set(roleProfiles.wealthy.heritagePool)

  for (let seed = 1; seed <= 300; seed++) {
    const s = setAge(createGame({ seed: seed * 17, year: 775, roleId: 'wealthy' }), 36)
    s.character.role = 'teacher'
    s.world.season = 'autumn'
    s.clock.season = 'autumn'
    // Mark shared seasonal one-offs as already maxed so we measure pure primary vs heritage ratio
    for (const e of eventsById.values()) {
      if (!teacherIds.has(e.id) && !wealthyHeritage.has(e.id)) {
        s.eventState.counts[e.id] = 99
      }
    }
    const picked = pickEvent(s)
    if (teacherIds.has(picked.id)) primaryHits += 1
    else if (wealthyHeritage.has(picked.id)) heritageHits += 1
  }
  const share = heritageHits / (primaryHits + heritageHits)
  assert.ok(share >= 0.25 && share <= 0.45, `wealthy->teacher heritage share expected ~0.35, got ${share.toFixed(3)}`)

  const pureWealthy = setAge(createGame({ seed: 21, year: 775, roleId: 'wealthy' }), 36)
  const transferred = structuredClone(pureWealthy)
  transferred.character.role = 'teacher'
  const rent = getEvent('wealthy-rent-collect')
  if (rent.heritageText) {
    assert.notEqual(resolveEvent(rent, pureWealthy).text, resolveEvent(rent, transferred).text)
  }

  transferred.world.flags['wealthy-story-sold-far'] = true
  const afterSale = eligibleEvents(transferred).map(item => item.event.id)
  assert.ok(!afterSale.includes('wealthy-rent-collect'), 'sold-far flag disables rent-collect heritage echo')

  const gentryOfficial = setAge(createGame({ seed: 22, year: 775, roleId: 'gentry' }), 36)
  gentryOfficial.character.role = 'official'
  gentryOfficial.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 1 }
  const gentryOfficialPool = eligibleEvents(gentryOfficial).map(item => item.event.id)
  assert.ok(!gentryOfficialPool.includes('gentry-court-memorial'))
  assert.ok(!gentryOfficialPool.includes('gentry-selection-review'))
  assert.ok(!gentryOfficialPool.includes('gentry-faction-rumor'))
  assert.ok(gentryOfficialPool.includes('gentry-literary-gathering'))
})

test('shared festivals and life milestones present distinct texts and choices to commoners, wealthy and gentry', () => {
  const farmer = setAge(createGame({ seed: 31, year: 792, roleId: 'farmer' }), 28)
  const wealthy = setAge(createGame({ seed: 32, year: 792, roleId: 'wealthy' }), 28)
  const gentry = setAge(createGame({ seed: 33, year: 792, roleId: 'gentry' }), 28)
  for (const s of [farmer, wealthy, gentry]) {
    s.household.resources.money = 20
    s.household.resources.food = 10
  }

  for (const id of ['life-duanwu', 'life-new-year', 'life-chongyang', 'life-epidemic', 'life-night-theft']) {
    const event = getEvent(id)
    const fView = resolveEvent(event, farmer)
    const wView = resolveEvent(event, wealthy)
    const gView = resolveEvent(event, gentry)
    assert.notEqual(fView.text, wView.text, `${id} wealthy text should differ from farmer`)
    assert.notEqual(fView.text, gView.text, `${id} gentry text should differ from farmer`)
    for (const [label, view] of [['farmer', fView], ['wealthy', wView], ['gentry', gView]]) {
      const len = Array.from(view.text).length
      assert.ok(len >= 90 && len <= 150, `${id}/${label} text length ${len}`)
      assert.ok(view.options.length >= 2, `${id}/${label} options count ${view.options.length}`)
      assert.ok(!slash.test(view.text), `${id}/${label} slash`)
    }
  }

  assert.ok(!availableOptions(getEvent('life-duanwu'), gentry).some(o => o.id === 'weed'), 'gentry never pulls field weeds on Duanwu')
  assert.ok(!availableOptions(getEvent('life-duanwu'), wealthy).some(o => o.id === 'weed'), 'wealthy never pulls field weeds on Duanwu')
  assert.ok(!availableOptions(getEvent('life-parent-illness'), gentry).some(o => o.id === 'work'), 'gentry never works the field for medicine money')
  assert.ok(!availableOptions(getEvent('common-mourning'), gentry).some(o => o.id === 'bao-help'), 'gentry never begs five-household bao grain for funeral')
})
