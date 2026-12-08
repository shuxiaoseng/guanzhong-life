import { effect } from '../../effect.js'

const marketSource = {
  title: '《唐六典》卷二十·太府寺',
  quote: '以二物平市，以三贾均市。精为上贾，次为中贾，粗为下贾。凡与官交易及悬平赃物，并用中贾。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷20',
}
const taxSource = {
  title: '《唐会要》卷八五·定户等第',
  quote: '每至定户之时，宜委县令与村乡对定，审于众议，察以资财……每有差科，先从高等。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷085',
}
const granarySource = {
  title: '《唐六典》卷二十·常平署',
  quote: '凡岁丰穰，谷贱，人有余，则籴之；岁饥馑，谷贵，人不足，则粜之。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷20',
}
const measureSource = {
  title: '《唐六典》卷十九·司农寺',
  quote: '凡受租皆于输场对仓官、租纲吏人执筹数函，其函大五斛，次三斛，小一斛。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷19',
}
const contractSource = {
  title: '《唐律疏议》卷二十六·杂律',
  quote: '诸负债违契不偿，一匹以上，违二十日笞二十，二十日加一等，罪止杖六十；三十匹，加二等；百匹，又加三等。各令备偿。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六',
}
const waterSource = {
  title: '《唐六典》卷七·工部水部',
  quote: '凡水有溉灌者，碾硙不得与争其利……凡用水自下始。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷07',
}
const millSource = {
  title: '《唐会要》卷八十九·硙碾',
  quote: '开元九年正月。京兆少尹李元纮奏。疏三辅诸渠。王公之家。缘渠立硙。以害水功。一切毁之。百姓大获其利。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷089',
}
const landSource = {
  title: '《唐律疏议》卷十二·户婚',
  quote: '诸卖口分田者，一亩笞十，二十亩加一等，罪止杖一百；地还本主，财没不追。即应合卖者，不用此律。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十二',
}
const hireSource = {
  title: '《唐会要》卷八十六·街巷',
  quote: '贞元四年二月敕。京城内庄宅使界诸街坊墙。有破坏。宜令取两税钱和雇工匠修筑。不得科敛民户。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷086',
}
const marriageSource = {
  title: '《大唐开元礼》卷一百二十五·六品以下婚·纳徵',
  quote: '某有先人之礼，束帛俪皮，使某也请纳徵。',
  url: 'https://www.shidianguji.com/book/SK1157/chapter/1llq0eu2xk56n',
}
const splitSource = {
  title: '《唐律疏议》卷十二·户婚',
  quote: '诸祖父母、父母在，而子孙别籍、异财者，徒三年。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十二',
}
const funeralSource = {
  title: '《大唐开元礼》卷一百四十七·六品以下丧之二',
  quote: '引二披二铎二。画翣二。',
  url: 'https://www.shidianguji.com/book/SK1157/chapter/1llq0ffvlfsq2',
}

const wealthyTexts = {
  'wealthy-rent-collect': [
    '场院晒满新谷，佃户挑着担子排队。赵伯在你耳边说，东头那家今年死了牛，西头那家却瞒了收成。租子是照旧收，还是当面减几户？斗斛摆在檐下，账册翻到最后一页，谁都等着你落笔。你合上账册，先问了赵伯一句，才落笔。',
    '秋雨前最后一场收租。仓门开着，斗斛摆在檐下，佃户的眼睛都看着你手里的账。今年收成有厚有薄，减谁不减谁，往后都要被记住。赵伯把名册往前推了推，说雨就要来了。你让赵伯把斗斛再验一遍，才开仓。',
    '秋收开镰，赵伯把佃户的名册和今年的租数摆在廊下。有人家的谷子被风刮倒，求减一成；也有人照旧挑来新粟。你要在仓房、佃户和自家账上找一个平衡。母亲在里屋听着，没有出来。赵伯把笔递到你手里。',
  ],
  'wealthy-shop-ledger': [
    '城中铺面送来一季的流水。赵伯说，布帛价稳，粟米却涨；有客商想赊一批货，也有老主顾要退次等绢。账上的每一笔，都要你点头。柜上的斗秤刚校过，掌柜还在等你回话。掌柜把新到的样绢铺在柜上。',
    '你到铺里对账，柜上摆着新旧两本簿子。掌柜说西市近来查得紧，斗秤要校，赊账要立券。一个陌生客商在门外等着，说有一批南货可合伙。你翻开旧簿，墨迹已经有些淡了。你让他先把客商请进来，再谈合伙的事。',
    '铺门刚开，牙人带着客商来看货。账上有一笔旧欠拖了两年，客人却说愿用现钱再进一批。收旧欠还是做新买卖，你只能先挑一样。掌柜把两本账并排摊开，等你的话。牙人在旁边催着开价，你却不急着应。',
  ],
}

