import { effect } from '../effect.js'

const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const obligation = value => effect('obligation', value)
const storyFocus = state => {
  if (state.character.role === 'potter') return '窑'
  if (state.character.role === 'teacher' || state.character.role === 'official') return '书箱'
  if (state.story?.line === 'study') return '书箱'
  if (state.story?.line === 'ox') return '牛'
  if (state.story?.line === 'water') return '水渠'
  return '田里的活'
}

// 历史事件不是背景数值，而是插进故事线的一幕。
// 每一幕解决后用 resume 回到原线；也可以 next 到一条短支线。
const contact = {
  story: true, interrupt: true, line: null, roles: ['farmer'],
  priority: 100, weight: 0, maxPerLife: 1,
}

export const interruptStory = [
  {
    ...contact,
    id: 'story-war-755',
    places: ['关中', '河西'],
    requires: { year: 755, ageMin: 10 },
    chancePerLife: 0.55,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二一七',
      quote: '出内府钱帛，于京师募兵十一万，号曰天武军，旬日而集，皆市井子弟也。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html#p41',
    },
    historyNote: '天宝十四载十一月京师募兵、市井子弟旬日而集为史实；同书/《安禄山事迹》又记百姓“百年老公未尝见范阳兵马向南者”的忧惧。某户在县门听到消息、是否应募及归期为推演，人物对白为虚构。',
    title: '县门外的募兵榜',
    text: '县门外新贴了募兵榜。差役说京师已经募了十一万人，号天武军，市井子弟旬日就集齐了。茶摊上的老人摇头，说他活了这么大，没见过范阳的兵马往南走。粮价当天就涨了，路上有推车的、有送子的。你站在榜下，手里还攥着家里等钱用的口袋。',
    options: [
      { id: 'heard', title: '只看了一眼，先回家', days: 1, resume: true, outcome: '你把榜上的字记了个大概，回家把粮价的事说了。', effects: [flag('war-heard'), resource('food', -1)] },
      { id: 'stay', title: '留在村里，把粮藏好', days: 3, resume: true, outcome: '你和邻人把粮袋挪进地窖，又轮流在村口守夜。县里的消息一天比一天乱。', effects: [flag('war-stayed'), flag('war-labor-short'), health(-1), ties(1)] },
      { id: 'enlist', title: '应募去，拿命换一份钱粮', requires: { ageMin: 15 }, days: 2, next: 'story-war-service', outcome: '你在榜下按了手印，领了一份钱粮。回家交代时，母亲没有抬头。', effects: [flag('war-enlisted'), resource('money', 2), resource('food', 1)] },
      { id: 'flee', title: '带家人往西走，先躲过兵灾', days: 5, resume: true, outcome: '你们锁了门，往西走了几天。再回来时，村里的粮价已经换了一轮。', effects: [flag('war-fled'), resource('food', -1), resource('money', -1), ties(1)] },
    ],
  },
  {
    id: 'story-war-service', story: true, line: null, roles: ['farmer'],
    requires: { ageMin: 15 }, basis: 'inference',
    source: {
      title: '《资治通鉴》卷二一七',
      quote: '皆市井子弟也。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html#p41',
    },
    historyNote: '募兵多为市井子弟、未经战阵为史实；一个农家子在营中一冬的遭遇、是否逃归为游戏推演，对白为虚构。',
    title: '营里的一冬',
    text: '营里的饭是稀的，兵器是旧的。同伍的人有市井子弟，也有被征来的农家子。第一场仗还没打，已经有人夜里逃走。你摸了摸贴身藏着的家里地址，想起县门外那张榜。',
    options: [
      { id: 'endure', title: '熬到开春，领了遣散的钱回家', days: 2 * 360, resume: true, outcome: '你熬过一冬，领了不多的钱，沿原路回家。村里有人没回来。', effects: [flag('war-served'), health(-3), resource('money', 2), stat('force', 1)] },
      { id: 'desert', title: '趁夜逃回去，不再吃这口粮', days: 2 * 360, resume: true, outcome: '你趁夜离营，绕小路回村。没人追来，但这个名字从此不能随便提。', effects: [flag('war-deserted'), health(-1), resource('food', -1), stat('ties', -1)] },
    ],
  },
  {
    ...contact,
    id: 'story-tax-780',
    places: ['关中', '河西', '江南'],
    requires: { year: 780, ageMin: 18, registrationStatus: 'registered' },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《通典》卷六·赋税下',
      quote: '百姓及客等，约丁产，定等第，均率作，年支两税。夏税六月内纳毕，秋税十一月内纳毕。',
      url: 'https://zh.wikisource.org/zh-hans/通典/卷006',
    },
    historyNote: '建中元年（780）行两税、约丁产定等第、夏秋两限为史实；某户被评第几等、里正上门先后、隐瞒与请缓的后果为推演，人物对白为虚构。',
    title: '簿子上的户等',
    text: '里正带着新簿子进村，说从今年起按现居和家产定户等，夏、秋两回纳。他问了丁口、田亩和牲口，又看了看檐下的农具。旧簿子还摊在桌上，墨迹没有干。这一页写高写低，往后几年都照着算。',
    options: [
      { id: 'register', title: '照实报丁口和田亩', days: 2, resume: true, outcome: '里正一行行念，你点头，他落笔。你家的户等从此定在县里的册子上。', effects: [flag('two-tax-registered'), resource('money', -1), ties(1)] },
      { id: 'hide', title: '把新垦的坡地瞒下', days: 2, resume: true, outcome: '你只报了旧田。里正没有多问，秋后那片坡地的收成留在了自家瓮里。', effects: [flag('two-tax-hidden-field'), resource('food', 1), stat('ties', -1)] },
      { id: 'plead', title: '请里正把户等写低些', days: 2, resume: true, outcome: '里正没有立刻答应，只说先照旧等第报上去，秋后再看。', effects: [flag('two-tax-plea'), obligation({ id: 'two-tax-favor', kind: 'favor', creditor: 'lizheng', amount: 1, note: '请里正缓报户等', dueDay: 180 })] },
    ],
  },
  {
    ...contact,
    id: 'story-jingyuan-783',
    places: ['关中'],
    requires: { year: 783, ageMin: 15 },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二二八',
      quote: '今泾军以犒赐不丰，遽有披猖，使乘舆播越。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6372.html#p42',
    },
    historyNote: '建中四年（783）十月泾原兵过浐水，因犒师薄而倒戈，德宗出奔奉天，见《通鉴》卷二二八；某村听到消息、卖粮遇盘查、投亲半月为推演。',
    title: '从县城带回来的消息',
    text: '去县城卖柴的人带回消息：泾原的兵在长安闹起来，天子出了城，往奉天去了。村里有人套车往外走，也有人往地窖里搬粮。里正只说各家看好门户，别往大道上去。你听见远处有车轴响，没敢出门。',
    options: [
      { id: 'stay', title: '留村，把粮挪进地窖', days: 2, resume: true, outcome: '你把粮袋挪到地窖最里头，又用柴草盖住窖口。夜里几个后生轮流守路口。', effects: [flag('jingyuan-stayed'), stat('ties', 1), health(-1)] },
      { id: 'grain', title: '装一车粮，趁乱进城换钱', requires: { minResource: { food: 2 } }, days: 3, resume: true, outcome: '城门口盘查得紧，你把粮卸给一个老主顾，价钱比平日高。回村时绕开了有兵的道。', effects: [resource('food', -2), resource('money', 3), health(-2), flag('jingyuan-grain-run')] },
      { id: 'kin', title: '带孩子去邻县亲戚家挤几日', days: 12, resume: true, outcome: '亲戚家的灶房也挤，你们铺了草席。回来时田里的活已经落下十几天。', effects: [resource('food', -1), stat('ties', 1), flag('jingyuan-sheltered-kin'), health(-1)] },
    ],
  },
  {
    ...contact,
    id: 'story-locust-784',
    places: ['关中', '北方'],
    requires: { year: 784, ageMin: 10 },
    chancePerLife: 0.55,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二三一',
      quote: '蝗徧远近，草木无遗，惟不食稻，大饥，道殣相望。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6375.html#p64',
    },
    historyNote: '兴元元年（784）蝗遍远近、草木无遗、大饥为史实；某户扑蝗、抢收、借粮的具体后果为推演，对白为虚构。',
    title: '蝗虫过田',
    text: '蝗虫来得像一阵灰雨。先是田埂上的草，再是粟叶，最后连仓边的簸箕都落满了。邻人敲着铜盆赶，赶不走；老人说，蝗虫不吃稻，可这里没有稻。你站在田里，脚下是嚼碎的叶子和空壳。',
    options: [
      { id: 'fight', title: '带家人下田扑蝗，能救一垄是一垄', days: 3, resume: true, outcome: '你们在田里扑了几天，救下靠水的一小片。剩下的田只剩秆。', effects: [health(-2), resource('food', 1), flag('locust-fought'), stat('ties', 1)] },
      { id: 'borrow', title: '先向邻家借粮，把这个冬天熬过去', days: 2, resume: true, outcome: '邻家借给你一袋粮。你把数目记在门后，知道明年要先还这一笔。', effects: [resource('food', 2), obligation({ id: 'locust-grain-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 2, note: '蝗年借粮', dueDay: 120 }), flag('locust-borrowed')] },
      { id: 'leave', title: '锁门去别处找活，等蝗过去', days: 10, resume: true, outcome: '你把田托给兄弟，去县里做短工。回来时田里只剩蝗虫咬过的秆。', effects: [resource('food', -1), flag('locust-left-field'), stat('ties', 1)] },
    ],
  },
  {
    ...contact,
    id: 'story-drought-790',
    places: ['关中', '江南'],
    requires: { year: 790, ageMin: 10 },
    chancePerLife: 0.45,
    basis: 'historical',
    source: {
      title: '《新唐书》卷三五·五行二',
      quote: '六年春，关辅大旱，无麦苗。',
      url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p183',
    },
    historyNote: '贞元六年（790）春关辅大旱、无麦苗为史实；争水次序据《唐六典》卷七“凡用水自下始”、卷二三渠长斗门“均其灌溉”。某户守渠、挖井、离乡的后果为推演。',
    title: '渠里只剩一线水',
    text: '贞元六年春，关辅没下过一场透雨，麦苗没长起来。上游渠口有人日夜守着，轮到下游只剩一线水。井边也排着队，有人说再旱下去，井底也要见泥。田里的裂缝能塞进一根手指。',
    options: [
      { id: 'water', title: '守住上游渠口，先浇自家田', days: 2, resume: true, outcome: '你把水引进自家垄里，守到天亮。下游的人来问，你没有让。苗活了，两家的来往也断了。', effects: [health(-2), stat('ties', -2), flag('drought-took-water'), flag('water-right-claimed')] },
      { id: 'well', title: '在院里往下挖一口井', requires: { minResource: { money: 1 } }, days: 6, resume: true, outcome: '挖到一人多深才见水，井台用碎砖砌好。邻家也来打水，你立在井边说，先紧着各家的苗。', effects: [resource('money', -1), health(-3), flag('dug-well'), flag('well-water-right')] },
      { id: 'leave', title: '锁门离乡，去有水的地方找活', days: 20, resume: true, outcome: '你把农具寄在邻家，锁了门。走到半路回头，村里的树只剩一个影子。', effects: [resource('food', -1), health(-1), stat('ties', 1), flag('drought-left-village')] },
    ],
  },
  {
    ...contact,
    id: 'story-flood-792',
    places: ['江南', '北方'],
    requires: { year: 792, ageMin: 10 },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《唐会要》卷七七·水灾',
      quote: '应诸州百姓，因水不能自存者，委宣抚使赈给；死者各加赐物。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷077',
    },
    historyNote: '贞元八年（792）秋江淮至河朔大水、溺死二万余人，见《新唐书》卷三六·五行三；《通鉴》卷二三四记陆贽请遣使赈抚；《唐会要》卷七七记宣抚使赈给。领赈、修屋、投亲到户细节为推演。',
    title: '水退之后领不领赈',
    text: '大水退下去，屋基还泡在泥里，田里的苗已经烂了。县里贴出告示，说宣抚使下来赈给，要先报户名。也有人说，高处的亲戚家还能挤一挤，只是这一走，田就没人看了。邻家在墙上划了一道水痕，比去年高出半尺。',
    options: [
      { id: 'relief', title: '报上户名，排队领赈', requires: { registrationStatus: 'registered' }, days: 2, resume: true, outcome: '你在县衙前排了半日，按户领到一斗多粟。宣抚使的人还在簿上记了你家损田的亩数。', effects: [resource('food', 2), flag('relief-registered'), stat('ties', 1)] },
      { id: 'repair', title: '先借钱把塌的一角屋垒起来', requires: { minResource: { money: 1 } }, days: 4, resume: true, outcome: '你和邻人换工，把冲塌的一角墙重新垒起。屋顶补好那晚又下雨，屋里没有再进水。', effects: [resource('money', -1), health(-2), stat('ties', 1), flag('house-repaired'), obligation({ id: 'flood-repair-loan', kind: 'money-loan', creditor: 'neighbor', amount: 1, note: '修屋借邻家钱', dueDay: 180 })] },
      { id: 'kin', title: '带孩子去高处亲戚家挤一挤', days: 15, resume: true, outcome: '亲戚家的灶房也挤，你们搭了铺。水退后回来，田里的淤泥盖过脚面，界石也找不着了。', effects: [resource('food', -1), stat('ties', 1), flag('flood-sheltered-kin'), flag('field-boundary-lost')] },
    ],
  },
]

// 故事线中的家庭插曲：让出生开局的农户不必等故事结束后才成家。
export const familyStory = [
  {
    story: true, interrupt: true, line: null, roles: ['farmer'],
    id: 'story-family-marriage', roles: ['farmer', 'potter'],
    requires: { ageMin: 20, ageMax: 35, notFlag: 'married' },
    priority: 100, weight: 0, maxPerLife: 1,
    basis: 'fiction',
    historyNote: '故事线中的议亲为游戏虚构；唐代婚配禁令与良贱界限见《唐律疏议》户婚第191、192条，具体人家与礼钱为推演。',
    title: '有人来问你的婚事',
    text: state => `媒人坐在门槛上，说邻村有一户人家，儿女年纪相当，问你家愿不愿意先见一面。你手里还有${storyFocus(state)}要照看，成家会多一双手，也会多一张嘴。`,
    options: [
      { id: 'marry', title: '应下这门亲事，先见一面', days: 3, resume: true, outcome: '两家换了庚帖，量过用度，把婚事定了下来。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('flag', { key: 'married' }), effect('flag', { key: 'story-married' })] },
      { id: 'wait', title: '先缓一缓，等手头宽裕', days: 1, resume: true, outcome: '你让媒人先回话。门关上后，屋里安静了一会儿。', effects: [effect('flag', { key: 'marriage-deferred' })] },
    ],
  },
  {
    story: true, interrupt: true, line: null, roles: ['farmer'],
    id: 'story-family-child', roles: ['farmer', 'potter'],
    requires: { ageMin: 20, ageMax: 40, flag: 'married', notFlag: 'child' },
    priority: 100, weight: 0, maxPerLife: 1,
    basis: 'fiction',
    historyNote: '婚后添子为游戏虚构；唐代家庭生育、照护与户籍登记需另核，本幕只写家里多一口人。',
    title: '家里添了一口人',
    text: '孩子出生在秋后。屋里多了一张小床，粮袋和柴火都要重新算。你抱着孩子，第一次觉得自己的手这么笨。',
    options: [
      { id: 'care', title: '自己多照看，少接一点活', days: 3, resume: true, outcome: '你夜里起来几回，白天眼睛发涩，孩子却渐渐认得你的声音。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 70, known: true } }), effect('household', { value: { children: ['child'] } }), effect('flag', { key: 'child' })] },
      { id: 'kin', title: '请亲族搭手，先把这一季熬过去', days: 2, resume: true, outcome: '亲族轮流来帮了几日，家里勉强周转。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 65, known: true } }), effect('household', { value: { children: ['child'] } }), effect('flag', { key: 'child' })] },
    ],
  },
]
