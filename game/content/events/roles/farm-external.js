// 农户的外部接触场景：780/783/784/790/792 是史实节点，但一个家户可以只听说、
// 间接被波及、直接碰上，也可以完全没遇上。所以每一场都同时受
// chancePerLife（同一 seed 结果固定）、年份、地区、户籍身份限制，并且都留一条
// “不直接承受”的选项。这不是每局必修课，也不替换 game/content/world/tang.js
// 里已有的公共事件后果：这里只写个人和这一户碰到了什么。
//
// 接入方式见 tests/farm-external.test.js：本文件不改注册表，需要主 agent 把
// farmExternalEvents 并入 roleEvents，并把 id 加进 farmer profile 的 dailyEvents。
import { effect } from '../../effect.js'
import { hasChild } from '../../../events.js'

const resource = (key, delta) => effect('resource', { key, delta })
const stat = (key, delta) => effect('stat', { key, delta })
const flag = (key, value) => effect('flag', { key, value })
const health = delta => effect('health', { delta })
const reputation = delta => effect('reputation', { delta })
const obligation = fields => effect('obligation', fields)

// 年份/地区/身份都是硬条件；chancePerLife 决定这一局是否碰上（0.3–0.6）。
const contact = {
  roles: ['farmer'], priority: 45, weight: 3, maxPerLife: 1,
  basis: 'inference',
}

