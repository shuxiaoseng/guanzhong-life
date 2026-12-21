import { effect } from '../../effect.js'

const childAtHome = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
const noChildAtHome = { not: childAtHome }

const shizuzhiSource = {
  title: '《旧唐书》卷六十五·高士廉传',
  quote: '贞观十二年，高士廉等修《氏族志》成，以皇族为首，外戚次之，降崔民干为第三等。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷065',
}
const banMarriageSource = {
  title: '《资治通鉴》卷二百·显庆四年',
  quote: '禁七姓十家不得自为昏，仍禁受陪门财。然其族望为时所重，潜相聘娶，天子不能禁。',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷200',
}
const peimencaiSource = {
  title: '《唐会要》卷八十三·嫁娶',
  quote: '山东士人尚阀阅，嫁娶必多取资财，谓之陪门财，朝廷屡禁而不能绝。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷083',
}
const corveeSource = {
  title: '《唐六典》卷三·尚书户部',
  quote: '凡天下之户，唯品官及勋官课役有优免，白衣民户咸依等第充差科。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
}
const genealogySource = {
  title: '《新唐书》卷七十一上·宰相世系表',
  quote: '唐世士大夫重谱牒，房支昭穆历世相承，常加校录修补。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷071上',
}
const xingjuanSource = {
  title: '《唐摭言》卷一·散序进士',
  quote: '举子将赴省试，多录所作诗文投献公卿名士，谓之行卷。',
  url: 'https://zh.wikisource.org/zh-hans/唐摭言/卷01',
}
const ritualSource = {
  title: '《大唐开元礼》卷一百三十八·凶礼',
  quote: '山东旧族素娴吉凶仪注，凡丧祭礼数，乡里多以清门为式。',
  url: 'https://zh.wikisource.org/zh-hans/大唐開元禮/卷138',
}
const heirloomSource = {
  title: '《历代名画记》卷二·论鉴识收藏购求阅玩',
  quote: '世家没落者，往往斥卖祖藏法书名帖以济岁计，市贾竞购之。',
  url: 'https://zh.wikisource.org/zh-hans/歷代名畫記/卷02',
}
const clanSchoolSource = {
  title: '《新唐书》卷一百九十九·柳冲传',
  quote: '旧族聚居，多设家塾族学，教子弟以礼法经史，虽寒素不废。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷199',
}
const emperorMarriageSource = {
  title: '《资治通鉴》卷二百四十五·开成三年',
  quote: '上尝叹曰：民间修昏姻，不计官品而上阀阅，我家二百年天子，顾不及崔、卢耶！',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷245',
}
const elderGenealogySource = {
  title: '《全唐文》卷九百九十六·唐故怀州司马墓志（据开元十年出土志意）',
  quote: '暮年整编先人遗文五卷与房支谱牒，付后辈藏之，以贻家风。',
  url: 'https://zh.wikisource.org/zh-hans/全唐文',
}

