import test from 'node:test'
import assert from 'node:assert/strict'
import {
  advance,
  advanceToNextEvent,
  choose,
  createGame,
  eligibleEvents,
  openNextEvent,
} from '../game/engine.js'
import { availableOptions, matches, resolveEvent } from '../game/events.js'
import { getEvent } from '../game/content/index.js'
import { eraCrisisEvents } from '../game/content/events/era-crises.js'
import {
  eraPeriodForYear,
  formatTangYear,
  publicEvents,
  realmGrainPriceForYear,
  reignTitleForYear,
  resolveYearImpact,
} from '../game/content/world/index.js'
import { lifeEnding } from '../game/ending.js'
import { MAX_AGE, setAge } from '../game/model.js'
import { settleYear } from '../game/survival.js'

// 本文件只做跨时代回归：年号、岁计、公共事件、通用灾政、S 级打断与 20 局全生命。
const slash = /[\/／]/
const banned = /算盘|银子|八股|棉布|棉花|玉米|辣椒/
const textLength = text => Array.from(text).length
const clone = state => structuredClone(state)

const A_CLASS_COMMONER_ONLY = [
  'common-market-day', 'common-go-market', 'market-toll-entry', 'wrongful-market-toll',
  'common-life-crossroads', 'common-county-trip', 'common-rain', 'life-corvee',
  'life-boundary-dispute', 'life-boundary-harvest', 'common-pass', 'common-jingyuan',
  'common-study', 'common-adult-study', 'study-window', 'study-borrow', 'study-school',
  'common-drought-relief', 'common-locust-relief', 'common-flood-relief', 'common-relief-register',
  'common-famine-shortage', 'life-harmonious-purchase', 'life-fled-neighbor-bao', 'life-two-tax-commute',
  'infant-dry-spring', 'infant-grain-return',
]

const pending = (state, eventId) => ({
  ...state,
  pending: { eventId, openedDay: state.clock.day },
})

function yearState(year, place = '关中', roleId = 'farmer', age = 20, seed = 1) {
  return setAge(createGame({ seed, year, place, roleId }), age)
}

function applyAt(year, place = '关中', roleId = 'farmer', age = 20) {
  return advance(yearState(year, place, roleId, age, year), 1)
}

test('唐代年号纪年覆盖初唐到唐亡，五大时期边界正确', () => {
  const expected = [
    [618, '武德元年', '武德元年（618）'],
    [628, '贞观二年', '贞观二年（628）'],
    [684, '光宅元年', '光宅元年（684）'],
    [712, '先天元年', '先天元年（712）'],
    [744, '天宝三载', '天宝三载（744）'],
    [755, '天宝十四载', '天宝十四载（755）'],
    [756, '至德元载', '至德元载（756）'],
    [758, '乾元元年', '乾元元年（758）'],
    [845, '会昌五年', '会昌五年（845）'],
    [880, '广明元年', '广明元年（880）'],
    [907, '天祐四年', '天祐四年（907）'],
  ]
  for (const [year, title, formatted] of expected) {
    assert.equal(reignTitleForYear(year), title, `${year} reign title`)
    assert.equal(formatTangYear(year), formatted, `${year} formatted year`)
  }

  for (const year of [0, 617, 617, 908, 1000]) {
    assert.equal(formatTangYear(year), `公元 ${year} 年`, `${year} outside Tang`)
    assert.equal(reignTitleForYear(year), `公元 ${year} 年`, `${year} outside Tang title`)
  }

  const early = eraPeriodForYear(618)
  assert.equal(early.id, 'early-tang')
  assert.equal(early.label, '初唐')
  assert.equal(eraPeriodForYear(711).id, 'early-tang')
  assert.equal(eraPeriodForYear(712).id, 'high-tang')
  assert.equal(eraPeriodForYear(754).id, 'high-tang')
  assert.equal(eraPeriodForYear(755).id, 'mid-tang')
  assert.equal(eraPeriodForYear(804).id, 'mid-tang')
  assert.equal(eraPeriodForYear(805).id, 'yuanhe-huichang')
  assert.equal(eraPeriodForYear(846).id, 'yuanhe-huichang')
  assert.equal(eraPeriodForYear(847).id, 'late-tang')
  assert.equal(eraPeriodForYear(907).id, 'late-tang')
  assert.equal(eraPeriodForYear(617).id, 'pre-tang')
  assert.equal(eraPeriodForYear(908).id, 'post-tang')
})

