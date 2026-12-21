import { effect } from '../../effect.js'

const daliSource = {
  title: '《唐会要》卷五十八·尚书省诸司中',
  quote: '大历十四年七月十九日敕：流外出身，勿授刺史、县令、录事参军。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷058',
}
const shengongSource = {
  title: '《通典》卷十五·选举三',
  quote: '神功元年敕：流外出身，不得任京清要官。',
  url: 'https://zh.wikisource.org/zh-hans/通典/卷015',
}
const shoushiSource = {
  title: '《唐律疏议》卷十二·户婚第150条',
  quote: '诸脱户者，家长徒三年；无课役者，减二等。脱口及增减年状，以免课役者，一口徒一年。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十二',
}
const passSource = {
  title: '《唐律疏议》卷八·卫禁第83条',
  quote: '诸不应度关而给过所，若冒名请过所而度者，各徒一年。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八',
}
const granarySource = {
  title: '《唐律疏议》卷十五·厩库第226条',
  quote: '诸监临主守，以官物私自贷，若贷人及贷之者，无文记，以盗论；有文记，准盗论。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十五',
}
const judgmentSource = {
  title: '《唐律疏议》卷三十·断狱第484条',
  quote: '诸断罪皆须具引律、令、格、式正文，违者笞三十。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第三十',
}
const corveeSource = {
  title: '《唐六典》卷三·尚书户部',
  quote: '凡天下之户，量其资产，定为九等。每有差科，先从高等。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
}
const marketSource = {
  title: '《唐律疏议》卷二十六·杂律第419条',
  quote: '诸私作斛斗秤度不平，而在市执用者，笞五十；因有增减者，计所增减，准盗论。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六',
}
const selectionSource = {
  title: '《唐六典》卷二·尚书吏部',
  quote: '凡流外兵部、礼部举人，郎官得自主之，谓之小选。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷02',
}
const twoTaxSource = {
  title: '《旧唐书》卷一百一十八·杨炎传',
  quote: '户无主客，以见居为簿；人无丁中，以贫富为差。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷118',
}
const saltSource = {
  title: '《新唐书》卷五十四·食货志四',
  quote: '乾元元年，盐铁铸钱使第五琦初变盐法，就山海井灶近利之地置监院，游民业盐者为亭户，免杂徭。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷054',
}

const clerkTexts = {
  'clerk-shoushi-audit': [
    '秋后各乡把新造的手实一捆捆送到户曹，麻纸上还带着村里的尘土。你逐页核对丁口与田亩，发现东乡里正报上来的册子里少了三名成丁，墨迹旁边却夹着一张熟人求情的短笺。若照《户婚律》举发，里正必吃官司；若装作未见，来年州府抽核就要连累到你头上。',
    '灯油快熬干时，你翻到南乡那一叠手实。户主年纪写得含糊，分明是把刚满丁年的壮丁往小改了两岁，好避开今年冬天的差科。同曹的老书手拍拍你的肩，说乡里今年收成薄，睁一只眼也就过去了；可案头压着县令刚批的严核手实帖，笔尖悬在纸上迟迟落不下。',
    '造籍复核到了最后三日，里正亲自提着两匹粗绢来值房外探头，说本乡有两户逃荒未归，求你先按旧籍照抄，省得上面怪罪他催科不力。你翻开去年的底册，看见那两户的田早就荒了一半。据实销籍还是顺水推舟，这一笔下去，就是一乡人的轻重。',
  ],
  'clerk-pass-issuance': [
    '午后刚开值房门，一名急着赶往河西的商旅便递上请领过所的状子。依《卫禁律》，发过所要逐项核验保人、随行仆役与驮马毛色，少一道都不能盖印。那商旅却悄悄往你砚台下塞了一串润笔钱，求你免去传唤保人，今日就把公验签下来，好赶在闭城鼓前出关。',
    '县署廊下挤着几拨等领公验的行客，排在最前的胡商托相熟的牙人递话，说货车已经在西门外停了两天，多耽搁一日就要赔掉一笔栈钱。他把保人名状与牲畜文券一并递进来，只是保人印记有些模糊。严核保人要拖到明日，通融放行却冒着违律给过所的险。',
    '秋风起时，走关津的商旅比平日多了一倍。你正逐条誊写过所上的岁数、籍贯与随身器物，门外一名老熟客低声说，他新买的两头骡子还没补齐市券，求你先在公验上添两笔，回头再补。桌上的朱印就在手边，按律扣押还是卖个人情，都由你一句话定夺。',
  ],
  'clerk-granary-check': [
    '仓曹盘点常平仓陈粟，掀开草席一量，账面上的数目竟比实存少了三十多斛。看仓的老卒跪在檐下发抖，说是连阴雨生了虫，又遭鼠耗。按《厩库律》，监守短少官粮轻则赔补，重则论罪。陈典吏低声问你，是据实呈报县令，还是暗中在秋粮入仓时加收耗米补齐。',
    '霜降前后，义仓开仓晾晒陈谷，你拿着算筹逐廒复核，发现东廒的粮袋比去年册上薄了一截。老仓吏递来一碗热茶，暗示前任县令离任时借支过几车粟米未还，如今翻出来谁也不好看。案上的仓簿摊开着，据实上呈、自行垫补，还是顺着旧例糊涂勾销，你得拿定主意。',
    '官仓门前排起验粮的车队，你一边核对租纲名册，一边抽查斗斛。偏偏头两车陈粟掺了半成秕糠，押运的里正满头大汗地塞来几吊铜钱，求你高抬贵手放进仓去。你摸了摸谷粒，知道收下这批潮粮，来年开春必生霉烂，届时追责，第一个问罪的就是签押的书手。',
  ],
}

