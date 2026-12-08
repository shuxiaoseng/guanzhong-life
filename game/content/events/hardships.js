// 普通人支线草稿：疫病、夜盗、差役。
// 只导出数据，不改仓库；effect 与 era-life.js 同构，便于合并时直接替换导入。
import { effect } from '../effect.js'

const commoner = { classTags: ['household:commoner'] }
const wealthy = { classTags: ['origin:wealthy'] }
const elite = { classTags: ['origin:gentry', 'status:official', 'status:retired-official'], not: { classTags: ['origin:wealthy'] } }

const epidemicSource = {
  title: '《旧唐书》卷十一·代宗本纪',
  quote: '江东大疫，死者过半。',
  url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2034.html#p11',
}

const theftSource = {
  title: '《唐律疏议》卷十八·贼盗第269条',
  quote: '诸夜无故入人家者，笞四十。主人登时杀者，勿论；若知非侵犯而杀伤者，减斗杀伤二等。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十八#269_夜無故入人家',
}

const corveeSource = {
  title: '《唐六典》卷三·尚书户部',
  quote: '里正兼课植农桑，催驱赋役。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003',
}

export const hardshipDrafts = [
  {
    id: 'life-epidemic',
    family: 'life',
    basis: 'inference',
    source: epidemicSource,
    historyNote: '史实：唐代疫病频见，宝应元年江东大疫，死者过半，见《旧唐书》卷十一；此条只作烈度背景，不指为关中某年实况。推断：里正封路、邻家求药、药价与自家病人为游戏推演。虚构：人物、对白与柴胡等细节。',
    stages: ['young', 'middle', 'elder'],
    seasons: ['spring', 'summer'],
    priority: 44,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 1,
    chancePerLife: 0.35,
    requires: {
      ageMin: 16,
      not: { officeStatus: 'serving' },
    },
    title: '巷口挂起了艾草',
    text: {
      default: '入夏后，村东先有两家发热，巷口很快挂起艾草。里正用木栅拦了路口，只许送水的人进出。邻家嫂子隔着墙问你家还有没有柴胡，说孩子烧了两夜。你摸摸自己的额头，也烫手。仓里只剩半袋粟，药却要进城去抓，城门还不知开不开。里正说，能不出门就不要出门。',
      'origin:wealthy': '入夏后，庄外几个村子先有人发热，里正封了路口。庄上闭了侧门，井水只许在院内取。管事从城里请来医者，给自家老小诊过脉，又说起外头药贵、邻人求告。仓里陈粮还够，药却一日一个价。你看着门房递进来的帖子，知道这一回既要保住庄上的人，也得想清楚门外帮到哪一步。',
      'origin:gentry': '入夏后，城中疫气渐起，县署贴着告示，坊门按时开闭。家里长辈咳嗽，医者来看了两回，药方压在案上。门外有邻家隔墙求药，官署又催你报上坊内病户。你既不能随意出坊，也不愿闭门装聋；这一包药、一张报状，都要在今日定下。',
      'status:official': '入夏后，城中疫气渐起，官署贴着告示，坊门按时开闭。你每日要在署中核报病户，家里长辈却也咳了起来。医者来看了两回，药方压在案上。门外有邻家隔墙求药，署里又催着封坊。你既不能随意出坊，也不愿闭门装聋。',
    },
    options: [
      {
        id: 'nurse',
        title: '守在家里，先顾自家病人',
        requires: commoner,
        days: 6,
        outcome: '你把仓里的粟分出一些，托进城的人换药。药抓回来时，自家人的热退了些，邻家那边后来也熬过去了，只是两家的门从此关得早了些。',
        effects: [
          effect('resource', { key: 'food', delta: -1 }),
          effect('health', { delta: -1 }),
          effect('flag', { key: 'epidemic-nursed' }),
        ],
      },
      {
        id: 'share',
        title: '把药分一半给邻家',
        requires: { ...commoner, minResource: { money: 1 } },
        days: 5,
        outcome: '你把药包隔墙递过去。邻家孩子半夜退了热，你家的人却多烧了一日，好在熬过来了。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('resource', { key: 'food', delta: -1 }),
          effect('health', { delta: -2 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('person', { id: 'neighbor', value: { trust: 62, known: true } }),
          effect('flag', { key: 'epidemic-shared' }),
        ],
      },
      {
        id: 'shut',
        title: '闭门不出，等疫气过去',
        requires: commoner,
        days: 12,
        outcome: '你把门闩顶上，连水都在院里打。巷里比往年安静，偶尔有哭声隔着墙，你家没有添病人，井台边却少有人再跟你说话。',
        effects: [
          effect('health', { delta: 2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('reputation', { delta: -1 }),
          effect('flag', { key: 'epidemic-shut' }),
        ],
      },
      {
        id: 'wealthy-doctor',
        title: '请城中名医入庄，先顾自家老小',
        requires: wealthy,
        days: 6,
        outcome: '管事把医者从城里接来，先给家中老小诊脉，再按方抓药。庄门依旧只开一道缝，药香在院里绕了几日，外头的求告声也渐渐远了。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('health', { delta: 1 }),
          effect('flag', { key: 'epidemic-nursed' }),
        ],
      },
      {
        id: 'wealthy-relief',
        title: '在庄门外设药棚，施药给邻村病户',
        requires: wealthy,
        days: 7,
        outcome: '你让人在庄门外搭起药棚，按方配药，先给老人孩子。药钱像水一样出去，邻村的人却记住了庄上的门朝哪边开。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('resource', { key: 'food', delta: -2 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'epidemic-shared' }),
        ],
      },
      {
        id: 'wealthy-seal',
        title: '闭庄谢客，只留送水的人进出',
        requires: wealthy,
        days: 12,
        outcome: '你让人把侧门钉死，井台每日撒一遍石灰，庄客轮班守门。疫气没有进庄，外头却有人说富室把门关得太紧。',
        effects: [
          effect('health', { delta: 2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('reputation', { delta: -1 }),
          effect('flag', { key: 'epidemic-shut' }),
        ],
      },
      {
        id: 'elite-doctor',
        title: '延名医为长辈诊疾，谢客闭门',
        requires: elite,
        days: 5,
        outcome: '你谢了外客，请名医入宅为长辈诊脉，药方亲自收着。坊门按时开闭，家里没有添病人，门外的事只让门客去打听。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('health', { delta: 1 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'epidemic-nursed' }),
        ],
      },
      {
        id: 'elite-relief',
        title: '捐药给坊内病户，并报官署备案',
        requires: elite,
        days: 6,
        outcome: '你让门客把药送到坊内几户病家，又将数目报给官署。药没有白费，坊里有人替你说话，也有人说你借此博名。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'epidemic-shared' }),
        ],
      },
      {
        id: 'elite-report',
        title: '依官署告示闭门，逐日报上病户',
        requires: elite,
        days: 10,
        outcome: '你按告示闭门，只让门客逐日把坊内病户报上去。自家安稳，邻家却觉得你只认文书不认人，来往淡了几分。',
        effects: [
          effect('health', { delta: 1 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'epidemic-shut' }),
        ],
      },
    ],
  },
  {
    id: 'life-night-theft',
    family: 'life',
    basis: 'inference',
    source: theftSource,
    historyNote: '史实：夜无故入人家笞四十，主人登时杀者勿论，见《唐律疏议》卷十八第269条。推断：农户院墙、粮袋与县司对小盗的拖延为游戏推演。虚构：人物、对白与追贼细节。',
    stages: ['young', 'middle', 'elder'],
    seasons: ['autumn', 'winter'],
    priority: 46,
    weight: 5,
    cooldownDays: 720,
    maxPerLife: 1,
    chancePerLife: 0.3,
    requires: {
      ageMin: 18,
      minResource: { food: 1 },
      not: { officeStatus: 'serving' },
    },
    title: '夜里有脚踩过墙根',
    text: {
      default: '后半夜，院里的狗叫了一声又停。你披衣起来，看见墙头搭着一只手，墙根下的粮袋被拖出半尺。那人伏在墙外不动，像在听屋里的动静。仓里是一冬的粮。追出去可能撞上刀，喊人又怕惊动四邻，装作没看见则这一袋就没了。你摸到门后的木棍，手心全是汗。',
      'origin:wealthy': '后半夜，庄墙外的狗忽然叫起来。更夫提灯巡到仓边，说墙头有人影，粮袋被拖出半尺。护院已经起身，管事问要不要报官，又怕惊动邻庄。仓里是一冬的粮，账房里还放着铺面的契书。你站在廊下，听着墙外的动静，知道这一夜怎么处置，明日就会传遍乡里。',
      'origin:gentry': '后半夜，宅院墙根有响动。门客提灯去看，回说有人翻墙，惊走了，只留下半只脚印与一袋被拖动的粮。家里有老小，仓中也有族中公用的粮。报官、追拿或装作无事，都关乎门第体面与邻里的看法。你披衣坐在堂上，先让人把各处门户看一遍。',
      'status:official': '后半夜，宅院墙根有响动。门客提灯去看，回说有人翻墙，惊走了，只留下半只脚印与一袋被拖动的粮。家里有老小，仓中也有族中公用的粮。报官、追拿或装作无事，都关乎门第体面与官声。你披衣坐在堂上，先让人把各处门户看一遍。',
    },
    options: [
      {
        id: 'chase',
        title: '提棍追出去',
        requires: commoner,
        days: 1,
        outcome: '你追到巷口，那人丢下粮袋翻墙跑了。粮袋抢回来了，撒了一些，膝盖磕破一块，夜里没有再睡。',
        effects: [
          effect('health', { delta: -3 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'thief-chased' }),
        ],
      },
      {
        id: 'report',
        title: '天亮去县里报官',
        requires: commoner,
        days: 3,
        outcome: '你去县里递状，差役来墙根看了两眼，记下几笔，说这样的小案要等。粮没有追回，邻人却知道你家遭了贼。',
        effects: [
          effect('resource', { key: 'food', delta: -1 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'thief-reported' }),
        ],
      },
      {
        id: 'endure',
        title: '退回屋里，装作没看见',
        requires: commoner,
        days: 1,
        outcome: '你听着粮袋被拖过门槛，直到巷里没了声音。第二天仓里少了一袋，你只说耗子咬了。',
        effects: [
          effect('resource', { key: 'food', delta: -1 }),
          effect('health', { delta: -1 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'thief-let-go' }),
        ],
      },
      {
        id: 'wealthy-guard',
        title: '命护院追拿，拿住后送县衙',
        requires: wealthy,
        days: 1,
        outcome: '护院提灯追到庄外，把人按在沟边。你没有动私刑，只让人捆了送县。粮袋追回来一半，庄上巡夜的灯从此多了一盏。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'thief-chased' }),
        ],
      },
      {
        id: 'wealthy-report',
        title: '天亮报官，并请更夫加巡',
        requires: wealthy,
        days: 3,
        outcome: '你让管事去县里递状，又出钱请更夫每夜多走两趟。案子没有立刻破，庄上的门却比从前看得更紧，邻庄也来问能不能搭伴巡夜。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'thief-reported' }),
        ],
      },
      {
        id: 'wealthy-silent',
        title: '不声张，暗中加高庄墙',
        requires: wealthy,
        days: 2,
        outcome: '你没有惊动官府，只让人连夜加高墙头、换过仓门。粮少了一袋，庄上的人却都当你不知道，往后夜里巡得更勤。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('health', { delta: -1 }),
          effect('flag', { key: 'thief-let-go' }),
        ],
      },
      {
        id: 'elite-inquire',
        title: '命门客查明，若为饥民则给粮放走',
        requires: elite,
        days: 2,
        outcome: '门客顺着脚印查到村外，回说是个断粮的佃户。你让人给他一袋粮，没有报官。仓里少了一点，门客却说这一带往后会念你的情。',
        effects: [
          effect('resource', { key: 'food', delta: -1 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'thief-let-go' }),
        ],
      },
      {
        id: 'elite-report',
        title: '依律报官，不私刑也不声张',
        requires: elite,
        days: 3,
        outcome: '你让人把失物与脚印一并报给县里，没有动用私刑。差役来看过，记了案。门客说这样做合律，邻家却觉得你太冷静。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'thief-reported' }),
        ],
      },
      {
        id: 'elite-guard',
        title: '加派巡夜，并周济附近断粮人家',
        requires: elite,
        days: 2,
        outcome: '你让门客加派巡夜，又给附近几户断粮人家送粮。此后墙根安静了许多，巡夜的人说，夜里连狗都少叫了。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'thief-chased' }),
        ],
      },
    ],
  },
  {
    id: 'life-corvee',
    family: 'life',
    basis: 'inference',
    source: corveeSource,
    historyNote: '史实：里正催驱赋役与丁中制见《唐六典》卷三；《唐会要》卷三十亦载发丁夫筑城。推断：本县修渠点丁、二十日役期、雇役价钱与托病查验为游戏推演。虚构：人物、对白与渠工细节。',
    stages: ['young', 'middle'],
    seasons: ['spring', 'autumn'],
    priority: 43,
    weight: 5,
    cooldownDays: 1080,
    maxPerLife: 1,
    chancePerLife: 0.4,
    requires: {
      classTags: ['household:commoner'],
      ageMin: 21,
      ageMax: 59,
      not: { officeStatus: 'serving' },
    },
    title: '里正拿着簿子点丁',
    text: {
      default: '秋前，里正拿着簿子挨门点丁，说县里要修渠，每户出一个丁，去二十日，自带口粮。你名字在簿上。渠修好了，来年水能到自家田；可这二十日正是忙的时候。里正说，也可以出钱雇人代役，只是价钱不轻；若托病不去，须有医者的话。你看了看手里的活，又看了看簿子上的名字。',
      farmer: '秋前，里正拿着簿子挨门点丁，说县里要修渠，每户出一个丁，去二十日，自带口粮。你名字在簿上。渠修好了，来年水能到自家田；可这二十日正是农忙的时候。里正说，也可以出钱雇人代役，只是价钱不轻；若托病不去，须有医者的话。你看了看仓里还没收的粟，又看了看簿子上的名字。',
      potter: '秋前，里正拿着簿子挨门点丁，说县里要修渠，每户出一个丁，去二十日，自带口粮。你名字在簿上。渠修好了，来年水能到自家田；可这二十日正是备料装窑的时候。里正说，也可以出钱雇人代役，只是价钱不轻；若托病不去，须有医者的话。你看了看棚里还没装完的坯，又看了看簿子上的名字。',
    },
    options: [
      {
        id: 'serve',
        title: '应役去修渠',
        days: 20,
        outcome: '你背着口粮上了渠。土很硬，夜里睡在席棚里。二十日后回家，家里的活已经落下不少，渠水来年确实比往年走得远了些。',
        effects: [
          effect('health', { delta: -4 }),
          effect('resource', { key: 'food', delta: -1 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'corvee-served' }),
        ],
      },
      {
        id: 'hire',
        title: '出钱雇人代役',
        requires: { minResource: { money: 2 } },
        days: 3,
        outcome: '你数出钱，托里正找了一个外乡人顶名字。渠修完时，家里的活也做完了，钱袋却空了一截。',
        // 家计宽的人，里正开的雇价也高；用现钱做户等的代理，2–4 钱。
        effects: state => {
          const money = state.household?.resources?.money ?? 0
          const grade = state.household?.grade ?? 7
          const base = grade <= 5 ? 4 : grade <= 6 ? 3 : 2
          const cost = Math.min(money, base + (state.clock?.year >= 780 ? 1 : 0))
          return [
            effect('resource', { key: 'money', delta: -cost }),
            effect('stat', { key: 'ties', delta: -1 }),
            effect('flag', { key: 'corvee-hired' }),
          ]
        },
      },
      {
        id: 'sick',
        title: '托病躲过这一回',
        days: 5,
        outcome: '你对外说病了，躺在屋里没有出门，里正来看了一眼，没有多问。渠水到你家这边时，已经比别家晚了些，里正往后再点丁，总要多看你一眼。',
        effects: [
          effect('health', { delta: 1 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'corvee-evaded' }),
        ],
      },
    ],
  },
]
