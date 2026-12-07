import { effect } from '../../effect.js'
import { resolveChild } from '../../../events.js'

// 普通好事与偶然：不接战争、灾害、冤案，也不设强制主线。
// 回响优先落在 flag、人、物件和欠约上，方便多年后的事件继续读取。
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const money = delta => resource('money', delta)
const food = delta => resource('food', delta)
const health = delta => effect('health', { delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const stat = (key, delta) => effect('stat', { key, delta })
const reputation = delta => effect('reputation', { delta })
const person = (id, value) => effect('person', { id, value })
const object = (id, value) => effect('object', { id, value })
const obligation = value => effect('obligation', value)
const skill = (id, delta = 1) => effect('skill', { id, delta })

const ordinary = {
  roles: ['farmer'], stages: ['young', 'middle', 'elder'],
  location: 'home', weight: 4, cooldownDays: 180, maxPerLife: 2,
}

export const farmOrdinaryEvents = [
  {
    ...ordinary,
    id: 'farmer-calf-born',
    priority: 36, weight: 3, cooldownDays: 360, maxPerLife: 1,
    requires: { object: { id: 'ox' } },
    basis: 'fiction',
    historyNote: '牛犊出生、留养或出卖的家庭场景为游戏虚构；唐代关中农户以牛耕田、草料与人手俱紧的背景见《唐六典》卷三及项目《唐代职业与出身名册》T01。',
    title: '牛棚里多了一头犊',
    text: '牛棚里一夜没静下来。天蒙蒙亮，母牛卧在干草上，腿边多了一头还站不稳的小牛。邻人隔着矮墙探头，说这犊的骨架不差。你伸手摸了摸小牛的背，骨头还软。你手里只有半筐干草，母牛还得下地，草料和人都紧着一口。是留，是卖，还是请邻人搭把手，都得在天黑前定下。',
    options: [
      {
        id: 'keep', title: '留下牛犊，自家慢慢养', days: 2,
        outcome: '你把小牛抱到干草厚的一角，母牛低头舔它。往后几个月，草料要省着添，可牛棚里总算多了一条根。',
        effects: [
          object('ox-calf', { kind: 'ox', condition: 'new', tags: ['farm', 'livestock'] }),
          flag('calf-kept'), flag('calf-in-yard'),
          person('neighbor', { trust: 52 }),
          food(-1), health(-1),
        ],
      },
      {
        id: 'sell', title: '趁集上有人要，牵去换钱', days: 1,
        outcome: '你趁天早把小牛牵到集口，换回几串现钱。回来时母牛在棚里叫了一阵，空出来的那一角，看着比先前大。',
        effects: [money(3), flag('calf-sold')],
      },
      {
        id: 'ask', title: '请邻人搭手，先留下这头犊', days: 2,
        outcome: '邻人过来帮你把牛棚加了一道横木，说好农忙时你去还两个工。小牛留了下来，你也欠下一份要还的人情。',
        effects: [
          object('ox-calf', { kind: 'ox', condition: 'new', tags: ['farm', 'livestock'] }),
          flag('calf-kept'), flag('calf-help-owed'),
          obligation({ id: 'calf-help', kind: 'labor-loan', creditor: 'neighbor', amount: 2, note: '邻人帮看牛犊', dueDay: 60 }),
          person('neighbor', { trust: 58 }), ties(1), health(-1),
        ],
      },
    ],
  },
  {
    ...ordinary,
    id: 'farmer-granary-leak',
    priority: 35, weight: 4, cooldownDays: 240, maxPerLife: 2,
    seasons: ['autumn'],
    requires: { any: [{ flag: 'stored-grain' }, { minResource: { food: 2 } }] },
    basis: 'fiction',
    historyNote: '仓漏、抢修和贱卖受潮粮为游戏虚构；唐代农户储粟、秋收与田赋背景见《唐六典》卷三。',
    title: '仓角漏了雨',
    text: '秋雨下了两夜。你进仓翻看，靠墙的席子已经湿透，底下的粟结了一层霉，手指一捻，霉味沾在指缝里。屋角的瓦也被风掀开。瓮里还有一家人过冬的口粮和来年的种。是先上房抢修，是先把干粮匀给断顿的邻家，还是把受潮的挑出去贱卖，今天都得有个主意。',
    options: [
      {
        id: 'repair', title: '先上房补瓦，再把受潮的粮挑出来', days: 2,
        outcome: '你和家人把瓦压好，又把湿粟摊在檐下。损了一斗多，剩下的总算保住了。屋角还留着潮气，得过几日才散。',
        effects: [
          health(-2), food(-1),
          object('granary', { kind: 'store', condition: 'repaired', tags: ['home', 'grain'] }),
          flag('granary-repaired'), flag('grain-damp-loss'),
        ],
      },
      {
        id: 'lend', title: '先匀一袋干粮给断顿的邻家', days: 1,
        requires: {
          all: [
            { minResource: { food: 2 } },
            { any: [{ flag: 'neighbor-gift-received' }, { flag: 'neighbor-gift-returned' }, { flag: 'neighbor-gift-passed' }, { flag: 'neighbor-helped' }, { flag: 'lent-harvest' }] },
          ],
        },
        outcome: '邻家接了粮，连声道谢。你回头再补仓，湿气已经又往里走了一截。',
        effects: [
          food(-2), health(-1), person('neighbor', { trust: 60 }),
          obligation({ id: 'leak-grain-loan', kind: 'grain-loan', creditor: 'player', debtor: 'neighbor', amount: 1, note: '仓漏时借出的粮', dueDay: 120 }),
          flag('lent-during-leak'),
        ],
      },
      {
        id: 'sell', title: '把受潮的粮挑去贱卖', days: 1,
        requires: { minResource: { food: 1 } },
        outcome: '粮贩捏了捏，压了价，还是收下了。你换回一点现钱，仓里空出一角，霉味却留了好些天。',
        effects: [food(-2), money(2), reputation(-1), flag('sold-damp-grain'), flag('granary-mold')],
      },
    ],
  },
  {
    ...ordinary,
    id: 'farmer-neighbor-gift',
    priority: 32, weight: 4, cooldownDays: 120, maxPerLife: 3,
    requires: { any: [{ relation: { id: 'neighbor', minTrust: 40 } }, { flag: 'neighbor-helped' }, { flag: 'lent-harvest' }] },
    basis: 'fiction',
    historyNote: '邻家送菜、还粮与回礼为游戏虚构；唐代村邻借粮和粟作背景见《唐六典》卷三及项目《农户人生方案》。',
    title: '邻家端来一只碗',
    text: '院门外有人喊你。邻家端着一只粗陶碗，碗里是刚摘的菜，碗底还压着半升还来的粟。他说去年借的那点粮，一直记着。门外风凉，他肩上落着一层细土。碗沿还带着灶上的温热。你让他进屋，灶上正空着，家里也缺一口菜。收下、回礼，还是转给更缺的人，都得当面给句话。',
    options: [
      {
        id: 'accept', title: '收下菜和粮，记下这份情', days: 1,
        outcome: '你把菜倒进锅里，粟收进瓮。邻人临走说，往后有难处就开口。你记下了，也知道这份情迟早要还。',
        effects: [
          food(1), person('neighbor', { trust: 58 }),
          obligation({ id: 'neighbor-gift', kind: 'favor', creditor: 'neighbor', amount: 1, note: '邻家送菜还粮', dueDay: 180 }),
          flag('neighbor-gift-received'), ties(1),
        ],
      },
      {
        id: 'return-gift', title: '回赠一升新粟，把礼还回去', days: 1,
        requires: { minResource: { food: 1 } },
        outcome: '你从瓮里量了一升新粟，放进邻人的碗里。他推了两下，还是收下了。两家谁也没欠谁，走动却更勤。',
        effects: [food(-1), person('neighbor', { trust: 62 }), flag('neighbor-gift-returned'), ties(2)],
      },
      {
        id: 'pass-on', title: '转送给村东断粮的那户', days: 1,
        outcome: '你把菜和粟送到村东。那户人家的女人愣了半晌，才伸手接过。邻人听说后，只说了一句：送得对。',
        effects: [
          person('neighbor', { trust: 56 }),
          person('neighbor-east', { name: '村东那户', role: '农户', trust: 52, known: true }),
          reputation(2), ties(2), flag('neighbor-gift-passed'),
        ],
      },
    ],
  },
  {
    ...ordinary,
    id: 'farmer-child-fever',
    priority: 42, weight: 4, cooldownDays: 180, maxPerLife: 2,
    stages: ['young', 'middle'],
    requires: { flag: 'child', minChildAge: 0, maxChildAge: 8 },
    basis: 'fiction',
    historyNote: '孩子半夜发热、请医或土法退热为游戏虚构；唐代乡村就医条件与家户照护背景见项目《农户人生方案》。',
    title: '孩子半夜发起热',
    text: '半夜里孩子烧得烫手，嘴里说着听不清的话。伴侣把湿布敷在他额上，屋里只剩一盏小灯。窗纸透出一点青白，鸡还没有叫。你数了数钱袋里的几枚铜钱。天一亮，去县里请医要花一笔钱，来回也得半日；土法退热近在手边，可烧到第几日才退，谁也不敢说。你摸着他的手心，等天亮。',
    options: [
      {
        id: 'doctor', title: '天一亮就去县里请医', days: 2,
        requires: { minResource: { money: 2 } },
        outcome: '你把医者请到家里。他看了孩子的舌苔，留下一包药，说今夜还要有人守着。药钱花得心疼，孩子的烧到后半夜才退。',
        effects: state => {
          const childId = resolveChild(state, { minAge: 0, maxAge: 8, role: 'youngest' })
          return [money(-2), health(-2),
            effect('person', { id: childId, value: { trust: 75, feverCare: 'doctor', recovered: true } }),
            flag('child-fever-doctor'), flag('child-recovered')]
        },
      },
      {
        id: 'folk', title: '用湿布和灶边的草药先退热', days: 1,
        requires: { minResource: { food: 1 } },
        outcome: '你和伴侣轮流换布，又煎了一把旧方子里的草药。烧退得慢，孩子醒过来时，嘴唇还是干的。',
        effects: state => {
          const childId = resolveChild(state, { minAge: 0, maxAge: 8, role: 'youngest' })
          return [food(-1), health(-1),
            effect('person', { id: childId, value: { trust: 70, feverCare: 'folk', recovered: true } }),
            flag('child-fever-folk'), flag('child-recovered')]
        },
      },
      {
        id: 'wait', title: '先守着，等天亮再说', days: 1,
        outcome: '你把灯芯拨亮，守到鸡叫。孩子出了一身汗，烧慢慢退了，人却瘦了一圈。你心里知道，这一夜是侥幸。',
        effects: state => {
          const childId = resolveChild(state, { minAge: 0, maxAge: 8, role: 'youngest' })
          return [health(-2),
            effect('person', { id: childId, value: { trust: 62, feverCare: 'waited', recovered: true } }),
            flag('child-fever-waited'), flag('child-recovered')]
        },
      },
    ],
  },
  {
    ...ordinary,
    id: 'farmer-clerk-overcount',
    priority: 34, weight: 3, cooldownDays: 360, maxPerLife: 2,
    seasons: ['autumn'],
    requires: {
      notFlag: 'tax-paid',
      not: { any: [
        { flag: 'tax-reported' }, { flag: 'tax-evaded-this-year' },
        { flag: 'sold-field' }, { flag: 'farmer-handover' }, { flag: 'farmer-last-season' },
      ] },
    },
    basis: 'inference',
    source: { title: '《唐六典》卷三·户部', quote: '课户每丁租粟二石', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003' },
    historyNote: '课户租粟与里正催征为制度背景；簿上多算一斗、争执、找证人和忍下为游戏推演。780 年后两税另有口径，本场景只写簿上数目，不指税目。',
    title: '簿子上多了一斗',
    text: '里正把税簿摊在门槛上，一笔一笔念给你听。念到你家那行，他停了一下，说今年按一石二斗算。你记得自家的收成和旧数，分明是一石一斗。你把手按在簿角上。他抬起头，笔尖还悬在簿上，门外还有两个等着的户，都看着你。簿子上的墨还没干，风一吹，纸角轻轻掀起来。',
    options: [
      {
        id: 'argue', title: '当面把旧数和收成念给他听', days: 1,
        outcome: '你把去年的簿子和今年的收成都说了一遍。里正沉着脸，把一斗改了回去，临走时多看了你一眼。',
        effects: [
          stat('learning', 1), reputation(1),
          person('tax-clerk', { name: '里正', role: '里正', trust: 42, known: true }),
          flag('tax-disputed'), flag('tax-corrected'), flag('clerk-grudge'),
        ],
      },
      {
        id: 'witness', title: '请借过粮的邻人来对一对旧数', days: 2,
        requires: { any: [{ relation: { id: 'neighbor', minTrust: 45 } }, { flag: 'neighbor-helped' }, { flag: 'lent-harvest' }] },
        outcome: '邻人放下手里的活，来把去年借粮和还粮的数目说了一遍。里正听完，没有再争，把多的一斗划掉了。你欠邻人一趟人情。',
        effects: [
          person('tax-clerk', { name: '里正', role: '里正', trust: 48, known: true }),
          person('neighbor', { trust: 60 }),
          obligation({ id: 'tax-witness', kind: 'favor', creditor: 'neighbor', amount: 1, note: '替你对税簿的人情', dueDay: 90 }),
          food(1), ties(1), flag('tax-corrected'), flag('tax-witnessed'),
        ],
      },
      {
        id: 'endure', title: '不争这一斗，先把税交了', days: 1,
        requires: { minResource: { money: 1 } },
        outcome: '你数出多的一斗，里正记下，收了簿子。往后他见你客气些，你心里却一直记着这一笔。',
        effects: [
          money(-1),
          person('tax-clerk', { name: '里正', role: '里正', trust: 55, known: true }),
          flag('tax-overpaid'), flag('clerk-favor'),
        ],
      },
    ],
  },
  {
    id: 'farmer-broken-plough',
    priority: 38, weight: 5, cooldownDays: 180, maxPerLife: 2,
    stages: ['young', 'middle'], roles: ['farmer'],
    seasons: ['spring'],
    requires: { ageMax: 55, notFlag: 'sold-field', not: { object: { id: 'ox' } } },
    source: { title: '项目史料整理《唐代职业与出身名册》T01' },
    basis: 'fiction',
    historyNote: '犁辕折断、修犁、借牛和换工为游戏虚构；唐代关中农户的犁、牛与农时背景见项目《唐代职业与出身名册》T01。',
    title: '犁辕在田里断了',
    text: '春耕才开了个头，犁头在土里磕到一块暗石，木辕当场裂开。你蹲下去看，裂口顺着旧纹一直走到犁把。你把断犁抬起来，木刺扎进掌心。地还湿着，邻家的牛已经下了地，集上修犁的匠人却要等两天。你回头看了看自家那块地。田埂上还留着半道没翻完的沟，农时不肯等人。',
    options: [
      {
        id: 'repair', title: '请匠人换辕木，先把犁修好', days: 2,
        requires: { minResource: { money: 1 } },
        outcome: '你请匠人换了裂开的辕木，又把犁头重新楔紧。地比别家晚翻了两日，好歹赶在雨前把垄起好了。',
        effects: [
          money(-1), health(-1),
          object('plough', { kind: 'tool', condition: 'repaired', tags: ['farm'] }),
          object('field', { condition: 'ploughed' }),
          flag('plough-repaired'), flag('plough-delayed'),
        ],
      },
      {
        id: 'borrow', title: '向邻家借牛和犁，先翻过这一垄', days: 1,
        requires: {
          all: [
            { any: [{ relation: { id: 'neighbor', minTrust: 45 } }, { flag: 'kept-ox-promise' }] },
            { not: { obligation: { kind: 'ox-loan', status: 'open' } } },
          ],
        },
        outcome: '邻家把牛和犁借给你，说好农忙后还两个工。牛走得稳，你跟在后面，把断犁的事先搁下了。',
        effects: [
          obligation({ id: 'ox-loan', kind: 'ox-loan', creditor: 'neighbor', amount: 2, note: '犁断时借牛', dueDay: 30 }),
          object('field', { condition: 'ploughed' }), person('neighbor', { trust: 55 }),
          flag('plough-borrowed'), ties(1),
          effect('schedule', { eventId: 'farmer-ox-return', inDays: 30, reason: '还借牛工' }),
        ],
      },
      {
        id: 'hand', title: '把断犁挪开，用锄头一垄一垄翻', days: 3,
        outcome: '你把断犁靠在田埂上，用锄头慢慢翻。手上磨出了泡，翻到第三天才把最要紧的一片地弄完。断犁还躺在田头，等冬闲再修。',
        effects: [
          health(-3), skill('farm'),
          object('field', { condition: 'ploughed' }),
          flag('plough-hand-turned'), flag('plough-unrepaired'),
        ],
      },
    ],
  },
]