test('annualImpact 在 settleYear 中真实改变丰年收成、行商现钱、饥年粮价与兵年赋税', () => {
  const boom630 = resolveYearImpact(630, '关中')
  assert.equal(boom630.harvestScale, 1.25)
  assert.equal(boom630.tradeScale, 1.15)
  assert.equal(boom630.grainPrice, 1)
  assert.equal(boom630.farmerFoodDelta, 0)

  const farmer = yearState(630, '关中', 'farmer', 20, 1)
  const at630 = settleYear(clone(farmer), 630)
  const at631 = settleYear(clone(farmer), 631)
  assert.equal(at630.household.resources.food - at631.household.resources.food, 1, '630 丰年多收一成二五')
  assert.equal(at630.world.lastSettlement.tax, at631.world.lastSettlement.tax)

  const boom725 = resolveYearImpact(725, '关中')
  assert.equal(boom725.harvestScale, 1.25)
  assert.equal(boom725.tradeScale, 1.2)

  const merchant = setAge(createGame({ seed: 1, year: 725, place: '关中', roleId: 'wealthy' }), 40)
  const merchant725 = settleYear(clone(merchant), 725)
  const merchant725West = settleYear({ ...clone(merchant), world: { ...merchant.world, place: '河西' } }, 725)
  assert.equal(
    merchant725.household.resources.money - merchant725West.household.resources.money,
    4,
    '725 行商加成只落在事件地区',
  )

  const famine682 = resolveYearImpact(682, '关中')
  assert.equal(famine682.grainPrice, 3)
  assert.equal(famine682.farmerFoodDelta, -2)
  assert.equal(famine682.suppressGoodHarvest, true)
  assert.equal(famine682.eliteFoodScale, 0.35)
  assert.equal(realmGrainPriceForYear(682), 3)
  const farmer682 = yearState(682, '关中', 'farmer', 20, 1)
  const famineLand = settleYear(clone(farmer682), 682)
  const famineWest = settleYear({ ...clone(farmer682), world: { ...farmer682.world, place: '河西' } }, 682)
  assert.ok(famineWest.household.resources.food - famineLand.household.resources.food >= 2, '682 关中大饥折损两份口粮')
  assert.ok(famineLand.world.lastSettlement.flags.includes('关中大饥，斗米三百'))

  const fall880 = resolveYearImpact(880, '关中')
  assert.equal(fall880.grainPrice, 3)
  assert.equal(fall880.farmerFoodDelta, -2)
  assert.equal(fall880.eliteFoodScale, 0.3)
  assert.equal(fall880.tradeScale, 0.5)
  assert.equal(realmGrainPriceForYear(880), 3)
  const farmer880 = yearState(880, '关中', 'farmer', 20, 1)
  const fallLand = settleYear(clone(farmer880), 880)
  const fallWest = settleYear({ ...clone(farmer880), world: { ...farmer880.world, place: '河西' } }, 880)
  assert.equal(fallWest.household.resources.food - fallLand.household.resources.food, 2, '880 陷京失收两份口粮')
  assert.ok(fallLand.world.lastSettlement.flags.includes('黄巢入京，市肆俱闭'))

  const war816 = resolveYearImpact(816, '关中')
  assert.equal(war816.taxDelta, 2)
  const farmer816 = yearState(816, '关中', 'farmer', 20, 1)
  const warLand = settleYear(clone(farmer816), 816)
  const warWest = settleYear({ ...clone(farmer816), world: { ...farmer816.world, place: '河西' } }, 816)
  assert.equal(warLand.world.lastSettlement.tax - warWest.world.lastSettlement.tax, 2, '816 淮西兵兴加税两份')
  assert.equal(warWest.household.resources.money - warLand.household.resources.money, 2, '加税从现钱中扣除')
})

