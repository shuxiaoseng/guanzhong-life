import { roleProfile } from './content/index.js'

const seasonLabels = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
const conditionLabels = {
  'in-hand': '在手', standing: '完好', new: '新置', bought: '新买', ploughed: '已耕',
  watered: '有水', drained: '已排水', repaired: '已修', drought: '受旱', flooded: '受淹',
  firing: '烧过', covered: '已遮盖',
}
const objectLabels = { field: '田', kiln: '窑', ox: '牛', 'ox-calf': '牛犊', granary: '仓', plough: '犁' }
const registrationLabels = { registered: '已登记', pending: '待附户', disputed: '有争' }
const custodyLabels = { free: '自由身', prison: '在狱', escape: '逃亡', bandit: '亡命' }
const recordLabels = { 'wrongful-conviction': '冤狱', banditry: '盗案', escape: '越狱' }
const skillLabels = { farm: '农事', kiln: '窑火' }
const lineLabels = { water: '水线', ox: '牛线', grain: '粮线', study: '学线' }

function legacyFor(state) {
  const flags = state.world.flags ?? {}
  const skills = state.character.skills ?? {}
  const records = state.character.record ?? []
  if (state.character.custody === 'bandit' || state.character.custody === 'escape') {
    return '山寨与逃亡路上没有田契，只有分给同伙的旧账和一条回不去的路。'
  }
  if (state.character.custody === 'prison') return '狱中没有田契，只有一页没写完的供词。'
  if (records.includes('banditry')) return '案底里记着盗案，田和窑都换不回从前。'
  if (records.includes('wrongful-conviction')) return '案底跟着你，后来的人只记得你走过的弯路。'
  if (records.includes('escape')) return '案底里记着越狱，走到哪里都要先看城门。'
  if (state.character.role === 'farmer') {
    if (flags['county-friend-legacy']) return '走老了的县城路上，还有一辆肯停下来捎你的车。'
    if (flags['water-friend-legacy']) return '当年分过半夜水的两户人家，如今还轮着提灯走渠。'
    if (flags['cart-child-legacy']) return '孩子接过你的熟路，县里和田边都有一扇为家人开着的门。'
    if (flags['grain-forgiven']) return '当年借出的那半袋粮，最后换回春耕时的一班工。'
    if (flags['seed-reserved']) return '梁下那袋种粮，让后来的春播没有断。'
    if (flags['kept-night-water']) return '那夜的水先浇了自家，后来再走渠口，下游的人只是点了点头。'
    if (flags['drought-left-village']) return '旱年你锁了门，去有水的地方找活；再回来时，田还在，人已经换了活法。'
    if (flags['calf-kept']) return '牛棚里那头犊后来长成了家里的半个劳力。'
    if (flags['child-schooled']) return '孩子认得字，后来能自己读契、写信，不必再请人看纸上写了什么。'
    if (flags['village-teacher']) return '你在祠堂教过几个孩子认字，农忙时仍旧下地。'
    if (flags['water-line-handed']) return '你把水口和渠边那块石头，一起交给了孩子。'
    if (flags['ox-gone'] || flags['neighbor-helps-old']) return '牛棚空过，后来替你搭手的，还是当年换过工的那几户人家。'
    if (flags['child-learns-ox']) return '孩子学会了使牛，牛棚里的绳结和旧犁都有人接着用。'
    if (flags['kept-ox-promise']) return '借过的牛都还了工，晚年门口总有人愿意停下来问一句。'
    if (flags['war-served']) return '那一年应募去，在营里过了一冬；回来时，田里的活已经换了一季。'
    if (flags['war-fled']) return '兵灾那年你带着家人往西走，后来再回来，村口的路已经换了样子。'
    if (flags['locust-left-field']) return '蝗年你锁门去别处找活，回来时田里只剩蝗虫咬过的秆。'
    if (flags['flood-sheltered-kin']) return '大水那年你带孩子去高处投亲，回来时田界石已经找不着了。'
    if (flags['grain-field-sold']) return '田卖过，仓门空过，后来的人只记得你算得清每一袋粮。'
    if (flags['grain-debt-settled'] || flags['grain-line-kept']) return '仓门的木闩和选种的法子一起交了下去，旧账也在木板上划清了。'
    if (flags['study-story-office-county'] || flags['study-story-office-law'] || flags['study-story-office-scribe']) return '书箱里那几卷旧书，后来跟着你进了县衙/官署。'
    if (flags['study-story-village-teacher'] || flags['study-story-fail-teach']) return '你教过的孩子认得了字，农忙时仍旧下地。'
    if (flags['study-story-child-schooled']) return '孩子识了字，后来能自己读契、写信。'
    if (flags['study-story-bookbox-given']) return '书箱交了出去，里面的旧书有人接着读。'
    if (flags['tax-corrected']) return '税簿上争回过一斗，里正后来见你，总要先把数目念一遍。'
    if (flags['farmer-master']) return '把辨种、看水、养地的办法传给了后辈。'
    if (flags['farmer-handover']) return '田界、旧账和邻里的往来交给了孩子。'
    if (!state.household.partnerId && !(state.household.children?.length)) return '屋里没有等你的人，田还是那块田，水路也还是那条水路。'
    if ((skills.farm ?? 0) >= 4) return '留下几季试出来的种法和一条走熟的田埂。'
    return '留下几亩田和一本没算完的旧账。'
  }
  if (state.character.role === 'potter') {
    if (flags['potter-master']) return '把火候、泥性和器样传给了学徒。'
    if (flags['potter-handover']) return '窑有人接着烧，旧客商也认这口窑。'
    if ((skills.kiln ?? 0) >= 4) return '留下一窑烧熟的器样和几个认得的客商。'
    return '留下一口旧窑和几件没卖完的器物。'
  }
  return '把读过的书和做过的事，留给了后来的人。'
}

