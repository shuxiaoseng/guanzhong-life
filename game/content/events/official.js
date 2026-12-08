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
const granarySource = {
  title: '《唐六典》卷二十·常平署',
  quote: '凡岁丰穰，谷贱，人有余，则籴之，岁饥馑，谷贵，人不足，则粜之。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷020',
}
const registerSource = {
  title: '《唐六典》卷三·户部',
  quote: '每一岁一造计帐，三年一造户籍……诸造籍起正月，毕三月。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003',
}
const passSource = {
  title: '《唐律疏议》卷八第83条',
  quote: '诸不应度关而给过所，若冒名请过所而度者，各徒一年。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八',
}
const caseSource = {
  title: '《唐律疏议》卷三十第484条',
  quote: '诸断罪皆须具引律、令、格、式正文，违者笞三十。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第三十',
}
const corveeSource = {
  title: '《唐会要》卷八十五·定户等第',
  quote: '每至定户之时，宜委县令与村乡对定，审于众议，察以资财……每有差科，先从高等。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷085',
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
  {
    id: 'official-granary',
    stages: ['young', 'middle', 'elder'],
    seasons: ['spring', 'winter'],
    priority: 38, weight: 6, cooldownDays: 150, maxPerLife: 3,
    requires: { officeStatus: 'serving' },
    basis: 'historical',
    source: granarySource,
    historyNote: '史实：《唐六典》卷二十载常平仓丰籴俭粜；《唐律疏议》卷十五第222条惩出纳官物给受有违。推断：先开仓、等批文或劝大户平粜的三难为本局推演。虚构：仓曹、里正与挤仓百姓的对白。',
    title: '常平仓前',
    text: '青黄不接，常平仓前挤满了人。仓曹捧着旧簿，说开仓要等州司批文；里正却跪在阶下，说再等几日就要断炊。你手里那支笔，落下去就是几百户的口粮。仓门外的喧声一阵高过一阵。仓曹低着头，不敢催你，也不肯退。',
    options: [
      { id: 'open', title: '先开仓平粜，自担擅发之责', days: 4, outcome: '你签了名，让人把仓门打开。粮一斗斗量出去，仓曹在旁边记数，手一直在抖。', effects: [effect('reputation', { delta: 3 }), effect('office', { merit: -1 }), effect('resource', { key: 'money', delta: -1 }), effect('flag', { key: 'official-granary-opened' })] },
      { id: 'petition', title: '申牒州司，等批文下来', days: 6, outcome: '你把灾情写成申状，连夜递往州司。批文回来时，仓前的人已经散了一半。', effects: [effect('office', { merit: 1 }), effect('reputation', { delta: -1 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'official-granary-waited' })] },
      { id: 'persuade', title: '劝大户平价出粜', days: 4, outcome: '你请来几家大户，把仓簿和乡里的情形摆给他们看。有人推脱，最后还是有人先开了自家仓。', effects: [effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('office', { merit: 1 }), effect('flag', { key: 'official-granary-persuaded' })] },
    ],
  },
  {
    id: 'official-register',
    stages: ['young', 'middle', 'elder'],
    seasons: ['winter', 'spring'],
    priority: 36, weight: 6, cooldownDays: 180, maxPerLife: 3,
    requires: { officeStatus: 'serving' },
    basis: 'historical',
    source: registerSource,
    historyNote: '史实：《唐六典》卷三载三年一造户籍、正月起三月毕；《唐会要》卷八十五载团貌定簿与定户等。推断：豪户隐丁、老弱虚挂与朱笔定等为本局推演。虚构：县庭排队与廊下打点的情节。',
    title: '造籍的朱笔',
    text: '三年造籍，正月里就要动手。团貌那天，各户排到县庭，有豪户把丁口藏在别籍，也有老弱仍挂在丁额上。书吏把旧簿推过来，等你的朱笔定户等。廊下有人低声打点，你只当没有听见。朱笔一落，一户人家一年的差科就定了。',
    options: [
      { id: 'strict', title: '严核隐丁漏籍，得罪大姓也不退', days: 8, outcome: '你把几户的别籍调来对勘，一笔笔勾出隐丁。县庭散时，有人朝你拱手，也有人沉着脸走。', effects: [effect('office', { merit: 2 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: -2 }), effect('flag', { key: 'official-register-strict' })] },
      { id: 'old', title: '循旧籍安稳过堂，少生枝节', days: 5, outcome: '你照着旧簿抄录，只在几处明显错漏上改了改。造籍如期报上去，乡里也没有起风波。', effects: [effect('office', { merit: 1 }), effect('reputation', { delta: -1 }), effect('flag', { key: 'official-register-old-book' })] },
      { id: 'purge', title: '清退老弱虚挂的丁额', days: 7, outcome: '你把年迈与病废的人逐一问过，从丁额上退了出来。几户人家少了差科，另外几户却要多摊。', effects: [effect('reputation', { delta: 2 }), effect('office', { merit: 1 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'official-register-purged' })] },
    ],
  },
  {
    id: 'official-pass',
    stages: ['young', 'middle'],
    priority: 34, weight: 6, cooldownDays: 150, maxPerLife: 3,
    requires: { officeStatus: 'serving' },
    basis: 'historical',
    source: passSource,
    historyNote: '史实：《唐律疏议》卷八第83条惩不应度关而给过所、冒名请过所。推断：关津核保人、卖人情或简省复验为本局推演。虚构：上官远亲、涂改籍贯与商旅催促的细节。',
    title: '过所',
    text: '关津送来一叠过所，商旅在门外等得发躁。保人画押有真有假，有一份连籍贯都对不上。同僚在旁边低声说，那人是某位上官的远亲，验得太细不好看。你把文牒翻过来，指腹压住那处涂改。门外忽然有人喊了一声，说再不放行就误了宿头。',
    options: [
      { id: 'strict', title: '严格核验保人，合式才给过所', days: 2, outcome: '你把对不上的那一份退回，让保人重新画押。商旅骂了几句，队伍却慢慢动了起来。', effects: [effect('office', { merit: 2 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'official-pass-strict' })] },
      { id: 'favor', title: '卖同僚人情，通融放行', days: 1, outcome: '你在那份文牒上盖了印。同僚拍了拍你的肩，商旅塞来一点钱，门外很快空了下去。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('office', { merit: 1 }), effect('reputation', { delta: -3 }), effect('flag', { key: 'official-pass-favor' })] },
      { id: 'fast', title: '简省复验，让商旅快些过关', days: 1, outcome: '你只看了印信便放行，队伍一时快了许多。傍晚复核时，有一份过所对不上人名。', effects: [effect('reputation', { delta: 1 }), effect('office', { merit: -1 }), effect('flag', { key: 'official-pass-fast' })] },
    ],
  },
  {
    id: 'official-case',
    stages: ['young', 'middle', 'elder'],
    priority: 37, weight: 6, cooldownDays: 150, maxPerLife: 4,
    requires: { officeStatus: 'serving' },
    basis: 'historical',
    source: caseSource,
    historyNote: '史实：《唐律疏议》卷二十九第477条限拷囚三度二百杖，卷三十第484条要求断罪具引律令格式。推断：细核慢结、严讯速结与保辜调停为本局推演。虚构：州司催办、囚徒跪堂与书吏递笔录。',
    title: '堂下',
    text: '县衙断狱，案上摆着人证和旧律。州司催得紧，堂下囚徒已经跪了半日。你可以细核人证、具引律令慢慢结案，也可以照旧例严讯，让口供早些画押。堂鼓响过一遍，书吏把笔录递到你手边。你看见囚徒的膝盖已经磨破，供词却还空着。',
    options: [
      { id: 'careful', title: '细核人证，依律具引，慢些结案', days: 8, outcome: '你把证词一条条对上，又把所引律条抄进判词。案子拖了几日，州司来了公文催问。', effects: [effect('office', { merit: 2 }), effect('reputation', { delta: 2 }), effect('health', { delta: -1 }), effect('flag', { key: 'official-case-careful' })] },
      { id: 'harsh', title: '迎合催办，严讯取供速结', days: 3, outcome: '你让人动了刑，供词当堂画押。案子赶在限内报上去，堂下那人的腿却站不直了。', effects: [effect('office', { merit: 2 }), effect('reputation', { delta: -3 }), effect('health', { delta: -1 }), effect('flag', { key: 'official-case-harsh' })] },
      { id: 'mediate', title: '准轻罪保辜调停，两家各退一步', days: 4, outcome: '你把两家人叫到堂下，按轻罪保辜立了文约。赔的钱不多，两家人出门时都没有再骂。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('office', { merit: -1 }), effect('flag', { key: 'official-case-mediation' })] },
    ],
  },
  {
    id: 'official-corvee',
    stages: ['young', 'middle', 'elder'],
    seasons: ['autumn', 'winter'],
    priority: 35, weight: 6, cooldownDays: 180, maxPerLife: 3,
    requires: { officeStatus: 'serving' },
    basis: 'historical',
    source: corveeSource,
    historyNote: '史实：《唐会要》卷八十五载定户等后每有差科先从高等。推断：按等第、折钱雇役或按亩均摊的取舍为本局推演。虚构：富室说情、里正持册与窗外探听的情节。',
    title: '差科',
    text: '县司差科下来，按户等摊派。按旧例先从高等，富室却托人来说情；按亩均摊最省事，下户又要多出力。里正拿着丁册，站在阶前等你发话。窗外有人探头，想听你这一句到底怎么定。丁册上的名字密密麻麻，每一行都是一户人家的口粮。',
    options: [
      { id: 'high-first', title: '按等第先差富室上户', days: 5, outcome: '你照着户等勾了名，几家大姓都在其中。说情的人当天就走了，乡里却有人暗暗叫好。', effects: [effect('office', { merit: 2 }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: -2 }), effect('flag', { key: 'official-corvee-high-first' })] },
      { id: 'hire', title: '折钱雇闲散人夫代役', days: 4, outcome: '你让各户折钱，再拿这笔钱雇人应役。差事办得快，账上却多了一笔要说明的开销。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('reputation', { delta: 1 }), effect('office', { merit: 1 }), effect('flag', { key: 'official-corvee-hired' })] },
      { id: 'per-mu', title: '按亩均摊，省事却伤下户', days: 4, outcome: '你按田亩勾了差，簿子当日就清。大户没有话说，几户少地的人家却来找里正诉苦。', effects: [effect('office', { merit: 1 }), effect('reputation', { delta: -2 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'official-corvee-per-mu' })] },
    ],
  },
]
