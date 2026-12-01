import { effect } from '../effect.js'

// 官场中晚年：坐堂视角的荒年、请托与致仕。它们按 office.status 触发，
// 不挂在职业上，所以学线入仕和普通入官都能接上。
const reportSource = {
  title: '《资治通鉴》卷二五二',
  quote: '州县以有上供及三司钱，督趣甚急，动加捶挞……乞敕州县，应所欠残税，并一切停征，以俟蚕麦；仍发所在义仓，亟加赈给。',
  url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6396.html#p73',
}
const evaluationSource = {
  title: '《唐六典》卷二·考功',
  quote: '凡考课之法有四善：一曰德义有闻，二曰清慎明著，三曰公平可称，四曰恪勤匪懈。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002',
}
const retirementSource = {
  title: '《唐会要》卷六十七·致仕官',
  quote: '致仕官旧制。年七十以上应致仕。若齿力未衰。亦听厘务。凡请致仕。五品以上奏闻。六品以下由尚书省录奏。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷067',
}

export const officialEvents = [
  {
    id: 'official-famine-collection',
    stages: ['middle', 'elder'], priority: 42, weight: 6,
    cooldownDays: 120, maxPerLife: 4,
    requires: {
      officeStatus: 'serving', ageMin: 35,
      any: [
        { flag: 'war-an-shi' }, { flag: 'drought-790' }, { flag: 'locust-784' }, { flag: 'flood-792' },
      ],
    },
    basis: 'inference',
    source: reportSource,
    historyNote: '史实：咸通十四年关东旱灾，卢携上言称州县督趣甚急、请停征残税并发义仓赈给（《通鉴》卷二五二）。本局借“催科与报灾两难”的结构写关中县官的坐堂处境；具体年份、县份、户数和选项后果均为游戏推演，不把这一道奏疏当作全唐通制。',
    title: '荒年里的两本簿子',
    text: '县里的仓簿和户簿同时摊在案上。上头的税额已经派下，乡里却连着几季没收成，里正来报灾，话说到一半先看你的脸色。开仓、停征，还是先催齐数目，都要你在今日落笔。',
    options: [
      {
        id: 'report', title: '照实报灾，请上官停征残税', days: 4,
        outcome: '你把受灾户数一村一村核过，写了申状递上去。上官没有立刻批，乡里却先知道了。',
        effects: [effect('office', { merit: -1 }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 3 }), effect('flag', { key: 'official-reported-disaster' })],
      },
      {
        id: 'collect', title: '先把税额催齐，灾情另文再报', days: 3,
        outcome: '你让差役分头下乡，数目在限内凑齐。上官在簿上记了一笔，乡里有人躲着你的轿子走。',
        effects: [effect('office', { merit: 3 }), effect('resource', { key: 'money', delta: 2 }), effect('reputation', { delta: -4 }), effect('stat', { key: 'ties', delta: -3 }), effect('flag', { key: 'official-tax-harsh' })],
      },
      {
        id: 'relief-loan', title: '先开仓借粮，秋后从税额里折还', days: 4,
        outcome: '你开了半仓陈粮，按户借出，又让书吏把数目记在秋税簿旁。眼下过去了，往后的账还要有人认。',
        effects: [effect('resource', { key: 'money', delta: -2 }), effect('office', { merit: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'official-relief-loan' })],
      },
    ],
  },
  {
    id: 'official-favor-case',
    stages: ['middle', 'elder'], priority: 40, weight: 5,
    cooldownDays: 180, maxPerLife: 3,
    requires: { officeStatus: 'serving', minEvaluations: 1 },
    basis: 'inference',
    source: evaluationSource,
    historyNote: '史实：《唐六典》考功四善以“清慎明著”“公平可称”为官声标准。推断：请托、条子与案卷处理的具体情节为游戏虚构；本局只取“清慎拒斥或顺水人情”的两难，不写具体律条与处分。',
    title: '案卷里夹了一张条子',
    text: '一份争田的案卷送到案头，卷里夹着一张没有署名的条子，字是熟人的笔迹。来人没有进门，只在门外留了话，说这一户是旧识，望你“看着办”。案卷另一头，是等着量田的贫户。',
    options: [
      {
        id: 'refuse', title: '把条子退回，照律量田断案', days: 3,
        outcome: '你把条子原样退回，次日带人下田量了界。旧识没有再上门，县里却有人开始敬你三分。',
        effects: [effect('office', { merit: 2 }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: -2 }), effect('flag', { key: 'official-law-clear' }), effect('person', { id: 'powerful-house', value: { name: '递条子的旧识', role: '豪强', known: true, trust: 25, facts: { grudge: true } } })],
      },
      {
        id: 'favor', title: '顺水人情，把案卷先压一压', days: 2,
        outcome: '你把案卷挪到最底下。旧识托人送来一份“节礼”，贫户再来问时，只说还要等。',
        effects: [effect('resource', { key: 'money', delta: 3 }), effect('office', { merit: 1 }), effect('reputation', { delta: -4 }), effect('flag', { key: 'official-favor-granted' }), effect('person', { id: 'powerful-house', value: { name: '递条子的旧识', role: '豪强', known: true, trust: 65, facts: { helped: true } } })],
      },
      {
        id: 'recuse', title: '把条子附卷，请上官另派人问', days: 3,
        outcome: '你写了回避的呈文，把条子和案卷一并封好。案子慢了一些，卷宗里却留得清楚。',
        effects: [effect('office', { merit: 1 }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 1 }), effect('health', { delta: -1 }), effect('flag', { key: 'official-recused' })],
      },
    ],
  },
  {
    id: 'official-retire',
    stages: ['middle', 'elder'], priority: 60, weight: 4,
    cooldownDays: 720, maxPerLife: 2,
    requires: { officeStatus: 'serving', ageMin: 58 },
    basis: 'inference',
    source: retirementSource,
    historyNote: '史实：《唐会要》卷六七载致仕旧制“年七十以上应致仕”“六品以下由尚书省录奏”。本局把58岁作为可请致仕的游戏门槛，并允许留任，属推演与虚构，不称唐制；交印后的俸禄、待遇亦未细算。',
    title: '年老乞骸骨',
    text: '眼力不如从前，案上的小字要凑近才看得清。吏部没有催你，县里也还留着你的案席。你可以交印归乡，把剩下的日子还给屋前的路；也可以再留一任，等一个更合适的接任人。',
    options: [
      {
        id: 'retire', title: '上表乞骸骨，交印归乡', days: 5,
        outcome: '你把印信、案卷和仓簿一件件交清，向上官行了礼。出县门时，没有差役跟上来。',
        effects: [effect('office', { value: { status: 'retired' } }), effect('flag', { key: 'official-retired' }), effect('reputation', { delta: 2 }), effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('location', { value: 'home' })],
      },
      {
        id: 'stay', title: '留任署中，等一个接任的人', days: 3,
        outcome: '你把乞骸骨的表压在案底，仍旧每日坐堂。来人换了一茬，你还在原处。',
        effects: [effect('office', { merit: 1 }), effect('flag', { key: 'official-stayed-late' }), effect('health', { delta: -1 }), effect('schedule', { eventId: 'official-retire', inDays: 720, reason: '再请致仕' })],
      },
    ],
  },
]