test('全唐 30 条公共事件逐条按年份与地区触发，并把 crisisTag 写入危机窗口', () => {
  assert.equal(publicEvents.length, 30)
  const ids = new Set()
  const eraCounts = { 'early-tang': 0, 'high-tang': 0, 'mid-tang': 0, 'yuanhe-huichang': 0, 'late-tang': 0 }
  for (const event of publicEvents) {
    assert.ok(!ids.has(event.id), `duplicate public event ${event.id}`)
    ids.add(event.id)
    assert.ok(event.year >= 618 && event.year <= 907, `${event.id} year`)
    assert.ok(Array.isArray(event.regions) && event.regions.length, `${event.id} regions`)
    assert.equal(event.basis, 'historical', `${event.id} basis`)
    assert.ok(event.source?.title, `${event.id} source title`)
    assert.ok(event.source?.quote, `${event.id} source quote`)
    assert.ok((event.historyNote ?? '').length >= 20, `${event.id} historyNote`)
    eraCounts[eraPeriodForYear(event.year).id] += 1
  }
  assert.deepEqual(eraCounts, {
    'early-tang': 6,
    'high-tang': 4,
    'mid-tang': 10,
    'yuanhe-huichang': 5,
    'late-tang': 5,
  })

  for (const [index, event] of publicEvents.entries()) {
    const state = setAge(
      createGame({ seed: 6200 + index, year: event.year, place: event.regions[0], roleId: 'farmer' }),
      20,
    )
    const applied = advance(state, 1)
    assert.ok(applied.world.public.some(item => item.id === event.id), `${event.id} did not apply in ${event.regions[0]}`)
    if (event.annualImpact?.crisisTag) {
      const duration = event.annualImpact.durationYears ?? 2
      assert.equal(
        applied.world.crisisUntil?.[event.annualImpact.crisisTag],
        event.year + duration - 1,
        `${event.id} crisis window`,
      )
    }
  }

  const idsAt = (year, place) => applyAt(year, place).world.public.map(item => item.id)
  assert.ok(idsAt(618, '关中').includes('wude-amnesty-618'))
  assert.ok(!idsAt(618, '江南').includes('wude-amnesty-618'))
  assert.ok(idsAt(725, '洛阳').includes('kaiyuan-boom-725'))
  assert.ok(!idsAt(725, '河西').includes('kaiyuan-boom-725'))
  assert.ok(idsAt(816, '江南').includes('huaixi-war-816'))
  assert.ok(!idsAt(816, '河西').includes('huaixi-war-816'))
  assert.ok(idsAt(845, '河西').includes('huichang-temples-845'))
  assert.ok(!idsAt(845, '洛阳').includes('huichang-temples-845'))
  assert.ok(idsAt(880, '关中').includes('huangchao-changan-880'))
  assert.ok(!idsAt(880, '江南').includes('huangchao-changan-880'))
})

test('845 会昌废佛只记政策与商路，不误触发丹凤楼宣赦', () => {
  const huichang = publicEvents.find(event => event.id === 'huichang-temples-845')
  assert.ok(huichang)
  assert.deepEqual(huichang.tags, ['policy'])
  assert.deepEqual(huichang.annualImpact, { tradeScale: 1.1 })
  assert.equal(huichang.annualImpact.crisisTag, undefined)
  assert.equal(huichang.annualImpact.durationYears, undefined)

  const state = yearState(845, '关中', 'farmer', 24, 845)
  const applied = advance(state, 1)
  assert.ok(applied.world.public.some(item => item.id === 'huichang-temples-845'))
  assert.equal(applied.world.crisisUntil?.['crisis:amnesty'], undefined)
  assert.equal(matches({ crisis: ['crisis:amnesty'] }, applied), false)
  assert.equal(
    eligibleEvents(applied).some(item => item.event.id === 'crisis-amnesty-decree'),
    false,
    '845 不应出现丹凤楼宣赦',
  )
  const ownInterrupt = getEvent('story-huichang-845')
  assert.equal(ownInterrupt?.interrupt, true)
  assert.ok(ownInterrupt.requires.year > 0)
})

test('618、705、821 三道大赦都能让带案底角色经 clear-old-record 洗刷并置 amnestied', () => {
  const event = getEvent('crisis-amnesty-decree')
  assert.ok(event)
  for (const year of [618, 705, 821]) {
    const state = yearState(year, '关中', 'farmer', 24, year)
    state.character.record = ['old-theft']
    const applied = advance(state, 1)
    assert.equal(applied.world.crisisUntil['crisis:amnesty'], year + 1, `${year} amnesty window`)
    assert.ok(matches(event.requires, applied), `${year} amnesty requirement`)
    assert.ok(
      eligibleEvents(applied).some(item => item.event.id === 'crisis-amnesty-decree'),
      `${year} amnesty should be eligible`,
    )
    assert.ok(
      availableOptions(event, applied).some(option => option.id === 'clear-old-record'),
      `${year} clear-old-record should be offered`,
    )
    const next = choose(pending(applied, event.id), event.id, 'clear-old-record')
    assert.ok(next, `${year} clear-old-record should resolve`)
    assert.deepEqual(next.character.record, [], `${year} record cleared`)
    assert.equal(next.world.flags.amnestied, true, `${year} amnestied flag`)
  }
})

