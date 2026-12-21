import { effect } from '../effect.js'
import { resolveChild } from '../../events.js'
import { kilnHandedOff } from './roles/potter.js'
import { effectiveClassTags } from '../../class-tags.js'

const commoner = { classTags: ['household:commoner'] }
const wealthy = { classTags: ['origin:wealthy'] }
const elite = { classTags: ['origin:gentry', 'status:official', 'status:retired-official'], not: { classTags: ['origin:wealthy'] } }

const hasTag = (state, tag) => effectiveClassTags(state).includes(tag)
const mourningObserveTitle = state => hasTag(state, 'origin:wealthy')
  ? '设素帏依庶人礼厚敛立账，不僭官品翣披，赴里正处承户'
  : (hasTag(state, 'origin:gentry') || hasTag(state, 'status:official') || hasTag(state, 'status:retired-official'))
    ? '按家门品级设铭旌翣披，如礼成服发引，赴里正处承户'
    : '倾家积蓄按礼发引安葬，赴里正处改手实承户'
const mourningObserveOutcome = state => hasTag(state, 'origin:wealthy')
  ? '你让人设起素帏，依庶人礼厚敛，却不僭官品的翣披。吊客往来，管事把一应用度立了账。入土后你去里正处改了手实，户名落在你身上，回家时屋里的灯还没有人点。'
  : (hasTag(state, 'origin:gentry') || hasTag(state, 'status:official') || hasTag(state, 'status:retired-official'))
    ? '你按家门品级设铭旌翣披，如礼成服发引，族人执绋送到茔前。入土后你去里正处改了手实，户名落在你身上。回家时门前还有未收的祭幡，风一吹便响。'
    : '你把积蓄数出来，请人办了发引，又去里正处改了手实。户名落在你身上，回家时屋里的灯还没有人点。'


const livingPartner = state => {
  const id = state.household?.partnerId
  return Boolean(id && state.people?.[id] && state.people[id].dead !== true)
}
const hasKin = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child) || livingPartner(state)

// 典押只动已经落在户下、还没有卖出或押出的产业，免得在农户身上凭空造出铺面。
const assetIds = ['field', 'estate', 'shop', 'mansion']
const pledgeable = state => assetIds
  .find(id => state.objects?.[id] && !['sold', 'mortgaged'].includes(state.objects[id].condition))
const assetCondition = {
  any: assetIds.map(id => ({ object: { id } })),
}
// 灾年典物可以动产业、牛、书、窑器与账册；只取第一件还在手里的。
const pawnIds = [...assetIds, 'ox', 'books', 'kiln', 'ledger']
const pawnable = state => pawnIds
  .find(id => state.objects?.[id] && !['sold', 'mortgaged'].includes(state.objects[id].condition))
const pawnCondition = {
  any: pawnIds.map(id => ({ object: { id } })),
}

const examTrackName = state => {
  const track = state.character.exam?.track ?? (state.world.flags['exam-track-jinshi'] ? 'jinshi' : state.world.flags['exam-track-mingjing'] ? 'mingjing' : null)
  return ({ jinshi: '进士', mingjing: '明经', mingfa: '明法', shu: '书', suan: '算' })[track] ?? '贡举'
}

// 考第只分三等，但每一次都要把当年的功过折成分数（office.merit），考后清零。
const evaluationGrade = state => {
  const merit = state.character.office?.merit ?? 0
  if (merit >= 4) return { label: '上考', text: '长官把你的功过读了一遍，给了上考。簿子送到省里，你的名字被圈了一下。' }
  if (merit >= 1) return { label: '中考', text: '长官读了你的功过，给了中考，没有多说。' }
  return { label: '下考', text: '长官没有抬头，只把“下考”写进簿子。同僚看你的眼神变了。' }
}


const studyTexts = [
  '手边的活做完了。识字的熟人愿意借你一本旧书，只是灯油和时间都要自己出。',
  '夜里落了小雨，屋里没有别的声响。梁下那本旧书还在，灯盏里只剩半盏油。',
  '墙外传来邻家孩子念书的声音。你想起自己认得的那几个字，手在膝上比划了一下。',
]
const studyWorkOutcomes = [
  '你把手边的活做完，钱袋里多了一点。',
  '你把明早要交的活赶出来，主家多给了两文钱。',
  '你多编了半张席，想着换点灯油钱，最后还是先添了粮。',
]
const studyOutcomes = [
  '你把几个字反复写了几遍，读文书时少了一处卡顿。',
  '你借着灶膛的火光读到半夜，第二天眼睛发涩，那几个字却记住了。',
  '你把不认识的字用炭条记在门板上，做活时想起来就看一眼。',
]
const restOutcomes = [
  '你躺了几日，喝了些热水和草药。再起身时，脚下稳了些。',
  '你在炕上歇了三天，把零活都推给家里人。起身那天，窗外的光有些刺眼。',
  '你按邻家老人说的法子熬了碗姜汤，捂在被里发汗。第二天头不那么沉了。',
]
const restHalfOutcomes = [
  '你把重活放一放，只顺手理了屋边杂物。身子松了一点。',
  '你坐在门槛上补了半张席，日头偏西就收了手。夜里睡得沉些。',
  '你只去田头看了一眼水，回来躺了半日。家里的活没有全落下。',
]
const restPushOutcomes = [
  '你把这一天撑完了，晚上却咳了半宿。',
  '你硬撑着把活做完，夜里胳膊酸得抬不起来。',
  '你咬着牙下地，回来时眼前发黑，扶着门框站了好一会儿。',
]
const rotate = (state, id, list) => list[(state.eventState?.counts?.[id] ?? 1) % list.length]


const examNoticeTexts = [
  '县里传出乡贡应举的消息。唐制有秀才、明经、进士、明法、书、算六科；秀才贞观以后渐绝，本局只开明经、进士、明法、书、算。',
  '榜文贴在县门口，墨迹还新。乡贡的名额、盘缠和保状都要自己去问；你认得的字，够不够下场？',
  '塾里有人在议论今年的乡贡。有人说进士科最重杂文，有人说明法只考律令；你把手里那本书翻到卷边。',
]
const oldDebtTexts = [
  '秋收过后，门后木板上的旧账又被翻出来。欠的是粮、是钱，还是一班工，都到了该说清的时候。对方没有上门催，你心里却一直记着。',
  '霜降后，你把门后那块记帐的木板取下来，用指甲一道一道数。旧账拖了几季，再拖下去，见面都不好说话。',
  '仓里刚进新粮，旧欠就跟着上了门。对方没有多话，只把当年的数目报了一遍。你让他进屋坐，自己站在门口算。',
]


const warShortageTexts = [
  '北边起兵的消息传开后，集上的粮价接连涨了几回。家里有存粮，也有邻人开始借粮。',
  '从北边逃来的人说，路上粮价一天一变。集上的粮贩把口袋扎得紧紧的，问价的人比买的人多。',
  '官军过境的消息传到村里，有人开始把粮往地窖里挪。你不知道该跟着藏，还是趁早卖一点。',
]
const rotateWar = state => warShortageTexts[(state.eventState?.counts?.['common-war-shortage'] ?? 1) % warShortageTexts.length]

const marketDayTexts = [
  '今天是集日。摊位、货物和家里的活都等着你安排。',
  '集上的人比上回多了些。你先看了看自家的货，又听了听别人的价。',
  '日头刚过晌午，集市才真正热闹起来。你找了个能看见路口的位置。',
]

