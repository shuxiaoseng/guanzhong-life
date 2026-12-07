import { effect } from '../../effect.js'

// 同一户人的经历留在已有的存档里，后面的选项只读取真实发生过的事。
const flag = key => ({ type: 'flag', key })
const resource = (key, delta) => ({ type: 'resource', key, delta })
const health = delta => ({ type: 'health', delta })
const ties = delta => ({ type: 'stat', key: 'ties', delta })
const household = {
  roles: ['farmer'], location: 'home', stages: ['young', 'middle'],
  basis: 'fiction', historyNote: '这户人家的来往、选择和后果为游戏虚构。',
  priority: 30, weight: 3, maxPerLife: 1,
}

const finishWatering = [
  flag('field-watered'),
  effect('schedule', { eventId: 'farmer-harvest', inDays: 95, reason: '田里收成' }),
]

export const farmHouseholdEvents = [
  {
    ...household, id: 'farmer-water-night', seasons: ['summer'],
    requires: { flag: 'field-sown', notFlag: 'field-watered', not: { flag: 'sold-field' } },
    source: { title: '《唐六典》卷七·尚书工部', quote: '凡用水自下始' },
    historyNote: '《唐六典》卷七记有用水次序。邻里轮水与当夜的取舍为游戏虚构。',
    title: '渠口那盏灯', text: '下游那家的灯还亮着。你摸了摸自家的地，土下还有一点潮。轮到你放水了，对面的人把一把干得捏不成团的土递给你看。',
    options: [
      { id: 'share', title: '把上半夜的水让过去', days: 1, outcome: '下游的灯移到了田头。你守到后半夜，才引水进自家的垄。', effects: [health(-2), flag('shared-night-water'), ...finishWatering] },
      { id: 'keep', title: '先浇自家的苗', days: 1, outcome: '你把水引进自家最干的一畦，趁着天黑又补了一处漏口。', effects: [flag('kept-night-water'), ...finishWatering] },
    ],
  },
  {
    ...household, id: 'farmer-cart-work', requires: { flag: 'sold-harvest' },
    title: '上次收粮的人又来了', text: '上次买你粮的客人把车停在门口。去县里的这一趟缺个认得货袋的人。自家的锄头还靠在墙边，你得拿几天工去换这份钱。',
    options: [
      { id: 'carry', title: '随车去，把货点清', days: 4, outcome: '铺主收下最后一袋，递了工钱，告诉你下回来找哪扇门。', effects: [resource('money', 2), health(-2), flag('county-cart-contact')] },
      { id: 'field', title: '留在家，补好田边的缺口', days: 2, outcome: '车走远了，你和家人把田边踩实，余下半日坐在檐下吃饭。', effects: [health(1), flag('good-soil')] },
    ],
  },
  {
    ...household, id: 'farmer-child-supper', seasons: ['autumn'], requires: { flag: 'child', minChildAge: 7, maxChildAge: 16 },
    title: '孩子留了一把新粟', text: '你推门时孩子还醒着，摊开手给你看几颗饱满的新粟。灶上热着饭。今天还有一点光，够一起做一件小事。',
    options: [
      { id: 'seed', title: '一粒一粒挑，留一小包种', days: 1, outcome: '孩子在布包上系了个歪结，反复告诉你，明春要自己撒这一把。', effects: [flag('child-seed-pouch'), health(1)] },
      { id: 'eat', title: '把粟烘香，分着吃', days: 1, outcome: '你们蹲在灶前等第一粒爆开。孩子听见响声，把最好的一粒塞到你手里。', effects: [flag('child-supper-memory'), health(2)] },
      { id: 'cart', title: '带孩子到路口认一认熟车', requires: { flag: 'county-cart-contact' }, days: 1, outcome: '车把式还记得你。孩子问了一路，县里铺门究竟朝哪边开。', effects: [flag('child-knows-cart'), ties(1)] },
    ],
  },
  {
    ...household, id: 'farmer-child-row', seasons: ['spring'], requires: { all: [{ flag: 'child' }, { flag: 'child-seed-pouch' }], minChildAge: 7, maxChildAge: 16 },
    title: '孩子解开那个歪结', text: '地头空着一条窄垄。孩子把去年挑的粟递给你，布包还扎着那个解不开的结。',
    options: [
      { id: 'teach', title: '把这一垄交给孩子', days: 2, outcome: '孩子播得有疏有密。你只在垄头插了根枝，约好等出苗再一起来看。', effects: [flag('child-first-row'), ties(1)] },
      { id: 'together', title: '你点种，孩子来覆土', days: 1, outcome: '孩子回头一看，两串脚印从地头一直排到地尾。', effects: [flag('family-footprints'), health(1)] },
    ],
  },
  {
    ...household, id: 'farmer-service-field', chancePerLife: 0.4,
    requires: { yearMax: 755, ageMin: 15, ageMax: 50, registrationStatus: 'registered', legalStatus: '良人', place: '关中' },
    basis: 'inference', source: { title: '《唐六典》卷三·户部', quote: '凡丁岁役二旬', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003' },
    historyNote: '唐前期课役制度见《唐六典》。本户被点到、役期碰上田忙及换工方式为虚构。',
    title: '家里少了一个劳力', text: '家里一名丁口被点去应役。工具和干粮都备好了，人一走，田里那片草便落到你手上。你们围着灶商量，先顾近渠的地，还是请人搭一班手。',
    options: [
      { id: 'work', title: '全家先顾最要紧的地', days: 6, outcome: '一家人起早摸黑，把靠水的一片地保了下来。远处那块暂时顾不上。', effects: [health(-3), flag('family-covered-service')] },
      { id: 'exchange', title: '请借过牛的邻家来还一班工', requires: { flag: 'kept-ox-promise' }, days: 3, outcome: '邻人带着锄来，说当年你也曾放下自家的活帮过他。', effects: [ties(2), flag('neighbor-covered-service')] },
    ],
  },
  {
    ...household, id: 'farmer-capital-recruit', location: 'market', seasons: ['autumn', 'winter'], calendarSeason: true,
    priority: 50, weight: 3, chancePerLife: 0.45,
    requires: { year: 755, place: '关中', ageMin: 16, ageMax: 50, legalStatus: '良人', flag: 'county-cart-contact', notFlag: 'war-enlisted', not: { flag: 'story-war-755' } },
    basis: 'inference', source: { title: '《资治通鉴》卷二一七', quote: '于京师募兵十一万，号曰天武军', url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html#p41' },
    historyNote: '天宝十四载十一月京师募兵、应募者多为市井子弟有记载。游戏在秋冬开放随车见闻，秋间只写传闻；村户后来是否应募为虚构。',
    title: '从京师回来的车',
    text: state => state.clock.month < 11
      ? '旧相识才从京师回来，说城里有人打听冬日招募的事，眼下还没见到榜。他入冬还要去一趟，问你肯不肯跟车。'
      : '旧相识才从京师回来，说那里正在募人。他下一趟还要进京。若跟车去应募，这季田里的收尾就得交给家里。',
    options: [
      { id: 'join', title: '回家交代农事，随车进京看募榜', days: state => 90 + Math.max(0, (11 - state.clock.month) * 30 - state.clock.dayOfMonth + 1), outcome: '你留下种袋。到冬天，你随车进京应了募，在营中待了些日子。等你重新摸到锄头，手上的茧已换了地方。', effects: [health(-6), flag('served-war-winter'), { type: 'location', value: 'home' }] },
      { id: 'stay', title: '捎个口信，回家过冬', days: 1, outcome: '车子走后，你把消息带回村里。夜里听见家人都在屋里，心里才踏实些。', effects: [flag('stayed-war-winter'), { type: 'location', value: 'home' }] },
    ],
  },
]