test('五类通用灾政事件对农户、陶工、富室、未入仕官宦、在任官员全部合规且选项贴合身份', () => {
  assert.equal(eraCrisisEvents.length, 5)
  const expectedIds = [
    'crisis-quake-shock', 'crisis-amnesty-decree', 'crisis-prosperity-feast',
    'crisis-war-requisition', 'crisis-era-famine',
  ]
  assert.deepEqual(eraCrisisEvents.map(event => event.id), expectedIds)

  const identities = {
    farmer: () => yearState(836, '关中', 'farmer', 35, 31),
    potter: () => yearState(836, '关中', 'potter', 35, 32),
    wealthy: () => yearState(836, '关中', 'wealthy', 35, 33),
    gentry: () => yearState(836, '关中', 'gentry', 35, 34),
    official: () => {
      const state = yearState(836, '关中', 'farmer', 35, 35)
      state.character.role = 'official'
      state.character.office = {
        status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1,
      }
      return state
    },
  }

  for (const [label, factory] of Object.entries(identities)) {
    const state = factory()
    for (const event of eraCrisisEvents) {
      const resolved = resolveEvent(event, state)
      const length = textLength(resolved.text)
      assert.ok(length >= 95 && length <= 145, `${label} ${event.id} text ${length}`)
      assert.doesNotMatch(resolved.text, slash, `${label} ${event.id} slash`)
      assert.doesNotMatch(resolved.text, banned, `${label} ${event.id} banned`)

      const options = availableOptions(event, state)
      assert.ok(options.length >= 2 && options.length <= 3,
        `${label} ${event.id} has ${options.length} options: ${options.map(option => option.id).join(',')}`)
      for (const option of options) {
        assert.doesNotMatch(option.title, slash, `${label} ${event.id}/${option.id} title slash`)
        assert.doesNotMatch(option.title, banned, `${label} ${event.id}/${option.id} title banned`)
      }
    }
  }

  const gentry = identities.gentry()
  const amnesty = getEvent('crisis-amnesty-decree')
  const gentryIds = availableOptions(amnesty, gentry).map(option => option.id)
  assert.ok(gentryIds.includes('repair-clan-shrine'))
  assert.ok(gentryIds.includes('copy-edict-relieve-clan'))
  assert.ok(gentryIds.includes('lead-clan-petition'))
  assert.ok(!gentryIds.includes('thank-edict'), '未入仕官宦不应随班拜表')
  assert.ok(!gentryIds.includes('petition-remit'), '未入仕官宦不应具疏')
  assert.doesNotMatch(resolveEvent(amnesty, gentry).text, /回署|考课|随班拜表/)

  const quake = getEvent('crisis-quake-shock')
  const gentryQuakeText = resolveEvent(quake, gentry).text
  assert.match(gentryQuakeText, /书阁|家庙/)
  assert.doesNotMatch(gentryQuakeText, /仓廒|庄客|庄上/)

  const merchantOfficial = yearState(821, '关中', 'wealthy', 40, 41)
  merchantOfficial.character.role = 'official'
  merchantOfficial.character.office = {
    status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1,
  }
  const merchantIds = availableOptions(amnesty, merchantOfficial).map(option => option.id)
  assert.deepEqual(merchantIds.sort(), ['endow-bridge-temple', 'forgive-tenant-arrears'])
  assert.ok(!merchantIds.includes('thank-edict'), '富室入仕不应刷出官宦恩叙选项')
  const merchantQuakeIds = availableOptions(quake, merchantOfficial).map(option => option.id)
  assert.ok(merchantQuakeIds.length <= 3, '富室入仕不应堆叠官宦选项')
  assert.ok(!merchantQuakeIds.includes('repair-shrine'))
  assert.ok(!merchantQuakeIds.includes('memorial-disaster'))
})

