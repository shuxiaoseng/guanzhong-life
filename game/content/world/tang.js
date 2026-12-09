// 首轮公共事件：先接一个战乱，验证“世界事件 -> 地方/职业后果 -> 个人事件”。
export const publicEvents = [
  {
    id: 'an-shi-755', year: 755, regions: ['关中', '河西'], tags: ['war'], severity: 2,
    annualImpact: { crisisTag: 'crisis:war', durationYears: 3 },
    basis: 'historical',
    source: { title: '项目逐年时间轴据《资治通鉴》整理', quote: '安禄山从范阳发动叛乱，河北多处州县很快受波及。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html#p35' },
    historyNote: '起兵年份、范阳起兵及河北波及为史实；粮价、道路和关中/河西的具体损失为本局推演。',
    title: '范阳起兵',
    text: '安禄山在范阳起兵。关中、河西的粮价和道路开始受影响。',
    effects: [
      { type: 'flag', key: 'war-an-shi' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'stat', key: 'ties', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'money', delta: -1 }],
      河西: [{ type: 'resource', key: 'seed', delta: -1 }],
    },
  },
  {
    id: 'changan-fall-756', year: 756, regions: ['关中'], tags: ['war'], severity: 3,
    annualImpact: { grainPrice: 2, crisisTag: 'crisis:war', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二一八',
      quote: '潼关既败，于是河东、华阴、冯翊、上洛防御使皆弃郡走，所在守兵皆散。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6362.html#p9',
    },
    historyNote: '至德元载（756）六月潼关失守、玄宗出奔、叛军入长安、太子即位于灵武皆为史实；某村粮钱损失与陶工销路受阻为本局推演。',
    title: '潼关失守',
    text: '潼关失守，玄宗出奔，叛军进入长安；太子在灵武即位。关中的粮价和道路一时都乱了。',
    effects: [
      { type: 'flag', key: 'changan-fall-756' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }],
    },
    roleEffects: {
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'changan-recovery-757', year: 757, regions: ['关中'], tags: ['war', 'relief'], severity: 1,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二二〇',
      quote: '战亡之家，给复二载。郡县来载租、庸三分蠲一。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6364.html#p39',
    },
    historyNote: '至德二载（757）九月唐军收复长安，十二月敕战亡之家给复二载、郡县来年租庸三分蠲一，为史实；到户的减免与一时喘息为本局推演。',
    title: '收复长安',
    text: '官军收复长安。敕书说，战亡之家给复二载，郡县来年租庸免三分之一。',
    effects: [
      { type: 'flag', key: 'changan-recovery-757' },
      { type: 'resource', key: 'money', delta: 1 },
    ],
  },
]

