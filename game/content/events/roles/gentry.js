import { effect } from '../../effect.js'

const selectionSource = {
  title: '《唐六典》卷二·尚书吏部',
  quote: '凡三铨注拟讫，皆当铨团甲以过左、右丞相。若中铨、东铨，则亦先过尚书讫，乃上门下省。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷02',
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
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
}
const factionSource = {
  title: '《唐会要》卷七十四·选举上',
  quote: '天宝元年冬选。六十四人判入等。时御史中丞张倚男奭判入高等。有下第者尝为蓟令。以其事白于安禄山。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷074',
}
const primerSource = {
  title: '《唐六典》卷二十一·国子监',
  quote: '凡教授之经……《孝经》、《论语》、《老子》，学者兼习之。其生初入，置束帛一篚、酒一壶、修一案，号为束修之礼。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷21',
}
const guestSource = {
  title: '《唐六典》卷四·尚书礼部',
  quote: '凡百官拜礼各有差……凡行路之间，贱避贵，少避老，轻避重，去避来。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷04',
}
const examSource = {
  title: '《唐会要》卷七十四·选举上',
  quote: '古之选用。取其声称。或遥闻辟召。或一见任之。是以士修素行。而流品不杂。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷074',
}
const shrineSource = {
  title: '《唐会要》卷十九·百官家庙',
  quote: '开元十二年。敕一品许祭四庙。三品许祭三庙。五品许祭二庙。嫡士许祭一庙。庶人祭于寝。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷019',
}
const yinSource = {
  title: '《唐六典》卷五·兵部',
  quote: '择其资荫高者为亲卫？取三品已上子、二品已上孙为之。其次者为勋卫及率府之亲卫，四品子、三品孙、二品已上之曾孙为之。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷05',
}
const schoolSource = {
  title: '《唐六典》卷二十一·国子监',
  quote: '有六学焉：一曰国子，二曰太学，三曰四门，四曰律学，五曰书学，六曰算学。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷21',
}
const marriageSource = {
  title: '《大唐开元礼》卷一百二十五·六品以下婚·纳徵',
  quote: '某有先人之礼，束帛俪皮，使某也请纳徵。',
  url: 'https://www.shidianguji.com/book/SK1157/chapter/1llq0eu2xk56n',
}
const mourningSource = {
  title: '《大唐开元礼》卷一百五十·奔丧',
  quote: '奔丧之礼，始闻亲丧，以哭答使者，尽哀，问故，又哭尽哀，服布深衣，素冠，遂行。',
  url: 'https://www.shidianguji.com/book/NGJ892411999008566112178/chapter/1lusq3enlp6vv',
}
const gaoshenSource = {
  title: '《唐六典》卷二·尚书吏部',
  quote: '若私罪下中已下，公罪下下，并解见任，夺当年禄，追告身；周年，听依本品叙。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷02',
}
const granarySource = {
  title: '《唐六典》卷十九·司农寺',
  quote: '常平署令掌平籴仓储出纳。凡天下之仓，皆有定数，以备凶年赈给。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷19',
}
const censorSource = {
  title: '《唐六典》卷十三·御史台',
  quote: '御史大夫之职，掌邦国刑宪典章之政令，以肃正朝列。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷13',
}