test('682、725、816、845、880 五幕 S 级打断对四出身均可触发', () => {
  const scenes = {
    farmer: 'story-water-ox',
    potter: 'story-potter-adult',
    wealthy: 'story-wealthy-adult',
    gentry: 'story-gentry-adult',
  }
  const five = {
    682: 'story-famine-682',
    725: 'story-boom-725',
    816: 'story-yuanhe-816',
    845: 'story-huichang-845',
    880: 'story-huangchao-880',
  }

  const findInterrupt = (origin, year, id) => {
    for (let seed = 1; seed <= 500; seed += 1) {
      let state = createGame({ seed, year, place: '关中', roleId: origin, story: origin })
      state = setAge(state, 24)
      state.story = { ...state.story, scene: scenes[origin], resume: null, interrupts: [] }
      const opened = openNextEvent(state)
      if (opened.pending?.eventId === id) return opened
    }
    return null
  }

  for (const [yearText, id] of Object.entries(five)) {
    const year = Number(yearText)
    for (const origin of Object.keys(scenes)) {
      const opened = findInterrupt(origin, year, id)
      assert.ok(opened, `${origin} could not meet ${id} in ${year}`)
      const resolved = resolveEvent(getEvent(id), opened)
      assert.ok(textLength(resolved.text) >= 90, `${origin} ${id} text`)
      assert.doesNotMatch(resolved.text, slash, `${origin} ${id} slash`)
      assert.ok(availableOptions(getEvent(id), opened).length >= 2, `${origin} ${id} options`)
    }
  }
})

test('寒门农户入仕后在 880 走官署视角，随驾与焚告身两分支终卷都合规', () => {
  const findOfficialInterrupt = () => {
    for (let seed = 1; seed <= 500; seed += 1) {
      let state = createGame({ seed, year: 880, place: '关中', roleId: 'farmer', story: 'farmer' })
      state = setAge(state, 30)
      state.character.role = 'official'
      state.character.office = {
        status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1,
      }
      state.story = { ...state.story, scene: 'story-water-ox', resume: null, interrupts: [] }
      const opened = openNextEvent(state)
      if (opened.pending?.eventId === 'story-huangchao-880') return opened
    }
    return null
  }

  const opened = findOfficialInterrupt()
  assert.ok(opened, 'farmer-origin official should meet story-huangchao-880')
  const event = getEvent('story-huangchao-880')
  const resolved = resolveEvent(event, opened)
  assert.match(resolved.text, /告身/)
  assert.match(resolved.text, /印信/)
  assert.doesNotMatch(resolved.text, /最后半袋粟|门闩顶死/)

  const ids = availableOptions(event, opened).map(option => option.id)
  assert.ok(ids.includes('huangchao-follow-emperor'))
  assert.ok(ids.includes('huangchao-burn-gaoshen'))
  assert.ok(!ids.includes('huangchao-shut-door'))
  assert.ok(!ids.includes('huangchao-glean'))

  const branches = [
    ['huangchao-follow-emperor', 'huangchao-followed-emperor'],
    ['huangchao-burn-gaoshen', 'huangchao-burned-gaoshen'],
  ]
  for (const [optionId, flag] of branches) {
    const next = choose(opened, event.id, optionId)
    assert.ok(next, `${optionId} should resolve`)
    assert.equal(next.world.flags[flag], true, `${optionId} flag`)
    assert.equal(next.story.scene, 'story-water-ox')
    const dead = setAge(next, 70)
    dead.character.alive = false
    dead.character.health = 0
    dead.character.death = {
      reason: 'age', year: dead.clock.year, age: 70, place: dead.world.place, season: 'winter',
    }
    const ending = lifeEnding(dead)
    assert.ok(ending, `${optionId} ending`)
    const length = textLength(ending.text)
    assert.ok(length >= 90 && length <= 160, `${optionId} ending ${length}`)
    assert.doesNotMatch(ending.text, slash, `${optionId} ending slash`)
  }

  // nextStoryInterruptYear 也要把寒门出身保留在 880 的判定里：
  // 879 年腊月走一幕 180 天的故事，应被 880 年正月一日的历史打断截住。
  let timing = createGame({ seed: 1, year: 879, place: '关中', roleId: 'farmer', story: 'farmer' })
  timing = setAge(timing, 24)
  timing.clock = { ...timing.clock, month: 12, dayOfMonth: 1, season: 'winter' }
  timing.character.role = 'official'
  timing.character.office = {
    status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 1, evaluations: 1,
  }
  timing.story = { ...timing.story, scene: 'story-war-service', resume: null, interrupts: [] }
  const advanced = choose(pending(timing, 'story-war-service'), 'story-war-service', 'endure')
  assert.ok(advanced)
  assert.equal(advanced.clock.year, 880, 'story days should be cut at 880')
  assert.equal(advanced.clock.month, 1)
  assert.equal(advanced.clock.dayOfMonth, 1)
  assert.ok(advanced.world.public.some(item => item.id === 'huangchao-changan-880'))
})

// 20 局全生命周期：同一套生存倾向策略，固定种子，确保可复现。
function effectList(option, state) {
  const raw = typeof option.effects === 'function' ? option.effects(state) : (option.effects ?? [])
  return raw.filter(Boolean)
}