publicEvents.push(
  {
    id: 'two-tax-780', year: 780, regions: ['关中', '河西', '江南'], tags: ['policy'], severity: 1,
    basis: 'historical',
    source: { title: '项目逐年时间轴据《资治通鉴》整理', quote: '按州县支用定征收额，以居处、资产等定户等，主要税期在夏、秋。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6370.html#p23' },
    historyNote: '年份、两税法及按现居/资产登记为史实；本局钱粮损失和登记事件为推演。',
    title: '两税法推行',
    text: '建中元年，朝廷按现居和家计重新登记，夏秋两次征收。',
    effects: [
      { type: 'flag', key: 'two-tax' },
      { type: 'resource', key: 'money', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'stat', key: 'ties', delta: -1 }],
      河西: [{ type: 'resource', key: 'food', delta: -1 }],
    },
  },
  {
    id: 'jingyuan-783', year: 783, regions: ['关中'], tags: ['war'], severity: 2,
    annualImpact: { crisisTag: 'crisis:war', durationYears: 2 },
    basis: 'historical',
    source: { title: '项目逐年时间轴据《资治通鉴》整理', quote: '援军因军粮与犒赏等不满倒转入长安，德宗出走奉天。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6372.html#p31' },
    historyNote: '兵变年份、长安与奉天为史实；本局关中粮钱损失为推演。',
    title: '泾原兵变',
    text: '泾原军变后进入长安，德宗出奔奉天，关中的道路和粮价再次乱了。',
    effects: [
      { type: 'flag', key: 'jingyuan' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
    ],
  },
  {
    id: 'tibetan-changan-763', year: 763, regions: ['关中', '河西'], tags: ['war'], severity: 2,
    annualImpact: { crisisTag: 'crisis:war', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二二三',
      quote: '吐蕃剽掠府库市里，焚闾舍，长安中萧然一空。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6367.html#p12',
    },
    historyNote: '广德元年（763）十月吐蕃入长安、代宗幸陕州、郭子仪复京师为史实；关中与河西的短期粮钱损耗、闭户避兵等后果为本局推演。',
    title: '吐蕃入长安',
    text: '吐蕃渡过便桥，代宗幸陕州，长安被剽掠一空；郭子仪收兵，京师随后又复。',
    effects: [
      { type: 'flag', key: 'tibetan-763' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'money', delta: -1 }],
      河西: [{ type: 'resource', key: 'food', delta: -1 }],
    },
    roleEffects: {
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
)


publicEvents.push(
  {
    id: 'drought-790', year: 790, regions: ['关中', '江南'], tags: ['drought'], severity: 2,
    annualImpact: { harvestRegions: ['关中'], farmerFoodDelta: -2, eliteFoodScale: 0.4, suppressGoodHarvest: true, grainPrice: 2, note: '关辅大旱，只收一点残粮', crisisTag: 'crisis:drought', durationYears: 2 },
    basis: 'historical',
    source: { title: '《新唐书·五行志》', quote: '六年春，关辅大旱，无麦苗；夏，淮南、浙西、福建等道大旱。', url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p183' },
    historyNote: '年份、关辅及江淮旱情为史实；“江南”为地区压缩，农户田损、陶工折钱为游戏推演。',
    title: '关辅大旱',
    text: '贞元六年春，关辅大旱，麦苗枯死；江南也报旱情，粮价上涨。',
    effects: [
      { type: 'flag', key: 'drought-790' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'seed', delta: -1 }],
      江南: [{ type: 'resource', key: 'money', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
)

publicEvents.push(
  {
    id: 'locust-784', year: 784, regions: ['关中', '北方'], tags: ['locust', 'famine'], severity: 2,
    annualImpact: { grainPrice: 2, crisisTag: 'crisis:locust', durationYears: 2 },
    basis: 'historical',
    source: { title: '《资治通鉴》卷二三一', quote: '蝗徧远近，草木无遗，惟不食稻，大饥，道殣相望。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6375.html#p64' },
    historyNote: '年份、蝗灾与关中饥荒为史实；具体粮价、庄户损失和选项为游戏推演。',
    title: '蝗灾与大饥',
    text: '蝗虫过境，关中谷价上涨，仓里存的粮也开始紧。',
    effects: [
      { type: 'flag', key: 'locust-784' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'health', delta: -1 },
    ],
    roleEffects: {
      farmer: [{ type: 'resource', key: 'seed', delta: -1 }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'flood-792', year: 792, regions: ['江南', '北方'], tags: ['flood'], severity: 2,
    annualImpact: { grainPrice: 2, crisisTag: 'crisis:flood', durationYears: 2 },
    basis: 'historical',
    source: { title: '《新唐书·五行志》', quote: '八年秋，自江淮及荆、襄、陈、宋至于河朔州四十余，大水，害稼，溺死二万余人。', url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4152.html#p26' },
    historyNote: '年份、江淮至河朔大水为史实；江南地区压缩、职业损失和赈抚选项为游戏推演。',
    title: '江淮河朔大水',
    text: '贞元八年秋，江淮至河朔四十余州大水，屋舍和田稼都被淹了。',
    effects: [
      { type: 'flag', key: 'flood-792' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'health', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
    ],
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'flooded' } }, { type: 'resource', key: 'seed', delta: -1 }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'relief-792', year: 792, regions: ['江南', '北方'], tags: ['policy', 'relief'], severity: 1,
    basis: 'historical',
    source: { title: '《资治通鉴》卷二三四', quote: '河南、北、江、淮、荆、襄、陈、许等四十余州大水，溺死者二万余人，陆贽请遣使赈抚。', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6378.html#p18' },
    historyNote: '陆贽请赈抚为史实；实际到户的赈粮、折免和手续为游戏推演。',
    title: '朝议赈抚',
    text: '大水之后，朝中有人请遣使赈抚。州县的赈粮和折免开始下来。',
    effects: [
      { type: 'flag', key: 'relief-792' },
      { type: 'resource', key: 'food', delta: 1 },
    ],
    roleEffects: {
      farmer: [{ type: 'resource', key: 'seed', delta: 1 }],
      potter: [{ type: 'resource', key: 'money', delta: 1 }],
    },
  },
)

// 618—907 全唐公共事件：初唐、盛唐、元和会昌、晚唐各取真实年份节点。
// 749—800 是既有开局与回归单测的稳定窗口，不在其间新增事件。
publicEvents.push(
  {
    id: 'wude-amnesty-618', year: 618, regions: ['关中', '河西', '北方'], tags: ['policy', 'amnesty'], severity: 1,
    annualImpact: { taxDelta: -1, crisisTag: 'crisis:amnesty', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷一百八十五',
      quote: '唐王即皇帝位于太极殿，遣刑部尙书萧造告天于南郊，大赦，更改年号',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6329.html#p41',
    },
    historyNote: '史实：武德元年五月甲子，李渊即皇帝位于太极殿，告天南郊、大赦、改元，并罢郡置州，见《资治通鉴》卷一八五、《旧唐书》卷一。推断：新朝赦令使部分逋欠暂缓、投牒申诉之门打开，到户的税负减轻与乡里观望为游戏推演。虚构：某村某户的具体反应与对白。',
    title: '武德建唐大赦',
    text: '李渊在太极殿即位，改元武德，大赦天下，罢郡置州。关中的里正换了新榜，州衙的名目也改了。',
    effects: [
      { type: 'flag', key: 'wude-amnesty-618' },
      { type: 'resource', key: 'food', delta: 1 },
      { type: 'stat', key: 'ties', delta: 1 },
    ],
  },
  {
    id: 'zhenguan-famine-628', year: 628, regions: ['关中'], tags: ['drought', 'famine', 'relief'], severity: 2,
    annualImpact: { harvestRegions: ['关中'], farmerFoodDelta: -2, eliteFoodScale: 0.5, suppressGoodHarvest: true, grainPrice: 2, note: '关内旱饥，朝廷赎饥民子', crisisTag: 'crisis:drought', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷一百九十二',
      quote: '关内旱饥，民多卖子以接衣食。……诏出御府金帛为赎之，归其父母。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6336.html#p93',
    },
    historyNote: '史实：贞观二年三月关内旱饥，民多卖子，太宗诏出御府金帛赎回，归其父母，见《资治通鉴》卷一九二、《旧唐书》卷二。推断：旱年田减、富室口粮收缩、粮价上涨及赎子诏到县的迟速为游戏推演。虚构：具体家庭卖子与赎回的过程。',
    title: '关内旱饥与赎子',
    text: '贞观二年，关内旱饥，有人卖儿卖女换一口粮。朝廷取出御府金帛，把被卖的孩子赎还父母。',
    effects: [
      { type: 'flag', key: 'zhenguan-famine-628' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'seed', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }],
    },
  },
  {
    id: 'zhenguan-harvest-630', year: 630, regions: ['关中', '北方', '洛阳'], tags: ['harvest', 'boom'], severity: 1,
    annualImpact: { harvestScale: 1.25, tradeScale: 1.15, note: '天下大稔，斗米数钱', crisisTag: 'crisis:boom', durationYears: 3 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷一百九十三',
      quote: '天下大稔，流散者咸归鄕里，米斗不过三、四钱，终岁断死刑才二十九人',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6337.html#p95',
    },
    historyNote: '史实：贞观四年天下大稔，流散者归乡，米斗不过三四钱，见《资治通鉴》卷一九三。推断：丰年收成、商路与粮价的具体幅度为游戏推演，不把京师米价当成每一州县的实价。虚构：村户囤粮、添置器物等细节。',
    title: '天下大稔',
    text: '连年战乱之后，天下大稔，流散的人陆续回乡。斗米不过三四钱，路上的行旅也多了起来。',
    effects: [
      { type: 'flag', key: 'zhenguan-harvest-630' },
      { type: 'resource', key: 'food', delta: 1 },
      { type: 'resource', key: 'money', delta: 1 },
      { type: 'reputation', delta: 1 },
    ],
  },
  {
    id: 'yonghui-flood-654', year: 654, regions: ['关中', '北方'], tags: ['flood'], severity: 2,
    annualImpact: { grainPrice: 2, crisisTag: 'crisis:flood', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷四·高宗本纪上',
      quote: '丁丑夜，大雨，水涨暴溢，漂溺麟游县居人及当番卫士，死者三千余人。',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2027.html#p49',
    },
    historyNote: '史实：永徽五年闰五月丁丑夜大雨，水涨暴溢，漂溺麟游县居人及当番卫士三千余人；同年六月河北诸州大水、恒州滹沱河泛溢，见《旧唐书》卷四。推断：关中震感、河北屋舍田稼损失与粮价上涨为游戏推演。虚构：某村护堤、抢粮的具体过程。',
    title: '麟游山洪与河北大水',
    text: '永徽五年闰五月，麟游夜雨，山水暴涨，冲坏屋舍；六月河北诸州又报大水，滹沱河漫溢。',
    effects: [
      { type: 'flag', key: 'yonghui-flood-654' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }],
      北方: [{ type: 'resource', key: 'seed', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'flooded' } }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'yongchun-famine-682', year: 682, regions: ['关中', '洛阳'], tags: ['drought', 'locust', 'famine'], severity: 3,
    annualImpact: { harvestRegions: ['关中'], farmerFoodDelta: -2, eliteFoodScale: 0.35, suppressGoodHarvest: true, grainPrice: 3, tradeScale: 0.7, note: '关中大饥，斗米三百', crisisTag: 'crisis:drought', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百三',
      quote: '关中先水后旱、蝗，继以疾疫，米斗四百，两京间死者相枕于路，人相食',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6347.html#p15',
    },
    historyNote: '史实：永淳元年关中先水后旱、蝗，继以疾疫，米斗三百至四百，两京间死者相枕，见《资治通鉴》卷二〇三；《新唐书·五行志》亦记关中及山南二十六州饥。推断：粮价、商路与到户口粮损失为游戏推演。虚构：逃荒、卖子与赈济的具体家庭情节。',
    title: '关中大饥',
    text: '永淳元年，关中先水后旱，又起蝗疫。米斗涨到三百钱，两京道上死者相枕，朝廷议幸东都就食。',
    effects: [
      { type: 'flag', key: 'yongchun-famine-682' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -2 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'seed', delta: -1 }],
      洛阳: [{ type: 'resource', key: 'food', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }, { type: 'resource', key: 'seed', delta: -1 }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'shenlong-amnesty-705', year: 705, regions: ['关中', '洛阳', '北方', '江南', '河西'], tags: ['policy', 'amnesty'], severity: 1,
    annualImpact: { taxDelta: -1, crisisTag: 'crisis:amnesty', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百八',
      quote: '复国号曰唐',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6352.html#p3',
    },
    historyNote: '史实：神龙元年正月张柬之等率羽林兵诛张易之、张昌宗，迎中宗复位，大赦天下；二月甲寅复国号曰唐，见《资治通鉴》卷二〇八、《旧唐书》卷七。推断：改元赦令带来短期税负减轻与旧案申牒机会，到户迟速为游戏推演。虚构：州县贴榜与民间反应。',
    title: '神龙复唐大赦',
    text: '神龙元年，中宗复位，大赦天下，二月复国号曰唐。洛阳与关中的官署换了榜文，旧案也开始有人申牒。',
    effects: [
      { type: 'flag', key: 'shenlong-amnesty-705' },
      { type: 'resource', key: 'money', delta: 1 },
      { type: 'stat', key: 'ties', delta: 1 },
    ],
  },
  {
    id: 'kaiyuan-relief-714', year: 714, regions: ['关中'], tags: ['drought', 'relief'], severity: 2,
    annualImpact: { harvestRegions: ['关中'], farmerFoodDelta: -1, eliteFoodScale: 0.7, grainPrice: 2, note: '关中秋旱，遣使赈给', crisisTag: 'crisis:drought', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷八·玄宗本纪上',
      quote: '春正月，关中自去秋至于是月不雨，人多饥乏，遣使赈给',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2031.html#p16',
    },
    historyNote: '史实：开元二年正月，关中自上年秋至是月不雨，人多饥乏，遣使赈给，见《旧唐书》卷八。推断：赈给到县后的义仓开仓、粮价与农户口粮损失为游戏推演；不把京师赈给等同于每村均沾。虚构：某村排队领粮的细节。',
    title: '关中秋旱赈给',
    text: '开元二年正月，关中自上年秋天起不雨，人多饥乏。朝廷遣使赈给，县司开仓，粮价也跟着涨了。',
    effects: [
      { type: 'flag', key: 'kaiyuan-relief-714' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'seed', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }],
    },
  },
  {
    id: 'kaiyuan-boom-725', year: 725, regions: ['关中', '洛阳', '北方', '江南'], tags: ['harvest', 'boom', 'policy'], severity: 1,
    annualImpact: { harvestScale: 1.25, tradeScale: 1.2, note: '累岁丰稔，东封赐酺', crisisTag: 'crisis:boom', durationYears: 3 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷八·玄宗本纪上',
      quote: '时累岁丰稔，东都米斗十钱，青、齐米斗五钱',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2031.html#p121',
    },
    historyNote: '史实：开元十三年封泰山，大赦天下，赐酺七日；同年累岁丰稔，东都米斗十钱，青、齐米斗五钱，见《旧唐书》卷八、《资治通鉴》卷二一二。推断：丰年收成、商路与赐酺带来的市面活跃为游戏推演。虚构：里巷百戏与宴饮细节。',
    title: '东封泰山与累岁丰稔',
    text: '开元十三年，玄宗东封泰山，大赦天下，赐酺七日。其时累岁丰稔，东都米斗十钱，青、齐米斗五钱。',
    effects: [
      { type: 'flag', key: 'kaiyuan-boom-725' },
      { type: 'resource', key: 'food', delta: 1 },
      { type: 'resource', key: 'money', delta: 1 },
      { type: 'reputation', delta: 1 },
      { type: 'stat', key: 'ties', delta: 1 },
    ],
  },
  {
    id: 'qinzhou-quake-734', year: 734, regions: ['关中', '河西'], tags: ['quake'], severity: 2,
    annualImpact: { crisisTag: 'crisis:quake', durationYears: 1 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷八·玄宗本纪上',
      quote: '秦州地震，廨宇及居人庐舍崩坏殆尽，压死官吏以下四十余人，殷殷有声，仍连震不止',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2031.html#p212',
    },
    historyNote: '史实：开元二十二年二月壬寅秦州地震，廨宇及居人庐舍崩坏殆尽，连震不止，见《旧唐书》卷八；《资治通鉴》卷二一四记压死四千余人，两书数字有异，并存待考。推断：关中、河西震感与短期屋舍损失为游戏推演，不把秦州一地的伤亡数外推到整个关中。虚构：村户夜惊与查墙细节。',
    title: '秦州地震',
    text: '开元二十二年二月，秦州地大震动，官舍与民庐崩坏殆尽，压死吏民，余震连日不止。关中和河西都有震感。',
    effects: [
      { type: 'flag', key: 'qinzhou-quake-734' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }],
      河西: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'kaiyuan-heyday-740', year: 740, regions: ['关中', '洛阳', '江南', '河西'], tags: ['harvest', 'boom'], severity: 1,
    annualImpact: { harvestScale: 1.2, tradeScale: 1.2, taxDelta: -1, note: '海内富安，两京米贱', crisisTag: 'crisis:boom', durationYears: 3 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百一十四',
      quote: '西京、东都米斛直钱不满二百，绢匹亦如之。……海内安富，行者虽万里不持寸兵。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6358.html#p145',
    },
    historyNote: '史实：开元二十八年，西京、东都米斛直钱不满二百，绢匹亦如之；海内安富，行者虽万里不持寸兵，见《资治通鉴》卷二一四。推断：丰年收成、商路、税负与市面景气的具体倍率为游戏推演。虚构：某户趁贱囤粮、添置器物。',
    title: '海内富安',
    text: '开元二十八年，西京、东都米斛不满二百钱，绢匹也贱。海内富安，行旅万里不持兵器。',
    effects: [
      { type: 'flag', key: 'kaiyuan-heyday-740' },
      { type: 'resource', key: 'food', delta: 1 },
      { type: 'resource', key: 'money', delta: 1 },
      { type: 'reputation', delta: 1 },
    ],
  },
)

// 元和至会昌：藩镇兵兴、旱灾、改元与废佛，均落在 805 年之后。
publicEvents.push(
  {
    id: 'yuanhe-drought-809', year: 809, regions: ['关中'], tags: ['drought', 'relief'], severity: 2,
    annualImpact: { harvestRegions: ['关中'], farmerFoodDelta: -1, eliteFoodScale: 0.65, grainPrice: 2, crisisTag: 'crisis:drought', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百三十七',
      quote: '上以久旱，欲降德音……无如减其租税……蠲租税，出宫人，绝进奉，禁掠卖',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6381.html#p113',
    },
    historyNote: '史实：元和四年春、夏大旱，宪宗欲降德音，李绛、白居易请减租税；闰月制降系囚、蠲租税、出宫人、绝进奉，见《资治通鉴》卷二三七；《新唐书·五行志》亦记四年春夏大旱。推断：关中到户的减税、粮价与富室口粮收缩为游戏推演。虚构：县司贴榜与农户领赈的细节。',
    title: '元和四年久旱蠲租',
    text: '元和四年，关中大旱。宪宗欲降德音，李绛、白居易请减租税；诏书下来，蠲租税、出宫人、绝进奉。',
    effects: [
      { type: 'flag', key: 'yuanhe-drought-809' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'seed', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }],
    },
  },
  {
    id: 'huaixi-war-816', year: 816, regions: ['关中', '北方', '江南'], tags: ['war'], severity: 2,
    annualImpact: { taxDelta: 2, tradeScale: 0.85, note: '淮西兵兴，度支急征', crisisTag: 'crisis:war', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百三十九',
      quote: '讨淮西诸军近九万，上怒诸将久无功，辛巳，命知枢密梁守谦宣慰，因留监其军，授以空名告身五百通及金帛，以劝死事',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6383.html#p137',
    },
    historyNote: '史实：元和十一年讨淮西诸军近九万，军费浩大；同年皇甫镈以兼中丞权判度支，以聚敛得幸，见《资治通鉴》卷二三九。推断：度支供军压力转为加赋、商路收缩与州县科配，为游戏推演。虚构：某户被征草料车役的具体经过。',
    title: '淮西兵兴',
    text: '元和十一年，讨淮西诸军近九万，度支供军，州县催科转急。关中的粮价与江南的商路都受了牵动。',
    effects: [
      { type: 'flag', key: 'huaixi-war-816' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'money', delta: -1 }],
      北方: [{ type: 'resource', key: 'food', delta: -1 }],
      江南: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'changqing-amnesty-821', year: 821, regions: ['关中', '北方', '江南', '河西'], tags: ['policy', 'amnesty'], severity: 1,
    annualImpact: { taxDelta: -1, crisisTag: 'crisis:amnesty', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷十六·穆宗本纪',
      quote: '祀昊天上帝于圆丘，即日还宫，御丹凤楼，全国大赦，更改年号长庆',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2039.html#p14',
    },
    historyNote: '史实：长庆元年正月辛丑，穆宗祀昊天上帝于圆丘，御丹凤楼大赦，改元长庆，见《旧唐书》卷十六。推断：赦书按惯例蠲免部分逋欠、宽减税负，到户的额度和县司执行迟速为游戏推演，不指为诏书原文。虚构：里正贴榜与民户申牒的细节。',
    title: '长庆改元大赦',
    text: '长庆元年正月，穆宗南郊祭天，御丹凤楼大赦，改元长庆。赦书传到州县，宿欠与旧案都许申理。',
    effects: [
      { type: 'flag', key: 'changqing-amnesty-821' },
      { type: 'resource', key: 'money', delta: 1 },
      { type: 'resource', key: 'debt', delta: -1 },
    ],
  },
  {
    id: 'kaicheng-quake-836', year: 836, regions: ['关中'], tags: ['quake'], severity: 2,
    annualImpact: { crisisTag: 'crisis:quake', durationYears: 1 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷十七上·文宗本纪上',
      quote: '乙亥夜四更，京师地震，屋瓦皆堕',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2041.html#p74',
    },
    historyNote: '史实：开成元年二月乙亥夜四更，京师地震，屋瓦皆堕，见《旧唐书》卷十七上。推断：长安坊里屋舍受损、官署与民户夜惊为游戏推演；具体伤亡与修葺费用史未详。虚构：某坊某户的夜间应对。',
    title: '开成京师地震',
    text: '开成元年二月，京师夜半地震，屋瓦震落，坊里惊起。官署与民舍都有损坏，余震数日未止。',
    effects: [
      { type: 'flag', key: 'kaicheng-quake-836' },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }],
    },
  },
  {
    id: 'huichang-temples-845', year: 845, regions: ['关中', '北方', '江南', '河西'], tags: ['policy'], severity: 2,
    annualImpact: { tradeScale: 1.1 },
    basis: 'historical',
    source: {
      title: '《旧唐书》卷十八上·武宗本纪',
      quote: '其天下所拆寺四千六百余所，还俗僧尼二十六万五百人，收充两税户，拆招提、兰若四万余所，收膏腴上田数千万顷，收奴婢为两税户十五万人',
      url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2042.html#p69',
    },
    historyNote: '史实：会昌五年八月，天下拆寺四千六百余所，还俗僧尼二十六万余人，拆招提、兰若四万余所，收膏腴上田数千万顷，见《旧唐书》卷十八上；《资治通鉴》卷二四八记寺材以葺公廨驿舍、铜像钟磬以铸钱。推断：寺产入官后短期内市面交易活跃、部分民户承佃寺田为游戏推演。虚构：某户在废寺后拾取寺材、承佃田土的情节。',
    title: '会昌废佛',
    text: '会昌五年，朝廷并省天下寺院，收膏腴上田入官，寺材用来修公廨驿舍，铜像钟磬用来铸钱。',
    effects: [
      { type: 'flag', key: 'huichang-temples-845' },
      { type: 'resource', key: 'money', delta: 1 },
      { type: 'stat', key: 'ties', delta: -1 },
    ],
  },
)

// 晚唐：大中地震、庞勋兵兴、咸通旱饥、黄巢入京与官军收复。
publicEvents.push(
  {
    id: 'dazhong-quake-849', year: 849, regions: ['关中', '河西'], tags: ['quake'], severity: 2,
    annualImpact: { crisisTag: 'crisis:quake', durationYears: 1 },
    basis: 'historical',
    source: {
      title: '《新唐书·五行志》',
      quote: '大中三年十月辛巳，上都及振武、河西、天德、灵武、盐夏等州地震，坏庐舍，压死数十人',
      url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p119',
    },
    historyNote: '史实：大中三年十月辛巳，上都及振武、河西、天德、灵武、盐夏等州地震，坏庐舍，压死数十人，见《新唐书·五行志》。推断：关中与河西军镇屋舍受损、短期粮价波动为游戏推演。虚构：某村夜惊、检查仓廒的具体过程。',
    title: '大中京师与河西地震',
    text: '大中三年十月，京师与灵武、盐夏、河西等地地震，军镇庐舍多坏，压死数十人。',
    effects: [
      { type: 'flag', key: 'dazhong-quake-849' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }],
      河西: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'xiantong-war-868', year: 868, regions: ['关中', '江南', '北方'], tags: ['war'], severity: 2,
    annualImpact: { taxDelta: 2, tradeScale: 0.8, note: '徐泗兵兴，漕运受阻', crisisTag: 'crisis:war', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百五十一',
      quote: '时汴路既绝，江、淮往来皆出寿州，贼既破戴可师，乘胜围寿州，掠诸道贡献及商人货，其路复绝',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6395.html#p36',
    },
    historyNote: '史实：咸通九年，徐州戍卒推庞勋北归，攻陷徐州，汴路断绝，江淮往来改出寿州，商货被掠，见《资治通鉴》卷二五一。推断：军费加赋、漕运受阻与关中粮价上涨为游戏推演。虚构：某户被派运草料或折钱雇代的具体情形。',
    title: '庞勋兵兴与漕路断绝',
    text: '咸通九年，桂林戍卒推庞勋北归，攻陷徐州。汴路既绝，江淮商旅改出寿州，军费与加赋一起压向州县。',
    effects: [
      { type: 'flag', key: 'xiantong-war-868' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'money', delta: -1 }],
      江南: [{ type: 'resource', key: 'food', delta: -1 }],
      北方: [{ type: 'resource', key: 'seed', delta: -1 }],
    },
  },
  {
    id: 'xiantong-drought-873', year: 873, regions: ['关中', '北方'], tags: ['drought', 'famine'], severity: 2,
    annualImpact: { harvestRegions: ['关中', '北方'], farmerFoodDelta: -2, eliteFoodScale: 0.45, suppressGoodHarvest: true, grainPrice: 2, taxDelta: 1, note: '旱岁急征，闾里困敝', crisisTag: 'crisis:drought', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百五十二',
      quote: '州县以有上供及三司钱，督趣甚急，动加捶挞，虽撤屋伐木，雇妻卖子，止可供所由酒食之费，未得至于府库也',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6396.html#p73',
    },
    historyNote: '史实：咸通十四年关东旱灾，贫者食蓬实槐叶；州县因上供及三司钱督趣甚急，捶挞百姓，卢携请停残税、发义仓，见《资治通鉴》卷二五二。推断：关中、北方旱年田减、粮价上涨与额外税负为游戏推演。虚构：某户挖野菜、借义仓的具体情节。',
    title: '咸通旱饥与急征',
    text: '咸通十四年，关东旱饥，百姓采蓬实槐叶充饥；州县仍督上供与三司钱，捶挞催科不止。',
    effects: [
      { type: 'flag', key: 'xiantong-drought-873' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'seed', delta: -1 }],
      北方: [{ type: 'resource', key: 'food', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'huangchao-changan-880', year: 880, regions: ['关中'], tags: ['war'], severity: 3,
    annualImpact: { harvestRegions: ['关中'], farmerFoodDelta: -2, eliteFoodScale: 0.3, suppressGoodHarvest: true, grainPrice: 3, tradeScale: 0.5, note: '黄巢入京，市肆俱闭', crisisTag: 'crisis:war', durationYears: 3 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百五十四',
      quote: '居数日，各出大掠，焚市肆，杀人满街，巢不能禁',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6398.html#p20',
    },
    historyNote: '史实：广明元年十二月，黄巢军入长安，僖宗出走兴元、入蜀；黄巢部众大掠，焚市肆，杀人满街，见《资治通鉴》卷二五四。推断：长安坊市闭户、粮价腾贵、商路断绝与关中农户失收为游戏推演。虚构：某户闭门、藏粮与逃难的具体经过。',
    title: '黄巢入长安',
    text: '广明元年十二月，潼关不守，黄巢入长安，僖宗走兴元、入蜀。部众大掠，焚市肆，坊里闭户。',
    effects: [
      { type: 'flag', key: 'huangchao-changan-880' },
      { type: 'resource', key: 'food', delta: -2 },
      { type: 'resource', key: 'money', delta: -2 },
      { type: 'health', delta: -2 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }, { type: 'resource', key: 'money', delta: -1 }],
    },
    roleEffects: {
      farmer: [{ type: 'object', id: 'field', value: { condition: 'drought' } }],
      potter: [{ type: 'resource', key: 'money', delta: -1 }],
    },
  },
  {
    id: 'changan-retaken-883', year: 883, regions: ['关中'], tags: ['war'], severity: 2,
    annualImpact: { grainPrice: 2, tradeScale: 0.75, crisisTag: 'crisis:war', durationYears: 2 },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二百五十五',
      quote: '官军暴掠，无异于贼，长安室屋及民所存无几',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6399.html#p69',
    },
    historyNote: '史实：中和三年四月，李克用等自光泰门入京师，黄巢力战不胜，焚宫室遁去；官军暴掠，长安室屋及民所存无几，见《资治通鉴》卷二五五。推断：宫室坊里焚毁、商路与粮价短期难以恢复为游戏推演。虚构：某户返城、收拾残屋的具体情节。',
    title: '官军收复长安',
    text: '中和三年四月，李克用等攻入长安，黄巢焚宫室遁走。官军入城后暴掠，坊里屋舍所存无几。',
    effects: [
      { type: 'flag', key: 'changan-retaken-883' },
      { type: 'resource', key: 'food', delta: -1 },
      { type: 'resource', key: 'money', delta: -1 },
      { type: 'health', delta: -1 },
    ],
    localEffects: {
      关中: [{ type: 'resource', key: 'food', delta: -1 }],
    },
  },
)
