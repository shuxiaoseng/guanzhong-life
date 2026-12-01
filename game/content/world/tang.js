// 首轮公共事件：先接一个战乱，验证“世界事件 -> 地方/职业后果 -> 个人事件”。
export const publicEvents = [
  {
    id: 'an-shi-755', year: 755, regions: ['关中', '河西'], tags: ['war'], severity: 2,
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