const aristocratTexts = {
  'aristocrat-peimencai-offer': [
    '一位暴发不久的寒门新贵托官媒上门，替自家儿女向你房支求亲，礼单上赫然写着厚重陪门财与十匹上等蜀锦。家中旧债正催得紧，接下这门亲事立刻就能松一口气；可大房族叔沉着脸坐在一旁，直说若收陪门财便是卖婚辱祖，往后在五姓清流圈里再也抬不起头。',
    '秋风渐凉，又有一位西市豪商的亲家托媒登门，话里话外愿出重金作陪门财，只求联上你家郡望门第替后辈镀一层清名。账房里这个季度的祭祀钱还差着一截，拒之门外能保住清门傲骨，收下厚礼却能立刻把漏雨的宗祠西厢修好。',
    '媒婆捧着红帖在正堂外候了半日，说城南一位新升任的武官愿出双倍聘礼求结秦晋，明言只要你家肯点头，陪门财当场现结。屋里炭火将尽，清望当不了饭吃，可先人留下的门风匾额就在头顶悬着，收与不收，叫人进退两难。',
  ],
  'aristocrat-corvee-shock': [
    '腊月将近，县里里正带着公人叩响旧宅大门，摊开户籍簿要你家出丁充修渠差科。你家虽有千年郡望，却已两代没有现役品官，按律全无免役特权。雇人代役要掏出一笔现钱，不肯出钱便只能硬着头皮捧出宗谱与里正争辩，反倒容易招来街坊讥笑。',
    '县署新派下冬季驿站草料与夫役差科，里正丝毫不顾你家正堂悬着的旧朝匾额，按四等民户把名字写进了差科簿。大房族叔气得胡须发抖，骂如今世道轻贱清门；可律令白纸黑字写着无现官不免役，咬牙出钱雇替还是据理抗辩，你得立刻应付。',
    '春汛刚过，县里催派疏浚官渠的杂徭，公人把催帖直接贴在了你家斑驳的影壁上。门前围观的坊民窃窃私语，说昔日高门如今也要和百姓一同出差。为了保住体面，只能挤出捉襟见肘的现钱雇人顶役，或干脆硬扛着不去，等着县里加罚。',
  ],
  'aristocrat-genealogy-repair': [
    '梅雨过后开箱晾书，你发现家藏的房支宗谱已被蛀虫咬出好几个洞，几页前朝世系字迹模糊难辨。请长安名手精抄校勘需要一笔不小的润笔与好纸钱；偏偏大房族叔又提议，趁着重修宗谱，干脆把那几个已经沦落去市井经商的旁支名字一并剔除，以保清门纯净。',
    '宗祠库房受潮，历代先人手泽与房支世系册发了霉点，再不重抄装裱怕要彻底散页。请熟手书工细细校录耗钱费力，自己动手抄补又怕笔力不及；族中长老趁机递来纸条，劝你删去几户曾与寒门通婚的远支，免得污了郡望清册。',
    '岁末祭祖前清点谱牒，几卷百年旧谱线脚崩裂，纸边一碰就碎。修谱本是旧士族头等体面事，重买好宣纸延请名手校勘要掏空大半积蓄；若顺着族叔心意把穷困改业的旁支删去，虽然省些纸墨，却难免寒了同宗骨肉的心。',
  ],
}

const rotateAristocrat = (state, id) => {
  const list = aristocratTexts[id]
  return list[(state.eventState?.counts?.[id] ?? 1) % list.length]
}