const rotateClerk = (state, id) => {
  const list = clerkTexts[id]
  return list[(state.eventState?.counts?.[id] ?? 1) % list.length]
}

export const clerkEvents = [
  {
    id: 'clerk-shengong-limit-697',
    tier: 'node',
    basis: 'historical',
    source: shengongSource,
    historyNote: '史实：神功元年（697）敕令流外出身不得任京清要官，见《通典》卷十五。推断：老吏赴考迁转受阻、转求散阶或留守州县为游戏推演。虚构：吏部令史宣敕与同僚叹息。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 46,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { yearMin: 697, ageMin: 26 },
    title: '神功敕下，清要门闭',
    text: '州里送来吏部新钞的格敕，白纸黑字写着神功元年旧制：凡流外出身者，纵使考课优等，亦不得任京中清要官。曹司里几位熬了半辈子的老书手围在灯下看了半晌，没人出声。你原本还指望攒足考课去京师搏个清望差遣，如今那扇门当面合上，只能另想出路。',
    options: [
      {
        id: 'accept-rank', title: '安心积考酬勋，图个州县佐官', days: 15,
        outcome: '你把敕文抄进自己的律例册里，不再妄想京中清要，转而踏实攒州县考课。陈典吏叹说，认清规矩反倒少吃苦头。',
        effects: [
          effect('office', { evaluations: 1, merit: 1 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'clerk-shengong-seen' }),
        ],
      },
      {
        id: 'study-harder', title: '公余苦读经史，另寻科举破局', days: 20,
        outcome: '你不甘一辈子被压在流外格子里，散值后点起孤灯重温经书。眼眶熬得通红，字句却一日比一日熟。',
        effects: [
          effect('stat', { key: 'learning', delta: 5 }),
          effect('health', { delta: -2 }),
          effect('flag', { key: 'clerk-shengong-seen' }),
          effect('flag', { key: 'clerk-sought-exam' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-dali-ban-779',
    tier: 'node',
    basis: 'historical',
    source: daliSource,
    historyNote: '史实：大历十四年（779）七月十九日敕明禁流外出身授刺史、县令、录事参军，见《唐会要》卷五十八。推断：胥吏面对仕途天花板时在守佐官、转幕府与谋家计间取舍为游戏推演。虚构：曹司议论。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 48,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { yearMin: 779, ageMin: 28 },
    title: '大历敕令，止步佐官',
    text: '县署照壁新贴出尚书省转下的大历十四年敕文：自今以后，流外出身不得授刺史、县令与录事参军。一纸敕令落下，意味着无论你把一县钱粮刑名摸得多熟，此生最多也只能做到县尉、主簿或仓库监当。同曹几个年轻书手摔了笔，你站在壁前，把那行字看了三遍。',
    options: [
      {
        id: 'guard-deputy', title: '安守佐官实务，把本县簿书掌稳', days: 15,
        outcome: '你收起心头那口郁气，照旧把全县手实与差科理得丝毫不乱。县令见你沉得住气，岁终考课替你写了一句干练老成。',
        effects: [
          effect('office', { evaluations: 1, merit: 2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'clerk-dali-ban-seen' }),
        ],
      },
      {
        id: 'seek-mufu', title: '留心节镇幕府辟署，另谋实权去处', days: 20,
        outcome: '你托往来公干的驿吏替你递了履历到州镇幕府。那边不拘流内流外，只问会不会理军粮与钱账，倒给你留了一线新路。',
        effects: [
          effect('stat', { key: 'ties', delta: 4 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('resource', { key: 'money', delta: -1 }),
          effect('flag', { key: 'clerk-dali-ban-seen' }),
          effect('flag', { key: 'clerk-mufu-contact' }),
        ],
      },
      {
        id: 'focus-family', title: '淡了仕进念头，专心积钱供子侄读书', days: 15,
        outcome: '你对陈典吏说，自己这辈子注定跨不过这道坎，不如省下打点铨选的钱，留给家里后辈去走科举正途。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'clerk-dali-ban-seen' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-small-selection',
    tier: 'node',
    basis: 'historical',
    source: selectionSource,
    historyNote: '史实：唐代流外人员积考满限后赴吏部、兵部小选，试书、算、时务，见《唐六典》卷二。推断：应试前温习书算时务或借钱打点京中令史为游戏推演。虚构：同曹筹备对白。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 44,
    weight: 6, cooldownDays: 720, maxPerLife: 2,
    requires: { ageMin: 24, ageMax: 52 },
    title: '筹备流外铨，书算与门路',
    text: '你的考课簿又添了新印，离赴京参加流外铨小选的日子越来越近。小选要试楷书、筹算与时务判词，本是你日日经手的活；可同曹老吏私下提醒，京城吏部令史门槛高，若不先备一笔打点钱，卷子再干净也容易被压到明年。灯下摆着旧判词和钱袋，你得选一条路。',
    options: [
      {
        id: 'merit-prep', title: '闭门苦练书算判词，凭真本事应选', days: 20,
        outcome: '你连着半月散值后重演筹算、默写格敕，把往年小选的判题逐道做熟。字迹工稳，心里也踏实了几分。',
        effects: [
          effect('stat', { key: 'learning', delta: 4 }),
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('office', { evaluations: 1, merit: 1 }),
          effect('flag', { key: 'clerk-small-selection-prep' }),
        ],
      },
      {
        id: 'bribe-clerk', title: '凑钱托人打点京中令史，先探消息', requires: { minResource: { money: 4 } }, days: 15,
        outcome: '你托押纲进京的熟人送去一笔茶礼，换回几条今年小选出题的风声。钱袋薄了一截，心里却少了些没底。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('office', { evaluations: 1 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'clerk-small-selection-bribed' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-child-brush',
    basis: 'inference',
    source: selectionSource,
    historyNote: '史实：流外铨考校书、算、时务，见《唐六典》卷二。推断：书吏之家幼年习楷字、布算筹与帮父亲抄写旧簿为游戏推演。虚构：父子灯下课业情节。',
    stages: ['child', 'youth'], roles: ['clerk'], priority: 30,
    weight: 7, cooldownDays: 240, maxPerLife: 3,
    title: '灯下临帖与布算筹',
    text: '晚饭刚撤，父亲就把旧麻纸铺在案上，让你先写两百个楷字，再用竹筹算清一页去年的户税旧账。墨磨得手腕发酸，窗外同坊的孩子却在巷口呼朋引伴。母亲端来一碗热水，说字写好了将来不愁饭碗，可也别把眼睛熬坏了。',
    options: [
      {
        id: 'practice-brush', title: '一笔一划临完楷帖，再复核一遍算筹', days: 5,
        outcome: '你耐着性子把楷字写齐，又把竹筹重新排了一遍，果然查出一处抄漏。父亲看着纸面，难得露出一点笑意。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'craft', delta: 2 }),
          effect('stat', { key: 'intellect', delta: 1 }),
        ],
      },
      {
        id: 'listen-cases', title: '缠着父亲讲两桩县署旧案，学记律条', days: 4,
        outcome: '父亲放下笔，给你讲了一桩田界旧案的断法。你听得入神，顺手把几句律文抄在了纸边。',
        effects: [
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
    ],
  },
  {
    id: 'clerk-shoushi-audit',
    basis: 'historical',
    source: shoushiSource,
    historyNote: '史实：《唐律疏议》户婚第150、151条规定脱户漏口及增减年状以免课役者依律科徒。推断：户曹书手核查手实时在举发里正、暗予宽容与索礼放行间抉择为游戏推演。虚构：里正送绢情节。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 34,
    weight: 8, cooldownDays: 120, maxPerLife: 5,
    title: '户曹核查乡里手实',
    text: state => rotateClerk(state, 'clerk-shoushi-audit'),
    options: [
      {
        id: 'strict-audit', title: '按律驳回重造，据实补登丁口', days: 12,
        outcome: '你提笔在手实上朱批驳回，勒令里正三日内重报。里正满脸陪笑退出值房，县令巡查时倒夸你账目清楚。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('office', { evaluations: 1, merit: 1 }),
          effect('flag', { key: 'clerk-audit-strict' }),
        ],
      },
      {
        id: 'lenient-note', title: '念乡里荒薄，只令补正不予举发', days: 10,
        outcome: '你把里正叫到案前训了几句，只让他当场改清年岁，没往县令案上报参。里正连连作揖，乡里也少了一场牢狱风波。',
        effects: [
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'clerk-audit-lenient' }),
        ],
      },
      {
        id: 'take-gift', title: '收下润笔礼，照旧籍盖印放过', days: 8,
        outcome: '你把粗绢收进柜底，提笔照旧籍盖了印。钱物落袋，同曹却有人在背后意味深长地咳嗽了一声。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: -4 }),
          effect('flag', { key: 'clerk-corrupt' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-pass-issuance',
    basis: 'historical',
    source: passSource,
    historyNote: '史实：唐代度关须验过所公验，不应给而给者徒一年，见《唐律疏议》卫禁第83条及648年米巡职公验。推断：书手签发过所时遇商旅塞钱求加急免核为游戏推演。虚构：商旅与牙人对白。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 32,
    weight: 8, cooldownDays: 120, maxPerLife: 5,
    title: '值房签发过所公验',
    text: state => rotateClerk(state, 'clerk-pass-issuance'),
    options: [
      {
        id: 'verify-all', title: '严验保人与牲畜文券，不徇私情', days: 10,
        outcome: '你把润笔钱推回去，坚持叫齐保人、核对马匹毛色齿岁后才落印。商旅虽耽搁了半日，拿到公验时却服气地拱了拱手。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'intellect', delta: 1 }),
          effect('office', { merit: 1 }),
        ],
      },
      {
        id: 'expedite-fair', title: '加紧替他查验完备，不收额外钱物', days: 12,
        outcome: '你少歇了一顿午饭，帮他当堂核完保人与市券，赶在闭城鼓前把过所签好。商旅千恩万谢，往后每过本县都来打招呼。',
        effects: [
          effect('health', { delta: -1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'take-fee', title: '收下润笔钱，省去传唤保人速发', days: 6,
        outcome: '你把钱串拢进袖口，照着旧样迅速落了朱印。商旅欢天喜地出城，你却忍不住多看了几眼桌上的《卫禁律》。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: -3 }),
          effect('flag', { key: 'clerk-corrupt' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-granary-check',
    basis: 'historical',
    source: granarySource,
    historyNote: '史实：天宝八载西州仓曹案卷详载官仓收支稽核，《唐律疏议》厩库第226条严禁监守亏挪官物。推断：盘点常平义仓鼠耗与潮粮的处理方式为游戏推演。虚构：老仓卒与押运里正对白。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 33,
    weight: 8, cooldownDays: 120, maxPerLife: 5,
    title: '仓曹盘点常平陈粟',
    text: state => rotateClerk(state, 'clerk-granary-check'),
    options: [
      {
        id: 'report-loss', title: '据实具状上报，请按律核销或追赔', days: 14,
        outcome: '你把实存斛数与潮损情形一五一十写进呈文，交到县令案头。仓吏怨你太死板，日后州府抽查时你却一身清白。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('office', { evaluations: 1, merit: 1 }),
        ],
      },
      {
        id: 'rework-grain', title: '带人翻晒挑拣，设法补平账面差额', days: 18,
        outcome: '你督着仓卒连着几日摊晒翻筛，又按旧例补清损耗文书，总算把账面和实存对拢。累得腰酸背痛，同曹却都念你的情。',
        effects: [
          effect('health', { delta: -2 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
        ],
      },
      {
        id: 'shift-burden', title: '默许加收耗米，把亏额摊到乡户身上', days: 10,
        outcome: '你没有点破，任仓吏在秋粮入仓时多刮两升耗米填平了窟窿。账面好看了，乡下交粮的农户背后骂了一整冬。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('reputation', { delta: -4 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'clerk-corrupt' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-lawsuit-draft',
    basis: 'historical',
    source: judgmentSource,
    historyNote: '史实：《唐律疏议》断狱第484条规定断罪皆须具引律令格式正文，违者笞三十。推断：熟谙律令的书手替初任进士县令拟判词、纠偏轻重为游戏推演。虚构：县令议案对白。',
    stages: ['young', 'middle', 'elder'], roles: ['clerk'], priority: 31,
    weight: 7, cooldownDays: 150, maxPerLife: 4,
    title: '替新任县令拟判词',
    text: '新来的进士县令诗赋极佳，却不熟《唐律》条文。一桩乡里斗殴案审完，他嫌案犯顶嘴，欲直接重杖六十。你翻出律文一看，按伤情本只该笞四十，且《断狱律》明言断罪须具引律令正文。堂上案犯正磕头求饶，县令把笔递给你，让你照他的意思拟判。',
    options: [
      {
        id: 'cite-law', title: '婉言具引律令正文，劝县令依律减判', days: 10,
        outcome: '你翻开《唐律》指给县令看，细说州府复核若查出违律引条反损考课。县令沉吟片刻，改判笞四十，退堂后对你多了几分敬重。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('office', { merit: 1 }),
        ],
      },
      {
        id: 'obey-magistrate', title: '顺着县令心意落笔，不扫上官颜面', days: 8,
        outcome: '你按县令的话拟好判词盖印。县令夸你听话顺手，案犯被拖下去重责时，堂外乡邻看你的眼神却冷了下来。',
        effects: [
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: -3 }),
          effect('resource', { key: 'money', delta: 2 }),
        ],
      },
    ],
  },
  {
    id: 'clerk-corvee-roster',
    basis: 'historical',
    source: corveeSource,
    historyNote: '史实：唐代按资产定九等户，差科先从高等，见《唐六典》卷三。推断：书手排定冬月修渠驿站差科簿时遇富户托人买免为游戏推演。虚构：说客登门与轮排细节。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 30,
    weight: 7, cooldownDays: 150, maxPerLife: 4,
    title: '排定冬月修渠差科簿',
    text: '入冬后县里要修筑郑白渠支渠，户曹须按户等排定差科名册。册子刚起草，城西两户三等富户便托熟人送来帖子，愿出钱买免，让你把名额移到下户头上。可按旧制差科先从高等，若强压贫户出冬役，村里不知又有几户要挨冻断炊。',
    options: [
      {
        id: 'fair-roster', title: '按户等公道轮排，拒收富户买免钱', days: 12,
        outcome: '你照着户等簿逐户排定，富户出钱雇人代役悉听尊便，绝不移名给下户。城西那两家背后骂你不通人情，下乡民户却松了口气。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('office', { merit: 1 }),
        ],
      },
      {
        id: 'shift-name', title: '收下富户帖子，暗中把名额挪给下户', days: 10,
        outcome: '你收了那笔茶礼，在差科簿上悄悄换了两个名字。富户派人送来一坛好酒，冬月里渠边冻病了两个贫农，消息传进了你的耳朵。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('reputation', { delta: -5 }),
          effect('flag', { key: 'clerk-corrupt' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-market-scale',
    basis: 'historical',
    source: marketSource,
    historyNote: '史实：《唐律疏议》杂律第419条规定私作斛斗秤度不平而在市执用者笞五十，增减准盗论。推断：书手随市丞查验官印斗秤与旬估物价为游戏推演。虚构：豪商分润提议。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 29,
    weight: 6, cooldownDays: 180, maxPerLife: 4,
    title: '随市丞查验斗秤官印',
    text: '月底你随市丞巡查坊市，核验各铺户的斗秤官印并造旬估物价簿。走到南街一间大粮铺，你一眼看出他家量粟的木斗底板垫厚了半分，官印也是模糊旧戳。掌柜连忙把你拉到柜后，塞来两吊铜钱，说旬估簿上若肯把粟价报高两文，往后每月都有你的分润。',
    options: [
      {
        id: 'seize-measure', title: '当场没收私斗，据实造报旬估', days: 10,
        outcome: '你当着街坊的面劈开夹层木斗，照市价如实写清旬估簿。买粮的百姓拍手称快，粮铺掌柜咬着牙把你记进了心里。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('office', { merit: 1 }),
        ],
      },
      {
        id: 'warn-only', title: '令其当场换回官印正斗，免予上报', days: 8,
        outcome: '你退回铜钱，只逼掌柜当场砸了私斗、换上官印正斗，未再追究。铺户保住门面，也没敢再在斗秤上动手脚。',
        effects: [
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
      {
        id: 'take-cut', title: '默许旧斗过关，收下掌柜月例', days: 8,
        outcome: '你合上旬估簿没多问，袖着那两吊钱出了铺门。从此南街粮价总比别处贵上两文，街坊议论市署早被收买。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: -4 }),
          effect('flag', { key: 'clerk-corrupt' }),
        ],
      },
    ],
  },
  {
    id: 'clerk-two-tax-ledger',
    basis: 'historical',
    source: twoTaxSource,
    historyNote: '史实：建中元年（780）行两税法，户无主客以见居为簿，人无丁中以贫富为差，见《旧唐书·杨炎传》。推断：书手在两税新法下实地丈量隐产或按旧籍折算为游戏推演。虚构：商铺田庄隐产对白。',
    stages: ['young', 'middle', 'elder'], roles: ['clerk'], priority: 34,
    weight: 7, cooldownDays: 180, maxPerLife: 4,
    requires: { yearMin: 780 },
    title: '两税新簿，核产定户',
    text: '朝廷改行两税法后，不再单凭丁口算租庸，而是按现居资产重定户等。这回造两税青册，城中几家新开的绢铺与郊外田庄把资产拆寄在亲戚名下，账面薄得像下户。若带人实地丈量核产，要顶着满城怨气跑上半月；若按旧籍折算敷衍了事，轻松省力却苦了老实民户。',
    options: [
      {
        id: 'measure-assets', title: '带算筹实地丈量，把隐产逐一查明', days: 18,
        outcome: '你顶着日头跑遍田庄与铺面，把拆寄的田契和货栈一一对回本主名下。脚底磨出水泡，两税新册却造得最公道。',
        effects: [
          effect('health', { delta: -2 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('office', { evaluations: 1, merit: 1 }),
        ],
      },
      {
        id: 'use-old-roll', title: '按旧籍略加折算，早些交差了事', days: 10,
        outcome: '你照着旧户籍粗粗折算了一遍便封卷呈上。大户暗中松了口气，几个小户却在县门外哭诉税钱比往年重了一倍。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'ties', delta: 1 }),
        ],
      },
    ],
  },
  {
    id: 'clerk-salt-smuggle-case',
    basis: 'historical',
    source: saltSource,
    historyNote: '史实：乾元元年（758）第五琦始行盐法专卖，后刘晏整顿盐铁巡院，私盐罪重，见《新唐书·食货志》。推断：盐铁巡院移送私盐案犯至县、书手认出旧识贫农为游戏推演。虚构：案犯求情情节。',
    stages: ['young', 'middle'], roles: ['clerk'], priority: 32,
    weight: 6, cooldownDays: 200, maxPerLife: 3,
    requires: { yearMin: 758 },
    title: '巡院移送的私盐案犯',
    text: '盐铁巡院的公人押来一名贩私盐的案犯移交县署录供。你抬头一看，竟是早年常替你家挑柴的老邻贫农，衣衫破烂，怀里只搜出几斤粗盐。自乾元变盐法以来，贩私盐论罪极重；巡院的人在门外盯着，若照重法拟供，他一家老小便活不成，若替他开脱，又怕巡院反咬你包庇。',
    options: [
      {
        id: 'soften-record', title: '在供词中写明荒年自食少量，力求从轻', days: 12,
        outcome: '你在供词里详记他家遭旱断炊、所携粗盐不足定额，引悯恤旧例请县令从轻杖责放归。巡院公人哼了一声，到底没再深究。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('office', { merit: -1 }),
        ],
      },
      {
        id: 'strict-salt-law', title: '按盐铁专卖重法录供，不敢徇私', days: 10,
        outcome: '你硬起心肠照巡院移文一字不差地录完供词。案犯被押走时回头望了你一眼，那眼神让你几夜都没合拢眼皮。',
        effects: [
          effect('office', { merit: 2 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -3 }),
        ],
      },
    ],
  },
]