const rotateWealthy = (state, id) => {
  const list = wealthyTexts[id]
  return list[(state.eventState?.counts?.[id] ?? 1) % list.length]
}

export const wealthyEvents = [
  {
    id: 'wealthy-rent-collect',
    basis: 'inference',
    source: { title: '项目史料整理《唐代职业与出身名册》', quote: '庄园佃户：庄园佃户，依庄主与租约。', url: 'https://github.com/shuxiaoseng/guanzhong-life/blob/master/docs/唐代史料与律法/唐代职业与出身名册.md' },
    historyNote: '史实：项目名册据唐代庄田与租佃材料列有庄园佃户，其耕作依庄主与租约。推断：秋收按租册收租、受灾户减租为游戏推演。虚构：赵伯报租、佃户排队与具体对白。',
    heritageText: '你转任在外，赵伯捎信来，说秋收已开镰，佃户排队等减租。信里附了租册和受灾户名单，请你拿主意：足额收、减几户，还是等他亲自下田核过再说？庄上几十户人家都等着你一句回话，才好开仓收谷。',
    stages: ['young', 'middle'], seasons: ['autumn'], roles: ['wealthy'], priority: 32,
    weight: 8, cooldownDays: 90, maxPerLife: 5,
    requires: { notFlag: 'wealthy-story-sold-far' },
    title: '秋收开镰，租册摊在廊下',
    text: state => rotateWealthy(state, 'wealthy-rent-collect'),
    options: [
      {
        id: 'full', title: '按旧例足额收，先保住家底', days: 12,
        outcome: '斗斛一担担量过去，仓房又满了。佃户没有多话，只是走的时候比来时慢。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('resource', { key: 'food', delta: 3 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'wealthy-rent-full' }),
        ],
      },
      {
        id: 'lenient', title: '受灾户减一成，余户照旧', days: 12,
        outcome: '你让赵伯在租册上添了几笔减数。仓里少进一些，田埂上却有人肯替你把倒伏的谷子扶起来。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-rent-lenient' }),
        ],
      },
      {
        id: 'survey', title: '亲自下庄看禾，再定租数', days: 18,
        outcome: '你走了几处田，鞋上沾满泥。哪一块真受了旱，哪一块只是叫苦，你心里有了数，减租也减得明白。',
        effects: [
          effect('health', { delta: -1 }),
          effect('resource', { key: 'money', delta: 1 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'wealthy-rent-surveyed' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-shop-ledger',
    basis: 'inference',
    source: marketSource,
    historyNote: '史实：两京诸市署以二物平市、三贾均市，官交易用中贾，见《唐六典》卷二十。推断：铺面查账、校斗秤、赊货与旧欠为游戏推演。虚构：掌柜、牙人与客商的对白。',
    heritageText: '你居官在外，城中掌柜送账来，说布帛价稳、粟米却涨，有客商要赊货，也有老主顾要退次等绢。账上每一笔都等你点头，你只能就着信纸逐条批回。掌柜说西市查得紧，斗秤也要重新校过，赊账还得立券。',
    stages: ['young', 'middle'], roles: ['wealthy'], priority: 30,
    weight: 8, cooldownDays: 75, maxPerLife: 4,
    title: '城中铺面送来一季流水',
    text: state => rotateWealthy(state, 'wealthy-shop-ledger'),
    options: [
      {
        id: 'cash', title: '只做现钱，不赊新客', days: 10,
        outcome: '你把赊账的条子推回去，只收现钱。客人少了一桩，柜上的钱却当日就点清了。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'wealthy-shop-cash' }),
        ],
      },
      {
        id: 'credit', title: '赊一半给老客商，换长期往来', days: 15,
        outcome: '老客商把一半货款记在簿上，答应下季连本带利送来。你少收一笔现钱，多了一个肯再进门的铺户。',
        effects: [
          effect('resource', { key: 'money', delta: 1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('person', { id: 'merchant', value: { name: '客商', role: 'merchant', trust: 60, known: true } }),
          effect('flag', { key: 'wealthy-shop-credit' }),
        ],
      },
      {
        id: 'inspect', title: '先校斗秤、查旧欠，再谈买卖', days: 15,
        outcome: '你把铺里的斗秤逐一校过，又翻出两年前的旧欠。客人等在门外，柜上的账却先清了一遍。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'wealthy-shop-audited' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-charity-porridge',
    basis: 'inference',
    source: granarySource,
    historyNote: '史实：唐代常平署掌平籴仓储，岁饥谷贵则粜，见《唐六典》卷二十。推断：私庄在荒年设粥棚或减价售粮为游戏推演，不能等同于官仓常平。虚构：粥棚、斗斛与饥民的具体场景。',
    heritageText: '你转职在外，庄上捎信说岁饥，门外有人敲门。仓里还有陈粟，账上却记着来年种子。赵伯问：设粥棚、开仓平粜，还是闭门先顾自家过冬？门外的人从早站到晚，雪一直没有停，几个孩子冻得直哭，赵伯不忍。',
    stages: ['young', 'middle', 'elder'], seasons: ['winter', 'spring'], roles: ['wealthy'], priority: 34,
    weight: 7, cooldownDays: 180, maxPerLife: 3,
    title: '岁饥，庄门外有人敲门',
    text: '入冬后粮价又涨，庄门外从早到晚有人敲门。仓里还有陈粟，账上却记着来年的种子和佃租。设粥棚能先救眼前的人，开仓平粜能换回一点现钱，闭门不施则能保住自家过冬的粮。赵伯把仓钥匙放在你手边，没有说话。',
    options: [
      {
        id: 'porridge', title: '设粥棚，先救眼前的人', days: 30,
        outcome: '庄门外支起两口大锅，粥稀，却一直冒着热气。来的人排到田埂上，走时有人朝院里作一个揖。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('resource', { key: 'food', delta: -2 }),
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'wealthy-charity-porridge' }),
        ],
      },
      {
        id: 'cheap-grain', title: '开仓平粜，按低于市价出售', days: 25,
        outcome: '你让人按低于市价的钱卖粟，斗斛摆得平。仓底薄了，门外的人却不必空着手回去。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('resource', { key: 'food', delta: -3 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-charity-cheap-grain' }),
        ],
      },
      {
        id: 'close', title: '闭门不施，先顾自家过冬', days: 20,
        outcome: '你让庄门早关，仓房加锁。自家的粮保住了，门外的人散了，往后路上遇见，也不再抬头。',
        effects: [
          effect('reputation', { delta: -4 }),
          effect('stat', { key: 'ties', delta: -3 }),
          effect('flag', { key: 'wealthy-charity-refused' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-steward-audit',
    basis: 'fiction',
    source: hireSource,
    historyNote: '史实：《唐会要》卷八六载官府取两税钱和雇工匠修筑，不得科敛民户。推断：富室修仓、采买与逐笔对账为游戏推演。虚构：赵伯报修仓房、虚报工料与工匠进门的对白。',
    heritageText: '你居官在外，赵伯送修仓与采买的单子来，说木料石灰都比去年贵，账上还有一笔对不上。他请你定：先修仓、照单采买，还是逐笔对账把虚报挑出来？赵伯说工匠明日就能进门，工钱却要现结，他不敢擅定。',
    stages: ['young', 'middle', 'elder'], roles: ['wealthy'], priority: 28,
    weight: 6, cooldownDays: 120, maxPerLife: 3,
    title: '赵伯报修仓，采买单子也到了',
    text: '赵伯说仓房后墙裂了，雨季前要补；采买的单子也一并送来，木料、石灰和工钱都比去年贵。账上还有一笔对不上，像是有人把旧料算成了新料。修仓、采买、对账，三件事都压在这一次回话里。赵伯站在一旁，手一直拢在袖里。',
    options: [
      {
        id: 'repair', title: '先修仓，误了采买也认', days: 20,
        outcome: '你让工匠先补后墙，采买的单子往后压了压。仓房修好时，雨水正顺着屋檐往下淌。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('object', { id: 'estate', value: { condition: 'repaired' } }),
          effect('flag', { key: 'wealthy-steward-repaired' }),
        ],
      },
      {
        id: 'purchase', title: '照单采买，先把仓房补满', days: 18,
        outcome: '木料和石灰照单进了院，仓房补好，仓底也添了新粟。账上的钱少了一截，赵伯说这回总算不漏雨。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('resource', { key: 'food', delta: 3 }),
          effect('flag', { key: 'wealthy-steward-purchased' }),
        ],
      },
      {
        id: 'audit', title: '逐笔对账，把虚报挑出来', days: 25,
        outcome: '你把旧料、新料和工钱一笔笔对过，果然挑出一处虚报。赵伯脸色不好看，却没有替谁遮掩。',
        effects: [
          effect('resource', { key: 'money', delta: 1 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('person', { id: 'steward', value: { trust: 48, facts: { audited: true } } }),
          effect('flag', { key: 'wealthy-steward-audited' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-clan-banquet',
    basis: 'fiction',
    source: marriageSource,
    historyNote: '史实：《大唐开元礼》卷一二五载六品以下婚纳徵陈束帛俪皮，婚姻须经媒氏通书与六礼。推断：富室宗族岁时宴饮、席间议亲与修祠堂为游戏推演。虚构：族老催问、母亲旁观与赵伯备宴单的情节。',
    heritageText: '你转任在外，族中捎信说腊月宴饮照例要办，族老又问起孩子的亲事。摆宴、议亲、只请近支，各要花一笔。赵伯把宴席单子和礼单一起送来，请你拿主意。族老的话里，已有催问的意思，母亲也在看你。',
    stages: ['young', 'middle', 'elder'], seasons: ['winter', 'spring'], roles: ['wealthy'], priority: 26,
    weight: 5, cooldownDays: 240, maxPerLife: 3,
    title: '宗族岁时宴饮，族老问起联姻',
    text: '腊月里族中照例要聚一回。族老问起各房的孩子、田租和来年的差科，也有人提起一门亲事。摆宴要花钱，议亲要备礼，只请近支则省下一笔，却难免让人说不念宗族。赵伯把宴席的单子和族中的礼单一起放在你面前。',
    options: [
      {
        id: 'feast', title: '按旧例摆宴，族中长辈都请', days: 15,
        outcome: '院里摆开几桌，族中长辈坐了上席。酒不算好，话说得周全，散席时人人都有了面子。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'wealthy-clan-feast' }),
        ],
      },
      {
        id: 'match', title: '借宴席替孩子议一门亲', requires: { minChildAge: 12 }, days: 20,
        outcome: '席间请了族老做中人，把两家孩子的生辰和门户说了一遍。礼还没有下定，话已经传遍了乡里。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'wealthy-clan-matchmaking' }),
        ],
      },
      {
        id: 'frugal', title: '只请近支，省下钱修祠堂', days: 12,
        outcome: '你只请了近支几房，把省下的钱用在祠堂的梁木上。有人夸你会过日子，也有人说富室越富越省。',
        effects: [
          effect('resource', { key: 'money', delta: 1 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'wealthy-clan-frugal' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-official-tax-levy',
    basis: 'historical',
    source: taxSource,
    historyNote: '史实：天宝四载敕定户等须察资财、明立簿书，差科先从高等；建中元年行两税法，按居处与资产定等，见《唐会要》卷八五。推断：三等上户被摊差科、请核资产或借官钱应差为游戏推演。虚构：里正、县司与赵伯的具体对白。',
    heritageText: '你居官在外，县里帖子送到庄上，说差科按户等摊，三等以上先出。赵伯把资产簿和税引一并捎来，问你：照数输财、请县司核产，还是先借官钱应差？里正坐在堂下，等你的准话，茶已经凉了，赵伯不敢应。',
    stages: ['middle', 'elder'], roles: ['wealthy'], priority: 30,
    weight: 6, cooldownDays: 180, maxPerLife: 3,
    title: '县里来摊差科，点名先到上户',
    text: '县里的帖子送到庄上，说今年军饷和修渠的差科要按户等摊，三等以上先出。里正坐在堂下，赵伯把资产簿和去年的税引都摆出来。照数输财能买个门户安稳，请县司重新核产能争一个中户，先借官钱则应了眼前、欠了秋后。',
    options: [
      {
        id: 'pay', title: '照数输财，买个门户安稳', days: 30,
        outcome: '你把现钱和几匹绢一并交到县里，帖子收了回去。差科没有再来加码，庄上却紧了一阵。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'wealthy-tax-paid' }),
        ],
      },
      {
        id: 'reassess', title: '请里正与县司核产，争一个中户', requires: { minStat: { ties: 55, intellect: 40 } }, days: 30,
        outcome: '你请里正重新看田、看铺面、看旧债，把该扣的都列出来。县司没有全依你，差科却减了一截。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-tax-reassessed' }),
        ],
      },
      {
        id: 'loan', title: '先借官钱应差，秋后再还', days: 25,
        outcome: '你从官铺借出一笔钱，把差科应付过去。帖子是收了，账上却多了一笔要加利偿还的欠。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('obligation', { id: 'wealthy-official-loan', kind: 'money-loan', amount: 4, note: '官借贷应差，秋后加利偿还' }),
          effect('flag', { key: 'wealthy-tax-borrowed' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-child-abacus',
    basis: 'inference',
    source: measureSource,
    historyNote: '史实：《唐六典》卷十九载受租时仓官与租纲吏人执筹数函，函分五斛、三斛、一斛。推断：幼童在账房认算筹、学斛斗为游戏推演。虚构：赵伯与母亲的教法及具体对白。',
    stages: ['child'], roles: ['wealthy'], priority: 30,
    weight: 7, cooldownDays: 240, maxPerLife: 2,
    title: '账房里，赵伯教你认算筹',
    text: '账房里摊着新收的租粟，赵伯把一捆算筹推到幼童面前，教他一升一合地数，又拿大小斛斗量给他看。赵伯说，数目要抠得清，少一合也是亏；母亲却说，佃户上门时，心要留一点宽，往后才好相见。他数错一合，赵伯让他重来。',
    options: [
      {
        id: 'strict', title: '严抠升合，一斗一升都记账', days: 4,
        outcome: '你把每一函都数过，连散在斗底的谷粒也扫起来。赵伯点头，说这才是掌家的样子；母亲在门外听见，只叹了口气。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'wealthy-child-strict' }),
        ],
      },
      {
        id: 'lenient', title: '宽厚记数，零头不向佃户追', days: 3,
        outcome: '你按整数记下，把零头抹去。赵伯说不合旧例，母亲却摸摸你的头，说往后庄上的人会记得这份宽。',
        effects: [
          effect('resource', { key: 'food', delta: 1 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-child-lenient' }),
        ],
      },
      {
        id: 'recount', title: '自己拿算筹复算一遍', days: 5,
        outcome: '你把算筹重新排过，发现赵伯故意留了一处错。他笑说，账房里的数目，要自己算过才作数。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('health', { delta: 1 }),
          effect('flag', { key: 'wealthy-child-recount' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-youth-duty',
    basis: 'inference',
    source: contractSource,
    historyNote: '史实：《唐律疏议》卷二十六规定负债违契不偿按匹数与违期科罚，并令备偿。推断：庄主依租契催讨、展期留户或亲自核田为游戏推演。虚构：赵伯与佃户在田埂上的对白。',
    stages: ['youth'], roles: ['wealthy'], priority: 32,
    weight: 7, cooldownDays: 240, maxPerLife: 2,
    title: '随赵伯下庄验麦',
    text: '麦熟前，你随赵伯下庄验看佃户成色。东家说旱，西家说虫，租契却写得明白。赵伯请你拿主意：照契催讨，还是展期留户，或者亲自下田再核一遍。田埂上站着的人，都在等你的话。佃户低着头，把破斗摆在脚边。',
    options: [
      {
        id: 'press', title: '依契催讨，先把租数收齐', days: 12,
        outcome: '你让赵伯按契上的数目收租。佃户把新麦一袋袋倒进斗里，走时没有回头，田埂上却留下几行深脚印。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'wealthy-youth-pressed' }),
        ],
      },
      {
        id: 'extend', title: '展期留户，秋后再补', days: 10,
        outcome: '你让赵伯在契后添了展期的日子。佃户把破斗收起来，说今年无论如何先把地种好，秋后不会少。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('resource', { key: 'food', delta: 1 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'wealthy-youth-extended' }),
        ],
      },
      {
        id: 'survey', title: '亲自下田，逐块核过再定', days: 18,
        outcome: '你踩着泥走到田里，把受旱与生虫的地块分开。赵伯跟在后面记，佃户的态度也软了些，租数最后定得明白。',
        effects: [
          effect('health', { delta: -1 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-youth-surveyed' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-canal-turn',
    basis: 'historical',
    source: waterSource,
    historyNote: '史实：《唐六典》卷七水部规定有溉灌处碾硙不得争利，凡用水自下始。推断：渠口轮水、上下游争水与富室先灌自家为游戏推演。虚构：里正持旧水约、赵伯问计的情节。',
    heritageText: '你转任在外，家中管事捎信来，说渠口轮水又起争执。上下游各执一词，族人不肯让，佃户等着插秧。信末问你一句：还照当年水自下始的旧例办吗？里正拿着旧水约，等你去渠口当面讲清，误了插秧就晚了。',
    stages: ['young', 'middle'], seasons: ['spring', 'summer'], roles: ['wealthy'], priority: 34,
    weight: 7, cooldownDays: 120, maxPerLife: 4,
    requires: { notFlag: 'wealthy-story-sold-far' },
    title: '渠口轮水，上下游都盯着',
    text: '春渠放水，上下游的庄户都盯着渠口。按旧例水自下始，可上游有人偷偷筑堰，把水截进自家田。赵伯请你带人去看：若依例先放下游，自家田就要晚灌几日；若争这一口，乡里的旧怨又要添一层。里正站在渠边，手里拿着旧水约。',
    options: [
      {
        id: 'downstream', title: '依水自下始，先放下游', days: 8,
        outcome: '你让人拆了私堰，先开下游的斗门。自家田晚灌了几日，里正却在渠边把旧例又念了一遍，下游的人朝你拱手。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('resource', { key: 'food', delta: 1 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-canal-downstream' }),
        ],
      },
      {
        id: 'own-first', title: '先灌自家田，别误了秧', days: 6,
        outcome: '你让庄丁守住渠口，先把自家田灌满。秧插下去了，下游却有人站在渠边骂，里正夹在中间，脸色很难看。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'ties', delta: -3 }),
          effect('flag', { key: 'wealthy-canal-own-first' }),
        ],
      },
      {
        id: 'pact', title: '请里正立约，按亩轮水', days: 15,
        outcome: '你把上下游的户主请到渠边，按亩数定了轮水的日子，又出一笔钱修斗门。里正把约文念过，众人依次画了押。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'wealthy-canal-pact' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-mill-dispute',
    basis: 'historical',
    source: millSource,
    historyNote: '史实：《唐六典》卷七载碾硙不得与溉灌争利；《唐会要》卷八九载开元九年李元纮奏毁三辅渠上王公硙碾，百姓获利。推断：水磨与乡邻争水、拆磨或另开渠为游戏推演。虚构：乡邻围磨房、赵伯报账的情节。',
    heritageText: '你居官在外，族人送账来，说水磨与乡邻争水，磨房被人围了。账上记着修磨的钱和赔田的数，信里却问你：是拆磨让水，还是出钱另开小渠？乡邻围门，磨房只得停转，伙计都躲在院里，赵伯问你如何回话。',
    stages: ['young', 'middle'], seasons: ['summer', 'autumn'], roles: ['wealthy'], priority: 33,
    weight: 6, cooldownDays: 180, maxPerLife: 3,
    title: '水磨与稻田争一口水',
    text: '你家的水磨日夜转，下游几户却来告，说渠水被碾硙截住，稻田干了。乡邻围在磨房外，有人说拆磨让水，有人愿出钱另开小渠。赵伯把修磨的旧账和溉田的亩数一并摆在案上，等你发话。磨房里新换的石盘还没用过。',
    options: [
      {
        id: 'dismantle', title: '拆磨让水，先保下游稻田', days: 20,
        outcome: '你让人卸了磨盘，把渠水放回田里。磨房空下来，下游的稻苗慢慢转青，乡邻走时朝磨房作了一个揖。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'wealthy-mill-dismantled' }),
        ],
      },
      {
        id: 'keep', title: '保住水磨，只许夜间停转', days: 15,
        outcome: '你让磨房只在夜里停转，白天照旧开工。下游的田得了一点水，磨钱也没有断，只是两家的怨结下了。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'ties', delta: -3 }),
          effect('flag', { key: 'wealthy-mill-kept' }),
        ],
      },
      {
        id: 'channel', title: '出钱另开小渠，两边都顾', days: 30,
        outcome: '你请人从渠尾另开一条小渠，绕过磨房。工钱花得不少，磨照旧转，下游的田也有了水，里正说这法子能长久。',
        effects: [
          effect('resource', { key: 'money', delta: -8 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-mill-channel' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-land-deed',
    basis: 'historical',
    source: landSource,
    historyNote: '史实：《唐律疏议》户婚第163条规定卖口分田一亩笞十、二十亩加一等，地还本主，财没不追。推断：邻人典卖田土、富室买田或劝缓为游戏推演，田土性质需另判。虚构：中人催契与赵伯提醒的情节。',
    heritageText: '你任教或居官在外，家中管事捎来一纸田契，说邻人急用钱，要典卖两亩田。界址与旧欠都写在后面，赵伯请你拿主意：买下、压价，还是劝他缓一缓？中人催着落笔，你还没有开口，邻人站在檐下搓手。',
    stages: ['young', 'middle'], roles: ['wealthy'], priority: 31,
    weight: 6, cooldownDays: 150, maxPerLife: 4,
    title: '邻人典田，契书摆在案上',
    text: '邻人急用钱，托中人来说要典卖两亩田。契书摆在案上，界址、租额和旧欠都要写清。赵伯提醒，田可买，邻里的情面也要留；若压价太狠，往后不好相见。中人催着落笔，你还没有开口。你看见邻人的孩子站在门外。',
    options: [
      {
        id: 'buy', title: '照价买下，界址旧欠写清', days: 15,
        outcome: '你按中人说的价付了钱，契上把界址、租额和旧欠一笔笔写明。邻人画押时手有些抖，出门前还是朝你拱了拱手。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'wealthy-land-bought' }),
        ],
      },
      {
        id: 'bargain', title: '压一压价，多留些现钱', days: 12,
        outcome: '你把价压下去一截，邻人犹豫半晌还是画了押。田契收进匣里，门外却有人说，富室买田，心比斗还深。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'wealthy-land-bargained' }),
        ],
      },
      {
        id: 'advise', title: '劝他缓卖，先借粮应急', days: 10,
        outcome: '你让赵伯先借他几斗粮，劝他把田留到秋后再议。中人空手走了，邻人站在门口，半晌才说出一句谢。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('resource', { key: 'food', delta: -1 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'wealthy-land-advised' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-harvest-hands',
    basis: 'inference',
    source: hireSource,
    historyNote: '史实：《唐会要》卷八六载贞元四年敕取两税钱和雇工匠修筑，不得科敛民户，可见和雇给钱之法。推断：秋收和雇短工、当日给钱并管饭为游戏推演。虚构：赵伯报工价与抢收对白。',
    stages: ['young', 'middle'], seasons: ['autumn'], roles: ['wealthy'], priority: 32,
    weight: 7, cooldownDays: 120, maxPerLife: 4,
    requires: { notFlag: 'wealthy-story-sold-far' },
    title: '秋收抢场，短工价涨了',
    text: '秋收将起，天色却沉。赵伯说短工价涨了，和雇的人要当日给钱，还要管一顿饭。别家已下田抢收，你再迟疑，熟透的谷子就要淋在场上。仓里的镰刀已经磨好，只等你去请人。赵伯说，抢收就这几天，误不得。',
    options: [
      {
        id: 'hire', title: '加价和雇，当日结清工钱', days: 15,
        outcome: '你把工钱加到短工要的数，当日就结。几把镰刀一起下田，谷子赶在雨前进了场，短工走时都说这东家爽利。',
        effects: [
          effect('resource', { key: 'money', delta: -5 }),
          effect('resource', { key: 'food', delta: 4 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-harvest-hired' }),
        ],
      },
      {
        id: 'wait', title: '等工价回落，自家人先下田', days: 10,
        outcome: '你让自家人先割，想等短工价落下来。雨却提前到了，场上淋湿了几担谷，赵伯蹲在檐下，一句话也没有说。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('resource', { key: 'food', delta: -2 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'wealthy-harvest-waited' }),
        ],
      },
      {
        id: 'exchange', title: '以工换工，秋后还工', days: 12,
        outcome: '你与几户乡邻说定，先帮自家抢收，秋后以牛工和车马还回去。场上的人手够了，账上也没有多花现钱。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'wealthy-harvest-exchange' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-betrothal',
    basis: 'inference',
    source: marriageSource,
    historyNote: '史实：《大唐开元礼》卷一二五载六品以下婚纳徵陈束帛俪皮；《唐会要》卷八三载禁卖婚，斥多纳货贿有如贩鬻。推断：富室攀旧族、联行商或娶庄户为游戏推演。虚构：媒人庚帖与父母对白。',
    heritageText: '你转职在外，族人送信来，说媒人上门议亲，纳徵要备束帛鹿皮。信里列了三家门第，请你定夺。你不在家中，只能凭这一纸礼单去权衡门户与人品。母亲把茶盏推到你手边，父亲只看着礼单，你须先定。',
    stages: ['middle'], roles: ['wealthy'], priority: 38,
    weight: 6, cooldownDays: 360, maxPerLife: 2,
    requires: { minChildAge: 14, unmarriedChildAgeMin: 14 },
    title: '媒人上门，庚帖压在礼单下',
    text: '媒人带着庚帖上门，说城南一户殷实人家愿议亲。纳徵要备束帛和鹿皮，赵伯把礼单算了又算。攀一门旧族能添门面，联姻行商能添嫁资，本乡庄户则知根知底。父母坐在堂上，等你先开口。母亲把茶盏往你手边推了推。',
    options: [
      {
        id: 'old-clan', title: '攀一门没落士族，添些门面', days: 30,
        outcome: '你请媒人往那户旧族回话，束帛鹿皮备得齐整。礼单送出去时，族老点头，说这门亲虽费钱，门第上好看。',
        effects: [
          effect('resource', { key: 'money', delta: -10 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-match-old-clan' }),
        ],
      },
      {
        id: 'merchant', title: '联姻西市行商，嫁资厚实', days: 25,
        outcome: '你应了西市行商那门亲。对方送来的嫁资不薄，铺面又添了一条进货的路，只是族中有人嫌铜钱味重。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-match-merchant' }),
        ],
      },
      {
        id: 'local', title: '娶本乡殷实庄户，知根知底', days: 20,
        outcome: '你选了本乡那户庄户。两家田挨着田，佃户也相熟，彩礼不多，席面却坐得满满当当，母亲总算露了笑。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('resource', { key: 'food', delta: 1 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'wealthy-match-local' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-household-split',
    basis: 'historical',
    source: splitSource,
    historyNote: '史实：《唐律疏议》户婚第155条规定祖父母、父母在而子孙别籍异财者徒三年。推断：父母在堂而兄弟微露析产念头、富室以公田赡族缓和为游戏推演。虚构：二弟提议与母亲停针的对白。',
    tier: 'node',
    stages: ['middle'], roles: ['wealthy'], priority: 46,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 30, parentAlive: true },
    title: '父母在堂，兄弟提起分灶',
    text: '父母还在堂上，兄弟却已各自打算。二弟说人口多、灶火旺，不如早些析产分灶；母亲听见这话，手里的针线停了一停。你若要分，得先想好田房与旧债怎样落笔，还要想好往后年节如何相见。堂上的灯芯爆了一下。',
    options: [
      {
        id: 'divide', title: '请族老见证，立分书写明各房', days: 30,
        outcome: '你请族老到场，把田房、旧债和祭田一笔笔写进分书。兄弟各自画押，灶火分开，母亲那天没有出来送人。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'wealthy-household-divided' }),
        ],
      },
      {
        id: 'keep', title: '父母在堂，暂不分爨', days: 20,
        outcome: '你把二弟的话压下去，说父母还在，灶先不分。堂上安静下来，母亲重新拿起针线，二弟却好几天没有上门。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('health', { delta: -1 }),
          effect('flag', { key: 'wealthy-household-kept' }),
        ],
      },
      {
        id: 'clan-land', title: '留公田赡族，各房另立灶', days: 30,
        outcome: '你留下一块公田，租入专供族中孤寡，其余田房按房分开。兄弟各自立灶，年节仍回老宅祭祖，族老说这样才算周全。',
        effects: [
          effect('resource', { key: 'money', delta: -8 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'wealthy-household-clan-land' }),
        ],
      },
    ],
  },
  {
    id: 'wealthy-funeral-plot',
    basis: 'historical',
    source: funeralSource,
    historyNote: '史实：《大唐开元礼》卷一四七列六品以下丧陈引、披、铎、翣之数。推断：品官与庶人丧仪有等级差别，富室修茔择地、斋醮厚葬而不敢僭用官品翣披为游戏推演。虚构：看地先生与族老对白。',
    heritageText: '你居官在外，族人捎信说父丧已过，坟地却窄，想另择高燥处，再办一场斋醮。信里附了地价、明器与墓仪的单子，问你按哪一等礼办，免得僭了官品。族老说，丧事体面，往后族中才好说话，可钱粮也紧。',
    tier: 'node',
    stages: ['middle', 'elder'], roles: ['wealthy'], priority: 46,
    weight: 5, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 38, flag: 'parent-mourned' },
    title: '修茔择地，丧仪要定等级',
    text: '父丧已过，坟地却还窄。族人请来看地的先生，说另择一块高燥处才好；斋醮、明器与墓仪也都要定。赵伯把田契和礼单放在一处，等你裁夺。族老说，丧事办得体面，往后族中才好说话。你记得父亲生前最怕草草下葬。',
    options: [
      {
        id: 'high', title: '择高燥地，厚葬尽礼', days: 30,
        outcome: '你买下高处的墓地，请先生择日，明器与仪仗都按富室体面备下。送葬那天人很多，族老点头，账上的钱也去了一大截。',
        effects: [
          effect('resource', { key: 'money', delta: -10 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-funeral-grand' }),
        ],
      },
      {
        id: 'simple', title: '依庶人礼从简，不僭官品', days: 20,
        outcome: '你按庶人丧仪办，不设官品翣披，席面也减了几桌。族中有人说不像富室，你只把父亲的旧衣叠好，放进棺里。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'wealthy-funeral-simple' }),
        ],
      },
      {
        id: 'rites', title: '斋醮明器，办得体面些', days: 25,
        outcome: '你请道士设斋醮，明器也照乡里的旧样备齐。坟前热闹了三天，族中老小都来了，赵伯却在夜里病了一场。',
        effects: [
          effect('resource', { key: 'money', delta: -7 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('health', { delta: -1 }),
          effect('flag', { key: 'wealthy-funeral-rites' }),
        ],
      },
    ],
  },
]