export const aristocratEvents = [
  {
    id: 'aristocrat-shizuzhi-638',
    tier: 'node',
    basis: 'historical',
    source: shizuzhiSource,
    historyNote: '史实：贞观十二年（638）高士廉等奉敕修《氏族志》，以皇族、外戚居首，将山东崔氏降为第三等，见《旧唐书》高士廉传。推断：宗祠内族人群情激愤，劝族人顺势科举入仕或闭门抗议为游戏推演。虚构：宗祠议事细节。',
    stages: ['young', 'middle'], roles: ['aristocrat'], priority: 54,
    weight: 8, cooldownDays: 1440, maxPerLife: 1,
    requires: { yearMin: 638, yearMax: 658, ageMin: 16 },
    title: '《氏族志》颁行，宗祠哗然',
    text: '贞观《氏族志》抄本传到坊里，朝廷明旨以皇族为第一等、外戚次之，把昔日首屈一指的山东旧姓压到三等。宗祠里顿时群情激愤，几个血气方刚的族兄拍案大骂，主张阖族闭门谢客、绝不向新朝低头；也有人冷眼叹息，说空守旧名斗不过天子朱笔，不如顺势读书入仕。',
    options: [
      {
        id: 'adapt-office', title: '劝族人顺势读书入仕，以实权护清望', days: 18,
        outcome: '你在宗祠里直言，唯有子弟凭真学问考入新朝清要，郡望才能真正不坠。几位务实的长辈暗暗点头，顽固族老却冷哼了一声。',
        effects: [
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('stat', { key: 'learning', delta: 3 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'aristocrat-shizuzhi-seen' }),
        ],
      },
      {
        id: 'protest-closed', title: '附和宗祠闭门清议，绝不向新贵低头', days: 15,
        outcome: '你随族老一起闭门谢客，在士林清议里赢得一身傲骨之名，只是与新朝官署的来往愈发疏远。',
        effects: [
          effect('reputation', { delta: 6 }),
          effect('stat', { key: 'ties', delta: -4 }),
          effect('flag', { key: 'aristocrat-shizuzhi-seen' }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-ban-marriage-659',
    tier: 'node',
    basis: 'historical',
    source: banMarriageSource,
    historyNote: '史实：显庆四年（659）朝廷修《姓氏录》并下诏禁七姓十家自为婚姻、禁受陪门财，然时人反呼为“禁婚家”，媒聘愈盛，见《资治通鉴》卷二百。推断：面对禁婚家招牌在借机抬价与严守门风间抉择为游戏推演。虚构：媒婆登门对白。',
    stages: ['young', 'middle'], roles: ['aristocrat'], priority: 54,
    weight: 8, cooldownDays: 1440, maxPerLife: 1,
    requires: { yearMin: 659, ageMin: 18 },
    title: '显庆禁婚诏与禁婚家招牌',
    text: '朝廷颁行《姓氏录》与显庆禁婚诏，明令七姓十家不得自为婚姻，也不许索取陪门财。谁料诏书一下，坊间反倒把榜上有名的旧族尊为禁婚家，媒婆几乎踏破你家门槛。有人劝你趁着这块金字招牌暗抬聘礼救济家计，大房族叔却坚持严守礼法门风、不沾铜臭。',
    options: [
      {
        id: 'keep-honor', title: '严守清门礼法，绝不借禁婚诏抬价卖婚', days: 15,
        outcome: '你命仆人婉拒了所有带着重金试探的媒婆，只在同门旧识间以礼相交。家计依旧清苦，门庭清誉却越发响亮。',
        effects: [
          effect('reputation', { delta: 8 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'aristocrat-ban-659-seen' }),
        ],
      },
      {
        id: 'quiet-profit', title: '默许媒人暗通厚礼，借禁婚家名头贴补家用', days: 15,
        outcome: '你没有明言索财，却默许媒人把富室送来的厚重节礼收进账房。家里的旧欠轻了不少，士林背后却多了几句议论。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('reputation', { delta: -6 }),
          effect('flag', { key: 'aristocrat-ban-659-seen' }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-emperor-marriage',
    tier: 'node',
    basis: 'historical',
    source: emperorMarriageSource,
    historyNote: '史实：唐文宗叹息“我家二百年天子，顾不及崔、卢耶”，郑覃宁以孙女嫁九品官崔皋而不结皇亲，见《资治通鉴》卷二四五。推断：听闻宗室权贵向清门求亲时在支持守望与劝族变通间抉择为游戏推演。虚构：族议场景。',
    stages: ['young', 'middle', 'elder'], roles: ['aristocrat'], priority: 52,
    weight: 7, cooldownDays: 1440, maxPerLife: 1,
    requires: { yearMin: 827, ageMin: 24 },
    title: '二百年天子，顾不及崔卢',
    text: '长安坊间疯传，天子欲为宗室择娶山东旧族女，旧族长老却宁可把孙女嫁给九品小官同门，引得天子慨叹二百年李唐天子竟不及崔卢。如今也有一位宗室贵戚托人向你房支探问亲事，宗祠聚议，众人都在等你表态：是誓守旧望婉拒贵戚，还是劝族人顺势变通？',
    options: [
      {
        id: 'decline-royal', title: '附议守住五姓清望，婉辞宗室贵戚求亲', days: 18,
        outcome: '你以“门风素简、不敢高攀天潢”为词婉言谢绝，把族女许配给了一户清贫同门。长安清流交口称誉，贵戚那边却记下了这笔冷账。',
        effects: [
          effect('reputation', { delta: 10 }),
          effect('stat', { key: 'ties', delta: -4 }),
          effect('flag', { key: 'aristocrat-emperor-marriage-seen' }),
        ],
      },
      {
        id: 'accept-flexible', title: '劝族老审时度势，结好宗室护佑门庭', days: 18,
        outcome: '你劝服族中长辈放下过往成见，与宗室贵戚结下姻亲。老辈人虽唏嘘不已，你房支在京中的处境却宽裕稳当了许多。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('stat', { key: 'ties', delta: 8 }),
          effect('reputation', { delta: -5 }),
          effect('flag', { key: 'aristocrat-emperor-marriage-seen' }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-elder-genealogy',
    tier: 'node',
    basis: 'historical',
    source: elderGenealogySource,
    historyNote: '史实：开元十年（722）怀州司马慎微与李氏合葬墓志记晚辈整编遗文五卷，唐代士族晚年重视谱牒与家学遗文传承。推断：晚年把最后一份宗谱与遗文交予子孙或族侄、并写下训诫为游戏推演。虚构：具体交接对白。',
    stages: ['elder'], roles: ['aristocrat'], priority: 52,
    weight: 8, cooldownDays: 1080, maxPerLife: 1,
    requires: { ageMin: 60 },
    title: '灯下最后一次校宗谱',
    text: '年过花甲，你的眼力已不如从前，仍戴着老花眼光在油灯下把最后一份房支宗谱与家学遗文逐页校对完毕。半生见过旧门阀的清贵与窘迫，也见过无数只恋血统却不学无术的族人沦落街头。合卷之前，你要在谱末写下留给后辈的最后一句家训。',
    options: [
      {
        id: 'hand-child-scholar', title: '把宗谱交予孩子，训示以读书骨气立身', requires: childAtHome, days: 15,
        outcome: '你握着孩子的手在谱末落墨，告诫他莫把前朝郡望当饭吃，唯有读书明理与清白做人，才配得上这卷宗谱。',
        effects: [
          effect('reputation', { delta: 6 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('flag', { key: 'aristocrat-elder-handed' }),
        ],
      },
      {
        id: 'hand-kin-scholar', title: '把宗谱托付族侄，训示莫忘家学与骨气', requires: noChildAtHome, days: 15,
        outcome: '屋里没有子女，你将重校的宗谱与几卷遗文郑重交到好学的族侄手中，嘱他凭真学问立身，莫让先人书香断绝。',
        effects: [
          effect('reputation', { delta: 6 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('flag', { key: 'aristocrat-elder-handed' }),
        ],
      },
      {
        id: 'urge-pragmatic', title: '写下变通之训，准许后人务实治生不必拘泥旧格', days: 15,
        outcome: '你在谱末写明“世移则法变，读书治生皆可安身”。几百年旧规在你笔下松了一扣，后辈们读完都长长舒了口气。',
        effects: [
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'aristocrat-elder-pragmatic' }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-peimencai-offer',
    tier: 'daily',
    basis: 'historical',
    source: peimencaiSource,
    historyNote: '史实：唐代山东士族婚嫁索取资财谓之“陪门财”，朝廷屡禁不止，见《唐会要》卷八十三。推断：日常遇新贵或富商托媒奉陪门财求亲时的权衡为游戏推演。虚构：礼单数额与对白。',
    stages: ['young', 'middle'], roles: ['aristocrat'], priority: 42,
    weight: 9, cooldownDays: 420, maxPerLife: 3,
    title: '媒人递来的陪门财帖',
    text: state => rotateAristocrat(state, 'aristocrat-peimencai-offer'),
    options: [
      {
        id: 'reject', title: '原帖退回，宁守清贫绝不卖婚', days: 8,
        outcome: '你把厚重礼单原封退还媒人，客气却坚决地谢绝了这门亲事。家里开销依旧紧巴，清门名声却稳稳守住了。',
        effects: [
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: -1 }),
        ],
      },
      {
        id: 'accept', title: '暗收一笔陪门财贴补宗祠与旧债', days: 10,
        outcome: '你叹了口气收下礼帖，替族中旁支应下这门亲事。现钱进门解了燃眉之急，清流圈里却传开了你家贪财的话柄。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('reputation', { delta: -6 }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-corvee-shock',
    tier: 'daily',
    basis: 'historical',
    source: corveeSource,
    historyNote: '史实：依唐令，仅现役或致仕品官之家享有课役优免，无现官的旧士族支系与编户民同样承担差科，见《唐六典》卷三。推断：里正登门催科时雇人代役或据谱争辩的窘迫为游戏推演。虚构：具体差科事由。',
    stages: ['young', 'middle'], roles: ['aristocrat'], priority: 42,
    weight: 9, cooldownDays: 420, maxPerLife: 3,
    requires: { not: { classTags: ['household:exempt-corvee'] } },
    title: '无现官免役，里正登门催差',
    text: state => rotateAristocrat(state, 'aristocrat-corvee-shock'),
    options: [
      {
        id: 'hire-sub', title: '咬牙凑钱雇人代役，先保住旧族体面', requires: { minResource: { money: 2 } }, days: 8,
        outcome: '你从捉襟见肘的钱匣里数出雇役钱交与里正，总算没让本房男丁扛着锹镐去官渠上抛头露面。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'argue-lineage', title: '捧出宗谱与里正争辩，不肯屈服', days: 10,
        outcome: '你引经据典与里正争了半晌，里正冷笑着指指律条，照旧把名字记在簿上。围观坊民窃笑，最后还得交一笔折色罚钱。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-genealogy-repair',
    tier: 'daily',
    basis: 'historical',
    source: genealogySource,
    historyNote: '史实：唐代士族极重修谱校勘，房支世系历世相承，见《新唐书》宰相世系表。推断：重抄虫蛀宗谱时斥资延请名手或顺从族叔剔除经商旁支为游戏推演。虚构：虫蛀细节与对白。',
    stages: ['young', 'middle', 'elder'], roles: ['aristocrat'], priority: 40,
    weight: 9, cooldownDays: 450, maxPerLife: 3,
    title: '虫蛀宗谱，重抄校勘',
    text: state => rotateAristocrat(state, 'aristocrat-genealogy-repair'),
    options: [
      {
        id: 'repair-all', title: '斥资请名手重抄，保留全部旁支世系', requires: { minResource: { money: 3 } }, days: 15,
        outcome: '你买来上等麻纸请书工细细校抄，一个穷困旁支也没删。宗谱焕然一新，连远支族人都来向你致谢。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: 3 }),
        ],
      },
      {
        id: 'prune-branch', title: '顺从族叔意，剔除沦落经商的旁支省纸墨', days: 12,
        outcome: '你亲手抄补宗谱，按族叔的意思抹去了两户在西市开铺的远亲。清门谱册看着齐整了，同宗情分却从此淡了一截。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: -4 }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-xingjuan-pride',
    tier: 'daily',
    basis: 'historical',
    source: xingjuanSource,
    historyNote: '史实：唐代进士科盛行“行卷”，举子须抄录诗文投献主考与公卿名士，见《唐摭言》卷一。推断：旧士族子弟面对寒门出身主考时是否肯低头投递行卷为游戏推演。虚构：同辈劝说对白。',
    stages: ['young', 'middle'], roles: ['aristocrat'], priority: 40,
    weight: 8, cooldownDays: 450, maxPerLife: 2,
    title: '省试前夕的行卷抉择',
    text: '秋闱与省试将近，长安坊间满是奔走投递行卷的举子。今年礼部知贡举的主考偏偏是寒门科举出身，同辈们都劝你抄录得意诗赋登门干谒。你是五姓清门之后，肯不肯弯腰向寒门出身的主考递上这卷诗稿，成了摆在案头的难事。',
    options: [
      {
        id: 'submit-scroll', title: '放下身段抄录诗卷，以礼登门投递行卷', days: 12,
        outcome: '你工整抄就十首律诗递进主考府邸，不卑不亢行了晚辈礼。主考读完赞你颇有家学底蕴，你的诗名很快传开了。',
        effects: [
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'keep-pride', title: '不肯折节干谒，静坐书斋凭考场真章', days: 12,
        outcome: '你把写好的诗卷压回箱底，只埋头温习经史诗赋。同辈笑你迂腐，清流老友却暗暗佩服你守着高门傲气。',
        effects: [
          effect('stat', { key: 'learning', delta: 4 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-ritual-funeral',
    tier: 'daily',
    basis: 'historical',
    source: ritualSource,
    historyNote: '史实：唐代山东旧士族素以精通吉凶仪注闻名，乡里大户常慕名仿效或延请指导，见《大唐开元礼》及《新唐书》柳冲传。推断：乡里豪强丧事重金请旧士族主礼时的取舍为游戏推演。虚构：豪强登门细节。',
    stages: ['young', 'middle', 'elder'], roles: ['aristocrat'], priority: 38,
    weight: 8, cooldownDays: 420, maxPerLife: 3,
    title: '豪强丧事请主礼',
    text: '邻坊一户暴发豪强家主病故，孝子不惜重金派管事上门，恳请你出面主持丧祭仪注，好替灵堂撑起一份清门体面。礼金厚得足够自家半岁嚼用，可对方拟定的丧仪多有僭越逾制之处，收钱替人主礼易惹清议笑话，当面斥责又白白丢了现钱。',
    options: [
      {
        id: 'preside-strict', title: '收下润笔出面主礼，但须按古礼裁去僭越', days: 10,
        outcome: '你应下请托，当场按古礼删去他们僭越的仪仗排场。豪强虽觉少了些排面，却对你的渊博服气，照数奉上了润笔钱。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
      {
        id: 'refuse-usurp', title: '斥其丧仪僭越礼法，坚辞不受润笔', days: 6,
        outcome: '你合上礼单直言“礼不可卖”，将厚礼原封退回。管事悻悻离去，坊间士人却都说你家清骨犹存。',
        effects: [
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-sell-heirloom',
    tier: 'daily',
    basis: 'historical',
    source: heirloomSource,
    historyNote: '史实：唐代没落世家典卖祖藏前朝法书名帖以济岁计，西市书画古玩铺竞相收购，见《历代名画记》卷二。推断：岁末无钱置办祭品与交税时卖帖或举债的抉择为游戏推演。虚构：名帖价格与对白。',
    stages: ['young', 'middle', 'elder'], roles: ['aristocrat'], priority: 38,
    weight: 8, cooldownDays: 450, maxPerLife: 3,
    title: '岁末典卖前朝名帖',
    text: '岁末将至，宗祠冬祭的牺牲祭品与县里秋税尾欠同时压在案头，钱匣里却已见了底。箱底还压着一卷前朝名家手书残帖，西市书画铺掌柜早放话愿出高价收买。卖给市井商贾实在愧对先人，咬牙向亲旧举债硬撑又怕来年利滚利更难脱身。',
    options: [
      {
        id: 'sell-rubbing', title: '忍痛将旧藏名帖卖与西市铺户，先解岁末之急', days: 10,
        outcome: '你趁暮色把残帖送进西市，数回一贯贯铜钱置齐了祭品并结清税欠。摸着空了一角的樟木箱，心里空落落的。',
        effects: [
          effect('resource', { key: 'money', delta: 7 }),
          effect('reputation', { delta: -3 }),
        ],
      },
      {
        id: 'borrow-keep', title: '死守先人手泽不卖，举债硬撑过冬', days: 8,
        outcome: '你把名帖重新锁回箱底，低声向旧识借了一笔现钱应付祭祀与赋税。祖传旧物保住了，账上的债务又厚了一层。',
        effects: [
          effect('resource', { key: 'debt', delta: 4 }),
          effect('reputation', { delta: 3 }),
        ],
      },
    ],
  },
  {
    id: 'aristocrat-clan-school',
    tier: 'daily',
    basis: 'historical',
    source: clanSchoolSource,
    historyNote: '史实：唐代旧士族重视家塾族学，虽家道中落仍尽量维持子弟经史礼法教育，见《新唐书》柳冲传。推断：缩减自家用度补贴族学或只顾本房为游戏推演。虚构：纸墨费用与学童情景。',
    stages: ['young', 'middle', 'elder'], roles: ['aristocrat'], priority: 38,
    weight: 8, cooldownDays: 450, maxPerLife: 3,
    title: '族学断了纸墨钱',
    text: '宗祠偏院里的族学眼看开不下去了，几户寒素房支的子弟连麻纸和松烟墨都买不起，眼巴巴等着辍学回家打零工。族叔来找你商量，若肯缩减自家日常用度出钱添置纸墨，还能让这批孩子继续读经备考；若只顾本房温饱，族学今冬便要关门。',
    options: [
      {
        id: 'fund-school', title: '缩减自家用度，买纸墨撑起族学', requires: { minResource: { money: 2 } }, days: 12,
        outcome: '你省下家里半季酒肉钱，买来麻纸笔墨送进祠堂偏院。次日清晨，斑驳的老宅外又响起了琅琅读书声。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 6 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'ties', delta: 3 }),
        ],
      },
      {
        id: 'keep-own', title: '自家亦捉襟见肘，只留旧书给本房读', days: 8,
        outcome: '你实话实说家中也难以为继，只把几卷旧注疏借给勤奋的后生抄读。族学勉强散了，你心里也添了几分愧疚。',
        effects: [
          effect('stat', { key: 'ties', delta: -2 }),
          effect('reputation', { delta: -1 }),
        ],
      },
    ],
  },
]
