import { effect } from '../effect.js'
import { kilnHandedOff } from './roles/potter.js'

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
    requires: { not: { officeStatus: 'serving' } },
    title: '集日开摊', text: state => marketDayTexts[(state.eventState?.counts?.['common-market-day'] ?? 0) % marketDayTexts.length],
    options: [
      { id: 'count-stock', title: '用石子对一遍带来的货数', requires: { interest: '点数记账' }, days: 1,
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
    historyNote: '婚配禁令与良贱界限为律文；具体议亲场景、两户选择为游戏推演。', stages: ['young', 'middle'], priority: 35, weight: 5,
    cooldownDays: 120, maxPerLife: 3, requires: { ageMin: 18, ageMax: 36, married: false, notFlag: 'married' },
    title: '有人来议亲', text: '媒人说起两家子女。你手里没有成家的定论，先要看清对方是什么身份，也要看自家能不能办得起。',
    options: [
      { id: 'marry-free', title: '与良人家议定婚事', requires: { law: { action: 'marriage', with: '良人', result: 'allowed' } }, days: 2, outcome: '两家查明簿籍，量过用度，把婚事定了下来。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'married' })] },
      { id: 'marry-tai', title: '与太常音声人家议婚', requires: { law: { action: 'marriage', with: '太常音声人', result: 'allowed' } }, days: 2, outcome: '对方是太常音声人，婚同百姓。两家把婚事定下。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '太常音声人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'married' })] },
      { id: 'pending', title: '先请人查清对方簿籍，不立刻定亲', requires: { any: [{ law: { action: 'marriage', with: '部曲', result: 'pending' } }, { law: { action: 'marriage', with: '客女', result: 'pending' } }] }, days: 2, outcome: '你请里正和媒人先查簿籍。亲事没有定下，但对方身份有了一个待核的眉目。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'marriage-pending' })] },
      { id: 'wait', title: '先把营生安顿好，婚事再议', days: 1, outcome: '媒人没有催，只把话留下。你继续做手上的活。', effects: [effect('stat', { key: 'learning', delta: 1 }), effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },
  {
    id: 'common-child',
    basis: 'inference',
    historyNote: '婚内添子在唐代家庭中常见；具体生育事件、照护选项为游戏虚构；孩子法律身份尚未细分。', stages: ['young', 'middle'], priority: 35, weight: 4,
    cooldownDays: 180, maxPerLife: 1, requires: { ageMin: 19, ageMax: 40, flag: 'married', notFlag: 'child' },
    title: '家中添了一口人', text: '孩子出生了。照料要占去人手，家里的用度也要重新算。',
    options: [
      { id: 'care', title: '自己多照看孩子', days: 2, outcome: '你少接了一些活，孩子渐渐认得你的声音。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 70, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'kin', title: '请亲族搭手照看', days: 1, outcome: '亲族轮流来帮了几日，家里勉强周转。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 65, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
    ],
  },
  {
    id: 'common-study',
    basis: 'fiction',
    historyNote: '夜读生活场景为虚构；识字与应举制度背景见项目律法/科举资料。', stages: ['youth', 'young', 'middle'], seasons: ['autumn', 'winter'],
    priority: 40, weight: 5, cooldownDays: 12, maxPerLife: 12, requires: { ageMin: 12, ageMax: 40, maxStat: { learning: 90 } },
    title: '夜里还有一点空', text: '手边的活做完了。识字的熟人愿意借你一本旧书，只是灯油和时间都要自己出。',
    options: [
      { id: 'work', title: '先多接一点活，攒些现钱', days: 1, outcome: '你把手边的活做完，钱袋里多了一点。', effects: [effect('resource', { key: 'money', delta: 2 })] },
      { id: 'study', title: '借书读几页，记下不认识的字', days: 2, outcome: '你把几个字反复写了几遍，读文书时少了一处卡顿。', effects: [effect('stat', { key: 'learning', delta: 4 }), effect('health', { delta: -1 })] },
    ],
  },
  {
    id: 'common-adult-study',
    basis: 'fiction',
    historyNote: '成年后夜读、借书、找先生为游戏虚构；唐代成人识字与应举机会需另核，本事件只给成年开局和陶工一条读书入口。',
    stages: ['young', 'middle'], seasons: ['autumn', 'winter'], priority: 30, weight: 6,
    cooldownDays: 120, maxPerLife: 3,
    requires: { ageMin: 16, ageMax: 32, maxStat: { learning: 74 }, any: [{ studyStage: 'none' }, { studyStage: 'curious' }] },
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
    historyNote: '应举制度骨架为史实；识字门槛、盘缠和放榜情节为游戏推演。', stages: ['young', 'middle'], priority: 40, weight: 5,
    cooldownDays: 120, maxPerLife: 4, requires: { ageMin: 18, ageMax: 38, minStat: { learning: 55 }, law: { action: 'exam', result: 'allowed' }, examStage: 'none' },
    title: '县里传下应举的文书', text: '县里传出乡贡应举的消息。唐制有秀才、明经、进士、明法、书、算六科；秀才贞观以后渐绝，本局只开明经、进士、明法、书、算。',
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
    title: '粮价又涨了一截', text: '北边起兵的消息传开后，集上的粮价接连涨了几回。家里有存粮，也有邻人开始借粮。',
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
    cooldownDays: 60, maxPerLife: 2, requires: { ageMax: 50, law: { action: 'pass', result: 'allowed' } },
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
    cooldownDays: 30, maxPerLife: 3, requires: { law: { action: 'market', result: 'allowed' }, not: { officeStatus: 'serving' } },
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
    cooldownDays: 60, maxPerLife: 2, requires: { flag: 'jingyuan', yearMax: 784 },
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
    cooldownDays: 20, maxPerLife: 3, requires: { year: 790, flag: 'drought-790' },
    places: ['关中'],
    title: '旱年里的粮从哪里来', text: '关辅大旱，井水浅了，粮价也高了。家里要决定先向谁开口，还是往别处寻一条活路。',
    options: [
      { id: 'old-grain', title: '去问当年借过秋粮的邻人', requires: { flag: 'lent-harvest', notFlag: 'neighbor-returned-grain' }, days: 1, outcome: '邻人也紧。他刮了半瓢粮塞给你，说等日子好些再还余下的。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'neighbor-returned-grain' })] },
      { id: 'borrow', title: '向亲邻借粮，先把眼前接上', days: 1, outcome: '亲邻匀出一点粮，也记下这笔人情。', effects: [effect('resource', { key: 'food', delta: 2 }), effect('obligation', { id: 'drought-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 2, note: '旱年借粮', dueDay: 60 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'sell', title: '卖掉一件家什，换粮', days: 1, outcome: '你把旧物卖了，换回一袋粮。家里少了一件能用的东西。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('resource', { key: 'money', delta: 1 }), effect('reputation', { delta: -1 })] },
      { id: 'leave', title: '带家人去别处投亲', days: 3, outcome: '你们锁上门，往有水的亲戚家去。原处的田暂时没人照看。', effects: [effect('place', { value: '江南' }), effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'drought-moved' })] },
    ],
  },

  {
    id: 'common-locust-relief', stages: ['young', 'middle', 'elder'], priority: 45, weight: 7,
    cooldownDays: 16, maxPerLife: 3, requires: { flag: 'locust-784', yearMax: 785 },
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
    cooldownDays: 16, maxPerLife: 3, requires: { flag: 'flood-792', yearMax: 793 },
    basis: 'inference',
    source: { title: '《资治通鉴》卷二三四', quote: '陆贽请遣使赈抚。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6378.html#p18' },
    historyNote: '大水与请赈为史实；到户的赈粮、修屋和投亲选择为游戏推演。',
    title: '水退之后', text: '水退下去了，屋里留下一层泥。赈粮还没有到，田和屋都要先收拾。',
    options: [
      { id: 'repair', title: '先修屋，再清田里的泥', days: 3, outcome: '屋墙重新立起来，田里的水也排了出去。', effects: [effect('health', { delta: -3 }), effect('object', { id: 'field', value: { condition: 'repaired' } }), effect('flag', { key: 'flood-repaired' })] },
      { id: 'relief', title: '去县里登记，等赈粮', days: 2, outcome: '里正把名字记下，赈粮还要等上头拨下来。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'relief-registered' })] },
      { id: 'leave', title: '带家人去别处投亲', days: 3, outcome: '你们锁上门，往高处亲戚家去。', effects: [effect('place', { value: '江南' }), effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'flood-moved' })] },
    ],
  },
  {
    id: 'common-relief-register', stages: ['young', 'middle', 'elder'], priority: 35, weight: 5,
    cooldownDays: 30, maxPerLife: 2, requires: { flag: 'relief-792', yearMax: 793 },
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
      { id: 'take', title: '接下这个缺，先入官场', days: 3, outcome: '你领了告身，成了低阶文官。往后要按官场的规矩过日子。', effects: [effect('role', { id: 'official', tags: ['learning', 'official'] }), effect('flag', { key: 'office-entry' }), effect('office', { value: { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, since: 0 } }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 2 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '岁终考课' })] },
      { id: 'wait', title: '再等一任更好的缺', days: 2, outcome: '你没有接这个缺，继续等下一轮。', effects: [effect('stat', { key: 'learning', delta: 2 })] },
    ],
  },
  {
    id: 'common-mourning', stages: ['young', 'middle'], priority: 30, weight: 3,
    cooldownDays: 180, maxPerLife: 2, requires: { notFlag: 'mourning', not: { any: [{ officeStatus: 'serving' }, { flag: 'mourning-twice' }] } },
    basis: 'inference',
    source: { title: '《唐律疏议》户婚第179条 / 《唐六典》凶礼', quote: '居父母丧而嫁娶有禁；凶礼有丧葬仪制。', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十三#179_居父母及夫喪而嫁娶' },
    historyNote: '《唐会要》卷三十七引礼经“三年之丧二十五月而毕”；本局守丧按约二十五个月计，具体日程和起复为游戏推演。',
    title: '家中长辈病故', text: '家里传来噩耗，一位长辈病故。丧事要办，学问和仕途也得先放一放。',
    options: [
      { id: 'observe', title: '按礼守丧，先把丧事办完', days: 3, outcome: '你按礼守丧，乡里记下你的孝行，仕途暂时停下。', effects: [effect('mourning'), effect('flag', { key: 'mourning' }), effect('reputation', { delta: 2 }), effect('schedule', { eventId: 'common-mourning-end', inDays: 750, reason: '丧期结束（以二十五个月计）' })] },
      { id: 'short', title: '丧事从简，尽快回去谋生', days: 2, outcome: '丧事办得简单，你很快回到原来的活计。乡里有人议论。', effects: [effect('mourning'), effect('flag', { key: 'mourning' }), effect('reputation', { delta: -2 }), effect('schedule', { eventId: 'common-mourning-end', inDays: 450, reason: '丧事从简后的丧期' })] },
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
    text: '秋收过后，门后木板上的旧账又被翻出来。欠的是粮、是钱，还是一班工，都到了该说清的时候。对方没有上门催，你心里却一直记着。',
    options: [
      { id: 'money', title: '数出钱来，把这笔旧欠结清', requires: { minResource: { money: 2 } }, days: 2, outcome: '你把钱数清，请里正或熟人做个见证。旧账在木板上划去，对方收钱时点了点头。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('obligation', { settleFirst: true, status: 'settled' }), effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'old-debt-settled' })] },
      { id: 'grain', title: '装两袋粮送过去，抵了这笔欠', requires: { minResource: { food: 2 } }, days: 2, outcome: '你把粮袋扛到对方门口，当面过了斗。旧账清了，仓里也空出一角。', effects: [effect('resource', { key: 'food', delta: -2 }), effect('obligation', { settleFirst: true, status: 'settled' }), effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'old-debt-settled' })] },
      { id: 'labor', title: '出几天工，把人情与旧欠一起还上', days: 4, outcome: '你替对方做了几天活，工钱没有另算。旧欠清了，两家往后见面也松快些。', effects: [effect('health', { delta: -1 }), effect('obligation', { settleFirst: true, status: 'settled' }), effect('stat', { key: 'ties', delta: 3 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'old-debt-settled' })] },
      { id: 'delay', title: '今年仍紧，先请对方再宽限一季', days: 1, outcome: '你说今年还是紧。对方没有逼你，只把账往后挪了一季，脸色比来时淡。', effects: [effect('stat', { key: 'ties', delta: -1 }), effect('reputation', { delta: -1 }), effect('flag', { key: 'old-debt-delayed' })] },
    ],
  },
  {
    id: 'common-rest', stages: ['child', 'youth', 'young', 'middle', 'elder'], priority: 22, weight: 6,
    cooldownDays: 40, maxPerLife: 4, requires: { maxHealth: 55 },
    basis: 'fiction',
    historyNote: '家中歇工养身的选择为游戏虚构；唐代农户、工匠的劳作强度与就医条件见项目职业名册。',
    title: '身子有些撑不住',
    text: state => state.character.age >= 60
      ? '一入冷天，腿脚和胸口都比往年沉。家里人把重活接了过去，劝你这几日只管在屋里歇着。'
      : '这些天起身时头发沉，手上的活也慢了。家里劝你歇两日，可地里的活和窑上的火都不等人。',
    options: [
      { id: 'rest', title: '听家里的，歇上几日', days: 3, outcome: '你躺了几日，喝了些热水和草药。再起身时，脚下稳了些。', effects: [effect('health', { delta: 5 }), effect('resource', { key: 'food', delta: -1 })] },
      { id: 'half', title: '只歇半日，做点轻省的活', days: 2, outcome: '你把重活放一放，只顺手理了屋边杂物。身子松了一点。', effects: [effect('health', { delta: 2 })] },
      { id: 'push', title: '咬牙撑过去，活不能停', requires: { ageMax: 59 }, days: 1, outcome: '你把这一天撑完了，晚上却咳了半宿。', effects: [effect('health', { delta: -1 }), effect('resource', { key: 'money', delta: 1 })] },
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
    maxPerLife: 12, requires: { officeStatus: 'serving' },
    basis: 'inference',
    source: { title: '《唐六典》卷二·考功', quote: '凡考课之法有四善：一曰德义有闻，二曰清慎明著，三曰公平可称，四曰恪勤匪懈。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002' },
    historyNote: '岁终考课、四善二十七最为制度背景；本局只分上考/中考/下考三等，并把当年功过折成分数，属于游戏简化。',
    title: (state) => '岁终考课：' + evaluationGrade(state).label,
    text: (state) => evaluationGrade(state).text,
    options: [
      { id: 'accept-good', title: '接下上考，记在名下', requires: { minOfficeMerit: 4 }, days: 2,
        outcome: '上考记下，考第入了簿，往后迁转多一分凭据。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('reputation', { delta: 3 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课' })] },
      { id: 'accept-mid', title: '接下中考，照旧任事', requires: { minOfficeMerit: 1, maxOfficeMerit: 3 }, days: 2,
        outcome: '中考记下，不算出挑，也没有差错。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课' })] },
      { id: 'accept-low', title: '认下这个考第', requires: { maxOfficeMerit: 0 }, days: 2,
        outcome: '下考记在名下，往后的路窄了一截。',
        effects: [effect('office', { value: { merit: 0 }, evaluations: 1 }), effect('reputation', { delta: -3 }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '次年岁终考课' })] },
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
      { id: 'promote', title: '求升一阶', requires: { minEvaluations: 3 }, days: 3, outcome: '你补了一个稍高的缺，品阶进了一阶。', effects: [effect('office', { value: { title: '县丞', rank: '从九品上', grade: 8, evaluations: 0, merit: 0 } }), effect('reputation', { delta: 3 })] },
      { id: 'stay', title: '守本官，再攒一任考第', days: 2, outcome: '你没有动，仍旧做原来的官，把考第攒着。', effects: [effect('office', { value: { merit: 0 } })] },
      { id: 'outside', title: '请外放，去远处补一个实缺', days: 4, outcome: '你请了外放，去了远处。品阶未变，手里的权却实了些。', effects: [effect('office', { value: { title: '县尉', rank: '从九品上', grade: 8, merit: 0 } }), effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 2 })] },
    ],
  },
  {
    id: 'official-salary', stages: ['young', 'middle', 'elder'], priority: 20, weight: 3,
    cooldownDays: 300, maxPerLife: 3, requires: { officeStatus: 'serving' },
    basis: 'inference',
    source: { title: '《唐六典》卷三·户部 / 卷十九·禄廪', quote: '京官正员及外官皆有禄；具体禄米、俸料随品秩和年份变化。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003' },
    historyNote: '官员有俸禄为制度背景；本局按年发放固定钱粮，数额为游戏推演。',
    title: '一年的俸禄发下来了', text: '俸料和禄米按品秩发下。数目不算多，比做农户时稳当。',
    options: [
      { id: 'take', title: '收下俸禄，贴补家用', days: 1, outcome: '你把钱粮收进家里，日子比从前宽裕些。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('resource', { key: 'food', delta: 2 })] },
      { id: 'share', title: '分一些给任上的胥吏和乡里', days: 1, outcome: '你把一部分俸禄散给手下和乡里，人情记下了，家里仍旧紧。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'ties', delta: 3 }), effect('reputation', { delta: 2 })] },
    ],
  },
  {
    id: 'official-mourning', stages: ['young', 'middle'], priority: 45, weight: 4,
    cooldownDays: 500, maxPerLife: 2, requires: { officeStatus: 'serving', notFlag: 'mourning-twice' },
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
      { id: 'return', title: '赴吏部听候起复', days: 3, outcome: '吏部给你补了一个缺，品阶比原先低了一点。', effects: [effect('office', { value: { status: 'serving', rank: '从九品下', grade: 9, title: '县尉', merit: 0 } }), effect('schedule', { eventId: 'official-evaluation', inDays: 360, reason: '岁终考课' })] },
      { id: 'wait', title: '先在家读书，等更好的缺', days: 2, outcome: '你没有急着赴选，在家读书，等下一轮。', effects: [effect('stat', { key: 'learning', delta: 3 }), effect('schedule', { eventId: 'official-return', inDays: 180, reason: '再听起复' })] },
    ],
  },

]
