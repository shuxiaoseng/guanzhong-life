import { effect } from '../../effect.js'

const selectionSource = {
  title: '《唐六典》卷二·尚书吏部',
  quote: '凡三铨注拟讫，皆当铨团甲以过左、右丞相。若中铨、东铨，则亦先过尚书讫，乃上门下省。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002',
}
const memorialSource = {
  title: '《唐会要》卷二十五·百官奏事',
  quote: '诸司欲奏大事。并向前三日。录所奏状一本。先进。令长官亲押。判官对仗面奏。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷025',
}
const gatheringSource = {
  title: '《唐会要》卷二十九·节日',
  quote: '贞元四年九月。重阳节。赐宰臣百僚宴于曲江亭。帝赋诗锡之。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷029',
}
const patronSource = {
  title: '《唐会要》卷七十四·选举上',
  quote: '古之选用。取其声称。或遥闻辟召。或一见任之。是以士修素行。而流品不杂。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷074',
}
const stipendSource = {
  title: '《唐六典》卷三·户部',
  quote: '凡诸州及都护府官人职分田：二品一十二顷，三品、四品以二顷为差，五品至八品以一顷为差，九品二顷五十亩。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003',
}
const factionSource = {
  title: '《唐会要》卷七十四·选举上',
  quote: '天宝元年冬选。六十四人判入等。时御史中丞张倚男奭判入高等。有下第者尝为蓟令。以其事白于安禄山。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷074',
}

const gentryTexts = {
  'gentry-literary-gathering': [
    '长安城东的文会送来帖子。座中有新科的进士，也有等着铨选的选人，酒过三巡，有人请你即席赋一首，也有人把话题引到今年的朝局。去，能结清议；不去，能避开是非。',
    '秋日文会设在曲江亭边。主人是父亲旧日的同僚，席上摆着新酿和几卷诗稿。有人夸你的字，也有人问你近来在哪个衙门行走。诗酒之间，每一句话都可能被记住。',
    '同僚邀你去城南别业赴文会。席间有人谈经义，有人论吏事，还有人低声说起某位上官的进退。你若不开口，只像个陪坐的；若开口，又不知哪一句会传出去。',
  ],
  'gentry-court-memorial': [
    '案上堆着三份该发的公牍：一份是州县报来的灾情，一份是同僚请你联署的奏状，还有一份是上官催着画押的差科文书。每一份都要你落笔，笔一落，就有人记得。',
    '夜里值房还亮着灯。你起草的奏状改到第三遍，书吏在旁边等着誊清。门外有人递进一张条子，说某位上官想看看底稿。公事与私意，只隔一层纸。',
    '御史台转来一份案卷，要你在限内拟出处理意见。卷中牵着一个旧识的名字，同僚劝你含糊一笔，书吏却把律条摊在旁边。你怎么批，明日都会传出去。',
  ],
  'gentry-selection-review': [
    '冬集到了，吏部把选人的名册和判文送到案前。身、言、书、判四事都要看，判文写得稳不稳，往往比一句好话更要紧。名册里有人托了关系，也有人确实有才。',
    '铨选的日子定在来月。你翻着选人的簿子，先看他们的出身和考课，再看判文。有人递来一封旧交的荐书，字很客气，意思却不含糊。',
    '吏部的堂上摆着三铨的文书，左右丞的批语还没下来。你手里的这一卷，判文工整，出身却低；另一卷出身好，判文却空。放谁在前，都要写进注拟的簿子。',
  ],
  'gentry-patron-visit': [
    '父亲的旧座主如今在御史台，你按礼备了书和一点土物去拜谒。门房先问名帖，再问是谁荐来的。座主肯见你，话里却先问近日的朝局。',
    '你带着自己的判文去谒见一位老前辈。他翻了两页，先问你读过什么经，再问你怎样看一桩旧案。清议不在纸上，往往就在这几句问答里。',
    '座主生日，旧门下都去贺。席上有人谈起某位新贵，有人替自己的子弟求荐。你坐在末席，既不能太近，也不能太远。',
  ],
  'gentry-estate-stipend': [
    '职田的租子和禄米一起送到宅里。管事的说今年雨水不匀，职田少收了两成，门户交际的用度却一样没少。米、钱、人情，三本账要一起算。',
    '年末盘账，禄米入仓，职田的佃户却来求减租。宅里的开销、同僚的婚丧、年节往来的礼单都压在案上。',
    '上官调任，同僚凑份子送行；族中又有人来借粮。禄米和职田的租子就那么多，先顾门户还是先顾族里，管事的等你发话。',
  ],
  'gentry-faction-rumor': [
    '衙门里传开一句话，说某位上官要外放，连名单都拟好了。同僚来问你听没听说，也有人托你递一句话。你若是传，明天就会传到当事人耳里；若是不传，又有人说你不合群。',
    '有人在值房里低声议论朝局，点到你的座主，也点到你的名字。来人想请你联名上一道密状，说事成之后自有好处。',
    '旧交夜里来访，说某位权要正查一份旧账，账上有你父亲的名字。他劝你早做打算，又提到一个可以替你说话的人。',
  ],
}

