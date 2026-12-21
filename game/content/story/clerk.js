import { effect } from '../effect.js'
import { birthSkip } from './shared.js'

const childAtHome = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
const noChildAtHome = { not: childAtHome }

const registerSource = {
  title: '《唐律疏议》卷十二·户婚第150条',
  quote: '诸脱户者，家长徒三年；无课役者，减二等；女户，又减三等。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十二',
}
const selectionSource = {
  title: '《唐六典》卷二·尚书吏部',
  quote: '凡流外兵部、礼部举人，郎官得自主之，谓之小选。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷02',
}
const humiliationSource = {
  title: '《旧唐书》卷七十五·张玄素传',
  quote: '太宗尝对朝臣问之曰：“卿在隋何官？”对曰：“县尉。”又问：“未为尉时何官？”对曰：“流外。”又问：“何曹司？”玄素耻之，出阁殆不能步，色如死灰。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷75',
}
const granarySource = {
  title: '《唐律疏议》卷十五·厩库第226条',
  quote: '诸监临主守，以官物私自贷，若贷人及贷之者，无文记，以盗论；有文记，准盗论。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十五',
}

export const clerkStory = [
  {
    id: 'story-clerk-birth', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMax: 2 }, basis: 'fiction',
    historyNote: '流外书吏人家生子、襁褓旁堆放手实副册与朱墨为游戏虚构；唐代州县书手世业习文书之俗见诸敦煌吐鲁番案卷，本幕仅作开篇起点。',
    title: '朱墨堆里的啼声',
    text: '你生在关中县城一户公门书吏人家。父亲在县署户曹当了十几年书手，屋里案头上永远摞着旧手实、麻纸和磨出浅窝的砚台。你刚会抓东西，伸手攥住的不是泥玩具，而是一支沾着朱砂的旧笔。母亲笑着把笔抽走，父亲却叹了口气，说这行当能挣口稳饭，只是门前少了清贵气，往后路怎么走，还得看你自己。',
    options: [
      {
        id: 'register-home', title: '记名县城公门户，记住案头的墨香', days: birthSkip, next: 'story-clerk-child',
        outcome: '你记住了案头的朱墨气味与窗外县鼓的声响。往后半生的起落，都从这间贴近县署的旧屋开始。',
        effects: [
          effect('flag', { key: 'clerk-story-born' }),
          effect('person', { id: 'father', value: { trust: 64 } }),
          effect('person', { id: 'mother', value: { trust: 62 } }),
          effect('person', { id: 'senior-clerk', value: { trust: 58 } }),
        ],
      },
    ],
  },
  {
    id: 'story-clerk-child', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMin: 6, ageMax: 11 }, basis: 'inference',
    source: {
      title: '《唐六典》卷二·尚书吏部',
      quote: '凡流外铨，试书、算、时务。',
      url: 'https://zh.wikisource.org/zh-hans/唐六典/卷02',
    },
    historyNote: '史实：唐代流外铨考校书、算、时务，见《唐六典》卷二。推断：县署书手幼年督课楷书、筹算与律条，以及坊间士人子弟轻视刀笔出身，为据史推演。虚构：父子对白与坊童嘲弄。',
    title: '刀笔、筹算与坊间冷眼',
    text: '你到了开蒙的年纪。父亲每天天没亮就逼你临楷帖、摆算筹、背《唐律》名例，说字不齐整、数不对榫，进不了曹司的门。可同坊读书人家的孩子在巷口碰见你，总要撇撇嘴，笑你是刀笔小吏的种，读再多字也登不上清要。灯下摆着楷帖、五经残卷和父亲带回的仓曹旧簿，你得先挑一样下苦功。',
    options: [
      {
        id: 'calligraphy', title: '苦练楷法与公文程式，夯实吏才', days: 30, next: 'story-clerk-teen',
        outcome: '你把每一笔楷字都写得方正匀称，连县署贴告示的格式也背得滚瓜烂熟。陈典吏看了你的字，点头说这是天生吃曹司饭的手。',
        effects: [
          effect('stat', { key: 'learning', delta: 6 }),
          effect('stat', { key: 'craft', delta: 6 }),
          effect('flag', { key: 'clerk-child-calligraphy' }),
        ],
      },
      {
        id: 'classics', title: '暗读五经，立志走科举正途', days: 30, next: 'story-clerk-teen',
        outcome: '你把借来的经书压在公文底下，夜里熄了大灯凑着油盏默背。父亲没拦你，只说科举路窄，莫把手里这支笔丢了。',
        effects: [
          effect('stat', { key: 'learning', delta: 8 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('study', { value: { stage: 'curious', track: 'classic' } }),
          effect('flag', { key: 'clerk-child-classics' }),
        ],
      },
      {
        id: 'errands', title: '随父跑仓曹市署，先认清衙门门道', days: 30, next: 'story-clerk-teen',
        outcome: '你跟着父亲和陈典吏进出仓门、市署与里正家，哪位书手脾气急、哪处簿册容易出岔，你比同龄人早早看明白。',
        effects: [
          effect('stat', { key: 'ties', delta: 8 }),
          effect('stat', { key: 'intellect', delta: 4 }),
          effect('flag', { key: 'clerk-child-errands' }),
        ],
      },
    ],
  },
  {
    id: 'story-clerk-teen', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMin: 16, ageMax: 20 }, basis: 'inference',
    source: selectionSource,
    historyNote: '史实：唐代州县长官辟署流外佐史、书手，积考后可赴吏部小选，见《唐六典》卷二、卷三十。推断：少年在户曹书手、仓曹书手与辞辟赴州学之间择路为游戏推演。虚构：新任县令补录与陈典吏引荐。',
    title: '新令补录曹司书手',
    text: '新任县令到任，县署户曹与仓曹各缺一名书手，陈典吏替你递了名刺。户曹管手实户籍与赋税簿册，事繁而权稳；仓曹掌官仓粮储出入，油水厚却也最易遭御史核查。偏在这几日，州学也贴出招考贡生的榜文。父亲把旧刀笔匣擦得发亮，说入曹司立刻有禄粟纸笔钱，赴州学则要再熬几年苦日子。',
    options: [
      {
        id: 'household-bureau', title: '受辟入户曹，作流外九品书手', days: 45, next: 'story-clerk-adult',
        outcome: '你在县令案前领了补帖，正式坐进户曹值房。一摞摞手实与户籍册堆到眼前，从此一县丁口田亩都要从你笔下过。',
        effects: [
          effect('office', { value: { status: 'clerk', title: '户曹书手', rank: '流外九品', evaluations: 1 } }),
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'clerk-branch-household' }),
        ],
      },
      {
        id: 'granary-bureau', title: '入仓曹掌粮账出入，见识大宗钱粮', days: 45, next: 'story-clerk-adult',
        outcome: '你进了仓曹值房，日日核验斗斛、仓契与转运脚钱。陈典吏低声嘱你，仓里的账最怕鼠耗与亏空，一笔都不能糊涂。',
        effects: [
          effect('office', { value: { status: 'clerk', title: '仓曹书手', rank: '流外九品', evaluations: 1 } }),
          effect('resource', { key: 'money', delta: 4 }),
          effect('stat', { key: 'intellect', delta: 4 }),
          effect('flag', { key: 'clerk-branch-granary' }),
        ],
      },
      {
        id: 'county-school', title: '辞辟赴州学，先搏一回科举正途', days: 60, next: 'story-clerk-adult',
        outcome: '你婉拒了县署补帖，背起书箱去州学旁听讲经。盘缠花去一截，父亲虽念叨可惜，夜里还是替你把经卷重新装订了一遍。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'learning', delta: 8 }),
          effect('study', { value: { stage: 'school', track: 'classic' } }),
          effect('schedule', { eventId: 'common-exam-notice', inDays: 180, reason: '州县贡举', unique: true }),
          effect('flag', { key: 'clerk-branch-study' }),
        ],
      },
    ],
  },
  {
    id: 'story-clerk-adult', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMin: 24, ageMax: 34 }, basis: 'historical',
    source: registerSource,
    historyNote: '史实：唐代每三岁一造籍，脱户漏口依《唐律疏议》户婚第150、151条科罪，敦煌大历四年手实详载户等丁口。推断：造籍时寡妇求减丁与豪强行贿改户等的两难为游戏推演。虚构：二十贯钱与具体人物对白。',
    title: '造籍年里的两张请托帖',
    text: '逢三年造籍，县署灯火通宵不熄。傍晚散值时，两份请托同时递到你手里：一份是同乡寡妇托人带来的薄礼，她家独子刚满丁年，若照实登籍恐立时被点去远役，家里就要断炊；另一份是城东豪强庄主塞来的二十贯铜钱，求你把庄田少写两顷、户等压低一等。律条明文脱户漏口要治罪，这一笔落下去，两边都盯着你。',
    options: [
      {
        id: 'upright', title: '秉笔直书，两家都按实登籍', days: 30, next: 'story-clerk-humiliation',
        outcome: '你退回二十贯钱，也把寡妇的薄礼原样送还，按田亩丁口逐项据实造册。县令嘉许你办差清慎，城东豪强却从此记恨在心。',
        effects: [
          effect('reputation', { delta: 10 }),
          effect('stat', { key: 'ties', delta: -8 }),
          effect('office', { evaluations: 1, merit: 2 }),
          effect('flag', { key: 'clerk-adult-upright' }),
        ],
      },
      {
        id: 'shelter-widow', title: '拒收豪强贿赂，暗中替寡妇家缓报丁年', days: 30, next: 'story-clerk-humiliation',
        outcome: '你把豪强的钱原封退回，却在寡妇家的手实上替那少年少报了一岁。这桩事瞒过一时，你心里明白，日后若逢州府复核便是一道隐患。',
        effects: [
          effect('reputation', { delta: 8 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('office', { evaluations: 1 }),
          effect('flag', { key: 'clerk-sheltered-widow' }),
        ],
      },
      {
        id: 'take-bribe', title: '收下豪强常例，上下打点抹平簿册', days: 30, next: 'story-clerk-humiliation',
        outcome: '你收了那二十贯钱，分出一半打点同曹，手实上不动声色地抹去了两顷熟田。家里的钱匣骤然沉了，坊间背后却开始叫你衙蠹。',
        effects: [
          effect('resource', { key: 'money', delta: 12 }),
          effect('reputation', { delta: -12 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'clerk-corrupt' }),
        ],
      },
    ],
  },
  {
    id: 'story-clerk-humiliation', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMin: 35, ageMax: 46 }, basis: 'historical',
    source: humiliationSource,
    historyNote: '史实：张玄素以流外起家至三品，太宗当朝追问“未为尉时何官、何曹司”，玄素耻之色如死灰，见《旧唐书·张玄素传》；神功元年（697）敕禁流外入京清要，大历十四年（779）敕禁流外授刺史、县令、录事参军。推断：老吏赴小选遭进士主事当众羞辱后的三条去路为游戏推演。虚构：堂上对白。',
    title: '流外铨堂上的一声冷问',
    text: state => {
      const year = state.clock?.year ?? 755
      const ceiling = year >= 779
        ? '况且大历十四年敕令早下，流外出身不得授刺史、县令与录事参军，哪怕出职入流，多半也止于佐官丞尉。'
        : year >= 697
          ? '况且神功元年敕令在先，流外出身不得任京中清要官，纵使积考入流，也只能在州县佐官里熬资历。'
          : '虽说朝廷眼下尚未严禁流外迁转清要，清流士大夫心里的门第之见却早已根深蒂固。'
      return `十年案牍熬满考课，你终于进了京城吏部流外铨堂。唱名勘籍时，坐堂的进士主事翻完你的考课簿，忽地当着满堂选人冷笑一声，问你未作书手前在何曹司、识得几卷经史。四周顿时响起低笑，你觉得背脊发凉，双腿几乎挪不动步。${ceiling}忍辱入流、辞选入幕，还是回本县守着实权，全看今日一念。`
    },
    options: [
      {
        id: 'enter-official', title: '忍辱据理陈情，凭考课出职入流', days: 45, next: 'story-clerk-crisis',
        outcome: state => {
          const year = state.clock?.year ?? 755
          const note = year >= 779
            ? '依大历旧敕，你此生无缘刺史与县令，却总算以从九品下县尉跨进了流内官籍。'
            : year >= 697
              ? '依神功敕例，京中清要无你之份，但你终究凭实干考课授了从九品下县尉，脱去了流外之名。'
              : '你一字一句答完律例与账目问难，主事虽面色不愉，仍按格授你从九品下县尉，从此踏入流内。'
          return `你稳住呼吸，把十年手实、仓粮与断狱实务对答如流。${note}`
        },
        effects: [
          effect('role', { id: 'official', tags: ['official', 'scholar', 'service'] }),
          effect('office', { value: { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 2, evaluations: 1 } }),
          effect('reputation', { delta: 6 }),
          effect('stat', { key: 'intellect', delta: 4 }),
          effect('flag', { key: 'clerk-entered-official' }),
        ],
      },
      {
        id: 'join-fanzhen',
        title: state => (state.clock?.year ?? 755) >= 711 ? '拂袖辞选，转投藩镇幕府掌案' : '拂袖辞选，转投州府大幕掌案',
        days: 45, next: 'story-clerk-crisis',
        outcome: state => (state.clock?.year ?? 755) >= 711
          ? '你合上考课簿退出铨堂，转赴节度使幕府充任孔目属吏。军镇看重理财治案的实才，没人再拿你的出身说嘴，俸钱也比县署宽裕一倍。'
          : '你合上考课簿退出铨堂，转赴大州都督府幕下掌理簿书。幕主看重你的实务才干，待遇丰厚，再不必看京中清流的脸色。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('stat', { key: 'ties', delta: 8 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'clerk-joined-fanzhen' }),
        ],
      },
      {
        id: 'stay-county', title: '退回本县，安作老典吏独掌簿书', days: 30, next: 'story-clerk-crisis',
        outcome: '你收拾行囊回到关中旧县，接替告老的陈典吏掌管全曹簿书。品阶虽仍在流外，新旧县令轮换，却人人都得先问你一句旧例。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('stat', { key: 'ties', delta: 6 }),
          effect('office', { value: { status: 'clerk', title: '县署典吏', rank: '流外八品' }, evaluations: 1 }),
          effect('flag', { key: 'clerk-stayed-county' }),
        ],
      },
    ],
  },
  {
    id: 'story-clerk-crisis', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMin: 47, ageMax: 58 }, basis: 'historical',
    source: granarySource,
    historyNote: '史实：唐代官物贷借亏空依《唐律疏议》厩库第226条以盗论或准盗论；天宝八载西州仓曹案卷见吐鲁番出土文书，详载上级稽核仓粮亏耗。推断：御史巡按核查旧账时老吏在呈原档、补亏空与改供词之间的抉择为游戏推演。虚构：上官威逼对白。',
    title: '巡按御史的封条',
    text: '深秋时节，州府巡按御史骤至，封存仓曹与户曹近五年簿册。前任上官挪用义仓陈粟留下的亏空眼看藏不住，他连夜把你叫进偏厅，命你按他的意思重抄一份副册，把亏额摊到几户逃户头上，再替一桩牵连其中的旧案改写供词。御史明晨就要升堂对质，你袖里揣着当年偷偷留下的原档副册，手心全是冷汗。',
    options: [
      {
        id: 'expose', title: '交出原档副册，在御史堂前直陈弊端', days: 45, next: 'story-clerk-old',
        outcome: '你在堂上呈出原档副册，把亏空来龙去脉说得一清二楚。贪墨的上官被革职拿问，你也因得罪一众旧僚遭到排挤，熬得大病一场，乡里却记住了你的硬骨头。',
        effects: [
          effect('reputation', { delta: 15 }),
          effect('health', { delta: -6 }),
          effect('stat', { key: 'ties', delta: -6 }),
          effect('flag', { key: 'clerk-crisis-exposed' }),
        ],
      },
      {
        id: 'patch', title: '以律条程式周旋，散财替全曹补齐亏空', days: 45, next: 'story-clerk-old',
        outcome: '你连夜翻出历年耗羡旧例，又把自家大半积蓄填进仓账，硬是在御史查验前把亏空补平。全曹老小躲过牢狱之灾，你的钱匣却见了底。',
        effects: [
          effect('resource', { key: 'money', delta: -10 }),
          effect('stat', { key: 'ties', delta: 10 }),
          effect('reputation', { delta: 4 }),
          effect('flag', { key: 'clerk-crisis-patched' }),
        ],
      },
      {
        id: 'bend-law', title: '顺从上官改写供词，先保住身家性命', days: 30, next: 'story-clerk-old',
        outcome: '你闭着眼按上官的话重抄了副册，又在旧案供词上盖了印。巡按糊涂结案，你安然保住差事与家产，只是往后再提笔时，总觉得指尖发冷。',
        effects: [
          effect('reputation', { delta: -15 }),
          effect('resource', { key: 'money', delta: 4 }),
          effect('flag', { key: 'clerk-bent-law' }),
        ],
      },
    ],
  },
  {
    id: 'story-clerk-old', story: true, line: 'clerk', roles: ['clerk'],
    requires: { ageMin: 60, ageMax: 72 }, basis: 'fiction',
    historyNote: '老吏眼花手颤告老、县令赐酒辞退，以及按有子与无子分写教子赴举、传档学徒或焚册归隐，为游戏虚构；唐代胥吏退老后的家产与文书传承需按墓志与契据另核。',
    title: '放下刀笔的那一日',
    text: '过了花甲，你的眼越发花，提笔抄蝇头小楷时指节不住轻颤。县令在后堂备了一壶薄酒，谢你几十年替县署守着簿册与旧例，准你告老归家。回到旧屋，那只陪了你半辈子的刀笔匣、几大捆亲手抄录的律例判词与衙门往来名录，整整齐齐码在案上。这一身公门本事与几十年攒下的是非，总要有个去处。',
    options: [
      {
        id: 'legacy-child', title: '嘱孩子读书走科举正途，莫再入流外', requires: childAtHome, days: 30, next: null,
        outcome: '你把刀笔匣锁进箱底，将半生积蓄和几箱经史交给孩子，嘱他堂堂正正赴举入仕，别再替人背一辈子流外之名。',
        effects: [
          effect('flag', { key: 'clerk-legacy-scholar' }),
          effect('flag', { key: 'clerk-legacy-child' }),
          effect('object', { id: 'brush-box', value: { condition: 'remembered' } }),
          effect('reputation', { delta: 4 }),
        ],
      },
      {
        id: 'legacy-kin', title: '资助族中后生读书赴举，洗刷公门旧名', requires: noChildAtHome, days: 30, next: null,
        outcome: '屋里没有子女，你把半生积蓄与藏书交托给族中肯读书的后生，叮嘱他走科举正途，将来在堂上不必再看谁的冷眼。',
        effects: [
          effect('flag', { key: 'clerk-legacy-scholar' }),
          effect('flag', { key: 'clerk-legacy-kin' }),
          effect('object', { id: 'brush-box', value: { condition: 'remembered' } }),
          effect('reputation', { delta: 4 }),
        ],
      },
      {
        id: 'legacy-archive', title: '把刀笔匣与律例抄本传给得意学徒', days: 30, next: null,
        outcome: '你唤来曹司里最踏实的年轻书手，把刀笔匣、律例判词抄本和各乡旧例一册册交到他手里。他说往后每回落笔，都会记得你教的规矩。',
        effects: [
          effect('flag', { key: 'clerk-legacy-archive' }),
          effect('object', { id: 'brush-box', value: { condition: 'shared' } }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 3 }),
        ],
      },
      {
        id: 'legacy-burn', title: '焚毁私藏旧账，只留一卷干净律例归乡', days: 30, next: null,
        outcome: '你在院中架起铜盆，把几十年私藏的旧账与人情条子一页页化作飞灰，只留一卷干净的《唐律》压在枕边。恩怨到此为止，余年再无是非。',
        effects: [
          effect('flag', { key: 'clerk-legacy-burn' }),
          effect('object', { id: 'register-copy', value: { condition: 'remembered' } }),
          effect('health', { delta: 2 }),
          effect('reputation', { delta: 2 }),
        ],
      },
    ],
  },
]
