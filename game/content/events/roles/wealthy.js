import { effect } from '../../effect.js'

const marketSource = {
  title: '《唐六典》卷二十·太府寺',
  quote: '以二物平市，以三贾均市。精为上贾，次为中贾，粗为下贾。凡与官交易及悬平赃物，并用中贾。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷020',
}
const taxSource = {
  title: '《唐会要》卷八五·定户等第',
  quote: '每至定户之时，宜委县令与村乡对定，审于众议，察以资财……每有差科，先从高等。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷085',
}
const granarySource = {
  title: '《唐六典》卷二十·常平署',
  quote: '凡岁丰穰，谷贱，人有余，则籴之；岁饥馑，谷贵，人不足，则粜之。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷020',
}

const wealthyTexts = {
  'wealthy-rent-collect': [
    '秋收开镰，赵伯把佃户的名册和今年的租数摆在廊下。有人家的谷子被风刮倒，求减一成；也有人照旧挑来新粟。你要在仓房、佃户和自家账上找一个平衡。',
    '场院晒满新谷，佃户挑着担子排队。赵伯在你耳边说，东头那家今年死了牛，西头那家却瞒了收成。租子是照旧收，还是当面减几户？',
    '秋雨前最后一场收租。仓门开着，斗斛摆在檐下，佃户的眼睛都看着你手里的账。今年收成有厚有薄，减谁不减谁，往后都要被记住。',
  ],
  'wealthy-shop-ledger': [
    '城中铺面送来一季的流水。赵伯说，布帛价稳，粟米却涨；有客商想赊一批货，也有老主顾要退次等绢。账上的每一笔，都要你点头。',
    '你到铺里对账，柜上摆着新旧两本簿子。掌柜说西市近来查得紧，斗秤要校，赊账要立券。一个陌生客商在门外等着，说有一批南货可合伙。',
    '铺门刚开，牙人带着客商来看货。账上有一笔旧欠拖了两年，客人却说愿用现钱再进一批。收旧欠还是做新买卖，你只能先挑一样。',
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
    source: { title: '项目史料整理《唐代职业与出身名册》', quote: '庄园佃户：庄园佃户，依庄主与租约。' },
    historyNote: '史实：项目名册据唐代庄田与租佃材料列有庄园佃户，其耕作依庄主与租约。推断：秋收按租册收租、受灾户减租为游戏推演。虚构：赵伯报租、佃户排队与具体对白。',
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
    historyNote: '管事报修仓房、采买对账与虚报工料为游戏虚构；唐代庄宅修缮、仓房管理和家人干活的制度背景需按账簿与契约另核，本事件只写家户内部的一笔账。',
    stages: ['young', 'middle', 'elder'], roles: ['wealthy'], priority: 28,
    weight: 6, cooldownDays: 120, maxPerLife: 3,
    title: '赵伯报修仓，采买单子也到了',
    text: '赵伯说仓房后墙裂了，雨季前要补；采买的单子也一并送来，木料、石灰和工钱都比去年贵。账上还有一笔对不上，像是有人把旧料算成了新料。修仓、采买、对账，三件事都压在这一次回话里。',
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
    historyNote: '宗族岁时宴饮、议亲与修祠堂为游戏虚构；唐代宗族组织、婚姻程序与地方宴饮的实际情形需按族谱、婚书和礼制另核。本事件只写富室在乡里维系人情的一回。',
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
        id: 'reassess', title: '请里正与县司核产，争一个中户', requires: { minStat: { ties: 55, intellect: 40 } }, days: 40,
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
]
