import { effect } from '../effect.js'

// 案底之后的日常：不是刑罚，而是邻里、买卖和雇工里的那点恶意。
const recordKind = state => {
  const records = state.character.record ?? []
  if (records.includes('banditry')) return 'bandit'
  if (records.includes('wrongful-conviction')) return 'wrongful'
  if (records.includes('escape')) return 'escape'
  return 'other'
}

const whisperText = state => {
  const kind = recordKind(state)
  if (kind === 'bandit') return '你从山口回来，井台边的人立刻停了话。有人把孩子往身后拉，说山里的人不该再进村。'
  if (kind === 'escape') return '你走过井台，几个人压低声音。有人记得你从县里跑过，说这样的人回来，村里不安稳。'
  return '你走过井台，几个人停了话头。有人故意提高声音，说有些人进过县狱，还好意思回来。'
}

const dealText = state => {
  const kind = recordKind(state)
  if (kind === 'bandit') return '粮贩看见你，先把好粮收进柜里，把袋底的陈粮推过来。他不敢抬价，却敢把最差的货给你。'
  if (kind === 'escape') return '粮贩打量你几眼，把有虫眼的粮袋推过来，价钱却没有少。'
  return '粮贩知道你进过县狱，把袋底的陈粮翻上来，说就这些，爱买不买。'
}

const workText = state => {
  const kind = recordKind(state)
  if (kind === 'bandit') return '雇主看见你，先看你的手，再看你的脸，摆摆手说人手已经够了。'
  if (kind === 'escape') return '你问了三家短工，主家都说活已经派完。有人直说，从县里跑出来的人，不敢用。'
  return '你问了三家短工，有人愿意用你，却把工钱压得很低；也有人直接说，进过衙门的人，不敢用。'
}
const oldPatron = state => state.character.role === 'potter' ? '老主顾' : '老邻人'
const exonerationSource = {
  title: '《唐律疏议》卷二十九·断狱第476条',
  quote: '诸应讯囚者，必先以情，审察辞理，反复参验。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十九',
}