const gentryTexts = {
  'gentry-literary-gathering': [
    '长安城东的文会送来帖子。座中有新科的进士，也有等着铨选的选人，酒过三巡，有人请你即席赋一首，也有人把话题引到今年的朝局。去，能结清议；不去，能避开是非。帖子压在案上，墨还新。你换了身干净衣裳。',
    '秋日文会设在曲江亭边。主人是父亲旧日的同僚，席上摆着新酿和几卷诗稿。有人夸你的字，也有人问你近来在哪个衙门行走。诗酒之间，每一句话都可能被记住。你捏着酒杯，先敬了主人一杯。你把诗稿留在席上。',
    '同僚邀你去城南别业赴文会。席间有人谈经义，有人论吏事，还有人低声说起某位上官的进退。你若不开口，只像个陪坐的；若开口，又不知哪一句会传出去。窗外的竹影摇动，席上忽然静了一瞬。你端起酒杯，没有接话。',
  ],
  'gentry-court-memorial': [
    '案上堆着三份该发的公牍：一份是州县报来的灾情，一份是同僚请你联署的奏状，还有一份是上官催着画押的差科文书。每一份都要你落笔，笔一落，就有人记得。书吏在旁边磨墨，等你先取哪一份。窗外鼓声已经响过。',
    '夜里值房还亮着灯。你起草的奏状改到第三遍，书吏在旁边等着誊清。门外有人递进一张条子，说某位上官想看看底稿。公事与私意，只隔一层纸。你把条子压在砚台下，先看了一遍律条。底稿上的那一句，你终究没有改。',
    '御史台转来一份案卷，要你在限内拟出处理意见。卷中牵着一个旧识的名字，同僚劝你含糊一笔，书吏却把律条摊在旁边。你怎么批，明日都会传出去。灯芯结了花，你还没有落笔。书吏低着头，不敢催。',
  ],
  'gentry-selection-review': [
    '冬集到了，吏部把选人的名册和判文送到案前。身、言、书、判四事都要看，判文写得稳不稳，往往比一句好话更要紧。名册里有人托了关系，也有人确实有才。你翻开第一卷，先看他的出身和考课。簿子边上还有几行旧批。',
    '铨选的日子定在来月。你翻着选人的簿子，先看他们的出身和考课，再看判文。有人递来一封旧交的荐书，字很客气，意思却不含糊。你把荐书夹进簿里，又抽出来，先读了那卷判文。读到最后一行，你把荐书往旁边挪了挪。',
    '吏部的堂上摆着三铨的文书，左右丞的批语还没下来。你手里的这一卷，判文工整，出身却低；另一卷出身好，判文却空。放谁在前，都要写进注拟的簿子。堂下的人等着，笔尖悬在纸上。你让书吏把两卷都留下。',
  ],
  'gentry-patron-visit': [
    '父亲的旧座主如今在御史台，你按礼备了书和一点土物去拜谒。门房先问名帖，再问是谁荐来的。座主肯见你，话里却先问近日的朝局。你把土物放在门外，进门先行了礼，才敢坐下。茶端上来，你没有先动，只等他开口。',
    '你带着自己的判文去谒见一位老前辈。他翻了两页，先问你读过什么经，再问你怎样看一桩旧案。清议不在纸上，往往就在这几句问答里。你答得谨慎，他却在某一处停了很久。你回去改到半夜，第二天再看，果然比原先稳。他把卷子合上，没有再问。',
    '座主生日，旧门下都去贺。席上有人谈起某位新贵，有人替自己的子弟求荐。你坐在末席，既不能太近，也不能太远。酒过两巡，座主忽然问起你近来读什么书。你答了书名，也答了读到哪一卷。座主没有再问，只让你常来。',
  ],
  'gentry-estate-stipend': [
    '职田的租子和禄米一起送到宅里。管事的说今年雨水不匀，职田少收了两成，门户交际的用度却一样没少。米、钱、人情，三本账要一起算。管事把礼单摊开，先问族中那一份要不要减。管事等着你画一笔。',
    '年末盘账，禄米入仓，职田的佃户却来求减租。宅里的开销、同僚的婚丧、年节往来的礼单都压在案上。管事说，若先顾门户，族中那几户就得往后排。你看着账上的红笔，没有立刻回话。你把红笔搁下，先问族中那几户。',
    '上官调任，同僚凑份子送行；族中又有人来借粮。禄米和职田的租子就那么多，先顾门户还是先顾族里，管事的等你发话。他把两份单子分开摆好，一份写着同僚，一份写着族中。管事把算筹收进匣里，等你发话。',
  ],
  'gentry-faction-rumor': [
    '衙门里传开一句话，说某位上官要外放，连名单都拟好了。同僚来问你听没听说，也有人托你递一句话。你若是传，明天就会传到当事人耳里；若是不传，又有人说你不合群。值房的门半掩着，外面脚步声来回。你把门掩上，没有接话。',
    '有人在值房里低声议论朝局，点到你的座主，也点到你的名字。来人想请你联名上一道密状，说事成之后自有好处。你把茶盏放下，先问他消息从哪里来。他笑而不答，只说机会难得。你让他把密状留下，先不要署名画押。',
    '旧交夜里来访，说某位权要正查一份旧账，账上有你父亲的名字。他劝你早做打算，又提到一个可以替你说话的人。你送他到门口，看见巷子里停着一辆车，车帘没有掀开。你回屋后，把父亲的旧账翻了一遍。',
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
    heritageText: '你转任在外，长安旧友捎信来，说曲江文会又开，席上有新科进士，也有人问起你的近况。信末邀你赋诗一首。去与不去，都要给家中一个回话。同僚说，席上有人问起你，不去便算失了礼，你提笔又放下。',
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
    requires: { ageMin: 22 },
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
    requires: { ageMin: 22 },
    title: '冬集的名册摆在案上',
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
    heritageText: '你居官在外，族人捎信说父亲的旧座主近来常见客，问你何时备礼去拜。信里附了门帖式样和一份土物单子，请你定：执弟子礼、呈近作，还是只递名帖？门房先问名帖，再问是谁荐来的，你须先想好答话。',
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
    heritageText: '你转职在外，管事送账来，说禄米与职田租子到了，族中有人来借粮，同僚的婚丧礼单也压在案上。米、钱、人情三本账，他请你先定一个次序。管事说今年雨水不匀，职田少收两成，门户的用度却一样没少。',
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
    requires: { ageMin: 22 },
    title: '值房里传开一句话',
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
  {
    ...base,
    id: 'gentry-child-primer',
    stages: ['child'],
    basis: 'inference',
    source: primerSource,
    historyNote: '史实：《唐六典》卷二十一载国子监教授之经以《孝经》《论语》《老子》兼习，生徒初入置束帛束修之礼。推断：官宦家塾正衣冠、读《孝经》《千字文》为游戏推演。虚构：馆师与父母对白。',
    priority: 30,
    weight: 7,
    cooldownDays: 240,
    maxPerLife: 2,
    title: '家塾开卷，馆师先正衣冠',
    text: '家塾里新添了案席。馆师先教你正衣冠，再开卷读《孝经》，又取《千字文》逐字讲。父亲在窗外听了一会儿，问你今日学到哪一句；母亲已让人备下束修礼。案上的墨还新，你不敢坐得太歪。馆师说，读书先要坐得住。',
    options: [
      {
        id: 'recite', title: '端坐诵经，把今日的字认全', days: 4,
        outcome: '你把《孝经》开篇诵了三遍，又把新认的字写在纸上。馆师点头，父亲在窗外站了一会儿，才慢慢走开。',
        effects: [
          effect('stat', { key: 'learning', delta: 3 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-primer-recited' }),
        ],
      },
      {
        id: 'ask', title: '追问孝经大义，请馆师细讲', days: 5,
        outcome: '你问馆师，孝为什么先要敬。馆师没有直接答，只让你把“敬”字写十遍。写到最后一遍，你似乎明白了一点。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'gentry-primer-asked' }),
        ],
      },
      {
        id: 'practice', title: '先练写字，把笔画立稳', days: 3,
        outcome: '你没有急着背书，只把一横一竖写到腕酸。馆师说，字如其人，先把笔画立稳，往后读经才不浮。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('health', { delta: 1 }),
          effect('flag', { key: 'gentry-primer-practiced' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-youth-guest',
    stages: ['youth'],
    basis: 'inference',
    source: guestSource,
    historyNote: '史实：《大唐开元礼》宾礼载朝见燕享之仪；《唐六典》卷四载百官拜礼与行路相遇之仪，贱避贵、少避老、轻避重、去避来。推断：少年代父迎送长安旧交、习投刺书仪为游戏推演。虚构：客人与父亲在堂上的对白。',
    priority: 32,
    weight: 7,
    cooldownDays: 240,
    maxPerLife: 2,
    title: '替父亲到门前迎客',
    text: '父亲旧日的同僚自长安来，你奉命到门前迎候。递名帖、让路、问起居，每一节都有讲究。客人问起经义，也问起长安近事；父亲在堂上看着你如何应对。你答得慢了些，客人却笑着点头。你退到阶下，才觉背心出了汗。',
    options: [
      {
        id: 'proper', title: '依礼迎送，一句不多说', days: 4,
        outcome: '你按礼数把客人迎进堂，又送到门外。客人上车前说了一句“此子稳”，父亲没有夸你，只让你明日再去问安。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('stat', { key: 'learning', delta: 1 }),
          effect('flag', { key: 'gentry-guest-proper' }),
        ],
      },
      {
        id: 'inquire', title: '席间请教长安近事', days: 5,
        outcome: '你趁添茶时问起长安的官署与人情。客人说了几件旧事，又提醒你哪些话不该在堂上问。父亲听见了，没有打断。',
        effects: [
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'gentry-guest-inquired' }),
        ],
      },
      {
        id: 'retreat', title: '托病少陪，把场面留给父亲', days: 3,
        outcome: '你推说头疼，退回书房。堂上的话声隐约传来，你翻着书，却一个字也没有看进去，客人走时你也没有出去。',
        effects: [
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('health', { delta: 1 }),
          effect('flag', { key: 'gentry-guest-retreated' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-xingjuan',
    stages: ['young'],
    seasons: ['autumn', 'winter'],
    basis: 'inference',
    source: examSource,
    historyNote: '史实：《唐会要》卷七四载张九龄疏，古之选用取其声称，士修素行。推断：举子携诗文行卷投谒前辈求声称、或守拙待试为游戏推演。虚构：同窗劝告与灯下旧稿。',
    priority: 35,
    weight: 7,
    cooldownDays: 150,
    maxPerLife: 3,
    requires: { ageMin: 17, ageMax: 34, not: { officeStatus: 'serving' } },
    title: '秋闱将近，行卷抄不抄',
    text: '秋闱将近，同窗劝你把平日诗文抄成行卷，投谒前辈求一句声称。也有人说，守拙待试更稳。你翻着旧稿，灯下墨迹未干，门外已有车马声。父亲留下的旧刺还压在匣底，你不知该先投哪一家。你把纸卷展开，又慢慢卷回去。',
    options: [
      {
        id: 'submit', title: '抄成行卷，投谒前辈求声称', days: 15,
        outcome: '你把诗文抄了十数卷，挨家投谒。有人只收下卷子不问姓名，也有人留你坐了片刻。回来时车马费去了不少，名字却传开了。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('stat', { key: 'learning', delta: 1 }),
          effect('flag', { key: 'gentry-xingjuan-submitted' }),
        ],
      },
      {
        id: 'wait', title: '守拙待试，只把旧稿读熟', days: 20,
        outcome: '你把行卷压在箱底，只把旧稿一篇篇读熟。同窗笑你太稳，你也不辩；夜里灯花落了几次，文章却比先前厚实。',
        effects: [
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('health', { delta: 1 }),
          effect('flag', { key: 'gentry-xingjuan-waited' }),
        ],
      },
      {
        id: 'patron', title: '先请父执写一封荐书', days: 10,
        outcome: '你备了书礼去请父执写荐书。他看了你的旧稿，改了两处，才落笔署名。荐书封好时，你才觉得秋闱真的近了。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-xingjuan-recommended' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-family-shrine',
    basis: 'historical',
    source: shrineSource,
    historyNote: '史实：《唐会要》卷十九载开元十二年敕一品祭四庙、三品祭三庙、五品祭二庙、嫡士祭一庙、庶人祭于寝。推断：官宦家庙时祭、祭田租入与祭寝从简为游戏推演。虚构：管事报租与族人议礼的对白。',
    heritageText: '你转任在外，族人捎信说时祭将至，祭田租入少了，祭品却不可减。信里问：按品官立庙的旧例办，还是依嫡士祭寝从简？牌位与祭器都等你回话。庭前柏树很静，祭器已经擦亮，只等你的话，族人都在等。',
    priority: 33,
    weight: 6,
    cooldownDays: 180,
    maxPerLife: 4,
    seasons: ['spring', 'winter'],
    stages: ['middle', 'elder'],
    title: '时祭将至，祭田租入少了',
    text: '时祭将至，家庙的祭田租入刚送到。管事说今年租子少了，祭品却不可减；族人又提起嫡士祭寝与品官立庙的旧例。你要在礼数与家计之间定一个分寸。庭前的柏树很静，案上的祭器已经擦亮。你伸手扶正一只歪了的爵。',
    options: [
      {
        id: 'full', title: '按品官礼时祭，祭品不减', days: 8,
        outcome: '你让人照旧备齐祭品，又请族中长辈陪祭。礼成时香烟未散，族老说这一回没有失礼，账上的钱却紧了一截。',
        effects: [
          effect('resource', { key: 'money', delta: -5 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'gentry-shrine-full' }),
        ],
      },
      {
        id: 'simple', title: '祭寝从简，只备时新之物', days: 5,
        outcome: '你把祭礼减了几样，只留时新的果与酒。族中有人说太简，你却在父亲旧位前多站了一会儿，没有回话。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-shrine-simple' }),
        ],
      },
      {
        id: 'rent', title: '先清祭田旧欠，再办祭礼', days: 10,
        outcome: '你让管事把祭田的旧欠一笔笔清出来，又拿租入添了祭器。祭礼办得不铺张，族中却说这一回账目最明白。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-shrine-rent' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-yin-privilege',
    stages: ['middle'],
    basis: 'historical',
    source: yinSource,
    historyNote: '史实：《唐六典》卷五载三卫择资荫高者，三品以上子、二品以上孙为亲卫；卷二载以资荫叙阶之法。推断：子弟门荫入仕或苦考进士为游戏推演。虚构：族老与馆师各执一词的对白。',
    heritageText: '你居官在外，族老送信来，说子弟已到叙荫的年纪。门荫可早得官身，苦考进士才是正途。信里附了吏部旧例和他平日课业，请你替孩子定一条路。窗外的槐影落在书页上，孩子仍低头不语，你须替他拿主意。',
    priority: 36,
    weight: 6,
    cooldownDays: 360,
    maxPerLife: 2,
    requires: { minChildAge: 14, maxChildAge: 22 },
    title: '子弟到了可叙荫的年纪',
    text: '子弟已到可叙荫的年纪。吏部的旧例摆在案上，门荫入仕可早得一副官身；馆师却劝他苦考进士，走正途。族老说门户要紧，孩子自己却低头不语。窗外的槐影落在书页上，你还没有拿定主意。族老把吏部旧例又念了一遍。',
    options: [
      {
        id: 'hereditary', title: '走门荫，先补一个三卫出身', days: 20,
        outcome: '你按资荫替他报了名，吏部的文书下来，他有了一个三卫的出身。族老松了口气，孩子却把进士们的旧卷收进了箱底。',
        effects: [
          effect('office', { merit: 1 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'gentry-yin-hereditary' }),
        ],
      },
      {
        id: 'exam', title: '不叙荫，让他苦考进士', days: 30,
        outcome: '你把门荫的文书压下来，替他请了先生。孩子起初不说话，后来每日读到深夜。族老摇头，馆师却说他肯下苦功。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'learning', delta: 4 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-yin-exam' }),
        ],
      },
      {
        id: 'both', title: '先叙荫，再许他应举', days: 25,
        outcome: '你让他先领了门荫的出身，又不拦他应举。族老说这样两头都占，孩子却问你，若考不中，算不算辜负。',
        effects: [
          effect('office', { merit: 1 }),
          effect('resource', { key: 'money', delta: -2 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'gentry-yin-both' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-family-school',
    stages: ['young', 'middle'],
    basis: 'historical',
    source: schoolSource,
    historyNote: '史实：《唐六典》卷二十一载国子监有国子、太学、四门等六学；卷三十载州县置经学博士、助教与学生。推断：官宦子弟留家塾或入四门州县学为游戏推演。虚构：馆师来信与孩子期待的对白。',
    heritageText: '你转职在外，馆师捎信说孩子已能读《孝经》，族中有人主张留家塾守门风，也有人劝送四门学或州县学。信末问你：书箱往哪里送，束修钱如何备？孩子抬头看你，眼里有些期待，书箱已经收好，你还在犹豫。',
    priority: 32,
    weight: 6,
    cooldownDays: 240,
    maxPerLife: 3,
    requires: { minChildAge: 8, maxChildAge: 16 },
    title: '孩子的书箱往哪里送',
    text: '孩子在家塾读到《孝经》，馆师夸他记性好。族中有人说，留在家里守门风最稳；也有人劝送入四门学或州县学，多交同辈。你看着他的书箱，一时没有答话。箱底还压着几卷旧课，纸角已经磨毛。孩子抬头看你，眼里有些期待。',
    options: [
      {
        id: 'home', title: '留家塾，守自家门风', days: 12,
        outcome: '你让孩子留在家里，仍旧跟着馆师读。族老说这样稳当，孩子却把那几卷旧课翻来翻去，问外面的学舍是什么样子。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-school-home' }),
        ],
      },
      {
        id: 'four-gate', title: '送入四门学，多交同辈', days: 20,
        outcome: '你托人把孩子送进四门学，束修与行装备得齐整。孩子进门那天回头看了一眼，你站在门外，忽然觉得他长高了些。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'gentry-school-four-gate' }),
        ],
      },
      {
        id: 'local', title: '送州县学，离家近些', days: 15,
        outcome: '你把他送进州县学，离家不算远，旬日还能回来。学官看了他的课业，说底子不差，只是字还要再练。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'gentry-school-local' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-betrothal',
    stages: ['middle'],
    basis: 'inference',
    source: marriageSource,
    historyNote: '史实：《大唐开元礼》卷一二五载纳徵陈束帛俪皮；《唐会要》卷八三载禁卖婚，清议以多纳货贿为贩鬻。推断：官宦门第议亲、择清流旧族或寒门新科为游戏推演。虚构：媒人、族老与庚帖礼单。',
    heritageText: '你居官在外，族人送信来，说媒人上门议亲。清流旧族门第相当，寒门新科才俊前程可期，富商则愿以厚奁相许。信里提醒卖婚之嫌，请你定夺。庚帖与礼单并排放在案上，族老等你圈定，你想起清议二字。',
    priority: 38,
    weight: 6,
    cooldownDays: 360,
    maxPerLife: 2,
    requires: { minChildAge: 14, unmarriedChildAgeMin: 14 },
    title: '门第议亲，庚帖与礼单并排',
    text: '媒人来说一门亲。女方是清流旧族，门第相当，聘礼却不轻；另有寒门新科才俊，前程可期；还有富商愿以厚奁相许。族老提醒，卖婚之名一旦传开，清议会记得。庚帖与礼单并排放在案上，等你圈定。你想起那年在文会上见过的人。',
    options: [
      {
        id: 'old-clan', title: '结清流旧族，门第相当', days: 30,
        outcome: '你选了清流旧族，聘礼按礼备足。族老说这门亲给门户添了光，媒人走后，家里却安静了好一阵。',
        effects: [
          effect('resource', { key: 'money', delta: -8 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'gentry-match-old-clan' }),
        ],
      },
      {
        id: 'talent', title: '择寒门新科才俊，看重前程', days: 25,
        outcome: '你择了那位新科才俊，聘礼不厚，却把话说得诚恳。族老嫌门第低，馆师却说，往后的路要看他自己走。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'gentry-match-talent' }),
        ],
      },
      {
        id: 'merchant', title: '贪富商厚奁，先把家计填上', days: 20,
        outcome: '你收了富商的厚奁，席面办得风光。清议却很快传开，有人翻出禁卖婚的旧诏，族老再上门时，脸色已经不好看。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('reputation', { delta: -4 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-match-merchant' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-clan-mourning',
    basis: 'historical',
    source: mourningSource,
    historyNote: '史实：《大唐开元礼》卷一五〇载奔丧之礼，始闻亲丧哭答使者，服布深衣素冠遂行，不及殡则先之墓。推断：族中尊长丧事奔丧或遣使送赙为游戏推演。虚构：讣闻、行程与礼单。',
    heritageText: '你转任在外，族中讣闻送到，说尊长已逝，按礼当奔丧。你手头有公事，路又远；信里问：亲自回去，还是遣使送赙？行程与礼单都等你一句话。门外已经备好车马，只等你一句话，雨却下大了，你不能再拖。',
    priority: 31,
    weight: 6,
    cooldownDays: 240,
    maxPerLife: 3,
    requires: { ageMin: 22 },
    title: '族中讣闻送到，按礼当奔丧',
    text: '族中尊长讣闻送到，按礼要奔丧。你手头还有公事，路又远；若亲自去，车马与赙赠都要备；若遣使送赙，礼数到了，人却不到。管事把行程和礼单一起呈上。门外已经备好车马，只等你一句话。你翻开讣闻，看见自己的名字。',
    options: [
      {
        id: 'go', title: '亲自奔丧，车马赙赠都备齐', days: 25,
        outcome: '你告了假，连夜赶回。灵前哭过一场，族中长辈扶你起来，说这一趟路没有白走。回程时你病了两天，公事也压了一叠。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('health', { delta: -2 }),
          effect('flag', { key: 'gentry-mourning-went' }),
        ],
      },
      {
        id: 'send', title: '遣使送赙，礼数到了', days: 15,
        outcome: '你让管事代你前去，赙赠按礼备足。族中没有挑理，只是来信里少了几句家常，你读完信，坐了很久。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-mourning-sent' }),
        ],
      },
      {
        id: 'delay', title: '先把手头公事办完再说', days: 20,
        outcome: '你把公事办完才动身，到族中时灵已下葬。族老没有责备，只把一炷香递给你。你在墓前站到天黑，公事却得了上官一句夸。',
        effects: [
          effect('office', { merit: 1 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'ties', delta: -3 }),
          effect('flag', { key: 'gentry-mourning-delayed' }),
        ],
      },
    ],
  },
  {
    ...base,
    id: 'gentry-elder-gaoshen',
    basis: 'historical',
    source: gaoshenSource,
    historyNote: '史实：《唐六典》卷二载考课追夺告身、周年听依本品叙，告身为官员身份凭据。推断：晚年检点历任告身官凭、捐书或交付孩子为游戏推演。虚构：孩子问旧卷与灯下清单。',
    heritageText: '你致仕在外，家中孩子捎信来，说书房漏雨，家藏告身与旧卷要挪地方。信里问哪些该留、哪些该捐。你想起当年追夺告身的旧例，提笔列了一张清单。窗外的日光斜进来，照见满案旧印，孩子还在灯下等着。',
    priority: 47,
    weight: 6,
    cooldownDays: 720,
    maxPerLife: 1,
    requires: { ageMin: 60 },
    tier: 'node',
    stages: ['elder'],
    title: '晚年检点告身与旧卷',
    text: '晚年检点家藏，历任告身与官凭一叠叠摊在案上。纸色有深有浅，押字还认得。孩子问这些旧卷有什么用；你想起当年追夺告身的旧例，慢慢把绳子重新系好。窗外的日光斜进来，照见满案旧印。有一卷的封皮已经磨破。',
    options: [
      {
        id: 'keep', title: '按历任次序收好，锁进书匣', days: 20,
        outcome: '你把告身按年份排好，破了的封皮另糊一层纸。孩子帮你递绳子，问你哪一卷最要紧；你指了指出身的那一道。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-gaoshen-kept' }),
        ],
      },
      {
        id: 'donate', title: '把旧卷捐入州县学舍', days: 25,
        outcome: '你把可公开的旧卷挑出来，捐进州县学舍。学官在碑阴记下你的名字，孩子却舍不得那几卷有押字的告身。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'learning', delta: 1 }),
          effect('flag', { key: 'gentry-gaoshen-donated' }),
        ],
      },
      {
        id: 'child', title: '交给孩子收着，讲一遍旧例', days: 15,
        outcome: '你把书匣钥匙交给孩子，一卷卷讲给他听。讲到追夺告身那一条，他问为什么要收回去；你说，官身不是私物。',
        effects: [
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'learning', delta: 1 }),
          effect('flag', { key: 'gentry-gaoshen-child' }),
        ],
      },
    ],
  },
  // 短剧链 A：门生行卷与风闻弹劾案（3 幕）
  {
    id: 'gentry-arc-exam-1',
    basis: 'inference',
    source: examSource,
    historyNote: '史实：《唐会要》卷七十四载选用取声称、士修素行，唐代举子携行卷托名流延誉极为普遍。推断：寒门举子持馆师手书登门求延誉举荐，在力荐、改卷不署名与婉拒间抉择为游戏推演。虚构：寒门举子登门与馆师手书对白。',
    tier: 'node',
    stages: ['young', 'middle'], roles: ['gentry'], priority: 47,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 28, ageMax: 55 },
    title: '寒门举子持馆师手书求延誉',
    text: '秋闱将近，一名衣衫洗得发白的寒门举子敲开宅门，递上你年少时馆师的亲笔手书与一卷工整诗文。馆师在信中赞他才学扎实却苦无门路，托你替他在礼部与清流名公前延誉举荐。你翻看诗卷，果然句句见功底；可如今朝中风声紧，替陌生举子出面说项，难保日后不惹来私相请托的议论。',
    options: [
      {
        id: 'recommend-openly', title: '亲写荐书，替他在清流名公前延誉', days: 15,
        outcome: '你提笔写就一封恳切荐书，又亲自带他去拜会两位礼部旧交。举子临别深深一揖，说此生不敢忘恩。',
        effects: [
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-arc-exam-recommended' }),
          effect('schedule', { eventId: 'gentry-arc-exam-2', inDays: 180, reason: '放榜后御史台风闻弹劾' }),
        ],
      },
      {
        id: 'polish-quietly', title: '留卷细加批改，却不肯署名举荐', days: 15,
        outcome: '你花了一夜替他润色两处险韵与策论结语，却把荐书压下未写，只劝他凭真才实学应试。举子收卷而去，神色虽有失落仍感念指点。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'gentry-arc-exam-polished' }),
          effect('schedule', { eventId: 'gentry-arc-exam-2', inDays: 180, reason: '放榜后御史台风闻弹劾' }),
        ],
      },
      {
        id: 'decline-gift', title: '赠些盘缠婉拒举荐，免落请托口实', days: 10,
        outcome: '你让管事包了两贯盘缠送客，回信向馆师致歉称近来不便涉足贡举。门房合上大门，书房里清静如旧。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'gentry-arc-exam-declined' }),
          effect('schedule', { eventId: 'gentry-arc-exam-2', inDays: 180, reason: '放榜后御史台风闻弹劾' }),
        ],
      },
    ],
  },
  {
    id: 'gentry-arc-exam-2',
    common: false,
    basis: 'historical',
    source: censorSource,
    historyNote: '史实：《唐六典》卷十三载御史台掌刑宪典章以肃正朝列，唐代科举放榜后御史风闻弹劾请托屡见不鲜。推断：放榜后遭御史风闻弹劾涉嫌私相请托，在具疏自辩、托旧交疏通与暂避锋芒间抉择为游戏推演。虚构：弹章内容与同僚报信细节。',
    roles: ['gentry'], priority: 72, maxPerLife: 1,
    title: '放榜风波，御史台风闻弹劾',
    text: '半载后春闱放榜，那名寒门举子果然高中。没过几日，御史台便递上一道风闻弹章，指你考前与新科举子私相往来，涉嫌暗通关节请托。同僚连夜登门报信，说弹章已送到门下省，朝中不少双眼睛正盯着你的回话。这一关若应对失当，轻则罚俸，重则清望受损。',
    options: [
      {
        id: 'defend-openly', title: '具疏呈验旧卷与馆师手书，当廷自清', days: 20,
        outcome: '你把馆师手书与举子平日诗文底稿一并封呈御史台，直言举贤本依古义，绝无私受贿赂。清流名公看了文章，多半替你说了公道话。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'gentry-arc-exam-defended' }),
          effect('schedule', { eventId: 'gentry-arc-exam-3', inDays: 180, reason: '风闻弹劾案尘埃落定' }),
        ],
      },
      {
        id: 'lobby-peers', title: '托座主旧交在台省间私下疏通', days: 15,
        outcome: '你备礼走动了几家门下旧交，请他们在御史台前替你缓颊。弹章虽未闹大，你却欠下几笔沉甸甸的人情。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: -1 }),
          effect('flag', { key: 'gentry-arc-exam-lobbied' }),
          effect('schedule', { eventId: 'gentry-arc-exam-3', inDays: 180, reason: '风闻弹劾案尘埃落定' }),
        ],
      },
      {
        id: 'accept-fine', title: '自请罚俸谢罪，息事宁人不与台官争锋', days: 15,
        outcome: '你上表自承检点不周，甘受罚俸三月。御史台见你低头，便不再深究，只是衙门里看你的眼神多了几分复杂。',
        effects: [
          effect('resource', { key: 'money', delta: -5 }),
          effect('office', { merit: -1 }),
          effect('flag', { key: 'gentry-arc-exam-accepted' }),
          effect('schedule', { eventId: 'gentry-arc-exam-3', inDays: 180, reason: '风闻弹劾案尘埃落定' }),
        ],
      },
    ],
  },
  {
    id: 'gentry-arc-exam-3',
    common: false,
    basis: 'inference',
    source: patronSource,
    historyNote: '史实：《唐会要》卷七十四载古之选用取其声称，唐代门生与荐主之间常结成长期清议纽带。推断：弹劾案了结后新科门生登门拜谢，在结为门生、淡然勉励与疏远避嫌间抉择为游戏推演。虚构：门生登门拜谢对白。',
    roles: ['gentry'], priority: 72, maxPerLife: 1,
    title: '弹劾案了结，新科门生登门',
    text: '又过半年，风闻弹劾一案终于盖棺定论。那名新科进士换了一身青袍，带着一匣新茶登门拜谢。他在堂下深深行礼，说自己已授校书郎，若无当日提携与风波中的担当，绝无今日。茶烟袅袅，你看着眼前意气风发的年轻人，思忖往后该如何安放这段渊源。',
    options: [
      {
        id: 'welcome-disciple', title: '扶起勉励，正式引为门生清流同道', days: 10,
        outcome: '你亲自将他扶起，赠他一部手批旧经，嘱他守住清正家风。此后官场沉浮，你多了一位肯在清议中替你发声的得力门生。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('office', { merit: 1 }),
          effect('flag', { key: 'gentry-arc-exam-cleared' }),
        ],
      },
      {
        id: 'gentle-advice', title: '只收新茶，劝他忠于公事不必结党', days: 10,
        outcome: '你收下那匣新茶，只淡淡嘱咐他把经史与公牍办好，不必常来走动免惹闲话。他听懂了你的苦心，恭敬告退。',
        effects: [
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'gentry-arc-exam-fined' }),
        ],
      },
      {
        id: 'keep-apart', title: '礼送出门，此后各奔前程少通音讯', days: 10,
        outcome: '你客气回礼送他出门，未留饭也未多谈朝局。风波虽过，你深知官场避嫌比攀附更能保身。',
        effects: [
          effect('health', { delta: 1 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'gentry-arc-exam-parted' }),
        ],
      },
    ],
  },
  // 短剧链 B：常平仓亏空核查案（3 幕）
  {
    id: 'gentry-arc-granary-1',
    basis: 'historical',
    source: granarySource,
    historyNote: '史实：《唐六典》卷十九载常平署掌平籴仓储出纳，天下常平仓皆有定数以备凶年赈给。推断：开常平仓赈济时发现前任留下半数空账，在立时封仓上奏、暗查库吏与先垫粮救急间抉择为游戏推演。虚构：仓吏报数与空仓盘点场景。',
    tier: 'node',
    stages: ['young', 'middle'], roles: ['gentry'], priority: 47,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 30, ageMax: 56 },
    title: '开常平仓赈济，惊见半数空账',
    text: '关中春荒粮价飞涨，你奉命开启州县常平仓平粜赈济。仓门推开，里头却只有账册上记的一半粟米，其余仓廪空荡荡只剩陈年糠皮。仓吏跪在地上发抖，支吾说是前任官长任内挪用填补了军需与迎送开销，如今前任已高升京官。仓外饥民正排着长队等粮，这口黑锅眼看就要扣在你头上。',
    options: [
      {
        id: 'seal-and-report', title: '当场封存仓册，连夜具状上报州府', days: 15,
        outcome: '你命人把残存粮数与旧账当众封存，连夜发急递呈报州府，绝不替前任遮掩。仓吏吓得面如土色，州府很快回文称将派使核查。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('office', { merit: 1 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-arc-granary-reported' }),
          effect('schedule', { eventId: 'gentry-arc-granary-2', inDays: 180, reason: '度支使下来核仓查账' }),
        ],
      },
      {
        id: 'audit-clerks', title: '先锁拿仓吏暗查去向，暂不声张', days: 15,
        outcome: '你不动声色扣下几名经手仓吏，逐笔追查近三年出纳底账，同时先放出现存粟米稳住饥民。几日后，一条通往城中粮商的暗线浮出水面。',
        effects: [
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('office', { merit: 1 }),
          effect('flag', { key: 'gentry-arc-granary-audited' }),
          effect('schedule', { eventId: 'gentry-arc-granary-2', inDays: 180, reason: '度支使下来核仓查账' }),
        ],
      },
      {
        id: 'advance-grain', title: '先自掏家财购粮应急，再密信质问前任', days: 15,
        outcome: '你先动用自家钱粮垫补平粜，稳住了城外饥民，再派亲信携密信赶赴长安质问前任。灾民得救，你家里的现钱却立刻紧了一大截。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('reputation', { delta: 4 }),
          effect('flag', { key: 'gentry-arc-granary-advanced' }),
          effect('schedule', { eventId: 'gentry-arc-granary-2', inDays: 180, reason: '度支使下来核仓查账' }),
        ],
      },
    ],
  },
  {
    id: 'gentry-arc-granary-2',
    common: false,
    basis: 'historical',
    source: granarySource,
    historyNote: '史实：唐代常平仓出纳由度支与按察使核验，亏空官粮按律须追赃并坐主守官吏。推断：度支使下来核仓之际，前任派亲信登门求情时的三难抉择为游戏推演。虚构：前任亲信夜访与贿赂名帖情节。',
    roles: ['gentry'], priority: 72, maxPerLife: 1,
    title: '度支使核仓，前任亲信夜访求情',
    text: '半年之后，朝廷派出的度支使与按察判官抵达本地核查常平仓。就在开仓验账前夜，前任官长的亲信悄悄叩开你的书房门，呈上一份厚礼与亲笔密信，恳请你把亏空推作鼠耗虫蛀与陈年折损，许诺事成后在吏部替你美言平调好缺。窗外更鼓沉沉，明日一早便要对簿公堂。',
    options: [
      {
        id: 'refuse-bribe', title: '严词逐客，明日把实账悉数交予度支使', days: 15,
        outcome: '你把礼盒推出门外，次日将历年出纳底账与证词尽数呈给度支使。使者看罢拍案称赞你清正敢言，前任在京中的党羽却恨透了你。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('office', { merit: 2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-arc-granary-refused' }),
          effect('schedule', { eventId: 'gentry-arc-granary-3', inDays: 180, reason: '常平仓亏空案最终结案' }),
        ],
      },
      {
        id: 'force-repay', title: '令前任暗中出钱补齐仓粮，否则照实呈报', days: 15,
        outcome: '你退回厚礼，只传话给前任：三日内补足亏空粟米，旧账便可只记折损；否则照实移送御史台。前任权衡利弊，连夜筹粮填满了大半仓廪。',
        effects: [
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('office', { merit: 1 }),
          effect('flag', { key: 'gentry-arc-granary-forced' }),
          effect('schedule', { eventId: 'gentry-arc-granary-3', inDays: 180, reason: '常平仓亏空案最终结案' }),
        ],
      },
      {
        id: 'cover-loss', title: '顺水推舟报作陈年鼠耗，换取吏部照拂', days: 15,
        outcome: '你在核仓文书上签了陈年折损的字样，度支使草草验过便回了京。前任很快托人送来谢礼，只是你每次走过常平仓门，心里总不踏实。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: -4 }),
          effect('flag', { key: 'gentry-arc-granary-covered' }),
          effect('schedule', { eventId: 'gentry-arc-granary-3', inDays: 180, reason: '常平仓亏空案最终结案' }),
        ],
      },
    ],
  },
  {
    id: 'gentry-arc-granary-3',
    common: false,
    basis: 'inference',
    source: granarySource,
    historyNote: '史实：唐代官仓追赃补仓与考课赏罚直接相连。推断：常平仓亏空案最终结案，追赃补仓立威、暗补换平调或借机请调为游戏推演。虚构：结案文书与州县百姓议论。',
    roles: ['gentry'], priority: 72, maxPerLife: 1,
    title: '仓账结案，清名与迁转各见分晓',
    text: '又过半载，常平仓核查一案终于有了最终批复。新收的秋粮正一车车运入仓廪，库吏换了新面孔，旧账上的红笔也逐一勾销。州府文书摆在案头，无论此前你是硬刚追赃还是暗中补仓，这一回都到了落笔收尾、定下来年考课评语的时候。',
    options: [
      {
        id: 'recover-fame', title: '公示追赃补仓账目，立下常平新规', days: 15,
        outcome: '你把补足后的仓粮实数张榜公布于市门，又定下每季双人验仓之规。百姓称颂，考课簿上也添了一笔清慎明著的好评语。',
        effects: [
          effect('reputation', { delta: 5 }),
          effect('office', { merit: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-arc-granary-recovered' }),
        ],
      },
      {
        id: 'quiet-fill', title: '默默核平余账，不居功也不再追旧怨', days: 15,
        outcome: '你把新旧仓册封存入库，未再四处宣扬前任过失。同僚都说你做事留有余地，来年迁转调任也少了许多暗箭。',
        effects: [
          effect('office', { merit: 1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'gentry-arc-granary-filled' }),
        ],
      },
      {
        id: 'seek-transfer', title: '趁案结请调他任，远离是非之地', days: 15,
        outcome: '你递上请调文书，安稳交接了满仓新粮。离开那日，旧署里的纷纷扰扰尽数留在身后。',
        effects: [
          effect('health', { delta: 2 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('flag', { key: 'gentry-arc-granary-transferred' }),
        ],
      },
    ],
  },
  // 短剧链 C：族弟门荫与家声风波（3 幕）
  {
    id: 'gentry-arc-clan-1',
    basis: 'historical',
    source: yinSource,
    historyNote: '史实：《唐六典》卷五载品官子孙可依资荫叙阶补官，唐代官宦宗族常倚仗显贵亲长求荫补缺。推断：纨绔族弟登门求动用门荫补清闲小官，在应允、严加管束试职与当面拒绝间抉择为游戏推演。虚构：族弟与族老登门说项对白。',
    tier: 'node',
    stages: ['young', 'middle'], roles: ['gentry'], priority: 47,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 32, ageMax: 58 },
    title: '纨绔族弟登门，求借门荫补缺',
    text: '族中一位素来游手好闲的族弟，领着两位族老登门拜访。寒暄未毕，族老便替他开口，说你如今官身在握，求你动用门荫旧例与吏部人脉，替这族弟谋一个京畿清闲小官，好撑撑房头门面。你素知他不学无术、好与市井闲汉往来，可族老句句拿同宗情分压人，一时颇难回绝。',
    options: [
      {
        id: 'grant-yin', title: '念在族老情面，替他叙荫谋个闲职', days: 15,
        outcome: '你终究抹不开族老的颜面，托旧交替他在县署谋了个清闲佐职。族弟喜形于色连连作揖，你心里却隐隐埋下一桩担忧。',
        effects: [
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'gentry-arc-clan-granted' }),
          effect('schedule', { eventId: 'gentry-arc-clan-2', inDays: 180, reason: '族弟任上惹出市井滋事与受贿风声' }),
        ],
      },
      {
        id: 'trial-clerk', title: '不许直补官身，只令先在书房抄牍历练', days: 15,
        outcome: '你当面立下规矩，若不先在自家值房抄满半年公牍、背熟律条，绝不替他出面求官。族老虽觉严厉，却也挑不出理来。',
        effects: [
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-arc-clan-trial' }),
          effect('schedule', { eventId: 'gentry-arc-clan-2', inDays: 180, reason: '族弟在外借你名号生事' }),
        ],
      },
      {
        id: 'refuse-strictly', title: '当面严词拒绝，只给些本钱劝他务正业', days: 10,
        outcome: '你直言官身不是私产，宁可拿出几贯钱资助他置田营生，也绝不替他钻营官缺。族老拂袖而去，族弟暗中怀恨在心。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-arc-clan-refused' }),
          effect('schedule', { eventId: 'gentry-arc-clan-2', inDays: 180, reason: '族弟在外假借你名号滋事' }),
        ],
      },
    ],
  },
  {
    id: 'gentry-arc-clan-2',
    common: false,
    basis: 'inference',
    source: gaoshenSource,
    historyNote: '史实：唐代官宦子弟倚势凌人、假借亲长名号受贿滋事常牵连宗长官声与考课。推断：族弟惹出市井滋事与受贿风声后，在拘回严惩、赔钱私了与切割干系间抉择为游戏推演。虚构：市井苦主告状与风声传闻情节。',
    roles: ['gentry'], priority: 72, maxPerLife: 1,
    title: '族弟惹出市井滋事与受贿风声',
    text: '半年过去，你最担心的事还是发生了。族弟打着你的旗号在市井间强买强卖、收受商铺贿赂，还纵容随从打伤了不肯低头的铺户。如今苦主正准备赴京兆府击鼓鸣冤，同僚间也已悄悄传开风声。若不立刻处置，只怕连你半生清誉都要被拖下水。',
    options: [
      {
        id: 'detain-clan', title: '立刻派家丁将族弟锁回，押送官署候审', days: 15,
        outcome: '你大怒之下命人把族弟绑回宅中，当众宣布绝不护短，移送有司依法问罪。族中顿时炸了锅，朝中清流却暗暗赞你刚直。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: -3 }),
          effect('flag', { key: 'gentry-arc-clan-detained' }),
          effect('schedule', { eventId: 'gentry-arc-clan-3', inDays: 180, reason: '族弟家声风波最终收场' }),
        ],
      },
      {
        id: 'pay-victim', title: '连夜备钱向苦主赔罪，先压下官司', days: 15,
        outcome: '你让管事带着重礼与医药钱上门向铺户赔罪，总算把状子拦在了公堂之外。钱袋瘪了一块，街坊间的议论却没能彻底堵住。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-arc-clan-paid' }),
          effect('schedule', { eventId: 'gentry-arc-clan-3', inDays: 180, reason: '族弟家声风波最终收场' }),
        ],
      },
      {
        id: 'public-disown', title: '张贴家告划清干系，申明其所为与己无关', days: 15,
        outcome: '你命人写就声明送往坊正与官署，明言族弟早被逐出书房，一切私行概由其自负。官司未牵连到你，族中长辈却怨你太绝情。',
        effects: [
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'gentry-arc-clan-disowned' }),
          effect('schedule', { eventId: 'gentry-arc-clan-3', inDays: 180, reason: '族弟家声风波最终收场' }),
        ],
      },
    ],
  },
  {
    id: 'gentry-arc-clan-3',
    common: false,
    basis: 'inference',
    source: shrineSource,
    historyNote: '史实：唐代士族重家庙家法与清议声望，宗长常于祠堂立规以正门风。推断：风波平息后大义灭亲参奏保清望、赔钱压案护族亲或祠堂立家规为游戏推演。虚构：家庙议事与族老低头认错场景。',
    roles: ['gentry'], priority: 72, maxPerLife: 1,
    title: '家庙立规，门风风波终有定论',
    text: '又过半载，族弟滋事一案总算尘埃落定。冬日家庙前，族老们低着头齐聚一堂，再没人提当年替族弟求官的旧话。香炉里青烟笔直上升，这一场风波让你看清了门第兴衰的关窍，如今只差你一句话，替这桩家事画上句号。',
    options: [
      {
        id: 'impeach-clean', title: '自请参奏记过，以大义灭亲保全清望', days: 15,
        outcome: '你主动上疏自劾治家不严，请朝廷照律处置族弟。上官见你坦荡，非但未加苛责，反在考课中赞你公私分明，家声由此重振。',
        effects: [
          effect('reputation', { delta: 5 }),
          effect('office', { merit: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-arc-clan-impeached' }),
        ],
      },
      {
        id: 'settle-kin', title: '替族弟还清尾债，打发他回乡种田思过', days: 15,
        outcome: '你掏钱结清了市井尾债，把族弟送回关中老宅看守祖坟，不许再入长安半步。族老们松了口气，你却花了不少心血与钱财。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'gentry-arc-clan-settled' }),
        ],
      },
      {
        id: 'set-house-rule', title: '于家庙刻立家训，严禁族人假借官名', days: 15,
        outcome: '你在家庙碑阴刻下家训：凡假借门第官名滋事者，一律革出宗籍。自此族中子弟收敛了许多，门户清风得以延续。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'gentry-arc-clan-disciplined' }),
        ],
      },
    ],
  },
]
