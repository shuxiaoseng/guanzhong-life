// 普通人支线草稿：疫病、夜盗、差役。
// 只导出数据，不改仓库；effect 与 era-life.js 同构，便于合并时直接替换导入。
import { effect } from '../effect.js'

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
    text: '入夏后，村东先有两家发热，巷口很快挂起艾草。里正用木栅拦了路口，只许送水的人进出。邻家嫂子隔着墙问你家还有没有柴胡，说孩子烧了两夜。你摸摸自己的额头，也烫手。仓里只剩半袋粟，药却要进城去抓，城门还不知开不开。里正说，能不出门就不要出门。',
    options: [
      {
        id: 'nurse',
        title: '守在家里，先顾自家病人',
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
        requires: { minResource: { money: 1 } },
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
        days: 12,
        outcome: '你把门闩顶上，连水都在院里打。巷里比往年安静，偶尔有哭声隔着墙，你家没有添病人，井台边却少有人再跟你说话。',
        effects: [
          effect('health', { delta: 2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('reputation', { delta: -1 }),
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
    text: '后半夜，院里的狗叫了一声又停。你披衣起来，看见墙头搭着一只手，墙根下的粮袋被拖出半尺。那人伏在墙外不动，像在听屋里的动静。仓里是一冬的粮。追出去可能撞上刀，喊人又怕惊动四邻，装作没看见则这一袋就没了。你摸到门后的木棍，手心全是汗。',
    options: [
      {
        id: 'chase',
        title: '提棍追出去',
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
        days: 1,
        outcome: '你听着粮袋被拖过门槛，直到巷里没了声音。第二天仓里少了一袋，你只说耗子咬了。',
        effects: [
          effect('resource', { key: 'food', delta: -1 }),
          effect('health', { delta: -1 }),
          effect('stat', { key: 'ties', delta: -1 }),
          effect('flag', { key: 'thief-let-go' }),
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