export const stigmaEvents = [
  {
    id: 'common-record-whispers',
    basis: 'fiction',
    historyNote: '邻里议论、当面指摘为游戏虚构；唐代刑徒遇赦回乡后的具体社会处境需另核，本事件只写人情里的恶意与克制。',
    stages: ['young', 'middle', 'elder'], priority: 24, weight: 6, cooldownDays: 180, maxPerLife: 2,
    requires: { hasRecord: true },
    title: '背后的话',
    text: whisperText,
    options: [
      { id: 'ignore', title: '当作没听见，低头走过去', days: 1, outcome: '你没有回头。那些话跟着你走了一段，才慢慢散在风里。', effects: [effect('health', { delta: -1 }), effect('flag', { key: 'endured-whispers' })] },
      { id: 'explain', title: '停下来，把案子说清楚', requires: { any: [{ minReputation: 35 }, { minStat: { ties: 50 } }] }, days: 2, outcome: '你把那天的事说了一遍。有人点头，有人仍旧不信，但当面的话少了。', effects: [effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'explained-record' })] },
      { id: 'confront', title: '走上前，问他们凭什么说', requires: { any: [{ minStat: { force: 45 } }, { trait: 'harbored-grievance' }] }, days: 1, outcome: '你站到井台边，几个人散了。你出了这口气，也知道他们会在背后说得更难听。', effects: [effect('health', { delta: -1 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: -2 }), effect('flag', { key: 'confronted-whispers' })] },
      { id: 'withdraw', title: '少出门，等这阵风过去', days: 2, outcome: '你把门关得早了些。日子清静，来往的人也少了。', effects: [effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'kept-to-self' })] },
    ],
  },
  {
    id: 'common-record-bad-deal',
    basis: 'fiction',
    historyNote: '商人欺生、以次充好为游戏虚构；唐代市券与买卖纠纷的制度背景见唐律杂律第422条及项目律法资料，本事件不把欺客写成制度。',
    stages: ['young', 'middle', 'elder'], location: 'market', priority: 70, weight: 6, cooldownDays: 150, maxPerLife: 2,
    requires: { hasRecord: true },
    title: '秤上的手脚',
    text: dealText,
    options: [
      { id: 'accept', title: '忍下这口气，先把粮买回去', days: 1, outcome: '你把陈粮背回家。袋子比往常轻，价钱却没有少。', effects: [effect('location', { value: 'home' }), effect('resource', { key: 'money', delta: -2 }), effect('resource', { key: 'food', delta: 1 }), effect('flag', { key: 'cheated-record' })] },
      { id: 'argue', title: '把秤和袋子摊开，跟他理论', requires: { any: [{ minStat: { ties: 45 } }, { minStat: { force: 40 } }] }, days: 2, outcome: '你把袋底翻开给周围的人看。贩子骂了几句，还是换了袋好粮。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('resource', { key: 'food', delta: 2 }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'stood-ground' })] },
      { id: 'known', title: '上次争过一回，这次直接把秤掀了', requires: { flag: 'stood-ground' }, days: 1, outcome: '贩子认出你，手在秤杆上停了一下。你把袋底翻开，围观的人跟着起哄，他只好换了袋好粮。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('resource', { key: 'food', delta: 2 }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'market-name' })] },
      { id: 'report', title: '去市司递一句话，请人验秤', requires: { minResource: { money: 1 } }, days: 2, outcome: '市司的人来看了秤，贩子把好粮换了一袋。你花了钱，也记住了这条路。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('resource', { key: 'food', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'market-complaint' })] },
      { id: 'walk', title: '不买了，去别处问问', days: 1, outcome: '你放下袋子走了。贩子在背后说了一句，你没有接。', effects: [effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'walked-away' })] },
    ],
  },
  {
    id: 'common-record-work-refused',
    basis: 'fiction',
    historyNote: '雇工被拒、工钱被压为游戏虚构；唐代雇工与契约关系需按史料另核，本事件只写案底在人手里的分量。',
    stages: ['young', 'middle'], priority: 22, weight: 5, cooldownDays: 240, maxPerLife: 1,
    requires: { hasRecord: true },
    title: '没人愿意雇你',
    text: workText,
    options: [
      { id: 'low-wage', title: '把工钱压低，先接一单', days: 2, outcome: '你接了活，工钱比旁人少一半。主家没有多问，你也沒有多说。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('health', { delta: -2 }), effect('flag', { key: 'cheap-labor' })] },
      { id: 'guarantor', title: '找熟识的人替你作保', requires: { minStat: { ties: 50 } }, days: 2, outcome: '熟人替你说了一句话。主家犹豫半晌，还是把活给了你。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'found-guarantor' })] },
      { id: 'solidarity', title: '去找那个还肯替你说话的人', requires: { any: [{ flag: 'neighbor-solidarity' }, { flag: 'repaid-kindness' }] }, days: 2, outcome: state => `那家${oldPatron(state)}没有多问，替你介绍了一份活。工钱不算高，却没有压你的价。`, effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'solidarity-work' })] },
      { id: 'leave', title: '离开这里，去远处找活', days: 3, outcome: '你收拾了行李，往西边走。没有人问你为什么走。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('flag', { key: 'left-for-work' })] },
      { id: 'confront', title: '当面问一句，凭什么不用我', requires: { minStat: { force: 45 } }, days: 1, outcome: '你问得很直。主家退了半步，最后还是没有把活给你。', effects: [effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: -2 }), effect('flag', { key: 'confronted-employer' })] },
    ],
  },
  {
    id: 'common-record-solidarity',
    basis: 'fiction',
    historyNote: '仍有人愿意作保、分粮为游戏虚构；本事件是对“案底日常”的反面补充，不表示唐代社会普遍宽容。',
    stages: ['young', 'middle', 'elder'], priority: 21, weight: 4, cooldownDays: 300, maxPerLife: 1,
    requires: { hasRecord: true },
    title: '还有人肯替你说话',
    text: state => `也不是所有人都躲着你。一个${oldPatron(state)}在门口等你，说知道你那点事，但日子总要过。`,
    options: [
      { id: 'accept-help', title: '收下这份好意，记在心里', days: 2, outcome: '对方没有多问，只把东西放下。你把这份人情记在门后的木板上。', effects: [effect('health', { delta: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'neighbor-solidarity' })] },
      { id: 'pay-forward', title: '以后有机会，把这份人情还回去', days: 2, outcome: '你没有多说谢，只答应下次帮对方一把。两家的来往又接上了。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 3 }), effect('flag', { key: 'repaid-kindness' })] },
      { id: 'decline', title: '谢过好意，还是自己扛', days: 1, outcome: '你把东西推回去，说自己能过。对方叹了口气，没有勉强。', effects: [effect('reputation', { delta: 1 }), effect('flag', { key: 'kept-distance' })] },
    ],
  },
  {
    id: 'common-record-reopen-case',
    basis: 'inference',
    source: exonerationSource,
    historyNote: '察狱先听辞理、反复参验为《唐律疏议》断狱条的制度背景；唐代申诉、录囚与旧案重审的具体程序、时限和结果需按诏令与地方档案另核，本事件的递状、复核与昭雪为游戏推演。',
    stages: ['young', 'middle', 'elder'], priority: 80, weight: 3, cooldownDays: 720, maxPerLife: 2,
    requires: {
      record: 'wrongful-conviction',
      not: { any: [{ flag: 'wrongful-exonerated' }, { flag: 'reopen-rejected' }] },
      any: [
        { minStat: { learning: 45 } },
        { relation: { id: 'scribe', minTrust: 35 } },
        { relation: { id: 'clerk', minTrust: 45 } },
        { minReputation: 45 },
      ],
    },
    title: '旧卷重翻',
    text: '县里换了主簿，旧案卷被重新搬出来晒。你听见有人在门外念你的名字，念到一半又停住。那页按过手印的供词还在，纸角已经发黄。若有人肯替你递状，这桩事或许还能翻过来。',
    options: [
      {
        id: 'petition', title: '自己写状，递到县里请复核', days: 4,
        requires: { any: [{ minStat: { learning: 45 } }, { minReputation: 45 }] },
        outcome: '你把当年的人名、日子和凭据一条条写在状上。主簿调出旧卷，对了半月，终于把“冤”字批在卷尾。',
        effects: [effect('clearRecord', { id: 'wrongful-conviction' }), effect('flag', { key: 'wrongful-exonerated' }), effect('reputation', { delta: 4 }), effect('stat', { key: 'ties', delta: 2 }), effect('resource', { key: 'money', delta: -1 })],
      },
      {
        id: 'scribe', title: '请李书吏把旧卷调出来，再递一道状', days: 5,
        requires: { relation: { id: 'scribe', minTrust: 35 }, minResource: { money: 1 } },
        outcome: '李书吏把旧卷从架底抽出来，指给你看哪一页缺了画押。你们补了状，主簿重新问了当日的人。',
        effects: [effect('clearRecord', { id: 'wrongful-conviction' }), effect('flag', { key: 'wrongful-exonerated' }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 1 }), effect('resource', { key: 'money', delta: -1 })],
      },
      {
        id: 'wait', title: '先把日子过下去，等一个更稳的时机', days: 2,
        outcome: '你把旧卷的事记在心里，回去照旧做活。门外的风把纸角吹起又落下。',
        effects: [effect('flag', { key: 'wrongful-reopen-waited' })],
      },
    ],
  },
]