// 终局只读已经落下的状态：不再新增事件，也不改写前面的选择。
export function lifeEnding(state) {
  if (!state?.character || state.character.alive !== false) return null
  const death = state.character.death ?? {
    reason: 'age', year: state.clock.year, age: state.character.age,
    place: state.world.place, season: state.clock.season,
  }
  const profile = roleProfile(state.character.role)
  const partner = state.household.partnerId
    ? state.people[state.household.partnerId]?.name ?? '已成家'
    : '未成家'
  const children = state.household.children?.length ?? 0
  const belongings = Object.values(state.objects)
    .filter(object => object.id !== 'home')
    .map(object => `${objectLabels[object.id] ?? object.id}（${conditionLabels[object.condition] ?? object.condition ?? '旧物'}）`)
  const openObligations = Object.values(state.obligations)
    .filter(item => item.status !== 'settled' && item.status !== 'closed')
    .map(item => item.note || item.kind)
  const publicEvents = (state.world.public ?? []).map(item => item.title)
  const choices = state.journal.filter(entry => entry.eventId !== 'life-end').length
  const age = death.age ?? state.character.age
  const office = state.character.office ?? { status: 'none' }
  const officeFacts = office.status === 'none' ? [] : [['官职', (office.title ?? '在任') + (office.rank ? ` · ${office.rank}` : '')]]
  const custody = state.character.custody ?? 'free'
  const wanted = state.character.wanted ?? 0
  const records = state.character.record ?? []
  const statusFacts = [
    custody === 'free' ? null : ['境况', (custodyLabels[custody] ?? custody) + (state.character.custodyPlace ? ` · ${state.character.custodyPlace}` : '')],
    wanted > 0 ? ['通缉', `${wanted} 级`] : null,
    records.length ? ['案底', records.map(id => recordLabels[id] ?? id).join('、')] : null,
  ].filter(Boolean)
  const skillFacts = Object.entries(state.character.skills ?? {})
    .filter(([, value]) => value > 0)
    .map(([key, value]) => `${skillLabels[key] ?? key} ${value}`)
  const legacy = legacyFor(state)
  const counts = state.eventState?.counts ?? {}
  const tradeFacts = state.character.role === 'farmer'
    ? [['收成', `${counts['farmer-harvest'] ?? 0} 季`], ['田土', conditionLabels[state.objects.field?.condition] ?? '旧田']]
    : state.character.role === 'potter'
      ? [['烧窑', `${counts['potter-firing'] ?? 0} 窑`], ['客商', state.world.flags['regular-buyer'] ? '有长期主顾' : '靠集市零卖']]
      : []

  return {
    title: death.reason === 'age' ? '寿终' : custody === 'prison' ? '狱中病故' : custody === 'bandit' ? '亡命途中' : '伤病没有再起来',
    text: death.reason === 'age'
      ? `你活到 ${age} 岁，在${death.place ?? state.world.place}合上了眼。${legacy}`
      : `伤病拖了这些日子，到 ${age} 岁这年终究没有再来。家里把该交代的事一件件交代完。${legacy}`,
    facts: [
      ['享年', `${age} 岁`],
      ['卒年', `公元 ${death.year ?? state.clock.year} 年 · ${seasonLabels[death.season] ?? '冬'}`],
      ['卒地', death.place ?? state.world.place],
      ['营生', profile?.label ?? state.character.role],
      ...tradeFacts,
      ['身份', `${state.household.legalStatus} · ${registrationLabels[state.household.registration.status] ?? state.household.registration.status}`],
      ...officeFacts,
      ...statusFacts,
      ['名声', state.character.reputation],
      ['伴侣', partner],
      ['子女', children ? `${children} 个` : '无'],
      ['家业', belongings.length ? belongings.join('、') : '无'],
      ...(skillFacts.length ? [['本事', skillFacts.join('、')]] : []),
      ...(state.story?.line ? [['主线', lineLabels[state.story.line] ?? state.story.line]] : []),
      ['传下', legacy],
      ...(state.world.flags['child-supper-memory'] ? [['家事', '那一晚分吃烘粟，孩子把最好的一粒留给你。']] : []),
      ...(state.world.flags['child-first-row'] ? [['家事', '孩子第一回独自播的那一垄，垄头插着你留下的树枝。']] : []),
      ...(state.world.flags['child-schooled'] ? [['家事', '孩子认得字，能替家里读契、写信。']] : []),
      ...(state.world.flags['served-war-winter'] ? [['旧事', '曾随车进京应募，在营中度过一冬。']] : []),
      ['未了欠约', openObligations.length ? openObligations.join('、') : '无'],
      ['亲历大事', publicEvents.length ? publicEvents.join('、') : '无'],
      ['手记', `${choices} 次抉择`],
    ],
  }
}