function survivalScore(option, state) {
  let score = 0
  for (const effect of effectList(option, state)) {
    if (effect.type === 'health') score += (effect.delta ?? 0) * 3
    if (effect.type === 'resource') {
      const weight = effect.key === 'food' ? 1.2 : effect.key === 'money' ? 0.4 : effect.key === 'debt' ? -0.6 : 0
      score += weight * (effect.delta ?? 0)
    }
    if (effect.type === 'stat') score += (effect.key === 'ties' ? 0.2 : 0.05) * (effect.delta ?? 0)
    if (effect.type === 'reputation') score += (effect.delta ?? 0) * 0.15
    if (effect.type === 'wanted') score -= (effect.delta ?? 1) * 4
    if (effect.type === 'custody') score -= 5
  }
  return score
}

function playLife(year, origin, seed) {
  let state = createGame({ seed, year, roleId: origin, story: origin, survival: true })
  const seen = []
  for (let guard = 0; guard < 4000 && state.character.alive; guard += 1) {
    state = openNextEvent(state)
    if (!state.pending) {
      state = advanceToNextEvent(state, undefined, MAX_AGE)
      continue
    }
    const event = getEvent(state.pending.eventId)
    const options = availableOptions(event, state)
    assert.ok(options.length > 0, `${origin} ${year} ${event.id} at ${state.character.age} has no options`)
    const picked = [...options].sort((a, b) => survivalScore(b, state) - survivalScore(a, state))[0]
    seen.push(event.id)
    const next = choose(state, event.id, picked.id)
    assert.ok(next, `${origin} ${year} ${event.id}/${picked.id} should resolve`)
    state = next
  }
  return { state, seen }
}

test('5 个时代剧本 × 4 种家世共 20 局完整一生：寿终、历史大事、门第穿帮与终卷全过', () => {
  const eras = {
    626: ['zhenguan-famine-628', 'zhenguan-harvest-630', 'yonghui-flood-654', 'yongchun-famine-682'],
    712: ['kaiyuan-relief-714', 'kaiyuan-boom-725', 'qinzhou-quake-734', 'kaiyuan-heyday-740'],
    739: [
      'kaiyuan-heyday-740', 'an-shi-755', 'changan-fall-756', 'changan-recovery-757',
      'tibetan-changan-763', 'two-tax-780', 'jingyuan-783', 'locust-784',
    ],
    789: [
      'drought-790', 'yuanhe-drought-809', 'huaixi-war-816', 'changqing-amnesty-821',
      'kaicheng-quake-836', 'huichang-temples-845', 'dazhong-quake-849',
    ],
    850: ['xiantong-war-868', 'xiantong-drought-873', 'huangchao-changan-880', 'changan-retaken-883'],
  }
  const origins = ['farmer', 'potter', 'wealthy', 'gentry']
  let lives = 0

  for (const [yearText, milestones] of Object.entries(eras)) {
    const year = Number(yearText)
    for (const origin of origins) {
      const seed = 1000 + Number(Object.keys(eras).indexOf(yearText)) * 10 + origins.indexOf(origin)
      const { state, seen } = playLife(year, origin, seed)
      lives += 1
      assert.equal(state.character.alive, false, `${year} ${origin} did not finish its life`)
      assert.ok(['age', 'illness'].includes(state.character.death?.reason),
        `${year} ${origin} death ${state.character.death?.reason}`)
      assert.ok(state.character.death.year >= year, `${year} ${origin} death year`)

      const publicIds = new Set(state.world.public.map(item => item.id))
      for (const id of milestones) {
        assert.ok(publicIds.has(id), `${year} ${origin} missed ${id}; got ${[...publicIds].join(',')}`)
      }

      if (origin === 'wealthy' || origin === 'gentry') {
        const leaked = seen.filter(id => A_CLASS_COMMONER_ONLY.includes(id))
        assert.deepEqual(leaked, [], `${year} ${origin} 底层农活/赶集穿帮: ${leaked.join(',')}`)
      }

      const ending = lifeEnding(state)
      assert.ok(ending, `${year} ${origin} ending missing`)
      const length = textLength(ending.text)
      assert.ok(length >= 90 && length <= 160, `${year} ${origin} ending ${length}`)
      assert.doesNotMatch(ending.text, slash, `${year} ${origin} ending slash`)
      assert.ok(state.journal.length >= 10, `${year} ${origin} journal too short`)
    }
  }

  assert.equal(lives, 20)
})