export const commonEvents = [
{
    id: 'common-market-day', family: 'market',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', location: 'market', stages: ['young', 'middle'], seasons: ['spring', 'summer', 'autumn'],
    weight: 8, cooldownDays: 4, maxPerLife: 4, priority: 50,
    requires: { classTags: ['household:commoner'], not: { officeStatus: 'serving' } },
    title: '集日开摊', text: state => marketDayTexts[(state.eventState?.counts?.['common-market-day'] ?? 0) % marketDayTexts.length],
    options: [
      { id: 'count-stock', title: '用石子对一遍带来的货数', requires: { interest: '点数记账', maxStat: { learning: 80 } }, days: 1,
        outcome: '你照小时候的法子，一件摆一粒。收摊时，卖出去的和留下的都对得上。',
        effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'learning', delta: 1 })] },
      { id: 'go', title: '在集市守到收市', days: 1, outcome: '你守到收市，换来一点现钱，也听见了几桩行情。天黑了，你收拾东西回家。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('health', { delta: -1 }), effect('location', { value: 'home' })] },
      { id: 'stay', title: '收摊回家做手上的活', days: 1, outcome: '你没有再守下去，回家把剩下的活做了。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('location', { value: 'home' })] },
      { id: 'watch-goods', title: '替一个面生的客人看一会儿行李', requires: { ageMin: 18, place: '关中', not: { any: [{ flag: 'official-case' }, { flag: 'wrongful-toll-seen' }] } }, days: 1, outcome: '客人说去去就回。你把行李挪到脚边，等到日头偏西，他才带着里正回来。', effects: [effect('flag', { key: 'official-case' }), effect('flag', { key: 'framed' }), effect('schedule', { eventId: 'common-false-accusation', inDays: 1, reason: '失主带里正上门' })] },
      { id: 'county-errand', title: '替人往县里送一趟货', requires: { ageMin: 18, place: '关中', not: { any: [{ flag: 'official-case' }, { flag: 'wrongful-toll-seen' }] } }, days: 2, outcome: '你把货送到县里的铺子，回程时天已经擦黑。县门口还站着几个差役。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('schedule', { eventId: 'common-official-property', inDays: 1, reason: '县里遇上差役' })] },
      { id: 'sell-craft', title: '把自家做的器物摆出来', requires: { roleTags: ['potter'], not: kilnHandedOff, law: { action: 'market', result: 'allowed' } }, days: 1, outcome: '有人挑走两件器物，先付了一部分钱。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'home-exit', title: '收摊回家', days: 1, outcome: '你收拾了摊子，顺着村路回家。', effects: [effect('location', { value: 'home' })] },
      { id: 'county-exit', title: '去县门看看', days: 1, outcome: '你离开集市，往县门走。', effects: [effect('location', { value: 'county-gate' })] },
      { id: 'school-exit', title: '去学堂门口站一会儿', requires: { flag: 'path-study' }, days: 1, outcome: '你离开集市，往学堂去。', effects: [effect('location', { value: 'school' })] },
    ],
  },
{
    id: 'common-rain', family: 'weather',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['youth', 'young', 'middle'], seasons: ['spring', 'summer', 'autumn'],
    weight: 7, cooldownDays: 40, maxPerLife: 4, priority: 10,
    requires: { classTags: ['household:commoner'] },
    title: { default: '连雨几日', farmer: '连雨压住了田里的活', potter: '连雨让窑和泥都受了潮' },
    text: {
      default: '雨下个不停，家里的活和外面的路都慢了下来。',
      farmer: '雨下个不停。田里要开沟，收回来的粮也怕捂坏。',
      potter: '雨下个不停。泥坯难干，窑里的火也不能随便点。',
    },
    options: [
      { id: 'drain', title: '去田里开沟排水', requires: { roleTags: ['farm'] }, days: 1, outcome: '你把积水引走，田里少受了一分损。', effects: [effect('health', { delta: -2 }), effect('object', { id: 'field', value: { condition: 'drained' } }), effect('flag', { key: 'field-drained' })] },
      { id: 'cover', title: '先护住泥坯和窑口', requires: { roleTags: ['potter'], not: kilnHandedOff }, days: 1, outcome: '你用旧席把窑口遮住，泥坯保住了一半。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('object', { id: 'kiln', value: { condition: 'covered' } }), effect('flag', { key: 'kiln-covered' })] },
      { id: 'wait', title: '先歇一日，等雨小些', days: 1, outcome: '你在屋里补了旧衣，雨却没有停。', effects: [effect('health', { delta: 1 })] },
    ],
  },
{
    id: 'common-neighbor-request', family: 'neighbor',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['youth', 'young', 'middle'], seasons: ['spring', 'summer', 'autumn', 'winter'],
    weight: 6, cooldownDays: 15, maxPerLife: 2, priority: 20,
    title: '邻人来借一袋粮', text: '邻居说家里揭不开锅，想先借一袋粮，秋后还。你手边也不宽裕。',
    options: [
      { id: 'help', title: '先借一袋，记下约定', days: 1, outcome: '邻居收下粮，说秋后还。你们把数目记在纸上。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('person', { id: 'neighbor', value: { trust: 55, facts: { helped: true } } }), effect('flag', { key: 'neighbor-helped' }), effect('schedule', { eventId: 'common-neighbor-thanks', inDays: 3, reason: '邻人还粮' })] },
      { id: 'short', title: '借粮，但把陈粮掺进袋里', requires: { minResource: { food: 1 } }, days: 1, outcome: '邻居接过粮，连声道谢。你没有说袋底掺了什么。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('person', { id: 'neighbor', value: { trust: 58 } }), effect('reputation', { delta: -1 }), effect('trait', { id: 'shortweight' }), effect('flag', { key: 'neighbor-shortchanged' }), effect('schedule', { eventId: 'common-neighbor-ill', inDays: 4, reason: '邻家吃粮后不适' })] },
      { id: 'decline', title: '自家也紧，先不借', days: 1, outcome: '邻居没有多说，转身走了。', effects: [effect('person', { id: 'neighbor', value: { trust: 40 } })] },
    ],
  },
{
    id: 'common-neighbor-thanks', family: 'neighbor',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['youth', 'young', 'middle'], priority: 100, weight: 0, common: false, requires: { flag: 'neighbor-helped' },
    title: '邻人送还一袋粮', text: '邻居把借的粮送来，还多带了一小篮菜。',
    options: [
      { id: 'accept', title: '收下粮和菜', days: 1, outcome: '粮债少了一袋，邻人从此更愿意和你来往。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'return-gift', title: '只收粮，把菜退回去', days: 1, outcome: '邻居把菜提回去，仍记着你的好。', effects: [effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },
{
    id: 'common-found-grain',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['youth', 'young', 'middle'], seasons: ['spring', 'summer', 'autumn'],
    weight: 5, cooldownDays: 18, maxPerLife: 2, priority: 15,
    title: '路边有一只粮袋', text: '路边的草垛旁有一只粮袋，扎口还新，四下看不见人。',
    options: [
      { id: 'return', title: '沿路问一问是谁丢的', days: 2, outcome: '你找到失主，把粮袋还了回去。失主记住了你的名字。', effects: [effect('reputation', { delta: 5 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'returned-found-grain' })] },
      { id: 'keep', title: '扛回家，先不声张', days: 1, outcome: '你把粮倒进自家瓮里。此后几天，你总忍不住想那袋粮是谁的。', effects: [effect('resource', { key: 'food', delta: 3 }), effect('reputation', { delta: -3 }), effect('trait', { id: 'took-found-grain' }), effect('flag', { key: 'kept-found-grain' }), effect('schedule', { eventId: 'common-grain-rumor', inDays: 5, reason: '村里有人问起粮袋' })] },
      { id: 'sell', title: '卖给过路的粮贩', days: 1, outcome: '粮贩没有问来路，数了钱就把袋子搬上车。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('reputation', { delta: -4 }), effect('trait', { id: 'sold-found-grain' }), effect('flag', { key: 'sold-found-grain' }), effect('schedule', { eventId: 'common-grain-rumor', inDays: 5, reason: '粮贩在邻村被认出来' })] },
    ],
  },
{
    id: 'common-grain-rumor',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['youth', 'young', 'middle'], priority: 100, weight: 0, common: false,
    requires: { any: [{ flag: 'kept-found-grain' }, { flag: 'sold-found-grain' }] },
    title: '村里有人问起那只粮袋', text: '邻村有人说丢过一袋粮。你听见几个人在井边低声议论，话头正往你家转。',
    options: [
      { id: 'admit', title: '承认捡到过，照价赔补', days: 1, outcome: '你赔了粮，事情没有闹大，但井边的人记住了。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('reputation', { delta: 2 })] },
      { id: 'deny', title: '说没有见过', days: 1, outcome: '你咬定没有见过。问的人走了，闲话没有停。', effects: [effect('reputation', { delta: -2 }), effect('stat', { key: 'ties', delta: -1 })] },
      { id: 'blame', title: '把话头引到另一户身上', days: 1, outcome: '你说了另一户的名字。井边的人散了，那户却开始躲着你。', effects: [effect('reputation', { delta: -3 }), effect('person', { id: 'neighbor', value: { trust: 25 } }), effect('trait', { id: 'shifted-blame' })] },
    ],
  },
{
    id: 'common-neighbor-ill',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['youth', 'young', 'middle'], priority: 100, weight: 0, common: false,
    requires: { flag: 'neighbor-shortchanged' },
    title: '邻家孩子吃坏了肚子', text: '邻家说孩子吃了你借的粮，夜里拉了几回。他们还不知道袋底掺了陈粮。',
    options: [
      { id: 'cover', title: '拿钱请医，把这件事按住', days: 2, outcome: '你出了诊费，邻家只当是孩子吃杂了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('person', { id: 'neighbor', value: { trust: 50, facts: { suspected: true } } })] },
      { id: 'confess', title: '说出袋底掺了陈粮', days: 1, outcome: '邻家沉默了很久，最后没有要你赔。两家的来往却淡了。', effects: [effect('stat', { key: 'ties', delta: -2 }), effect('person', { id: 'neighbor', value: { trust: 35 } }), effect('reputation', { delta: 1 })] },
      { id: 'deny', title: '说自家粮没有问题', days: 1, outcome: '邻家没有证据，不再追问。此后借粮的事，他们不再找你。', effects: [effect('person', { id: 'neighbor', value: { trust: 20 } }), effect('reputation', { delta: -2 })] },
    ],
  },
  {
    id: 'common-marriage',
    basis: 'inference',
    source: { title: '《唐律疏议》户婚第191、192条', quote: '奴娶良人女、杂户不得娶良人，各还正之。', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十四#192_雜戶不得娶良人' },
    historyNote: '婚配禁令与良贱界限为律文；《唐会要》卷八十三载卖婚清议，富室厚聘、官宦论族望皆为当时风气。具体议亲场景、各户选择为游戏推演。', stages: ['young', 'middle'], priority: 35, weight: 5,
    cooldownDays: 120, maxPerLife: 3, requires: { ageMin: 18, ageMax: 36, married: false, notFlag: 'married', not: { legalStatus: '僧道' } },
    title: '有人来议亲',
    text: {
      default: '媒人说起两家子女。你手里没有成家的定论，先要看清对方是什么身份，也要看自家能不能办得起。',
      'origin:wealthy': '媒人上门，说的不再是村里哪户闺女，而是西市行商、清流旧族支系与本乡殷实庄户。你手里握着几份庚帖，每一份后头都连着铺面、田庄或一门远亲。成亲要花钱，可这门亲事往后能带来什么，才是你真正要掂量的。',
      'origin:gentry': '媒人递上庚帖，说的都是清流旧族、寒门新科俊彦与富商厚奁。门第、才名与财礼摆在一处，哪一头重些，各房都有话。你看着帖上的名字，知道这门亲事不只是两个人的事，还连着族望与清议，一步走偏，往后多年都要被人提起。',
      'status:official': '媒人递上庚帖，说的都是清流旧族、寒门新科俊彦与富商厚奁。门第、才名与财礼摆在一处，衙里与族中都有话。你看着帖上的名字，知道这门亲事不只是两个人的事，还连着官声与清议，一步走偏，往后多年都要被人提起。',
    },
    options: [
      { id: 'marry-free', title: '与良人家议定婚事', requires: { ...commoner, law: { action: 'marriage', with: '良人', result: 'allowed' } }, days: 2, outcome: '两家查明簿籍，量过用度，把婚事定了下来。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'marry-tai', title: '与太常音声人家议婚', requires: { ...commoner, law: { action: 'marriage', with: '太常音声人', result: 'allowed' } }, days: 2, outcome: '对方是太常音声人，婚同百姓。两家把婚事定下。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '太常音声人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'pending', title: '先请人查清对方簿籍，不立刻定亲', requires: { ...commoner, any: [{ law: { action: 'marriage', with: '部曲', result: 'pending' } }, { law: { action: 'marriage', with: '客女', result: 'pending' } }] }, days: 2, outcome: '你请里正和媒人先查簿籍。亲事没有定下，但对方身份有了一个待核的眉目。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'marriage-pending' })] },
      { id: 'wait', title: '先把营生安顿好，婚事再议', requires: commoner, days: 1, outcome: '媒人没有催，只把话留下。你继续做手上的活。', effects: [effect('stat', { key: 'learning', delta: 1 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'marry-merchant', title: '联姻西市行商巨贾，拓铺面', requires: wealthy, days: 3, outcome: '两家把庚帖换了，西市铺面添了一笔股。成亲那日宾客不少，账上花出去的不轻，往后的货路却比从前宽了。', effects: [effect('person', { id: 'spouse', value: { name: '商户女', role: '良人', trust: 58, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -3 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'marry-clan-branch', title: '备厚礼攀附清流旧族支系', requires: wealthy, days: 3, outcome: '你备下厚礼，托人把庚帖递进旧族支房。对方收了礼，婚议才算定下。清议里有人说这是卖婚，你只当没有听见。', effects: [effect('person', { id: 'spouse', value: { name: '旧族支女', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -4 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'learning', delta: 1 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'marry-steward', title: '娶本乡殷实庄户女持家', requires: wealthy, days: 2, outcome: '婚事办得不算张扬，庄户人家送来几车粮与布。新妇进门便接过了内院钥匙，庄上的老仆都说这一门亲结得实在。', effects: [effect('person', { id: 'spouse', value: { name: '庄户女', role: '良人', trust: 65, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -2 }), effect('stat', { key: 'ties', delta: 3 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'marry-gentry', title: '门当户对联姻清流旧族', requires: elite, days: 3, outcome: '两家门第相当，庚帖与婚书都按礼往来。成亲那日族中长辈都到了，清议里没有闲话，只说这一门亲结得端正。', effects: [effect('person', { id: 'spouse', value: { name: '清流旧族之女', role: '良人', trust: 62, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -3 }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'marry-scholar', title: '招纳寒门新科俊彦博雅望', requires: elite, days: 2, outcome: '你择了一位寒门出身的新科俊彦，不以门第相轻。婚议传开，士林里有人说你家爱才，也有人说这门亲到底攀得急了。', effects: [effect('person', { id: 'spouse', value: { name: '寒门新科俊彦', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'learning', delta: 2 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'marry-wealth', title: '贪图厚奁与富商结亲', requires: elite, days: 2, outcome: '富商家送来的奁物装了几车，婚书很快换了。族中有人不出席，清议也说这门亲沾了商贾气，你收下厚奁，名声却折了一截。', effects: [effect('person', { id: 'spouse', value: { name: '富商之女', role: '良人', trust: 45, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: 4 }), effect('reputation', { delta: -3 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
    ],
  },
  {
    id: 'common-child',
    basis: 'inference',
    historyNote: '婚内添子在唐代家庭中常见；具体生育事件、照护选项为游戏虚构；孩子法律身份尚未细分。', stages: ['young', 'middle'], priority: 35, weight: 4,
    cooldownDays: 180, maxPerLife: 1, requires: { ageMin: 19, ageMax: 40, flag: 'married', notFlag: 'child', not: { legalStatus: '僧道' } },
    title: '家中添了一口人',
    text: {
      default: '孩子出生了。照料要占去人手，家里的用度也要重新算。',
      'origin:wealthy': '孩子出生了。稳婆与乳母早请进庄，屋里炭火不断，厨下备着粥汤。管事把添丁的用度记了一笔，庄上还有几户佃农等着开春的种子。你抱着孩子，知道这一口人往后要人照看，也要在族谱上落一个名字。',
      'origin:gentry': '孩子出生了。家中先报祠堂，再请乳母与医者照看。内眷要静养，外头还有族中贺客与各房帖子。管事问添丁的用度如何开销，你看着襁褓里的孩子，知道这一房往后又多了一份牵挂与责任。',
      'status:official': '孩子出生了。家中先报祠堂，再请乳母与医者照看。内眷要静养，外头还有衙里的文书与族中贺客。管事问添丁的用度如何开销，你看着襁褓里的孩子，知道这一房往后又多了一份牵挂与责任。',
    },
    options: [
      { id: 'care', title: '自己多照看孩子', requires: commoner, days: 2, outcome: '你少接了一些活，孩子渐渐认得你的声音。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 70, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'kin', title: '请亲族搭手照看', requires: commoner, days: 1, outcome: '亲族轮流来帮了几日，家里勉强周转。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 65, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'wet-nurse', title: '请乳母与稳婆照看，内眷静养', requires: wealthy, days: 2, outcome: '稳婆与乳母都留在庄上，内院炭火整夜不灭。你每日去看一回孩子，庄务与账目却也没有全放下。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 70, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'clan-aunt', title: '请族中婶母来庄帮带，乳母从旁搭手', requires: wealthy, days: 1, outcome: '族中婶母带来两个有经验的仆妇，乳母也从旁搭手。孩子夜里少哭了几回，内院的人手终于转得开。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 2 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 68, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'milk-mother', title: '请乳母并延医者，依礼报祠堂', requires: elite, days: 2, outcome: '家中先报祠堂，再请乳母与医者轮值。内眷静养，贺客由管事接待，添丁的用度一笔笔记清。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 70, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'clan-nurse', title: '请族中女眷轮抱，内眷亲自照看', requires: elite, days: 1, outcome: '族中女眷轮流来抱，内眷也亲自守着。屋里人多却不乱，孩子哭得少了，族中长辈都说这一房有福气。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 3 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 68, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
    ],
  },
  {
    id: 'common-second-child',
    basis: 'inference',
    historyNote: '唐代平民家庭多育常见（敦煌、吐鲁番手实常见多口子女）；具体生育间隔、照护与用度为游戏虚构。',
    stages: ['young', 'middle'], priority: 30, weight: 4,
    cooldownDays: 900, maxPerLife: 2, chancePerLife: 0.6,
    requires: { ageMin: 23, ageMax: 44, all: [{ flag: 'married' }, { flag: 'child' }], not: { any: [{ flag: 'widowed' }, { flag: 'mourning' }, { legalStatus: '僧道' }] } },
    title: '家中又添了一口人',
    text: {
      default: '家里又添了一个孩子。屋里多了一张嘴，衣裳和口粮都要重新盘算，先前那个倒先趴在炕沿上看个不停。',
      'origin:wealthy': '家里又添了一个孩子。庄上早有乳母照看，稳婆与医者也都请过，添丁的用度记在账上。先前那个孩子趴在榻边看，问这个小的什么时候能一起玩。你看着屋里多出的一张摇篮，想着往后分产、读书与婚嫁，都得早做打算。',
      'origin:gentry': '家里又添了一个孩子。祠堂里添了灯，族中长辈遣人送来贺礼，乳母与医者早已备下。先前那个孩子围着摇篮转，家里上下都添了喜气。你却在想，这一房的田宅、读书与将来的婚嫁，往后都要一碗水端平。',
      'status:official': '家里又添了一个孩子。祠堂里添了灯，族中长辈遣人送来贺礼，乳母与医者早已备下。先前那个孩子围着摇篮转，家里上下都添了喜气。你却在想，这一房的田宅、读书与将来的婚嫁，往后都要一碗水端平。',
    },
    options: [
      { id: 'care', title: '自己和家里人轮流照看', requires: commoner, days: 2, outcome: '手头紧了一截，夜里也少睡了几回，可屋里热闹起来。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 1 }), effect('household', { value: { addChild: true } }), effect('flag', { key: 'multi-child' })] },
      { id: 'kin', title: '请亲族和邻里帮衬几日', requires: commoner, days: 1, outcome: '亲族送来半升米和几块旧布，帮着把头几日撑了过去。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('household', { value: { addChild: true } }), effect('flag', { key: 'multi-child' })] },
      { id: 'wet-nurse', title: '添乳母与稳婆，内眷静养', requires: wealthy, days: 2, outcome: '庄上又添了一个乳母，稳婆也留下照看几日。内院的事有人接手，账上多了一笔用度，屋里却比头一个孩子时从容。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('resource', { key: 'food', delta: -1 }), effect('stat', { key: 'ties', delta: 1 }), effect('household', { value: { addChild: true } }), effect('flag', { key: 'multi-child' })] },
      { id: 'clan-feast', title: '请族中女眷帮带，庄上设宴谢贺客', requires: wealthy, days: 2, outcome: '族中女眷来帮着照看，庄上摆了几桌谢贺客。孩子被抱出来见人，贺客留下不少礼，管事一一记进账里。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('stat', { key: 'ties', delta: 3 }), effect('household', { value: { addChild: true } }), effect('flag', { key: 'multi-child' })] },
      { id: 'clan-rite', title: '报祠堂并请乳母，依礼谢贺客', requires: elite, days: 2, outcome: '家中先到祠堂添灯，再请乳母照看。贺客按礼接待，没有铺张，族中长辈说这一房添丁添得端正。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('household', { value: { addChild: true } }), effect('flag', { key: 'multi-child' })] },
      { id: 'clan-aunt', title: '请族中婶母轮抱，内眷亲自照看', requires: elite, days: 1, outcome: '族中婶母轮着来抱，内眷也亲自守着。屋里没有大操大办，兄弟姐妹却很快玩到了一处。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 3 }), effect('household', { value: { addChild: true } }), effect('flag', { key: 'multi-child' })] },
    ],
  },
  {
    id: 'common-child-loss',
    basis: 'inference',
    historyNote: '唐代幼儿染疾早夭常见，礼制亦有幼殇之分（具体庶人幼殇仪节待核）；本幕的发热、安葬与哀痛为游戏虚构，按低概率触发以呈现生老无常。',
    stages: ['young', 'middle'], priority: 48, weight: 5,
    maxPerLife: 1, chancePerLife: 0.18,
    requires: { ageMin: 21, ageMax: 46, flag: 'child', maxChildAge: 8, notFlag: 'mourning' },
    title: '孩子这一夜没熬过去',
    text: {
      default: '入夜后，家里年幼的孩子烧得滚烫，灌下去的药汤全吐了出来。鸡叫头遍时，屋里忽然静下来。炕上那只小手冷了，外头的风还在拍着窗纸。村里人多半只是低声叹一句命薄，可往后的日子还要过。',
      'origin:wealthy': '入夜后，家里年幼的孩子烧得滚烫，请来的医者灌下药汤，还是全吐了出来。鸡叫头遍时，屋里忽然静下来。乳母跪在榻边，管事已经去备小棺。庄上人只低声说一句命薄，可你知道，往后祠堂里会多一个不能提起的名字。',
      'origin:gentry': '入夜后，家里年幼的孩子烧得滚烫，药汤灌下去又吐出来。医者守到鸡叫，终于摇头。屋里静得只剩窗纸响。族中长辈遣人来问，乳母抱着小衣裳不肯放手。你既要按幼殇之礼安葬，又要在族谱与手实上料理这一笔，心里的空却无处可补。',
      'status:official': '入夜后，家里年幼的孩子烧得滚烫，药汤灌下去又吐出来。医者守到鸡叫，终于摇头。屋里静得只剩窗纸响。族中长辈遣人来问，乳母抱着小衣裳不肯放手。你既要按幼殇之礼安葬，又要在族谱与手实上料理这一笔，心里的空却无处可补。',
    },
    options: [
      { id: 'bury', title: '请邻里搭手，在村外选块干土静静埋了', requires: commoner, days: 3, outcome: '邻人帮着挖了坑，没有吹打。你把一件小衣裳折好放进土里，回去时天刚亮。', effects: state => {
          const childId = resolveChild(state, { maxAge: 8, role: 'youngest' })
          return [effect('resource', { key: 'money', delta: -1 }), effect('health', { delta: -2 }), effect('stat', { key: 'ties', delta: 1 }), effect('household', { value: { loseChild: childId } }), effect('flag', { key: 'child-lost' })]
        } },
      { id: 'alone', title: '不惊动旁人，自己抱去村外安葬', requires: commoner, days: 3, outcome: '你趁村里还没起身，一个人把孩子送去了村外坡边。回来后灶膛冷了半日。', effects: state => {
          const childId = resolveChild(state, { maxAge: 8, role: 'youngest' })
          return [effect('health', { delta: -3 }), effect('household', { value: { loseChild: childId } }), effect('flag', { key: 'child-lost' })]
        } },
      { id: 'wealthy-coffin', title: '备小棺，在祖茔旁择地安葬', requires: wealthy, days: 3, outcome: '管事备下小棺，族中长者在祖茔旁择了一块地。没有吹打，也没有惊动乡里。你亲手把小衣裳放进棺里，回来时庄门已经点了灯。', effects: state => {
          const childId = resolveChild(state, { maxAge: 8, role: 'youngest' })
          return [effect('resource', { key: 'money', delta: -3 }), effect('health', { delta: -2 }), effect('stat', { key: 'ties', delta: 1 }), effect('household', { value: { loseChild: childId } }), effect('flag', { key: 'child-lost' })]
        } },
      { id: 'wealthy-clan-bury', title: '请族中长者照礼安葬，自己闭门谢客', requires: wealthy, days: 3, outcome: '族中长者来主持丧仪，庄客帮着抬棺。你闭门谢客，只在灵前坐了一日。管事把用度记清，祠堂里添了一个不写名字的小牌位。', effects: state => {
          const childId = resolveChild(state, { maxAge: 8, role: 'youngest' })
          return [effect('resource', { key: 'money', delta: -2 }), effect('health', { delta: -3 }), effect('reputation', { delta: 1 }), effect('household', { value: { loseChild: childId } }), effect('flag', { key: 'child-lost' })]
        } },
      { id: 'elite-rite', title: '依幼殇之礼在祖茔旁安葬，报族谱', requires: elite, days: 3, outcome: '你依幼殇之礼在祖茔旁安葬，没有作乐。族谱上添了一行小字，墨迹很淡。族中长辈来看了，只说这一房不容易。', effects: state => {
          const childId = resolveChild(state, { maxAge: 8, role: 'youngest' })
          return [effect('resource', { key: 'money', delta: -2 }), effect('health', { delta: -2 }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('household', { value: { loseChild: childId } }), effect('flag', { key: 'child-lost' })]
        } },
      { id: 'elite-quiet', title: '不惊动外人，只家中人送葬', requires: elite, days: 3, outcome: '你没有通知族中，只家里几个人把孩子送到茔旁。回来时院里的摇篮还摆着，谁也没有先去动它。', effects: state => {
          const childId = resolveChild(state, { maxAge: 8, role: 'youngest' })
          return [effect('health', { delta: -3 }), effect('stat', { key: 'ties', delta: -1 }), effect('household', { value: { loseChild: childId } }), effect('flag', { key: 'child-lost' })]
        } },
    ],
  },
  {
    id: 'common-study',
    basis: 'fiction',
    historyNote: '夜读生活场景为虚构；识字与应举制度背景见项目律法/科举资料。', stages: ['youth', 'young', 'middle'], seasons: ['autumn', 'winter'],
    priority: 40, weight: 5, cooldownDays: 12, maxPerLife: 12, requires: { classTags: ['household:commoner'], ageMin: 12, ageMax: 40, maxStat: { learning: 84 } },
    title: '夜里还有一点空', text: state => rotate(state, 'common-study', studyTexts),
    options: [
      { id: 'work', title: '先多接一点活，攒些现钱', days: 1, outcome: state => rotate(state, 'common-study', studyWorkOutcomes), effects: [effect('resource', { key: 'money', delta: 2 })] },
      { id: 'study', title: '借书读几页，记下不认识的字', days: 2, outcome: state => rotate(state, 'common-study', studyOutcomes), effects: [effect('stat', { key: 'learning', delta: 4 }), effect('health', { delta: -1 })] },
    ],
  },
  {
    id: 'common-adult-study',
    basis: 'fiction',
    historyNote: '成年后夜读、借书、找先生为游戏虚构；唐代成人识字与应举机会需另核，本事件只给成年开局和陶工一条读书入口。',
    stages: ['young', 'middle'], seasons: ['autumn', 'winter'], priority: 30, weight: 6,
    cooldownDays: 120, maxPerLife: 3,
    requires: { classTags: ['household:commoner'], ageMin: 16, ageMax: 32, maxStat: { learning: 74 }, any: [{ studyStage: 'none' }, { studyStage: 'curious' }] },
    title: '白天做活，晚上还能读一点',
    text: '白天忙完，屋里还剩一盏灯。你认得几个字，却不够读县里的文书。镇上有人愿意借书，先生也肯收几个铜钱教一晚。只是灯油、束脩和明天的活，总要从别处省出来。',
    options: [
      { id: 'work', title: '今晚不读，先多做一点活', days: 1, outcome: '你把灯吹了，第二天多挣了几文钱。', effects: [effect('resource', { key: 'money', delta: 2 })] },
      { id: 'night', title: '自己点灯读到夜深', days: 3, outcome: '你把一本旧书翻到卷边，第二天做活时眼睛发涩。', effects: [effect('stat', { key: 'learning', delta: 5 }), effect('stat', { key: 'intellect', delta: 1 }), effect('health', { delta: -1 }), effect('study', { value: { stage: 'curious' } }), effect('flag', { key: 'adult-study' })] },
      { id: 'book', title: '买一刀纸，向书铺借一本旧书', requires: { minResource: { money: 1 } }, days: 3, outcome: '你把借来的书抄了几页，纸边沾着墨。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'learning', delta: 4 }), effect('object', { id: 'books', value: { kind: 'books', condition: 'in-hand', tags: ['study'] } }), effect('study', { value: { stage: 'curious', books: 1 } }), effect('flag', { key: 'adult-study' })] },
      { id: 'teacher', title: '提一点礼去问先生', requires: { minStat: { ties: 45 } }, days: 2, outcome: '先生收了礼，让你每晚来听半个时辰。', effects: [effect('stat', { key: 'learning', delta: 3 }), effect('person', { id: 'teacher', value: { name: '陈先生', role: '塾师', known: true, trust: 45 } }), effect('study', { value: { stage: 'curious', teacherTrust: 2 } }), effect('flag', { key: 'adult-study' })] },
    ],
  },
  {
    id: 'common-exam-notice',
    basis: 'inference',
    source: { title: '《唐六典》卷四·礼部', quote: '凡举试之制，每岁仲冬，率与计偕。其科有六：一曰秀才，二曰明经，三曰进士，四曰明法，五曰书，六曰算。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷004' },
    historyNote: '应举制度骨架为史实；识字门槛、盘缠和放榜情节为游戏推演。窑户应举属本局虚构破例：史实上工、商之家不得预于士，见《唐六典》卷三。', stages: ['young', 'middle'], priority: 40, weight: 5,
    cooldownDays: 120, maxPerLife: 4,
    requires: {
      ageMin: 18, ageMax: 38, minStat: { learning: 55 },
      law: { action: 'exam', result: 'allowed' }, examStage: 'none',
      not: {
        any: [
          { officeStatus: 'serving' }, { officeStatus: 'mourning' }, { officeStatus: 'retired' },
          { flag: 'office-entry' },
        ],
      },
    },
    title: '县里传下应举的文书', text: state => rotate(state, 'common-exam-notice', examNoticeTexts),
    options: [
      { id: 'defer', title: '这一回先不赴，继续读书', days: 2, outcome: '你把盘缠留在家中，继续抄写旧卷。', effects: [effect('stat', { key: 'learning', delta: 2 })] },
      { id: 'jinshi', title: '以进士科应举：帖经、杂文、策', requires: { minResource: { money: 2 }, minStat: { learning: 55, intellect: 45 }, any: [{ not: { flag: 'path-study' } }, { studyTrack: 'classic' }] }, days: 3, outcome: '你把帖经、杂文和策的卷子收好，带着盘缠去应试。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'exam-registered' }), effect('flag', { key: 'exam-track-jinshi' }), effect('exam', { value: { track: 'jinshi', stage: 'registered', attempts: 1 } }), effect('schedule', { eventId: 'common-exam-pass', inDays: 12, reason: '放榜' }), effect('schedule', { eventId: 'common-exam-fail', inDays: 12, reason: '放榜' })] },
      { id: 'mingjing', title: '以明经科应举：帖经、口试、答策', requires: { minResource: { money: 2 }, minStat: { learning: 55 }, any: [{ not: { flag: 'path-study' } }, { studyTrack: 'classic' }] }, days: 3, outcome: '你把帖经和经义卷子收好，带着盘缠去应试。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'exam-registered' }), effect('flag', { key: 'exam-track-mingjing' }), effect('exam', { value: { track: 'mingjing', stage: 'registered', attempts: 1 } }), effect('schedule', { eventId: 'common-exam-pass', inDays: 12, reason: '放榜' }), effect('schedule', { eventId: 'common-exam-fail', inDays: 12, reason: '放榜' })] },
      { id: 'mingfa', title: '以明法科应举：律、令、格、式', requires: { minResource: { money: 2 }, minStat: { learning: 45, intellect: 50 }, any: [{ not: { flag: 'path-study' } }, { studyTrack: ['law', 'mixed'] }] }, days: 3, outcome: '你把律令条文的卷子收好，带着盘缠去应试。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'exam-registered' }), effect('flag', { key: 'exam-track-mingfa' }), effect('exam', { value: { track: 'mingfa', stage: 'registered', attempts: 1 } }), effect('schedule', { eventId: 'common-exam-pass', inDays: 12, reason: '放榜' }), effect('schedule', { eventId: 'common-exam-fail', inDays: 12, reason: '放榜' })] },
      { id: 'shu', title: '以书科应举：说文字林', requires: { minResource: { money: 2 }, minStat: { learning: 50, intellect: 40 }, any: [{ not: { flag: 'path-study' } }, { studyTrack: ['scribe', 'mixed'] }] }, days: 3, outcome: '你把字书和杂体的卷子收好，带着盘缠去应试。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'exam-registered' }), effect('flag', { key: 'exam-track-shu' }), effect('exam', { value: { track: 'shu', stage: 'registered', attempts: 1 } }), effect('schedule', { eventId: 'common-exam-pass', inDays: 12, reason: '放榜' }), effect('schedule', { eventId: 'common-exam-fail', inDays: 12, reason: '放榜' })] },
      { id: 'suan', title: '以算科应举：算经', requires: { minResource: { money: 2 }, minStat: { learning: 40, intellect: 55 }, any: [{ not: { flag: 'path-study' } }, { studyTrack: ['scribe', 'mixed'] }] }, days: 3, outcome: '你把算经题目收好，带着盘缠去应试。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'exam-registered' }), effect('flag', { key: 'exam-track-suan' }), effect('exam', { value: { track: 'suan', stage: 'registered', attempts: 1 } }), effect('schedule', { eventId: 'common-exam-pass', inDays: 12, reason: '放榜' }), effect('schedule', { eventId: 'common-exam-fail', inDays: 12, reason: '放榜' })] },
    ],
  },
  {
    id: 'common-exam-pass',
    basis: 'inference',
    historyNote: '放榜结果用识字阈值模拟；不是完整科举流程。', stages: ['young', 'middle'], priority: 100, weight: 0, common: false,
    maxPerLife: 3, requires: { ageMin: 18, ageMax: 38, flag: 'exam-registered', examStage: 'registered', minStat: { learning: 60 } },
    title: (state) => '州县' + examTrackName(state) + '榜上有你的名字',
    text: (state) => '州县放榜，你的' + examTrackName(state) + '卷子中了榜。这只是第一道门，往后还要看省试。',
    options: [
      { id: 'accept', title: '收下州县榜帖，准备省试', days: 1, outcome: '你把榜帖带回家。家里人知道这只是第一关，往后还要再备盘缠。', effects: [effect('reputation', { delta: 3 }), effect('trait', { id: 'exam-prefectural' }), effect('flag', { key: 'exam-prefectural' }), effect('exam', { value: { stage: 'prefectural', result: 'pass' } }), effect('study', { value: { stage: 'capital' } })] },
    ],
  },
  {
    id: 'common-exam-fail',
    basis: 'inference',
    historyNote: '落榜后的处理为游戏推演；具体举子去向未展开。', stages: ['young', 'middle'], priority: 100, weight: 0, common: false,
    maxPerLife: 3, requires: { ageMin: 18, ageMax: 38, flag: 'exam-registered', examStage: 'registered', maxStat: { learning: 59 } },
    title: '榜上没有你的名字', text: '你把榜从头看到尾，没有找到自己的名字。回乡的路上，同行的人也没有多问。',
    options: [
      { id: 'return', title: '收起卷子，先回乡', days: 2, outcome: '你把卷子收进箱底，回去继续做活。下一回还去不去，等以后再说。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('trait', { id: 'exam-failed' }), effect('flag', { key: 'exam-failed' }), effect('exam', { value: { stage: 'failed', result: 'fail' } }), effect('study', { value: { stage: 'failed' } }), effect('schedule', { eventId: 'study-after-fail', inDays: 2, reason: '落第以后' })] },
    ],
  },

  {
    id: 'common-war-shortage',
    basis: 'inference',
    historyNote: '安史之乱引发粮价波动为背景；本局粮价、囤粮和邻里反应为推演。', stages: ['young', 'middle', 'elder'], priority: 45, weight: 8,
    cooldownDays: 12, maxPerLife: 4, requires: { flag: 'war-an-shi', yearMax: 763 },
    title: '粮价又涨了一截', text: rotateWar,
    options: [
      { id: 'share', title: '匀一点给缺粮的邻人', days: 1, outcome: '你分出一点粮，邻人记下这份情。家里也要紧着吃。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('stat', { key: 'ties', delta: 3 }), effect('person', { id: 'neighbor', value: { trust: 55, known: true } })] },
      { id: 'hoard', title: '把余粮收起来，等价钱再高些', days: 1, outcome: '你把粮藏到里屋。价钱可能再涨，邻人的脸色也冷了些。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('reputation', { delta: -2 }), effect('stat', { key: 'ties', delta: -1 }), effect('trait', { id: 'hoarded-grain' })] },
      { id: 'buy', title: '趁手里还有钱，先买一点', requires: { minResource: { money: 2 } }, days: 1, outcome: '你按高价买下一小袋粮，至少把眼前接上了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('resource', { key: 'food', delta: 2 })] },
    ],
  },

  {
    id: 'common-pass',
    basis: 'inference',
    source: { title: '《唐律疏议》卫禁第83条', quote: '不应度关而给过所，有禁。', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八#83_不應度關而給過所' },
    historyNote: '过所制度与关津查验有律文依据；具体出行事件、地点迁移为游戏推演。', stages: ['young', 'middle'], priority: 20, weight: 4,
    cooldownDays: 60, maxPerLife: 2, requires: { classTags: ['household:commoner'], ageMax: 50, law: { action: 'pass', result: 'allowed' } },
    title: '要出一趟远门', text: '邻县有人捎来口信，说那边有一趟活。出关要申领过所，路上的盘缠和日子也得先算清。',
    options: [
      { id: 'apply', title: '照实申领过所，走这一趟', requires: { minResource: { money: 1 }, law: { action: 'pass', result: 'allowed' } }, days: 3, outcome: '关司验过文书，你跟着商队出了关。跑完这趟差事，你挣回盘缠和工钱，仍旧回到家里。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'traveled' })] },
      { id: 'stay', title: '留在本地，接别的活', requires: { law: { action: 'pass', result: 'allowed' } }, days: 1, outcome: '你没有出关，把邻县的活介绍给了别人。', effects: [effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },
  {
    id: 'common-market-contract', family: 'market',
    location: 'market',
    basis: 'inference',
    source: { title: '《唐律疏议》杂律第422条', quote: '买奴婢牛马不立券，有罚。', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六#422_買奴婢牛馬不立券' },
    historyNote: '牛马买卖立券为律文要求；具体牛市、价格和纠纷为推演。', stages: ['young', 'middle'], priority: 20, weight: 4,
    cooldownDays: 30, maxPerLife: 3, roleTags: ['farm'], requires: { law: { action: 'market', result: 'allowed' }, not: { officeStatus: 'serving' } },
    title: '市上有人卖一头牛', text: '牛市上有一头壮牛，卖主催着当日成交。是立市券、按程序买下，还是私下便宜成交？',
    options: [
      { id: 'contract', title: '立市券，按程序买下', requires: { minResource: { money: 2 }, law: { action: 'market', result: 'allowed' } }, days: 1, outcome: '市司验过券，牛牵回了家。', effects: [effect('location', { value: 'home' }), effect('resource', { key: 'money', delta: -2 }), effect('object', { id: 'ox', value: { kind: 'ox', condition: 'bought', tags: ['farm'] } }), effect('flag', { key: 'ox-bought' })] },
      { id: 'private', title: '私下成交，省一点券钱', requires: { law: { action: 'market', result: 'allowed' } }, days: 1, outcome: '你把牛牵走，没有立券。卖主说以后有事再找他。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('reputation', { delta: -1 }), effect('flag', { key: 'ox-private' }), effect('schedule', { eventId: 'common-market-dispute', inDays: 6, reason: '牛的原主找上门' })] },
      { id: 'decline', title: '不买了，先用手里的旧犁', requires: { law: { action: 'market', result: 'allowed' } }, days: 1, outcome: '你从牛市走开，旧犁还能用一季。', effects: [effect('stat', { key: 'health', delta: 1 })] },
    ],
  },
  {
    id: 'common-market-dispute',
    basis: 'fiction',
    historyNote: '日常/灰色事件的具体人物与选择为游戏虚构；制度背景见公共事件与律法资料。', stages: ['young', 'middle'], priority: 100, weight: 0, common: false,
    requires: { flag: 'ox-private' }, title: '牛的原主找上门', text: '有人牵着一份旧契来，说这头牛原本是他的。买牛时没有立券，眼下说不清。',
    options: [
      { id: 'settle', title: '补立市券，再补一笔钱', days: 2, outcome: '你补了券，原主收了钱，牛留在你家。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 1 })] },
      { id: 'return', title: '把牛退回去，免得更麻烦', days: 2, outcome: '你把牛交还，拿回一部分钱。牛市上的人记住了你没有立券。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('reputation', { delta: -2 })] },
      { id: 'deny', title: '不认旧契，先把牛留下', days: 1, outcome: '原主没有再说下去。牛留下了，闲话也留下了。', effects: [effect('reputation', { delta: -3 }), effect('trait', { id: 'kept-disputed-ox' })] },
    ],
  },

  {
    id: 'common-tax-register',
    basis: 'inference',
    source: { title: '《资治通鉴》卷二二六', quote: '两税法按现居、资产定等，夏秋征收。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6370.html#p23' },
    historyNote: '两税法登记原则为史实；本局核户、凭据和钱粮折算为推演。', stages: ['young', 'middle', 'elder'], priority: 40, weight: 6,
    cooldownDays: 80, maxPerLife: 2, requires: { flag: 'two-tax', yearMax: 782 },
    title: '县里重新核家户', text: '两税法按现居和家计登记。里正拿着簿子来问住处、营生和家里几口人。',
    options: [
      { id: 'record', title: '照实报住处和营生', requires: { minResource: { money: 1 } }, days: 1, outcome: '里正把现居和营生记下，你交了这一回的折算钱。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'tax-registered' })] },
      { id: 'proof', title: '先找熟人补一份凭据', days: 2, outcome: '熟人替你对了旧账，款项还要等县里核定。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'tax-pending' })] },
    ],
  },
  {
    id: 'common-jingyuan',
    basis: 'inference',
    source: { title: '《资治通鉴》卷二二八', quote: '泾原兵变，德宗出奔奉天。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6372.html#p31' },
    historyNote: '兵变与关中动荡为史实；集市消息和个人选择为推演。', stages: ['young', 'middle', 'elder'], priority: 40, weight: 6,
    cooldownDays: 60, maxPerLife: 2, requires: { classTags: ['household:commoner'], flag: 'jingyuan', yearMax: 784 },
    title: '长安的消息又传到集上', text: '近京的路变了，旧雇主停了一批活。你手里的钱粮要重新安排。',
    options: [
      { id: 'store', title: '先留粮过冬，推掉这趟差事', days: 1, outcome: '你把能存的粮收好，冬天不必急着出门。', effects: [effect('resource', { key: 'food', delta: 2 })] },
      { id: 'work', title: '去熟人那里接一段短活', requires: { minStat: { ties: 40 } }, days: 2, outcome: '你接了一段短活，换回一点现钱，也听见了路上的消息。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('resource', { key: 'food', delta: -1 })] },
    ],
  },

  {
    id: 'common-release', stages: ['young', 'middle'], priority: 32, weight: 6,
    basis: 'inference',
    source: { title: '《唐会要》卷八十六·显庆二年敕', quote: '放还奴婢为良，皆由家长手书、长子连署，仍经本属申牒除附。', url: 'https://zh.wikisource.org/zh-hans/唐會要/卷086#奴婢' },
    historyNote: '放良程序见显庆二年敕；具体主家、放书场景和选项为游戏虚构。',
    cooldownDays: 120, maxPerLife: 1, requires: { legalStatus: '私奴婢' },
    title: '主家问你要不要领放书', text: '主家愿意放你为良，但要办放书、连署，再向所属官司申报除附。放出去以后，住处和营生都要自己重新安排。',
    options: [
      { id: 'release-study', title: '办妥除附，去寻读书的门路', days: 3, outcome: '官司办妥除附，你收好放书。识字的熟人肯教你读经。', effects: [effect('legalStatus', { value: '良人' }), effect('registration', { value: { status: 'pending', basis: 'release-pending-registration' } }), effect('stat', { key: 'learning', delta: 4 }), effect('flag', { key: 'released' })] },
      { id: 'release-work', title: '办妥除附，凭手艺自谋生计', days: 2, outcome: '你拿到放书，凭原先的手艺开始自己接活。', effects: [effect('legalStatus', { value: '良人' }), effect('registration', { value: { status: 'pending', basis: 'release-pending-registration' } }), effect('resource', { key: 'money', delta: 2 }), effect('flag', { key: 'released' })] },
      { id: 'wait', title: '这次暂留主家，先把日子安顿好', days: 1, outcome: '你没有办放书，仍在主家簿上。', effects: [effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },
  {
    id: 'common-registration-check', stages: ['young', 'middle'], priority: 30, weight: 4,
    basis: 'inference',
    source: { title: '《唐会要》卷八十六·显庆二年敕', quote: '仍经本属申牒，除附。', url: 'https://zh.wikisource.org/zh-hans/唐會要/卷086#奴婢' },
    historyNote: '放良后除附是制度背景；补办流程与里正互动为推演。',
    cooldownDays: 60, maxPerLife: 2, requires: { flag: 'released', registrationStatus: 'pending' },
    title: '放书有了，户还没落下', text: '放书在手，但新户还没有正式登记。是花钱托人补办，还是先在原处借住？',
    options: [
      { id: 'register', title: '托里正补办附户', requires: { minResource: { money: 1 } }, days: 2, outcome: '里正把放书和住处一并报上去，你终于有了自己的户。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('registration', { value: { status: 'registered', basis: 'release-registered' } }), effect('reputation', { delta: 1 })] },
      { id: 'wait', title: '先借住，等手头宽裕再办', days: 1, outcome: '你仍借住在原处，户上的事往后拖。', effects: [effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },

  {
    id: 'common-drought-relief',
    basis: 'inference',
    source: { title: '《新唐书·五行志》', quote: '六年春，关辅大旱，无麦苗。', url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p183' },
    historyNote: '旱情为史实；借粮、卖物、投亲的选择和数值为游戏推演。', stages: ['young', 'middle', 'elder'], priority: 45, weight: 7,
    cooldownDays: 20, maxPerLife: 1, requires: { classTags: ['household:commoner'], year: 790, flag: 'drought-790' },
    places: ['关中'],
    title: '旱年里的粮从哪里来', text: '关辅大旱，井水浅了，粮价也高了。家里要决定先向谁开口，还是往别处寻一条活路。',
    options: [
      { id: 'old-grain', title: '去问当年借过秋粮的邻人', requires: { flag: 'lent-harvest', notFlag: 'neighbor-returned-grain' }, days: 1, outcome: '邻人也紧。他刮了半瓢粮塞给你，说等日子好些再还余下的。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'neighbor-returned-grain' })] },
      { id: 'borrow', title: '向亲邻借粮，先把眼前接上', days: 1, outcome: '亲邻匀出一点粮，也记下这笔人情。', effects: [effect('resource', { key: 'food', delta: 2 }), effect('obligation', { id: 'drought-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 2, note: '旱年借粮', dueDay: 60 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'sell', title: '卖掉一件家什，换粮', days: 1, outcome: '你把旧物卖了，换回一袋粮。家里少了一件能用的东西。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('resource', { key: 'money', delta: 1 }), effect('reputation', { delta: -1 })] },
      { id: 'leave', title: state => hasKin(state) ? '带家人去别处投亲' : '独自去别处投亲', days: 3, outcome: state => hasKin(state) ? '你们锁上门，往有水的亲戚家去。原处的田暂时没人照看。' : '你锁上门，独自往有水的亲戚家去。原处的田暂时没人照看。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'drought-moved' })] },
    ],
  },

  {
    id: 'common-locust-relief', stages: ['young', 'middle', 'elder'], priority: 45, weight: 7,
    cooldownDays: 16, maxPerLife: 3, requires: { classTags: ['household:commoner'], flag: 'locust-784', yearMax: 785 },
    basis: 'inference',
    source: { title: '《资治通鉴》卷二二九', quote: '蝗灾涉及多地，关中谷价高、仓储吃紧。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6375.html#p60' },
    historyNote: '蝗灾与饥荒为史实；捕蝗、买粮和邻里互助为游戏推演。',
    title: '蝗虫落进了田里', text: '蝗虫一片片落在田里，村里有人去捕，有人去求神，也有人把余粮藏起来。',
    options: [
      { id: 'catch', title: '跟村里人一起下田捕蝗', days: 2, outcome: '你们捕了几筐蝗虫，田里少损失一些。', effects: [effect('health', { delta: -2 }), effect('resource', { key: 'food', delta: 1 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'buy', title: '拿钱去集上买粮', requires: { minResource: { money: 2 } }, days: 1, outcome: '粮价很高，你还是买下了一小袋。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('resource', { key: 'food', delta: 2 })] },
      { id: 'hide', title: '先把家里的余粮藏起来', days: 1, outcome: '你把粮藏进里屋。邻人来找时，你说家里也没有余粮。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('reputation', { delta: -2 }), effect('stat', { key: 'ties', delta: -1 })] },
    ],
  },
  {
    id: 'common-flood-relief', stages: ['young', 'middle', 'elder'], priority: 45, weight: 7,
    cooldownDays: 16, maxPerLife: 3, requires: { classTags: ['household:commoner'], flag: 'flood-792', yearMax: 793 },
    basis: 'inference',
    source: { title: '《资治通鉴》卷二三四', quote: '陆贽请遣使赈抚。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6378.html#p18' },
    historyNote: '大水与请赈为史实；到户的赈粮、修屋和投亲选择为游戏推演。',
    title: '水退之后', text: '水退下去了，屋里留下一层泥。赈粮还没有到，田和屋都要先收拾。',
    options: [
      { id: 'repair', title: '先修屋，再清田里的泥', days: 3, outcome: '屋墙重新立起来，田里的水也排了出去。', effects: [effect('health', { delta: -3 }), effect('object', { id: 'field', value: { condition: 'repaired' } }), effect('flag', { key: 'flood-repaired' })] },
      { id: 'relief', title: '去县里登记，等赈粮', days: 2, outcome: '里正把名字记下，赈粮还要等上头拨下来。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'relief-registered' })] },
      { id: 'leave', title: state => hasKin(state) ? '带家人去别处投亲' : '独自去高处投亲', days: 3, outcome: state => hasKin(state) ? '你们锁上门，往高处亲戚家去。' : '你锁上门，独自往高处亲戚家去。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'flood-moved' })] },
    ],
  },
  {
    id: 'common-relief-register', stages: ['young', 'middle', 'elder'], priority: 35, weight: 5,
    cooldownDays: 30, maxPerLife: 2, requires: { classTags: ['household:commoner'], flag: 'relief-792', yearMax: 793 },
    basis: 'inference',
    source: { title: '《资治通鉴》卷二三四', quote: '陆贽请遣使赈抚。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6378.html#p18' },
    historyNote: '赈抚之议为史实；登记、折免和实际发放为游戏推演。',
    title: '赈粮到了县里', text: '县里贴出告示，受灾户可以登记领粮，也可以申请折免。里正拿着簿子在等。',
    options: [
      { id: 'register', title: '照实登记受灾田亩', days: 1, outcome: '里正记下你的田亩，答应把赈粮和折免一并报上去。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'relief-registered' })] },
      { id: 'exaggerate', title: '多报几亩，想多领一点', days: 1, outcome: '里正没有细查。你多领了一点，心里知道这是占来的。', effects: [effect('resource', { key: 'food', delta: 2 }), effect('reputation', { delta: -2 }), effect('trait', { id: 'overclaimed-relief' })] },
    ],
  },

  {
    id: 'common-exam-capital', stages: ['young', 'middle'], priority: 40, weight: 5,
    cooldownDays: 120, maxPerLife: 4, requires: { ageMin: 19, ageMax: 42, flag: 'exam-prefectural', notFlag: 'exam-capital-registered' },
    basis: 'inference',
    source: { title: '《唐六典》礼部 / 《唐会要》贡举', quote: '州县举送之后，再赴省试；具体科目与年份随时变化。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷004' },
    historyNote: '州县—省试的两级骨架为制度背景；具体考试、盘缠和放榜为游戏推演。',
    title: (state) => examTrackName(state) + '省试',
    text: (state) => '州县榜帖在手，' + examTrackName(state) + '省试还要另备盘缠和住处。',
    options: [
      { id: 'attempt', title: '再备盘缠，赴省试', requires: { minResource: { money: 1 } }, days: 3, outcome: '你带上州县榜帖和卷子，往京城去。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('flag', { key: 'exam-capital-registered' }), effect('exam', { value: { stage: 'capital' } }), effect('schedule', { eventId: 'common-exam-final-pass', inDays: 12, reason: '省试放榜' }), effect('schedule', { eventId: 'common-exam-final-fail', inDays: 12, reason: '省试放榜' })] },
      { id: 'defer', title: '先不去省试，回乡再读', days: 1, outcome: '你把榜帖收好，决定先回乡。', effects: [effect('stat', { key: 'learning', delta: 2 })] },
    ],
  },
  {
    id: 'common-exam-final-pass', stages: ['young', 'middle'], priority: 100, weight: 0, common: false,
    maxPerLife: 2, requires: { ageMin: 19, ageMax: 42, flag: 'exam-capital-registered', examStage: 'capital', minStat: { learning: 65 } },
    basis: 'inference',
    historyNote: '省试中榜为游戏结果；用识字阈值模拟，不是完整科举。',
    title: (state) => examTrackName(state) + '省试榜上有你的名字',
    text: (state) => '省试放榜，你的' + examTrackName(state) + '卷子中了榜。你站在人群里，先想到的是家里的旧账。',
    options: [
      { id: 'accept', title: '收下榜帖，回乡报信', days: 2, outcome: '你把省试榜帖带回家。这一回，名字真的留在了榜上。', effects: [effect('reputation', { delta: 6 }), effect('trait', { id: 'exam-passed' }), effect('flag', { key: 'exam-passed' }), effect('exam', { value: { stage: 'passed', result: 'pass' } }), effect('study', { value: { stage: 'done' } })] },
    ],
  },
  {
    id: 'common-exam-final-fail', stages: ['young', 'middle'], priority: 100, weight: 0, common: false,
    maxPerLife: 2, requires: { ageMin: 19, ageMax: 42, flag: 'exam-capital-registered', examStage: 'capital', maxStat: { learning: 64 } },
    basis: 'inference',
    historyNote: '省试落榜后的处理为游戏推演；具体举子去向未展开。',
    title: (state) => examTrackName(state) + '省试榜上没有你',
    text: (state) => '省试放榜，你从头看到尾，没有找到自己的名字。' + examTrackName(state) + '这一科还要再练。',
    options: [
      { id: 'return', title: '收起卷子，先回乡', days: 2, outcome: '你把卷子收进箱底，回去继续做活。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('trait', { id: 'exam-final-failed' }), effect('flag', { key: 'exam-final-failed' }), effect('study', { value: { stage: 'failed' } }), effect('schedule', { eventId: 'study-after-fail', inDays: 2, reason: '落第以后' })] },
    ],
  },

  {
    id: 'common-exam-waiting', stages: ['young', 'middle'], priority: 60, weight: 5,
    cooldownDays: 60, maxPerLife: 3, requires: { ageMin: 20, ageMax: 46, examStage: 'passed', not: { any: [{ flag: 'office-entry' }, { flag: 'mourning' }] } },
    basis: 'inference',
    source: { title: '《唐六典》卷二·吏部', quote: '吏部掌选，选人需待选、注拟；具体年限和科目随时变化。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002' },
    historyNote: '中举后待选、入官的制度骨架为史实；具体等待时间和生活选项为游戏推演。',
    title: '中举之后，等一个缺', text: '榜帖在手，官缺还没有下来。眼下可以继续读书，也可以教书、做幕职，或者去吏部问一问。',
    options: [
      { id: 'seek', title: '去吏部递状，问一个缺', days: 3, outcome: '你把榜帖和家状递上去，吏部的人让你回去等消息。', effects: [effect('flag', { key: 'office-seeking' }), effect('stat', { key: 'learning', delta: 1 })] },
      { id: 'teach', title: '先教书或接文书活，养住家计', days: 2, outcome: '你在乡里教几个学生，也替人写文书。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('role', { id: 'teacher', tags: ['learning', 'service'] })] },
      { id: 'study', title: '继续读书，等下一次机会', days: 2, outcome: '你把榜帖收好，继续读经史和策论。', effects: [effect('stat', { key: 'learning', delta: 3 })] },
    ],
  },
  {
    id: 'common-office-entry', stages: ['young', 'middle'], priority: 70, weight: 5,
    cooldownDays: 60, maxPerLife: 1, requires: { ageMin: 20, ageMax: 46, examStage: 'passed', flag: 'office-seeking', not: { any: [{ flag: 'office-entry' }, { flag: 'mourning' }] } },
    basis: 'inference',
    source: { title: '《唐六典》卷二·吏部', quote: '吏部注拟，选人授官；具体品秩和差遣随时变化。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002' },
    historyNote: '吏部选授为制度背景；具体官缺、品秩和入官情节为游戏推演。',
    title: '吏部传你去注拟', text: '吏部传话，说有一个低阶文官的缺，问你愿不愿意去。去了要守选、听差，也可能外放。',
    options: [
      { id: 'take', title: '接下这个缺，先入官场', days: 3, outcome: '你领了告身，成了低阶文官。往后要按官场的规矩过日子。', effects: [effect('role', { id: 'official', tags: ['learning', 'official'] }), effect('flag', { key: 'office-entry' }), effect('office', { value: { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, since: 0 } }), effect('flag', { key: 'office-grade-9' }), effect('flag', { key: 'office-grade-reset' }), effect('flag', { key: 'office-grade-8', value: false }), effect('flag', { key: 'office-grade-7', value: false }), effect('flag', { key: 'office-grade-6', value: false }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 2 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '岁终考课', unique: true })] },
      { id: 'wait', title: '再等一任更好的缺', days: 2, outcome: '你没有接这个缺，继续等下一轮。', effects: [effect('stat', { key: 'learning', delta: 2 })] },
    ],
  },
  {
    id: 'common-mourning', stages: ['young', 'middle', 'elder'], priority: 30, weight: 3,
    cooldownDays: 180, maxPerLife: 2,
    requires: {
      parentAlive: true,
      notFlag: 'mourning',
      not: { any: [{ officeStatus: 'serving' }, { flag: 'mourning-twice' }] },
    },
    basis: 'inference',
    source: {
      title: '《唐会要》卷八十三·嫁娶、大唐开元礼卷147·发引、敦煌手实 S.514',
      quote: '若贫𪧘之徒。将迎匮乏。仰于亲近乡里。富有之家。裒多益寡。使得资送。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷083#嫁娶',
    },
    historyNote: '史实：庶人发引免设翣披等仪仗，见《大唐开元礼》卷147；敦煌大历四年手实 S.514 见代亲属承户与安大忠户逃走限满除名；《唐会要》卷八十三“裒多益寡，使得资送”本指贫家嫁娶，这里借其乡里相助之意推及助丧，属游戏推演。虚构：丧仪细节、里正改手实与家人对白。',
    title: { default: '庶人发引与手实承户', 'origin:wealthy': '厚敛立账与手实承户', 'origin:gentry': '铭旌发引与手实承户', 'status:official': '铭旌发引与手实承户' },
    text: {
      default: '父母里头有一位走了。庶人发引不设翣披仪仗，棺木从简，四邻来帮着手。入土之后，里正还会把旧手实翻出来，问这一户往后由谁承名。你跪在灵前，知道从今日起，这个家要由你当家，丧事与户册都得一一理清。',
      'origin:wealthy': '父母里头有一位走了。你让人设起素帏，依庶人礼厚敛，却不僭官品的翣披仪仗。庄客与邻人前来吊问，管事把一应吊礼与用度立了账。入土之后，里正翻出旧手实，问这一户往后由谁承名。你跪在灵前，知道这个家从今日起要由你当家。',
      'origin:gentry': '父母里头有一位走了。你按家门品级设铭旌翣披，如礼成服发引，族人按长幼执绋。吊客盈门，你却谢了厚赙，只把该收的礼数记清。入土之后，里正翻出旧手实，问这一户往后由谁承名。你跪在灵前，知道这个家与门声都要由你担起。',
      'status:official': '父母里头有一位走了。你按家门品级设铭旌翣披，如礼成服发引，族人按长幼执绋。吊客盈门，你却谢了厚赙，只把该收的礼数记清。入土之后，里正翻出旧手实，问这一户往后由谁承名。你跪在灵前，知道这个家与官声都要由你担起。',
    },
    options: [
      {
        id: 'observe',
        title: mourningObserveTitle,
        requires: { minResource: { money: 2 } },
        days: 3,
        outcome: mourningObserveOutcome,
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: 3 }),
          effect('flag', { key: 'succession-mode', value: 'solemn' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
      {
        id: 'bao-help',
        title: '受四邻五保凑粟帛相助，从简安葬并承户',
        requires: commoner,
        days: 2,
        outcome: '四邻五保凑来粟帛，丧事办得简单却周全。你把每一家的数目记在门后木板上，随后去里正处承了户名。',
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('resource', { key: 'food', delta: -1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'succession-mode', value: 'bao' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'mourning-helped-by-bao' }),
          effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
      {
        id: 'rush',
        title: '若公差远行在身，奔丧至墓泣拜后再理户册',
        requires: commoner,
        days: 2,
        outcome: '你赶回时已经发引，只在墓前补了泣拜。丧服未除，你又去里正处把户册理清，人已经累得说不出话。',
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('health', { delta: -2 }), effect('reputation', { delta: -1 }),
          effect('flag', { key: 'succession-mode', value: 'rush' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
      {
        id: 'wealthy-rite',
        title: '设素帏依庶人礼厚敛立账，不僭官品翣披',
        requires: wealthy,
        days: 3,
        outcome: '你让人设起素帏，依庶人礼厚敛，却不僭官品的翣披。吊客往来，管事把一应用度立了账。入土后你去里正处改了手实，户名落在你身上。',
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 3 }),
          effect('flag', { key: 'succession-mode', value: 'solemn' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
      {
        id: 'wealthy-charity',
        title: '设斋醮路旁施粥，尽孝博乡誉',
        requires: wealthy,
        days: 4,
        outcome: '你请人设斋醮，又在庄外路旁施粥。吊客与贫家都有一份，乡里说你这一回尽孝尽得体面。丧事办完，账上短了一截，名声却传开了。',
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('resource', { key: 'money', delta: -3 }),
          effect('resource', { key: 'food', delta: -2 }), effect('reputation', { delta: 4 }), effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'succession-mode', value: 'solemn' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
      {
        id: 'elite-rite',
        title: '按家门品级设铭旌翣披，如礼成服发引',
        requires: elite,
        days: 3,
        outcome: '你按家门品级设铭旌翣披，如礼成服发引，族人执绋送到茔前。吊客按礼接待，没有铺张。入土后你去里正处承了户名。',
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 3 }),
          effect('flag', { key: 'succession-mode', value: 'solemn' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
      {
        id: 'elite-quiet',
        title: '谢绝厚赙，闭门读礼守家声',
        requires: elite,
        days: 4,
        outcome: '你谢绝了过厚的赙赠，闭门读礼，只让族人按礼数送葬。外头有人说你家清简，也有人说门第高了不好亲近，家声总算没有坠。',
        effects: [
          effect('mourning'), effect('flag', { key: 'mourning' }), effect('resource', { key: 'money', delta: -1 }),
          effect('stat', { key: 'learning', delta: 2 }), effect('reputation', { delta: 2 }),
          effect('flag', { key: 'succession-mode', value: 'solemn' }),
          effect('flag', { key: 'parent-mourned' }), effect('flag', { key: 'household-succeeded' }),
          effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' }),
        ],
      },
    ],
  },
  {
    id: 'common-mourning-end', stages: ['young', 'middle', 'elder'], priority: 100, weight: 0, common: false,
    maxPerLife: 2, requires: { flag: 'mourning' },
    basis: 'inference',
    historyNote: '居丧结束后的起复为游戏推演；真实服丧年限与起复程序未细化。',
    title: '丧期过去了', text: '丧期满了。旧日的活、书卷和仕途上的事都可以重新拾起来。',
    options: [
      { id: 'return', title: '收拾旧业，重新开始', days: 1, outcome: '你把丧服收好，重新出门做事。', effects: [effect('flag', { key: 'mourning', value: false }), effect('health', { delta: -1 })] },
    ],
  },

  {
    id: 'common-settle-old-debt', stages: ['young', 'middle', 'elder'], seasons: ['autumn'], priority: 55, weight: 6,
    cooldownDays: 90, maxPerLife: 8, requires: { obligation: { status: 'open' } },
    basis: 'fiction',
    historyNote: '秋后清还旧欠、以钱粮或出力折偿为游戏虚构；唐代民间借贷、义仓与还工习俗需按契约文书与地方资料另核，本事件只写一笔旧账的了结。',
    title: '秋后清还旧欠',
    text: state => rotate(state, 'common-settle-old-debt', oldDebtTexts),
    options: [
      { id: 'money', title: '数出钱来，把这笔旧欠结清', requires: { minResource: { money: 2 } }, days: 2, outcome: '你把钱数清，请里正或熟人做个见证。旧账在木板上划去，对方收钱时点了点头。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('obligation', { settleFirst: true, status: 'settled' }), effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'old-debt-settled' })] },
      { id: 'grain', title: '装两袋粮送过去，抵了这笔欠', requires: { minResource: { food: 2 } }, days: 2, outcome: '你把粮袋扛到对方门口，当面过了斗。旧账清了，仓里也空出一角。', effects: [effect('resource', { key: 'food', delta: -2 }), effect('obligation', { settleFirst: true, status: 'settled' }), effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'old-debt-settled' })] },
      { id: 'labor', title: '出几天工，把人情与旧欠一起还上', days: 4, outcome: '你替对方做了几天活，工钱没有另算。旧欠清了，两家往后见面也松快些。', effects: [effect('health', { delta: -1 }), effect('obligation', { settleFirst: true, status: 'settled' }), effect('stat', { key: 'ties', delta: 3 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'old-debt-settled' })] },
      { id: 'delay', title: '今年仍紧，先请对方再宽限一季', days: 1, outcome: '你说今年还是紧。对方没有逼你，只把账往后挪了一季，脸色比来时淡。', effects: [effect('stat', { key: 'ties', delta: -1 }), effect('reputation', { delta: -1 }), effect('flag', { key: 'old-debt-delayed' })] },
    ],
  },
  {
    id: 'common-debt-collector', family: 'hardship',
    stages: ['young', 'middle', 'elder'], priority: 62, weight: 6,
    cooldownDays: 120, maxPerLife: 6,
    requires: { minResource: { debt: 8 }, not: { officeStatus: 'serving' } },
    basis: 'inference',
    source: {
      title: '《唐律疏议》卷十三·户婚',
      quote: '诸部内输课税之物，违期不充者，以十分论，一分笞四十，一分加一等。',
      url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十三#174_輸課稅物違期',
    },
    historyNote: '史实：输课税违期依《唐律疏议》卷十三第174条计分科罚，里正催驱赋役见《唐六典》卷三十。推断：欠税累积、宽限、典押与硬挨催逼为游戏推演；具体数额与里正对白为虚构。',
    title: '里正拿着旧簿上门',
    text: '里正把旧簿摊在门槛上，一笔一笔念给你听。欠下的税粮拖了几季，旧欠又添了利钱。他说这回不能再宽限，要么今日先还一部分，要么拿田契铺契来押。屋里人都停了手，等你的话。簿上的数目被风翻得哗哗响。',
    options: [
      { id: 'rollover', title: '请里正宽限一季，秋后一并清', days: 1,
        outcome: '里正把期限往后挪了一季，在簿上添了一笔。你送他到门口，他没有多说，只说明年不能再拖。',
        effects: [effect('resource', { key: 'debt', delta: 1 }), effect('reputation', { delta: -1 }), effect('stat', { key: 'ties', delta: -1 })] },
      { id: 'cash', title: '数出现钱，先清一部分欠', requires: { minResource: { money: 3 } }, days: 1,
        outcome: '你把钱串数了三遍，交到里正手里。他在簿上划去一笔，剩下的仍旧记着。',
        effects: [effect('resource', { key: 'money', delta: -3, rawMoney: true }), effect('resource', { key: 'debt', delta: -4 })] },
      { id: 'mortgage', title: '拿田契或铺契作押，抵去大半欠数', requires: assetCondition, days: 2,
        outcome: '你把契纸从箱底取出来，当面点了交给他。里正说赎回时还要算利，你点了点头。',
        effects: state => {
          const id = pledgeable(state)
          return [
            ...(id ? [effect('object', { id, value: { condition: 'mortgaged' } })] : []),
            effect('resource', { key: 'debt', delta: -8 }),
          ]
        } },
      { id: 'endure', title: '任他催，先把这一阵硬挨过去', days: 2,
        outcome: '里正的声音越来越高，你只低头听着。他走后，屋里静了很久，你的胸口也闷了很久。',
        effects: [effect('health', { delta: -5 }), effect('reputation', { delta: -2 }), effect('resource', { key: 'debt', delta: -2 })] },
    ],
  },
  {
    id: 'common-famine-shortage', family: 'hardship',
    stages: ['young', 'middle', 'elder'], priority: 68, weight: 8,
    cooldownDays: 180, maxPerLife: 4,
    requires: {
      classTags: ['household:commoner'],
      maxResource: { food: 2 },
      crisis: ['crisis:war', 'crisis:drought', 'crisis:locust', 'crisis:flood'],
    },
    basis: 'inference',
    source: {
      title: '《唐会要》卷八十八·仓及常平仓',
      quote: '近岁所在盗用没入，致使小有水旱，生民坐委沟壑。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷088',
    },
    historyNote: '史实：唐代以义仓、常平仓备水旱，灾年贷借或减价出粜，见《唐会要》卷八十八。推断：背债籴粮、典物、掺糠与投亲为游戏推演；具体粮价与家庭对白为虚构。',
    title: '仓底只剩一层谷糠',
    text: '仓底只剩一层谷糠，瓮里的粮不够吃到下一季。集上的粮价又涨了，邻家已经开始挖野菜。你把家里的东西一件件看过去，知道今天总要舍下一头，才能把这几口人拖到新粮下来。灶膛冷着，孩子问今晚还有没有粥。',
    options: [
      { id: 'borrow', title: '向粮行赊一袋，秋后连本带利还', days: 2,
        outcome: '粮行伙计把口袋扎好，柜上的人在簿上记下你的名字。粮进了瓮，欠条也压在了梁下。',
        effects: [effect('resource', { key: 'debt', delta: 3 }), effect('resource', { key: 'food', delta: 2 }), effect('flag', { key: 'famine-borrowed' })] },
      { id: 'pawn', title: '把家里还值钱的东西典出去换粮', requires: pawnCondition, days: 2,
        outcome: '你把那件旧物擦了擦，递给收典的人。换回的粮不多，屋里却少了一件用了多年的东西。',
        effects: state => {
          const id = pawnable(state)
          return [
            ...(id ? [effect('object', { id, value: { condition: 'mortgaged' } })] : []),
            effect('resource', { key: 'food', delta: 2 }),
            effect('resource', { key: 'money', delta: 1 }),
          ]
        } },
      { id: 'chaff', title: '掺上糠菜，匀着熬过这一阵', days: 1,
        outcome: '你把糠筛了又筛，掺进最后一点粟里。锅里有了热气，人的脸却一天比一天黄。',
        effects: [effect('health', { delta: -6 }), effect('resource', { key: 'food', delta: 1 })] },
      { id: 'kin', title: state => hasKin(state) ? '带家人去投亲避荒' : '独自去投亲避荒', days: 3,
        outcome: state => hasKin(state) ? '你锁上门，带着家里人往有粮的亲戚家去。走到村口时，没有人回头。' : '你锁上门，独自往有粮的亲戚家去。走到村口时，没有人送。',
        effects: [effect('resource', { key: 'money', delta: -1 }), effect('resource', { key: 'food', delta: 1 }), effect('stat', { key: 'ties', delta: -2 }), effect('flag', { key: 'famine-moved' })] },
    ],
  },
  {
    id: 'common-county-reputation', family: 'reputation',
    stages: ['young', 'middle', 'elder'], priority: 64, weight: 5,
    cooldownDays: 240, maxPerLife: 4,
    requires: { minReputation: 60 },
    basis: 'inference',
    source: {
      title: '《唐六典》卷三十·三府都护州县官吏',
      quote: '审察冤屈，躬亲狱讼，务知百姓之疾苦。诉讼之曲直，必尽其情理。',
      url: 'https://zh.wikisource.org/zh-hans/唐六典/卷030',
    },
    historyNote: '史实：县令掌狱讼、里正催驱赋役，见《唐六典》卷三十。推断：乡望在社树下调停田埂争讼为游戏推演；具体争产情节与谢礼为虚构。',
    title: '乡里请你出面调停',
    text: '两户为一条田埂争了半月，各自叫来了亲族，锄头都扛在肩上。里正不愿把事闹到县里，托人请你出面。你在乡里住了几十年，知道旧界石埋在哪一段土里，也知道两家都不肯先低头。你若不接，两家也许真会打起来。',
    options: [
      { id: 'mediate', title: '把两户请到社树下，按旧界当面量过', days: 2,
        outcome: '你让人重新挖出旧界石，又请里正来看。两家都不服，却到底把锄头放下了。',
        effects: [effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: 3 }), effect('resource', { key: 'money', delta: -1 })] },
      { id: 'decline', title: '推说自家不便出面，请里正来断', days: 1,
        outcome: '你没有接这个话。里正后来自己去了，两家仍在地头僵着。',
        effects: [effect('stat', { key: 'ties', delta: -1 }), effect('reputation', { delta: -1 })] },
    ],
  },
  {
    id: 'common-prefectural-recommendation', family: 'reputation',
    stages: ['young', 'middle'], priority: 66, weight: 5,
    cooldownDays: 360, maxPerLife: 1,
    requires: {
      minStat: { learning: 70 }, minReputation: 60, ageMin: 24, ageMax: 52,
      not: { any: [{ officeStatus: 'serving' }, { officeStatus: 'mourning' }, { officeStatus: 'retired' }, { flag: 'office-entry' }] },
    },
    basis: 'inference',
    source: {
      title: '《唐会要》卷七十六·贡举',
      quote: '每州每岁察孝廉，取在乡闾有孝弟廉耻之行荐焉，委有司以礼待之。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷076',
    },
    historyNote: '史实：宝应二年敕令每州岁察孝廉、以礼荐送，见《唐会要》卷七十六。推断：本局把州县辟举简化为入仕或辞谢一次选择，具体授官与品秩为推演；人物对白为虚构。',
    title: '州县来问你的名字',
    text: '州里来了文书，说县中察访乡闾，把你的名字列在荐举的牒上。使者坐在堂前，问你读什么经、理过什么乡事。入官是一条路，辞谢也是一条路；屋里人不敢出声，只看着你手里的那卷旧书。你想起当年在塾窗外听先生讲书的日子。',
    options: [
      { id: 'accept', title: '应下辟举，随牒去州里听候', days: 3,
        outcome: '你换了件干净衣裳，把牒文收进袖里。州里的门朝哪边开，你还不知道。',
        effects: [
          effect('role', { id: 'official', tags: ['learning', 'official'] }),
          effect('office', { value: { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, since: 0 } }),
          effect('flag', { key: 'office-entry' }), effect('flag', { key: 'office-grade-9' }),
          effect('flag', { key: 'office-grade-reset' }), effect('flag', { key: 'office-grade-8', value: false }),
          effect('flag', { key: 'office-grade-7', value: false }), effect('flag', { key: 'office-grade-6', value: false }),
          effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 2 }),
          effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '岁终考课', unique: true }),
        ] },
      { id: 'decline', title: '辞谢辟举，仍旧守在乡里', days: 2,
        outcome: '你把牒文推回去，说家里走不开。使者没有多劝，只把名字从簿上勾了。',
        effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'declined-recommendation' })] },
    ],
  },
  {
    id: 'common-scholar-gathering', family: 'study',
    stages: ['young', 'middle', 'elder'], priority: 60, weight: 5,
    cooldownDays: 180, maxPerLife: 5,
    requires: { minStat: { learning: 75 }, minReputation: 50 },
    basis: 'inference',
    source: {
      title: '《唐会要》卷七十六·贡举',
      quote: '比来荐举，多不以才，假誉驰声，互相推奖。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷076',
    },
    historyNote: '史实：《唐会要》卷七十六载荐举中“假誉驰声，互相推奖”之弊。推断：文会行卷与修撰条规为游戏推演；具体诗卷、条规文字与人物对白为虚构。',
    title: '同乡举子约了一场文会',
    text: '同乡举子捎来帖子，说秋后在城南别业办一场文会，座中有旧年的前辈，也有等着铨选的选人。带上近作去，或许有人肯替你看一卷；留在社里修撰条规，也能把这几年的见闻写下来。灯下把旧稿翻了一遍，纸边已经起了毛。',
    options: [
      { id: 'present', title: '带上近作赴会，请前辈看一卷', requires: { minResource: { money: 1 } }, days: 2,
        outcome: '你把抄好的诗卷递过去。前辈读了两页，指出一处用典，又把你介绍给邻座的人。',
        effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'learning', delta: 2 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'scholar-gathering-presented' })] },
      { id: 'compile', title: '留在社里替乡里修撰条规', days: 3,
        outcome: '你把旧约一条条理清，添上水渠和牛借的规矩。灯油熬干了半盏，纸上却有了可以照着做的条陈。',
        effects: [effect('stat', { key: 'learning', delta: 3 }), effect('stat', { key: 'ties', delta: 1 }), effect('reputation', { delta: 1 }), effect('resource', { key: 'food', delta: -1 }), effect('flag', { key: 'scholar-gathering-compiled' })] },
      { id: 'revise', title: '闭门校订旧稿，择日再投', requires: { classTags: ['household:elite'] }, days: 2,
        outcome: '你没有急着赴席，留在书房把几篇旧作的用典与声律重新推敲了一遍，落笔比先前沉稳。',
        effects: [effect('stat', { key: 'learning', delta: 3 }), effect('stat', { key: 'intellect', delta: 1 }), effect('flag', { key: 'scholar-gathering-revised' })] },
    ],
  },
  {
    id: 'common-rest', stages: ['child', 'youth', 'young', 'middle', 'elder'], priority: 22, weight: 6,
    cooldownDays: 40, maxPerLife: 4, requires: { maxHealth: 55 },
    basis: 'fiction',
    historyNote: '家中歇工养身的选择为游戏虚构；唐代农户、工匠与士宦居家的调养条件见项目职业名册。',
    title: '身子有些撑不住',
    text: state => {
      if (hasTag(state, 'household:elite')) {
        return state.character.age >= 60
          ? '一入冷天，腿脚和胸口都比往年沉。家里把外头的应酬与账册先压了下来，劝你这几日在内院静养。'
          : '这些天起身时头发沉，看字与理事都慢了。家里劝你歇两日，可案头的书信、公牍与门户往来还压着。'
      }
      return state.character.age >= 60
        ? (hasKin(state)
          ? '一入冷天，腿脚和胸口都比往年沉。家里人把重活接了过去，劝你这几日只管在屋里歇着。'
          : '一入冷天，腿脚和胸口都比往年沉。屋里没有别人替你分担，你只能把活分成几段，做一段歇一段。')
        : (hasKin(state)
          ? '这些天起身时头发沉，手上的活也慢了。家里劝你歇两日，可地里的活和窑上的火都不等人。'
          : '这些天起身时头发沉，手上的活也慢了。没有人劝你歇，地里的活和窑上的火都不等人，你只能自己算着来。')
    },
    options: [
      { id: 'rest', title: state => hasKin(state) ? '听家里的，歇上几日' : '自己歇上几日', days: 3,
        outcome: state => hasTag(state, 'household:elite')
          ? '你闭门静养了几日，按医方煎了汤药。再起身时，胸口松快了些。'
          : rotate(state, 'common-rest', restOutcomes),
        effects: [effect('health', { delta: 5 }), effect('resource', { key: 'food', delta: -1 })] },
      { id: 'half', title: state => hasTag(state, 'household:elite') ? '只歇半日，在书房理些轻省事务' : '只歇半日，做点轻省的活', days: 2,
        outcome: state => hasTag(state, 'household:elite')
          ? '你推掉外客，只把几封要紧的书信过目，日头偏西便回屋歇息，夜里睡得沉些。'
          : rotate(state, 'common-rest', restHalfOutcomes),
        effects: [effect('health', { delta: 2 })] },
      { id: 'push', title: state => hasTag(state, 'household:elite') ? '强打精神照旧理事应酬' : '咬牙撑过去，活不能停', requires: { ageMax: 59 }, days: 1,
        outcome: state => hasTag(state, 'household:elite')
          ? '你强撑着把案头诸事与来客应付过去，夜里却咳了半宿。'
          : rotate(state, 'common-rest', restPushOutcomes),
        effects: [effect('health', { delta: -1 }), effect('resource', { key: 'money', delta: 1 })] },
    ],
  },
  {
    id: 'official-duties', stages: ['young', 'middle', 'elder'], priority: 30, weight: 6,
    cooldownDays: 12, maxPerLife: 10, requires: { officeStatus: 'serving' },
    basis: 'inference',
    source: { title: '《唐六典》卷二·考功', quote: '凡应考之官，皆具录当年功过、行能，本司及本州长官对众读，议其优劣，定为九等考第。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002' },
    historyNote: '考课以当年功过定等第为制度背景；“劝农、断案、催税”三种日常和具体数值为游戏推演。',
    title: '任上的公事', text: '县里的公事一件接一件。上官要看你这一年做了什么，考课簿上记的也是这些。',
    options: [
      { id: 'farm', title: '下乡劝农，看渠水和耕牛', days: 4, outcome: '你在乡里走了几圈，劝了几户补种，也记下两处该修的渠。', effects: [effect('office', { merit: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('health', { delta: -1 }), effect('flag', { key: 'official-farm-upright' })] },
      { id: 'law', title: '坐堂理讼，把积下的案子清一清', days: 3, outcome: '你把积案逐条问过，判了几件小讼。卷宗薄了一层。', effects: [effect('office', { merit: 2 }), effect('stat', { key: 'intellect', delta: 2 }), effect('stat', { key: 'learning', delta: 1 }), effect('flag', { key: 'official-law-clear' })] },
      { id: 'tax', title: '催征赋税，先把上面的数目凑齐', days: 3, outcome: '数目凑齐了，上官满意，乡里有人背后骂你。', effects: [effect('office', { merit: 1 }), effect('resource', { key: 'money', delta: 2 }), effect('reputation', { delta: -2 }), effect('flag', { key: 'official-tax-harsh' })] },
      { id: 'study', title: '闭门读书，公事只求无过', days: 2, outcome: '你读了几卷书，公事没有出错，也没有可记的功。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('office', { merit: -1 })] },
    ],
  },
  {
    id: 'official-evaluation', stages: ['young', 'middle', 'elder'], priority: 100, weight: 0, common: false,
    maxPerLife: 60, requires: { officeStatus: 'serving' },
    basis: 'inference',
    source: { title: '《唐六典》卷二·考功', quote: '凡考课之法有四善：一曰德义有闻，二曰清慎明著，三曰公平可称，四曰恪勤匪懈。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002' },
    historyNote: '岁终考课、四善二十七最为制度背景；本局只分上考/中考/下考三等，并把当年功过折成分数，属于游戏简化。',
    title: (state) => '岁终考课：' + evaluationGrade(state).label,
    text: (state) => evaluationGrade(state).text,
    options: [
      { id: 'accept-good', title: '接下上考，记在名下', requires: { minOfficeMerit: 4 }, days: 2,
        outcome: '上考记下，考第入了簿，往后迁转多一分凭据。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('flag', { key: 'had-evaluation' }), effect('reputation', { delta: 3 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课', unique: true })] },
      { id: 'accept-mid', title: '接下中考，照旧任事', requires: { minOfficeMerit: 1, maxOfficeMerit: 3 }, days: 2,
        outcome: '中考记下，不算出挑，也没有差错。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('flag', { key: 'had-evaluation' }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课', unique: true })] },
      { id: 'accept-low', title: '认下这个考第', requires: { maxOfficeMerit: 0 }, days: 2,
        outcome: '下考记在名下，往后的路窄了一截。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('flag', { key: 'had-evaluation' }), effect('reputation', { delta: -3 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课', unique: true })] },
      { id: 'request-review', title: '花一钱呈上劝农断案簿，请上官复核', days: 2,
        outcome: '你把劝农和断案的旧簿一并呈上。上官翻到末页，添了一句批语，考第仍照旧，却把你的名字又看了一遍。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('flag', { key: 'had-evaluation' }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 1 }), effect('resource', { key: 'money', delta: -1 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课', unique: true })] },
      { id: 'share-blame', title: '替同僚分担考责，把过错揽到自己名下', days: 2,
        outcome: '你把同僚的过失一并认下。考课簿上仍记了你的名字，衙里几个人从此见了你先拱手。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('flag', { key: 'had-evaluation' }), effect('flag', { key: 'official-shared-blame' }), effect('reputation', { delta: -1 }), effect('stat', { key: 'ties', delta: 3 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课', unique: true })] },
    ],
  },
  {
    id: 'official-transfer', stages: ['young', 'middle'], priority: 40, weight: 5,
    cooldownDays: 300, maxPerLife: 8, requires: { officeStatus: 'serving', minEvaluations: 2 },
    basis: 'inference',
    source: { title: '《唐六典》卷二·吏部', quote: '凡三铨注拟讫，皆当铨团甲以过左、右丞相。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002' },
    historyNote: '吏部铨选、注拟为制度背景；具体迁转速度、品阶和选择为游戏推演。',
    title: '吏部有了迁转的机会', text: '两年的考第摆在那里，吏部有缺可以议。是求升、守本官，还是请外放？',
    options: [
      {
        id: 'promote', title: '求升一阶，补县丞的缺',
        requires: {
          minEvaluations: 3,
          not: { any: [{ flag: 'office-grade-8' }, { flag: 'office-grade-7' }, { flag: 'office-grade-6' }] },
          any: [{ notFlag: 'study-story-office-law' }, { flag: 'office-grade-reset' }],
        },
        days: 3, outcome: '你补了县丞的缺，品阶进了一阶。案上的文书换了抬头，责任也重了一层。',
        effects: [
          effect('office', { value: { title: '县丞', rank: '从九品上', grade: 8, evaluations: 0, merit: 0 } }),
          effect('flag', { key: 'office-grade-8' }), effect('flag', { key: 'office-grade-9', value: false }),
          effect('flag', { key: 'office-grade-7', value: false }), effect('flag', { key: 'office-grade-6', value: false }),
          effect('flag', { key: 'office-grade-reset', value: false }), effect('reputation', { delta: 3 }),
        ],
      },
      {
        id: 'promote-8', title: '再求升一阶，补主簿的缺',
        requires: {
          minEvaluations: 3,
          any: [
            { flag: 'office-grade-8' },
            { all: [{ flag: 'study-story-office-law' }, { notFlag: 'office-grade-reset' }] },
          ],
          not: { any: [{ flag: 'office-grade-7' }, { flag: 'office-grade-6' }] },
        },
        days: 3, outcome: '你从县丞转为主簿，品阶又进了一阶。县里的簿书、仓账与刑名，从此都要从你手里过。',
        effects: [
          effect('office', { value: { title: '主簿', rank: '正九品下', grade: 7, evaluations: 0, merit: 0 } }),
          effect('flag', { key: 'office-grade-7' }), effect('flag', { key: 'office-grade-8', value: false }),
          effect('flag', { key: 'office-grade-9', value: false }), effect('flag', { key: 'office-grade-6', value: false }),
          effect('flag', { key: 'office-grade-reset', value: false }), effect('reputation', { delta: 3 }),
        ],
      },
      {
        id: 'promote-7', title: '求升县令，去守一县',
        requires: {
          minEvaluations: 3, flag: 'office-grade-7', notFlag: 'office-grade-6',
        },
        days: 4, outcome: '你补了县令的缺，品阶到了从七品下。坐堂时下面的人先看你，你才知道这一县的分量。',
        effects: [
          effect('office', { value: { title: '县令', rank: '从七品下', grade: 6, evaluations: 0, merit: 0 } }),
          effect('flag', { key: 'office-grade-6' }), effect('flag', { key: 'office-grade-7', value: false }),
          effect('flag', { key: 'office-grade-8', value: false }), effect('flag', { key: 'office-grade-9', value: false }),
          effect('flag', { key: 'office-grade-reset', value: false }), effect('reputation', { delta: 4 }),
        ],
      },
      { id: 'stay', title: '守本官，再攒一任考第', days: 2, outcome: '你没有动，仍旧做原来的官，把考第攒着。', effects: [effect('office', { value: { merit: 0 } })] },
      {
        id: 'outside', title: '请外放，去远处补一个实缺', days: 4,
        outcome: '你请了外放，去了远处。品阶换了一阶，手里的权却实了些。',
        effects: [
          effect('office', { value: { title: '县尉', rank: '从九品上', grade: 8, merit: 0 } }),
          effect('flag', { key: 'office-grade-8' }), effect('flag', { key: 'office-grade-9', value: false }),
          effect('flag', { key: 'office-grade-7', value: false }), effect('flag', { key: 'office-grade-6', value: false }),
          effect('flag', { key: 'office-grade-reset', value: false }),
          effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
    ],
  },
  {
    id: 'official-salary', stages: ['young', 'middle', 'elder'], priority: 20, weight: 3,
    cooldownDays: 300, maxPerLife: 3, requires: { officeStatus: 'serving' },
    basis: 'inference',
    source: { title: '《唐六典》卷三·户部 / 卷十九·禄廪', quote: '京官正员及外官皆有禄；具体禄米、俸料随品秩和年份变化。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003' },
    historyNote: '官员有俸禄为制度背景；本局按年发放固定钱粮，数额为游戏推演。',
    title: '一年的俸禄发下来了',
    text: {
      'origin:gentry': '俸料和禄米按品秩发到任所。微官俸薄，撑起门第往来与书仆用度仍要精打细算。',
      'origin:wealthy': '俸料和禄米按品秩发到任所。比起家中庄铺的进项不算丰厚，却是朝廷正经录在册上的官禄。',
      potter: '俸料和禄米按品秩发下。数目不算多，却比守着窑火看天色稳当。',
      default: '俸料和禄米按品秩发下。数目不算多，比做农户时稳当。',
    },
    options: [
      { id: 'take', title: '收下俸禄，贴补家用', days: 1, outcome: '你把钱粮收进家里，日子比从前宽裕些。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('resource', { key: 'food', delta: 2 })] },
      { id: 'share', title: '分一些给任上的胥吏和乡里', days: 1, outcome: '你把一部分俸禄散给手下和乡里，人情记下了，家里仍旧紧。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'ties', delta: 3 }), effect('reputation', { delta: 2 })] },
    ],
  },
  {
    id: 'official-mourning', stages: ['young', 'middle'], priority: 45, weight: 4,
    cooldownDays: 500, maxPerLife: 2, requires: { officeStatus: 'serving', parentAlive: true, notFlag: 'mourning-twice' },
    basis: 'historical',
    source: { title: '《唐会要》卷三十八', quote: '文官遭父母丧，听去职。', url: 'https://zh.wikisource.org/zh-hans/唐會要/卷038' },
    historyNote: '文官遭父母丧去职为史实；本局把守丧定为约二十五个月（《唐会要》卷三十七“三年之丧二十五月而毕”），具体起复、夺情程序为游戏推演。',
    title: '任上接到家中的丧信', text: '家里送来丧信，父母之中有一位过世了。按制，文官遭父母丧要解官守制。',
    options: [
      { id: 'leave', title: '解官去职，回家守制', days: 3, outcome: '你把印信交回，回乡守制。任上的事交给别人。', effects: [effect('mourning'), effect('office', { value: { status: 'mourning' } }), effect('reputation', { delta: 3 }), effect('schedule', { eventId: 'official-return', inDays: 750, reason: '守制期满，听候起复' })] },
      { id: 'stay', title: '上官不许去，留任夺情', days: 2, outcome: '上官说任上离不开你，只准短假。你留下了，乡里的议论也留下了。', effects: [effect('mourning'), effect('reputation', { delta: -3 }), effect('office', { merit: 1 }), effect('trait', { id: 'duoqing' }), effect('flag', { key: 'official-duoqing' }), effect('schedule', { eventId: 'official-return', inDays: 60, reason: '夺情留任' })] },
    ],
  },
  {
    id: 'official-return', stages: ['young', 'middle', 'elder'], priority: 100, weight: 0, common: false,
    maxPerLife: 4, requires: { officeStatus: 'mourning' },
    basis: 'inference',
    source: { title: '《唐会要》卷三十八', quote: '文官遭父母丧，听去职。', url: 'https://zh.wikisource.org/zh-hans/唐會要/卷038' },
    historyNote: '去职守制为史实；守制期满后如何起复、补何缺，本局简化为一次选择。',
    title: '守制期满', text: '丧期满了。旧任的缺早已有人，吏部要重新给你安排。',
    options: [
      { id: 'return', title: '赴吏部听候起复', days: 3, outcome: '吏部给你补了一个缺，品阶比原先低了一点。', effects: [effect('office', { value: { status: 'serving', rank: '从九品下', grade: 9, title: '县尉', merit: 0 } }), effect('flag', { key: 'office-grade-9' }), effect('flag', { key: 'office-grade-reset' }), effect('flag', { key: 'office-grade-8', value: false }), effect('flag', { key: 'office-grade-7', value: false }), effect('flag', { key: 'office-grade-6', value: false }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '岁终考课', unique: true })] },
      { id: 'wait', title: '先在家读书，等更好的缺', days: 2, outcome: '你没有急着赴选，在家读书，等下一轮。', effects: [effect('stat', { key: 'learning', delta: 3 }), effect('schedule', { eventId: 'official-return', inDays: 180, reason: '再听起复' })] },
    ],
  },

]