export const farmExternalEvents = [
  {
    ...contact, id: 'farmer-two-tax-register', chancePerLife: 0.5,
    places: ['关中', '河西', '江南'], seasons: ['spring'],
    requires: { year: 780, ageMin: 18, ageMax: 60, registrationStatus: 'registered' },
    contactTiers: ['间接', '直接'],
    source: {
      title: '《通典》卷六·赋税下',
      quote: '百姓及客等，约丁产，定等第，均率作，年支两税……夏税六月内纳毕，秋税十一月内纳毕。',
      url: 'https://zh.wikisource.org/zh-hans/通典/卷006',
    },
    historyNote: '建中元年（780）行两税、约丁产定等第、夏秋两限为史实，《通典》卷六存制文；《唐六典》卷三“量其资产，定为九等”“计帐所须，户别一钱”是两税前后的户等与造籍旧制。本户被评第几等、里正上门的先后、隐瞒与请缓的个人后果均为推演，具体对白与人物为虚构。',
    title: '簿子上重写了户等',
    text: '里正带着新簿子进村，说从今年起按现居和家产定户等，夏、秋两回纳。他问了丁口、田亩和牲口，又看了看檐下的农具，说这一页写高写低，往后几年都照着算。你把门口让开，请他先坐下，又让家人把去年的旧簿子找出来，一页页对着看。',
    options: [
      {
        id: 'register', title: '照实报丁口和田亩，认下这一等', days: 1,
        outcome: '里正把丁口、田亩一行行念给你听，你点头，他落笔。簿子的纸笔钱另算，这一户的等第从此定在县里的册子上。',
        effects: [
          effect('registration', { value: { status: 'registered', basis: 'two-tax-780-household-grade' } }),
          flag('two-tax-registered'), resource('money', -1), stat('ties', 1),
        ],
      },
      {
        id: 'hide', title: '把新垦的那块坡地瞒下不说', days: 1,
        outcome: '你只报了旧田，坡地一个字没提。里正没有多问，秋后那一片的收成留在了自家瓮里，你却也记住了自己说过的话。',
        effects: [flag('two-tax-hidden-field'), resource('food', 1), stat('ties', -1), reputation(-2)],
      },
      {
        id: 'plead', title: '请里正宽一宽，把户等写低些', days: 1,
        outcome: '里正没有立刻答应，只说先照旧等第报上去，秋后再看。他走时你送到巷口，这份人情记在了两个人心里。',
        effects: [
          obligation({ id: 'two-tax-favor', kind: 'favor', creditor: 'lizheng', amount: 1, note: '请里正缓报户等', dueDay: 180 }),
          flag('two-tax-plea'), stat('ties', 1),
        ],
      },
    ],
  },
  {
    ...contact, id: 'farmer-jingyuan-rumor', chancePerLife: 0.5,
    places: ['关中'], seasons: ['winter'],
    requires: { year: 783, ageMin: 15 },
    contactTiers: ['听说', '间接', '直接'],
    source: {
      title: '《资治通鉴》卷二二八',
      quote: '今泾军以犒赐不丰，遽有披猖，使乘舆播越。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6372.html#p42',
    },
    historyNote: '建中四年（783）十月泾原兵过浐水，京兆尹犒师“惟粝食菜餤”，军士怨而倒戈入长安，德宗出奔奉天，见《通鉴》卷二二八。本场景只取“关中有兵乱、道路不靖”这一骨架；村里听到消息的渠道、卖粮遇盘查、投亲半月等细节为推演，人物与对白为虚构。不表示所有农户都被抢或被征。',
    title: '从县城带回来的消息',
    text: '十月里，去县城卖柴的人带回消息：泾原的兵在长安闹起来，天子出了城，往奉天去了。村里有人套车往外走，也有人往地窖里搬粮。里正只说各家看好门户，别往大道上去，往后的路通不通，谁也说不上。你听见远处有车轴响，没敢出门去看。',
    options: [
      {
        id: 'stay', title: '留村，把粮挪进地窖', days: 2,
        outcome: '你把粮袋挪到地窖最里头，又用柴草盖住窖口。夜里几个后生轮流在路口守着，谁也没敢点灯。',
        effects: [flag('jingyuan-stayed'), stat('ties', 1), health(-1)],
      },
      {
        id: 'grain', title: '装一车粮，趁乱进城换钱', requires: { minResource: { food: 2 } }, days: 3,
        outcome: '城门口盘查得紧，你把粮卸给一个老主顾，价钱比平日高。回村时你绕开了有兵的那条道，车辙印一直跟到半夜。',
        effects: [resource('food', -2), resource('money', 3), health(-2), flag('jingyuan-grain-run')],
      },
      {
        id: 'kin', title: state => hasChild(state) ? '带孩子去邻县亲戚家挤几日' : '去邻县亲戚家挤几日', days: 12,
        outcome: state => hasChild(state) ? '亲戚家的灶房也挤，你们铺了草席。回来时村口的车辙重新压了出来，田里的活已经落下十几天。' : '亲戚家的灶房也挤，你在灶边铺了草席。回来时村口的车辙重新压了出来，田里的活已经落下十几天。',
        effects: [resource('food', -1), stat('ties', 1), flag('jingyuan-sheltered-kin'), health(-1)],
      },
    ],
  },
  {
    ...contact, id: 'farmer-locust-784', chancePerLife: 0.55,
    places: ['关中', '北方'], seasons: ['autumn'],
    requires: { year: 784, ageMin: 15 },
    contactTiers: ['间接', '直接'],
    source: {
      title: '《资治通鉴》卷二三一',
      quote: '蝗徧远近，草木无遗，惟不食稻，大饥，道殣相望。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6375.html#p64',
    },
    historyNote: '兴元元年（784）秋蝗，“螟蝗自山而东际于海，晦天蔽野，草木叶皆尽”见《新唐书》卷三六·五行三；《通鉴》卷二三一记兴元元年“蝗徧远近，草木无遗，惟不食稻，大饥”，卷中所记即关辅一带。本户田在蝗区、扑蝗与抢收的具体得失、向邻村借粮的数额为推演，人物与对白为虚构；蝗区之外的农户不受此场景。',
    title: '蝗虫落在自家田里',
    text: state => hasChild(state)
      ? '蝗虫从东边压过来，落在田里，粟叶半日就只剩秆。有人说蝗不吃稻，可这一带种的多是粟。里正催各家自救，邻家已经在田头点火、挖沟。你站在地头，听见一片啃叶子的声音，像下雨。孩子蹲在田埂上伸手去捉，被你拉住了。'
      : '蝗虫从东边压过来，落在田里，粟叶半日就只剩秆。有人说蝗不吃稻，可这一带种的多是粟。里正催各家自救，邻家已经在田头点火、挖沟。你站在地头，听见一片啃叶子的声音，像下雨。田埂上落了一层蝗虫，踩上去咔嚓响。',
    options: [
      {
        id: 'fight', title: '全家下地，点火挖沟扑蝗', days: 3,
        outcome: '你们在田头挖沟、堆草点火，蝗虫一层层落进沟里。保住了一半的苗，人累得直不起腰，鞋底全是焦灰。',
        effects: [health(-2), flag('locust-fought'), stat('ties', 1)],
      },
      {
        id: 'rush', title: '先抢收还站着的粟', days: 2,
        outcome: '全家天不亮就下地，把还没被啃光的粟割回来。穗子瘪，总算进了仓，来年的种却要另想办法。',
        effects: [resource('food', 1), resource('seed', -1), health(-2), flag('locust-rush-harvest')],
      },
      {
        id: 'borrow', title: '向邻村粮多的人家借两袋', days: 1,
        outcome: state => hasChild(state) ? '你从邻村借回两袋粟，说好来年秋后还。门后的木板上又添了一笔，孩子蹲在旁边看你刻字。' : '你从邻村借回两袋粟，说好来年秋后还。门后的木板上又添了一笔。',
        effects: [
          resource('food', 2),
          obligation({ id: 'locust-grain-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 2, note: '蝗年借粮', dueDay: 120 }),
          flag('locust-borrowed'),
        ],
      },
    ],
  },
  {
    ...contact, id: 'farmer-drought-790', chancePerLife: 0.45,
    places: ['关中', '江南'], seasons: ['spring', 'summer'],
    requires: { year: 790, ageMin: 15 },
    contactTiers: ['间接', '直接'],
    source: {
      title: '《新唐书》卷三五·志第二十五·五行二',
      quote: '六年春，关辅大旱，无麦苗。',
      url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p183',
    },
    historyNote: '贞元六年（790）春关辅“大旱，无麦苗”，同年夏“淮南、浙西、福建等道大旱，井泉竭，人暍且疫”，并见《新唐书》卷三五·五行二。争水的次序依《唐六典》卷七“凡用水自下始”及卷二三渠长、斗门“均其灌溉”之制；占水、盗决的律条见《唐律疏议》卷二十六第405条、卷二十七第425条。本户两岸谁先放水、挖井深浅、离乡与否的后果为推演，人物与对白为虚构。',
    title: '渠里只剩一线水',
    text: '贞元六年，一春没下过透雨，入夏更不见云。麦苗没长起来，上游渠口有人日夜守着，轮到下游只剩一线水。井边也排着队，有人说再旱下去，井底也要见泥。田里的裂缝能塞进一根手指。你放下水桶，先去看自家最靠渠的那块地。',
    options: [
      {
        id: 'water', title: '守住上游渠口，先浇自家田', days: 2,
        outcome: '你把水引进自家垄里，守到天亮。下游的人来问，你没有让，只说要救活这一季的苗。苗活了，两家的来往也断了。',
        effects: [health(-2), stat('ties', -2), flag('drought-took-water'), flag('water-right-claimed')],
      },
      {
        id: 'well', title: '在院里往下挖一口井', requires: { minResource: { money: 1 } }, days: 6,
        outcome: '挖到一人多深才见水，井台用碎砖砌好。邻家也来打水，你立在井边说，先紧着各家的苗，井是自家的。',
        effects: [resource('money', -1), health(-3), flag('dug-well'), flag('well-water-right')],
      },
      {
        id: 'leave', title: '锁门离乡，去有水的地方找活', days: 20,
        outcome: '你把农具寄在邻家，锁了门。走到半路回头，村里的树只剩一个影子。那边有井、有短工，却没有自家的田。',
        effects: [resource('food', -1), health(-1), stat('ties', 1), flag('drought-left-village')],
      },
    ],
  },
  {
    ...contact, id: 'farmer-flood-relief-792', chancePerLife: 0.5,
    places: ['江南', '北方'], seasons: ['autumn'],
    requires: { year: 792, ageMin: 15 },
    contactTiers: ['间接', '直接'],
    source: {
      title: '《唐会要》卷七七',
      quote: '应诸州百姓，因水不能自存者，委宣抚使赈给；死者各加赐物。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷077',
    },
    historyNote: '贞元八年（792）秋江淮至河朔四十余州大水、溺死二万余人，见《新唐书》卷三六·五行三；《通鉴》卷二三四（贞元八年）记陆贽请遣使赈抚；贞元八年八月诏遣宣抚使“赈给”见《唐会要》卷七七。《唐会要》卷四四记徐州水灾“百姓多就高处，及移居邻郡”。领赈要报户名、修屋借邻家钱、投亲后田无人看，这些到户细节为推演，人物与对白为虚构。',
    title: '水退之后领不领赈',
    text: '大水退下去，屋基还泡在泥里，田里的苗已经烂了。县里贴出告示，说宣抚使下来赈给，要先报户名。也有人说，高处的亲戚家还能挤一挤，只是这一走，田就没人看了。邻家在墙上划了一道水痕，比去年高出半尺。你把门槛上晒着的半袋粟抱回屋，又出来听人念告示。',
    options: [
      {
        id: 'relief', title: '报上户名，排队领赈', requires: { registrationStatus: 'registered' }, days: 2,
        outcome: '你在县衙前排了半日，按户领到一斗多粟。宣抚使的人还在簿上记了你家损田的亩数，说秋后再看。',
        effects: [resource('food', 2), flag('relief-registered'), stat('ties', 1)],
      },
      {
        id: 'repair', title: '先借钱包工，把塌的一角屋垒起来', requires: { minResource: { money: 1 } }, days: 4,
        outcome: '你和邻人换工，把冲塌的一角墙重新垒起。屋顶补好那晚又下雨，屋里没有再进水，欠邻家的钱记在门后。',
        effects: [
          resource('money', -1), health(-2), stat('ties', 1), flag('house-repaired'),
          obligation({ id: 'flood-repair-loan', kind: 'money-loan', creditor: 'neighbor', amount: 1, note: '修屋借邻家钱', dueDay: 180 }),
        ],
      },
      {
        id: 'kin', title: state => hasChild(state) ? '带孩子去高处亲戚家挤一挤' : '去高处亲戚家挤一挤', days: 15,
        outcome: state => hasChild(state) ? '亲戚家的灶房也挤，你们搭了铺。水退后回来，田里的淤泥盖过脚面，界石也找不着了。' : '亲戚家的灶房也挤，你在灶边搭了铺。水退后回来，田里的淤泥盖过脚面，界石也找不着了。',
        effects: [resource('food', -1), stat('ties', 1), flag('flood-sheltered-kin'), flag('field-boundary-lost')],
      },
    ],
  },
]
