import { effect } from '../effect.js'
import { hasChild } from '../../events.js'
import { ifChild } from './shared.js'

const fatherAlive = state => Boolean(state.people?.father && state.people.father.dead !== true)
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const skill = (id, delta = 1) => effect('skill', { id, delta })
const person = (id, value) => effect('person', { id, value })
const obligation = value => effect('obligation', value)
const object = (id, value) => effect('object', { id, value })

const hasOpenOxLoan = state => state.obligations?.['ox-loan']?.status === 'open'
const noOpenOxLoan = { not: { obligation: { kind: 'ox-loan', status: 'open' } } }

// 牛线垂直切片：从孩童第一次进牛棚，到晚年谁接过那把锄。
// 六幕由 next 显式连接，不经事件池；年龄跨度为 child → teen → young → adult → middle → old。
// 换工、合买、牛病细节为游戏虚构；市券与“六十为老”等制度处按项目史料原文标注。
export const oxStory = [
  {
    id: 'story-ox-child', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 5, ageMax: 9 }, basis: 'fiction',
    historyNote: '牛棚接生、提温水与孩童旁观为游戏虚构；唐代关中农家是否养牛、村邻如何帮工需按史料另核，本幕只写一个人第一次接近耕牛。',
    title: '牛棚里的第一头牛',
    text: '入夏第一场雨刚停，周老六家的母牛在棚里生下小牛。小牛站了三次都没站直，后腿一直发抖。周老六蹲在草堆边，手上全是草屑，让你去井边提一桶水来，说下犊的牛要喝温水。父亲还在渠南的地里没有回来，棚里只有你和那头喘着粗气的母牛，它的眼睛一直跟着你转。',
    options: [
      {
        id: 'water', title: '去井边提一桶温水来', days: 7, next: 'story-ox-teen',
        outcome: '你把水提进棚，母牛低头喝了小半桶。周老六接过桶，说这牛记人，往后你从门口过它不会叫。',
        effects: [flag('ox-child-water'), person('neighbor', { trust: 58, known: true }), health(-1)],
      },
      {
        id: 'call', title: '跑回渠南的地里叫父亲', days: 7, next: 'story-ox-teen',
        outcome: '父亲扔下锄往回跑，进门先摸小牛的后腿。你跟在后头，第一次看见大人也会蹲在地上说不出话。',
        effects: [flag('ox-child-called'), person('father', { trust: 62 }), ties(1)],
      },
      {
        id: 'watch', title: '站在门槛外，只看不动', days: 7, next: 'story-ox-teen',
        outcome: '你记住了牛铃的声音，也记住了小牛站起来时先撑哪条腿。周老六后来对父亲说，这孩子肯看。',
        effects: [flag('ox-child-fear'), stat('learning', 1)],
      },
    ],
  },
  {
    id: 'story-ox-teen', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'inference',
    source: { title: '《唐六典》卷三·尚书户部', quote: '里正兼课植农桑，催驱赋役。四家为邻，五家为保。' },
    historyNote: '“四家为邻，五家为保”与里正劝课农桑为《唐六典》卷三原文；借牛还工、雇牛日价是村户推演，律令没有规定换工义务，此处只作游戏约定，不写成唐律。',
    title: '春耕，土硬得像石头',
    text: '开春后一个月没落雨，地皮硬得能硌断犁尖。父亲扶着旧犁走了半垄，腰就直不起来，蹲在田头半天没说话。周老六家的牛刚歇过冬，正牵在院外晒太阳；县南牛市上也有人出租牛力，一天几十文，还要管人和牛的草料。你站在自家地头，看着别人家的牛把整片土翻起来。',
    options: [
      {
        id: 'borrow', title: '向周老六开口借牛，许秋后还工', days: 15, next: 'story-ox-young',
        outcome: '周老六把牛绳递过来，说秋后他家人手紧，让你记着日子。牛一进地，犁沟就直了。',
        effects: [
          obligation({ id: 'ox-loan', kind: 'ox-loan', creditor: 'neighbor', amount: 1, note: '借牛一春，秋后还一天工', dueDay: 180 }),
          flag('ox-borrowed'), person('neighbor', { trust: 58 }), object('field', { condition: 'ploughed' }),
        ],
      },
      {
        id: 'hire', title: '去县南雇牛，当天结钱', requires: { minResource: { money: 2 } }, days: 15, next: 'story-ox-adult',
        outcome: '牛犁了两天，钱付清了。牵牛的人走时顺手把你家的犁也紧了紧，说这犁还能用两年。',
        effects: [resource('money', -2), flag('ox-hired'), object('field', { condition: 'ploughed' })],
      },
      {
        id: 'hand', title: '不借不雇，用旧犁一垄一垄翻', days: 20, next: 'story-ox-adult',
        outcome: '你翻了五天，手心磨破。地比别家晚了半旬，到底还是种上了。父亲夜里替你把手上的泡挑掉。',
        effects: [health(-3), skill('farm', 1), flag('ox-self'), object('field', { condition: 'ploughed' })],
      },
    ],
  },
  {
    id: 'story-ox-young', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'fiction',
    historyNote: '秋收与县里短工撞在同一旬为游戏虚构；唐代农时与雇工日钱没有可直接套用的条文，本幕只写“先还人情还是先挣现钱”。',
    title: state => hasOpenOxLoan(state) ? '秋收、短工和一笔没还的工' : '秋收与县里的短工',
    text: state => hasOpenOxLoan(state)
      ? '粟熟在田里，县里来的人站在村口招短工，当天结钱，一天还管两顿饭。同一天，周老六托人带话，问你哪天能来还春天借牛的那一天工。自家这块地也等着收，天边压着雨。母亲说先顾自家的粮，父亲没有开口，只把镰刀磨了又磨，刀刃在石头上响得很慢。'
      : '春天借牛欠下的工，早些时候已经还清。周老六路过地头时还顺口打了个招呼。眼下粟熟在田里，县里招短工当天结钱，自家这块地也等着收。天边压着雨，母亲说先顾自家的粮，父亲没有开口，只把镰刀磨了又磨，刀刃在石头上响得很慢。你把镰刀从墙上取下来，先朝自家地里走。',
    options: [
      {
        id: 'return', title: '先上周家还工，自家秋收慢一天', requires: { obligation: { kind: 'ox-loan', status: 'open' } }, days: 15, next: 'story-ox-adult',
        outcome: '你在周家干了一天，他留你吃了顿带油的饭。自家的粟晚收一天，好在雨没下来。',
        effects: [
          obligation({ id: 'ox-loan', kind: 'ox-loan', status: 'settled', creditor: 'neighbor', amount: 0, note: '还工已清' }),
          flag('kept-ox-promise'), person('neighbor', { trust: 66, facts: { laborReturned: true } }), ties(2),
        ],
      },
      {
        id: 'delay', title: '先去县里做短工，回来再还工', requires: { obligation: { kind: 'ox-loan', status: 'open' } }, days: 15, next: 'story-ox-adult',
        outcome: '你挣到一串现钱，回村时周家的秋收已经过了。他没说什么，只把借牛的账记在心里。',
        effects: [
          resource('money', 3),
          obligation({ id: 'ox-loan', kind: 'ox-loan', status: 'overdue', creditor: 'neighbor', amount: 1, note: '秋后未还工，旧账拖着', dueDay: 360 }),
          flag('ox-promise-defaulted'), person('neighbor', { trust: 44, facts: { laborDefaulted: true } }),
        ],
      },
      {
        id: 'family', title: '让家里人去替工，自己收自家的田', requires: { obligation: { kind: 'ox-loan', status: 'open' } }, days: 15, next: 'story-ox-adult',
        outcome: state => fatherAlive(state) ? '父亲拖着腰去了周家，替你把工做完。你收完自家的粟，夜里给他揉腰，他没有提这一天的事。' : hasChild(state) ? '家里人去周家替你把工做完。你收完自家的粟，夜里还是去周家坐了一会儿。' : '你托邻家替了一天工，自己把粟收完。夜里还是去周家坐了一会儿，没有多说话。',
        effects: [
          obligation({ id: 'ox-loan', kind: 'ox-loan', status: 'settled', creditor: 'neighbor', amount: 0, note: '家里替工，账已清' }),
          flag('ox-family-labor'), person('father', { trust: 64 }), person('neighbor', { trust: 56 }), ties(1),
        ],
      },
      {
        id: 'settled-harvest', title: '先把自家的粟收进仓里', requires: noOpenOxLoan, days: 15, next: 'story-ox-adult',
        outcome: '你家这块地先收完，粟装进瓮里。旧工已经清了，这一回只算自家的农时。',
        effects: [resource('food', 2), skill('farm', 1), flag('kept-ox-promise')],
      },
      {
        id: 'settled-work', title: '趁旧工已清，去县里做几天短工', requires: noOpenOxLoan, days: 15, next: 'story-ox-adult',
        outcome: '旧工不欠，你安心在县里做了几天短工，当天结钱。回来时自家的秋收也只差一个尾巴。',
        effects: [resource('money', 2), health(-1), flag('kept-ox-promise')],
      },
      {
        id: 'settled-help', title: '旧工虽清，仍去周家搭半天手', requires: noOpenOxLoan, days: 15, next: 'story-ox-adult',
        outcome: '你去周家搭了半天手，周老六留你喝了碗水。旧工早清了，这份来往却没有断。',
        effects: [ties(2), person('neighbor', { trust: 66, facts: { laborReturned: true } }), flag('kept-ox-promise')],
      },
    ],
  },
  {
    id: 'story-ox-adult', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 25, ageMax: 30 }, basis: 'inference',
    source: {
      title: '《唐律疏议》卷二十六·杂律',
      quote: '诸买奴婢、马牛驼骡驴，已过价，不立市券，过三日笞三十；卖者，减一等。立券之后，有旧病者三日内听悔……',
    },
    historyNote: '“已过价不立市券过三日笞三十”为律文原文，见项目《唐律疏议》卷二十六第422条；牛市牙人、牛价三贯与两家合买为游戏推演，具体价钱待核。',
    title: '县南牛市，一头四岁的黄牛',
    text: '县南牛市在土坡下面，牛粪和草料的气味混在一起。胡牙人牵来一头四岁的黄牛，掰开嘴让你看牙口，说这牛还能拉三年犁。他要价三贯，你怀里只有这些年起早摸黑攒下的一点钱。过价之后要去市司立券，把牙口、毛色和价钱写清楚。周老六也蹲在一边，说两家合买一头，秋天再分账。',
    options: [
      {
        id: 'buy', title: '买下整头牛，请牙人立一张市券', requires: { minResource: { money: 3 } }, days: 30, next: 'story-ox-middle',
        outcome: state => fatherAlive(state) ? '市司的吏员把牙口、毛色、价钱一行行写进券里，你和胡牙人各按了指印。牛牵回家那晚，父亲绕着棚走了三圈。' : '市司的吏员把牙口、毛色、价钱一行行写进券里，你和胡牙人各按了指印。牛牵回家那晚，你一个人在棚里坐到很晚。',
        effects: [
          resource('money', -3), object('ox', { id: 'ox', kind: 'ox', condition: 'new', tags: ['farm', 'ox'] }),
          flag('ox-owned'), flag('ox-papered'), person('broker', { known: true, trust: 44, role: 'broker' }),
          person('father', { trust: 66 }),
        ],
      },
      {
        id: 'share', title: '与周老六合买，牛养在他家棚里', days: 30, next: 'story-ox-middle',
        outcome: '两家各出一半钱，说好牛养在周家棚里，春耕你家先用，秋天再算草料和账。牛绳交到他手上时，他数清了钱。',
        effects: [
          resource('money', -2), object('ox', { id: 'ox', kind: 'ox', condition: 'shared', tags: ['farm', 'ox'] }),
          obligation({ id: 'ox-share', kind: 'ox-share', creditor: 'neighbor', amount: 1, note: '合买一头牛，秋后分账', dueDay: 240 }),
          flag('ox-shared'), person('neighbor', { facts: { coBoughtOx: true } }), ties(1),
        ],
      },
      {
        id: 'exchange', title: '不买，改常年换工：春用他家牛，秋还工', days: 20, next: 'story-ox-middle',
        outcome: '你和周老六把话说明白：春耕用他家牛两天，秋收你带锄去他家两天，草料各管各的。他没有写字，只说记着。',
        effects: [
          obligation({ id: 'ox-labor', kind: 'ox-labor', creditor: 'neighbor', amount: 2, note: '常年换工，春秋各两天', dueDay: 300 }),
          flag('ox-exchange'), person('neighbor', { trust: 60 }), ties(1),
        ],
      },
    ],
  },
  {
    id: 'story-ox-middle', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 35, ageMax: 45 }, basis: 'inference',
    source: { title: '《新唐书》卷四十八·百官三', quote: '兽医六百人，兽医博士四人，学生百人' },
    historyNote: '太仆寺置兽医见《新唐书·百官三》“兽医六百人，兽医博士四人”，属官牧系统；农家请牛医、药价与守夜为游戏虚构，无材料可据，不写成制度。',
    title: '牛卧在棚里三天了',
    text: '牛卧在棚里三天，草料堆在嘴边一动不动。牛医来看过，说是积食，要灌药、要守夜，药钱不轻。这头牛是家里的命：春耕、拉粮、碾场都靠它。周老六站在棚外，看了看牛，又看了看你，没有先进门。里正从门口过，问了一句这牛还救不救，你只说再等等。夜里风大，草帘被吹得啪啪响，牛鼻子里的气越来越粗。',
    options: [
      {
        id: 'treat', title: '请牛医灌药，自己守两夜', days: 20, next: 'story-ox-old-cow',
        outcome: '药灌下去，牛在第三天后半夜站了起来，瘦得只剩骨架。第二年春耕它又倒了一次，你才知道这病没有断根。',
        effects: [resource('money', -2), health(-2), flag('ox-tended'), object('ox', { condition: 'sick' })],
      },
      {
        id: 'neighbor', title: '开门请周老六进来，两家一起想办法', requires: { not: { flag: 'ox-promise-defaulted' } }, days: 20, next: 'story-ox-old-cow',
        outcome: '周老六回家抱来半捆干草和一小包药，替你守了上半夜。他说牛是两家一起用的，不能看着它死。',
        effects: [
          flag('neighbor-ox-help'), person('neighbor', { trust: 68, facts: { helpedSickOx: true } }), ties(2),
          health(-1), object('ox', { condition: 'recovering' }),
        ],
      },
      {
        id: 'shorted', title: '把病牛折价卖给屠户，先还旧账', requires: { flag: 'ox-promise-defaulted' }, days: 20, next: 'story-ox-old-cow',
        outcome: '屠户在棚外把价钱压了一半。牛被牵走时回头看了一眼，你站在门口，手里还捏着那把没喂完的草。',
        effects: [
          resource('money', 2), resource('food', 2), flag('ox-gone'), object('ox', { condition: 'sold' }),
          obligation({ id: 'ox-loan', kind: 'ox-loan', status: 'settled', creditor: 'neighbor', amount: 0, note: '卖牛折钱，旧工抵清' }),
          person('neighbor', { trust: 40 }),
        ],
      },
    ],
  },
  {
    id: 'story-ox-old-cow', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 46, ageMax: 55 }, basis: 'inference',
    source: { title: '《唐律疏议》卷二十六·杂律第422条', quote: '诸买奴婢、马牛驼骡驴，已过价，不立市券，过三日笞三十；卖者，减一等。' },
    historyNote: '史实：牛马买卖须立市券，见《唐律疏议》杂律第422条；农户老牛退役、与邻家合养小牛为游戏推演。虚构：卖牛、留养与合养的具体对白。',
    title: state => hasChild(state) ? '牛老了，拉不动这一季' : '牛老了，棚里只剩你俩',
    text: state => hasChild(state)
      ? '那头牛跟了十几年，牙口磨平，走两步就喘。春耕还等着它，周老六说不如趁还卖得出去，换一头小牛；孩子舍不得，蹲在牛棚里摸它的角。你算了算钱袋，也算了算它还能拉几年。棚外的犁还靠在墙上，木把被手磨得发亮。草绳结得松松垮垮，它卧下去时先弯前腿，起身要人托一把。'
      : '那头牛跟了十几年，牙口磨平，走两步就喘。春耕还等着它，周老六说不如趁还卖得出去，换一头小牛。你蹲在牛棚里摸它的角，算了算钱袋，也算了算它还能拉几年。棚外的犁还靠在墙上，木把被手磨得发亮。草绳结得松松垮垮，它卧下去时先弯前腿，起身要人托一把。',
    options: [
      { id: 'keep', days: 5, title: '不卖，养它到老死', next: 'story-ox-calf', outcome: state => hasChild(state) ? '你没有卖它，把草料添得细了些。它又拉了两季，最后倒在棚里，孩子蹲在旁边很久没有起身。' : '你没有卖它，把草料添得细了些。它又拉了两季，最后倒在棚里，你独自把它埋在后坡。', effects: [resource('money', -1), ties(2), ifChild(person('child', { trust: 62 })), flag('ox-cared-to-end')] },
      { id: 'sell', days: 4, title: '卖给屠户，换钱买一头小牛', requires: { minResource: { money: 1 } }, next: 'story-ox-calf', outcome: state => hasChild(state) ? '屠户量了牙口，把钱数在棚门口。你牵回一头半大的小牛，孩子在旧牛槽边站了半日，没有去看新牛。' : '屠户量了牙口，把钱数在棚门口。你牵回一头半大的小牛，旧牛槽空了半日，才想起该添草。', effects: [resource('money', 2), ifChild(person('child', { trust: 50 })), flag('ox-sold-old'), flag('ox-calf-bought')] },
      { id: 'share', days: 6, title: '与周家合养一头小牛，旧牛留着养老', next: 'story-ox-calf', outcome: state => hasChild(state) ? '两家凑钱牵回一头小牛，说好养在周家棚里，草料轮流出。旧牛不用再下地，孩子每天仍去给它添一把草。' : '两家凑钱牵回一头小牛，说好养在周家棚里，草料轮流出。旧牛不用再下地，你每天仍去给它添一把草。', effects: [resource('money', -1), ties(1), person('neighbor', { trust: 62 }), flag('ox-shared-calf')] },
    ],
  },
  {
    id: 'story-ox-calf', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 52, ageMax: 59 }, basis: 'inference',
    source: { title: '《唐六典》卷三·户部', quote: '里正兼课植农桑，催驱赋役。' },
    historyNote: '史实：里正劝课农桑见《唐六典》卷三；牛马买卖须立券见《唐律疏议》杂律第422条。推断：草料只够一头、卖牛与借草料为游戏推演；虚构：对白与选择。',
    title: state => hasChild(state) ? '棚里站不下两头' : '草料只够一头过冬',
    text: state => hasChild(state)
      ? '前年牵回的小牛已经能拉犁，棚里却只备下一头过冬的草料。周老六说不如卖掉一头，换些草料；孩子说两头都留着，他多割一季草。你摸了摸两头牛的背，一老一小，都瘦。屋檐下还堆着半捆湿草，底下那捆已经发黑，牛闻了闻就走开。里正从门口过，说今年草贵，能卖一头也是条路。'
      : '前年牵回的小牛已经能拉犁，棚里却只备下一头过冬的草料。周老六说不如卖掉一头，换些草料；你摸了摸两头牛的背，一老一小，都瘦。屋檐下还堆着半捆湿草，底下那捆已经发黑，牛闻了闻就走开。夜里风从棚缝钻进来，你把草帘又压了一块石头，雪快下来了。',
    options: [
      { id: 'sell', days: 4, title: '卖掉小牛，换草料过冬', next: 'story-ox-old', outcome: state => hasChild(state) ? '买主牵走小牛，孩子站在棚口看了很久。草料堆进了棚，老牛这个冬天没有饿着。' : '买主牵走小牛，棚里一下空了半边。草料堆进来，老牛这个冬天没有饿着。', effects: [resource('money', 2), ifChild(person('child', { trust: 54 })), flag('ox-calf-sold')] },
      { id: 'borrow', days: 3, title: '向周家借草料，秋后还工', next: 'story-ox-old', outcome: '周老六匀出两捆干草，说秋后还他两天工。两头牛都留了下来，棚里挤得转不开身。', effects: [obligation({ id: 'ox-fodder-loan', kind: 'labor', creditor: 'neighbor', amount: 2, note: '借草料，秋后还两天工', dueDay: 200 }), ties(1), person('neighbor', { trust: 60 }), flag('ox-fodder-borrowed')] },
      { id: 'cut', days: 8, title: '带上人，多割一季草', next: 'story-ox-old', outcome: state => hasChild(state) ? '你带着孩子去坡上割了几天草，背回来时两人的肩都磨红了。草料勉强够两头牛吃到开春。' : '你一个人去坡上割了几天草，背回来时肩磨红了。草料勉强够两头牛吃到开春。', effects: [health(-2), ties(2), flag('ox-fodder-cut')] },
    ],
  },
  {
    id: 'story-ox-old', story: true, line: 'ox', roles: ['farmer'],
    requires: { ageMin: 60, ageMax: 85 }, basis: 'inference',
    source: {
      title: '《唐六典》卷三·尚书户部',
      quote: '六十为“老”。……凡庶人年八十及笃疾，给侍丁一人；九十，给二人；百岁，三人。皆先尽子孙，次取近亲，次取轻色丁。',
    },
    historyNote: '“六十为老”与给侍丁“先尽子孙，次取近亲”为《唐六典》卷三原文；本幕把“晚年依靠谁”落到具体的人，具体家户是否有人侍奉仍属虚构。',
    title: state => hasChild(state) ? '牛棚前，谁来接这把锄' : '邻家后生来问怎样扶犁',
    text: state => `牛棚的柱子歪了，你扶着门框站了很久。牛绳还挂在钉上，磨得发白。${hasChild(state) ? '孩子从地里回来，把锄靠在墙边，说今年的犁沟还是歪的。' : '隔壁的后生站在门外，手扶着犁，说新翻的两道沟总是走歪，想请你去看看。'}你想教他看牛的牙口、听牛反刍的声音、认犁沟的深浅；也想去周家，把当年那页旧账了结。风从渠那边过来，牛铃响了一声，棚里已经空了。`,
    options: [
      {
        id: 'teach', title: state => hasChild(state) ? '领孩子进棚，把看牛的法子一样样教给他' : '领邻家后生去田头，教他看牛扶犁', days: 10, next: null,
        outcome: state => hasChild(state) ? '你让他摸牛的牙口，教他听反刍的声。他学得慢，临走时把你扶到门槛上坐下，说往后这棚他来扫。' : '你扶着田边的树，教后生松一松缰绳，让牛缓着走。到地头时，犁沟已经直了些。',
        effects: [
          ifChild(flag('child-learns-ox')), skill('farm', 1), ifChild(person('child', { known: true, trust: 62, role: 'farmer' })),
          ties(1), object('ox', { condition: 'remembered' }),
        ],
      },
      {
        id: 'neighbor-call', title: '让周家后生来扶犁，你在地头看着', requires: { not: { flag: 'ox-promise-defaulted' } }, days: 10, next: null,
        outcome: '周家的后生一早牵着牛来，把靠渠那块地翻了。中午他蹲在门口吃饭，说小时候见你替他家还过工。',
        effects: [
          flag('neighbor-helps-old'), person('neighbor', { trust: 70, facts: { helpedInOldAge: true } }), ties(2),
        ],
      },
      {
        id: 'redeem', title: '拄着杖去周家，把当年欠的那一天工补上', requires: { flag: 'ox-promise-defaulted' }, days: 10, next: null,
        outcome: '你在周家院里坐了半日，帮着择了菜、看了晒场。周老六说早不记得了，临走还是把你送到巷口。',
        effects: [
          flag('old-ox-debt-cleared'), obligation({ id: 'ox-loan', kind: 'ox-loan', status: 'settled', creditor: 'neighbor', amount: 0, note: '年老补工，旧账了结' }),
          person('neighbor', { trust: 58, facts: { debtClearedLate: true } }), health(-1),
        ],
      },
    ],
  },
]