const rotateGentry = (state, id) => {
  const list = gentryTexts[id]
  return list[(state.eventState?.counts?.[id] ?? 1) % list.length]
}

const base = {
  roles: ['gentry'],
  stages: ['young', 'middle', 'elder'],
}

export const gentryEvents = [
  {
    ...base,
    id: 'gentry-literary-gathering',
    basis: 'inference',
    source: gatheringSource,
    historyNote: '史实：《唐会要》卷二十九载贞元四年重阳赐宰臣百僚宴于曲江亭、帝赋诗，百官宴集赋诗有制度背景。推断：官宦子弟赴文会、即席赋诗与借诗酒结清议为游戏推演。虚构：文会主人、同僚与具体诗稿对白。',
    priority: 34,
    weight: 8,
    cooldownDays: 90,
    maxPerLife: 5,
    title: '文会的帖子送到门下',
    text: state => rotateGentry(state, 'gentry-literary-gathering'),
    options: [
      {
        id: 'poem', title: '即席赋一首，把名字留在席上', days: 4,
        outcome: '你把诗写完，席上安静了一瞬，随后有人先叫了一声好。散席时，两个人过来互通了姓名。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('resource', { key: 'money', delta: -1 }),
          effect('flag', { key: 'gentry-gathering-poem' }),
        ],
      },
      {
        id: 'listen', title: '多听少说，把席上的人认全', days: 3,
        outcome: '你坐在末席，把谁与谁同坐、谁避着谁说话都记在心里。回去的路上，同僚说你今天很稳。',
        effects: [
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'gentry-gathering-listened' }),
        ],
      },
      {
        id: 'decline', title: '推说案上有事，不去赴会', days: 2,
        outcome: '你写了张便条辞了。夜里书房很静，案上的旧卷翻到一半，比席上的酒更让人坐得住。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('health', { delta: 1 }),
          effect('reputation', { delta: -1 }),
          effect('flag', { key: 'gentry-gathering-declined' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-court-memorial',
    basis: 'historical',
    source: memorialSource,
    historyNote: '史实：《唐会要》卷二十五载诸司奏大事须前三日录奏状进呈、长官亲押、判官对仗面奏。推断：官宦在值房草拟奏状、处理公牍与同僚请托的具体两难为游戏推演。虚构：书吏、上官与旧识条子的对白。',
    priority: 33,
    weight: 8,
    cooldownDays: 75,
    maxPerLife: 4,
    title: '值房的灯还亮着',
    text: state => rotateGentry(state, 'gentry-court-memorial'),
    options: [
      {
        id: 'upright', title: '照律令与实情落笔，不替谁遮', days: 4,
        outcome: '你把该写的都写了，该驳的也驳了。公牍发出去时，书吏低声说，这一笔往后会有人记得。',
        effects: [
          effect('office', { merit: 2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'gentry-memorial-upright' }),
        ],
      },
      {
        id: 'prudent', title: '先把底稿压一夜，再请上官定夺', days: 3,
        outcome: '你把底稿收进匣里，第二天先请上官看了。公事慢了一步，卷宗里却留得周全。',
        effects: [
          effect('office', { merit: 1 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-memorial-prudent' }),
        ],
      },
      {
        id: 'favor', title: '给旧识留一线，把话写得含糊些', days: 3,
        outcome: '你把那一句改了，卷宗上看不出偏向。旧识后来托人送来一份礼，书吏什么也没有问。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('office', { merit: 1 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-memorial-favor' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-selection-review',
    basis: 'historical',
    source: selectionSource,
    historyNote: '史实：《唐六典》卷二载吏部三铨注拟、过左右丞相与门下省审核，选人以身言书判为择官之目。推断：冬集铨选中看判文、看出身与应对请托的具体情形为游戏推演。虚构：选人名册、旧交荐书与左右丞批语的情节。',
    priority: 32,
    weight: 7,
    cooldownDays: 120,
    maxPerLife: 3,
    title: '冬集的名册摆在案上',
    text: state => rotateGentry(state, 'gentry-selection-review'),
    text: state => rotateGentry(state, 'gentry-selection-review'),
    options: [
      {
        id: 'by-merit', title: '只看判文与考课，按次序注拟', days: 6,
        outcome: '你把判文工整、考课无过的选人排在前面。落选的人没有来闹，递荐书的那位却不再上门。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('office', { merit: 2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'gentry-selection-merit' }),
        ],
      },
      {
        id: 'recommendation', title: '给递了荐书的人留一个位置', days: 5,
        outcome: '你把那卷判文平常的选人往前挪了一格。荐书的人称你念旧，另一个名字却被压到了后面。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'gentry-selection-recommendation' }),
        ],
      },
      {
        id: 'ask-superior', title: '把两卷一并呈上，请上官定夺', days: 5,
        outcome: '你把两卷判文和各自的考课都呈了上去。上官看了很久，最后只说了句再核。',
        effects: [
          effect('office', { merit: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('health', { delta: -1 }),
          effect('flag', { key: 'gentry-selection-escalated' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-patron-visit',
    basis: 'inference',
    source: patronSource,
    historyNote: '史实：《唐会要》卷七十四载选人取声称、乡邑之誉与旧日荐召，座主与清议在选官中有实际分量。推断：备礼拜谒父执座主、呈判文与席间求荐为游戏推演。虚构：门房问帖、座主考问与末席观礼的对白。',
    priority: 31,
    weight: 6,
    cooldownDays: 120,
    maxPerLife: 3,
    title: '备了书礼去拜座主',
    text: state => rotateGentry(state, 'gentry-patron-visit'),
    text: state => rotateGentry(state, 'gentry-patron-visit'),
    options: [
      {
        id: 'humble', title: '执弟子礼，先听座主问话', days: 5,
        outcome: '你把书礼放在门外，进门先行了礼。座主问了几句家常，才慢慢说到朝局；你答得不多，却都答在点上。',
        effects: [
          effect('stat', { key: 'ties', delta: 3 }),
          effect('study', { value: { teacherTrust: 3 } }),
          effect('person', { id: 'patron', value: { name: '座主', role: 'patron', trust: 58, known: true } }),
          effect('flag', { key: 'gentry-patron-humble' }),
        ],
      },
      {
        id: 'present', title: '把自己的判文呈上，请前辈指点', days: 6,
        outcome: '座主翻了两页，指出一处用典和一处断语。你回去改到半夜，第二天再看，果然比原先稳。',
        effects: [
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('resource', { key: 'money', delta: -2 }),
          effect('flag', { key: 'gentry-patron-presented' }),
        ],
      },
      {
        id: 'avoid', title: '只递名帖，不在此刻求什么', days: 3,
        outcome: '你把名帖留下，没有多坐。门房送你出门时说，座主近来少见客；你点了点头，没有再问。',
        effects: [
          effect('stat', { key: 'ties', delta: -1 }),
          effect('reputation', { delta: -1 }),
          effect('health', { delta: 1 }),
          effect('flag', { key: 'gentry-patron-avoided' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-estate-stipend',
    basis: 'historical',
    source: stipendSource,
    historyNote: '史实：《唐六典》卷三户部载诸州及都护府官人职分田，九品二顷五十亩，官俸与职田有制度依据。推断：禄米职田收入、门户交际与族中借粮的具体分配为游戏推演。虚构：管事报账、同僚婚丧与族人来借粮的对白。',
    priority: 30,
    weight: 6,
    cooldownDays: 180,
    maxPerLife: 3,
    title: '禄米与职田的租子一起到了',
    text: state => rotateGentry(state, 'gentry-estate-stipend'),
    text: state => rotateGentry(state, 'gentry-estate-stipend'),
    options: [
      {
        id: 'store', title: '先入仓入库，把门户的用度留足', days: 15,
        outcome: '你让管事把禄米入仓、租钱入库，门户的礼单另立一本。族中来借粮的人得了准话，却没有当场拿到。',
        effects: [
          effect('resource', { key: 'food', delta: 3 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('flag', { key: 'gentry-stipend-stored' }),
        ],
      },
      {
        id: 'share', title: '先分族中与旧交，门户往后排', days: 20,
        outcome: '你让管事给族中几户和两位旧交各送一份。宅里的用度紧了些，门口来道谢的人却多了。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 3 }),
          effect('flag', { key: 'gentry-stipend-shared' }),
        ],
      },
      {
        id: 'curb', title: '裁掉几份应酬，先把自家账做平', days: 10,
        outcome: '你把几份可去可不去的礼单划掉，账上立刻松了一截。有人背后说你门户看得重，你只当没听见。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: -1 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-stipend-curbed' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-faction-rumor',
    basis: 'inference',
    source: factionSource,
    historyNote: '史实：《唐会要》卷七十四载天宝元年冬选请托、覆试与考官贬官之事，铨选中的请托流言有实例。推断：官宦在值房听到朝局流言、被邀联名或替人递话的两难为游戏推演。虚构：同僚夜访、旧交递话与权要查账的具体对白。',
    priority: 29,
    weight: 5,
    cooldownDays: 180,
    maxPerLife: 3,
    title: '值房里传开一句话',
    text: state => rotateGentry(state, 'gentry-faction-rumor'),
    text: state => rotateGentry(state, 'gentry-faction-rumor'),
    options: [
      {
        id: 'keep-distance', title: '不传不问，只把自家公事办完', days: 3,
        outcome: '你没有接话，也没有打听。流言传了几天就换了题目，你的案上却多办完两件公事。',
        effects: [
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'gentry-faction-kept-distance' }),
        ],
      },
      {
        id: 'pass-word', title: '替旧交递一句话，卖一个人情', days: 4,
        outcome: '你把那句话带到了。旧交后来送来回礼，事情却没有办成；衙门里看你的眼神，多了一层。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'gentry-faction-passed-word' }),
        ],
      },
      {
        id: 'report', title: '把流言写成条陈，呈给上官', days: 4,
        outcome: '你把听到的几条按日子写清，呈了上去。上官没有表态，隔日却把你调去核一份旧账。',
        effects: [
          effect('office', { merit: 1 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-faction-reported' }),
        ],
      },
    ],
  },
]
