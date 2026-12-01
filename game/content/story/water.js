import { effect } from '../effect.js'

const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const skill = (id, delta = 1) => effect('skill', { id, delta })
const person = (id, value) => effect('person', { id, value })
const obligation = value => effect('obligation', value)

// 水线垂直切片：从出生到第一次分家。每一幕的 next 都是作者指定，
// 不由事件池抽选；history 记录“因为哪次选择走到这里”。
export const waterStory = [
  {
    id: 'story-water-birth', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMax: 2 }, basis: 'fiction',
    historyNote: '出生、取名与农家第一夜的细节为游戏虚构；唐代关中农家生育、襁褓与村落生活需另核，本幕只做故事起点。',
    title: '你生在渠边',
    text: '这一年春天来得晚。你生在一间土屋里，屋外就是渠。父亲从渠口回来，手上还带着泥；母亲把你裹进旧布，说先别哭，听水声。牛铃在邻家响了一下，仓里有粮袋翻动的声音，私塾那边有孩子念书。你还看不清人脸，只记得这间屋很暗，水声很近。',
    options: [
      { id: 'remember', title: '记住这间屋，和水声', days: 5 * 360, next: 'story-water-child', outcome: '你记住了水声。后来很多事，都从这条渠开始。', effects: [flag('story-water-born'), person('father', { trust: 62 }), person('mother', { trust: 62 })] },
    ],
  },
  {
    id: 'story-water-child', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 5, ageMax: 9 }, basis: 'fiction',
    historyNote: '孩童在渠口认水、看牛、看仓、听书为游戏虚构；唐代农家儿童生活需另核，本幕只写四条线的第一次分岔。',
    title: '父亲带你去渠口',
    text: '父亲天不亮就扛着锄去渠口。你跟在他后面，裤脚被露水打湿。渠水从上游下来，到自家田边只剩一线。父亲蹲下，把水拨向你家的田，说：看清水往哪走，往后这块地就靠你认。远处有牛铃、有母亲翻粮袋的声音，私塾的窗纸也亮着。',
    options: [
      { id: 'water', days: 6 * 360, title: '把手伸进渠水，记住水往哪走', next: 'story-water-sick', outcome: '水从指缝里过去，凉得让你缩了一下。你记住了渠口那块石头。', effects: [flag('water-memory'), stat('learning', 2)] },
      { id: 'ox', days: 6 * 360, title: '跑去看邻家刚牵出来的牛', next: 'story-water-sick', outcome: '牛鼻子上还挂着草屑。你摸了摸它的角，记住了牛棚的位置。', effects: [flag('ox-seed'), ties(1)] },
      { id: 'grain', days: 6 * 360, title: '跟母亲去仓边，看今年留下的种', next: 'story-water-sick', outcome: '母亲把一把粟摊在你手心里，说这是明年的命。你记住了仓门朝哪开。', effects: [flag('grain-seed'), resource('food', 1)] },
      { id: 'study', days: 6 * 360, title: '蹲在私塾窗外，听里面念书', next: 'story-water-sick', outcome: '先生念了一句，你跟着在心里念了一遍。窗纸破了一角，你记住了那个字。', effects: [flag('study-seed'), stat('learning', 2)] },
    ],
  },
  {
    id: 'story-water-sick', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 11, ageMax: 14 }, basis: 'fiction',
    historyNote: '父亲病倒、渠水不足、夜里守水为游戏虚构；唐代关中渠系、轮灌与旱情需按《唐六典》及地方资料另核，本幕只写一家人的选择。',
    title: '父亲病倒，渠口没人守',
    text: '父亲在渠边受了凉，回来就起不来身。上游把闸口压住，自家田里的苗开始打蔫。母亲让你去渠口看看，说轮到你家的水不能断。你走到渠口，上游的人正坐在闸边，下游周老六的灯也亮着。你手里只有一把锄。',
    options: [
      { id: 'night', days: 360, title: '夜里守在渠口，等自家那一轮', next: 'story-water-night', outcome: '你在渠边坐到后半夜，露水把衣服浸透。水终于流进自家田里。', effects: [flag('water-night'), health(-2)] },
      { id: 'neighbor', days: 360, title: '去敲周老六的门，请他让半夜水', next: 'story-water-neighbor', outcome: '周老六披衣出来，看了看你家的田，答应把下半夜的水让给你。', effects: [flag('water-neighbor'), person('neighbor', { trust: 58, known: true })] },
      { id: 'official', days: 360, title: '找里正按旧例分水', next: 'story-water-official', outcome: '里正翻出旧簿，说按轮次你家该在明日。上游的人没有再争。', effects: [flag('water-official'), stat('ties', 1)] },
      { id: 'giveup', days: 360, title: '不争了，先回家照顾父亲', next: 'story-water-giveup', outcome: '你把锄扛回家。田里的苗又干了一日，父亲的药却按时吃了。', effects: [flag('water-giveup'), health(1)] },
    ],
  },
  {
    id: 'story-water-night', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'fiction',
    historyNote: '夜里守水、上游争水为游戏虚构；唐代渠长、斗门与轮灌制度需按《唐六典》及地方资料另核，本幕只写一次守夜的后果。',
    title: '渠口的后半夜',
    text: '后半夜，上游的人又来看了一次闸。他见你还在，没说什么，只把闸门往下压了半寸。水声小了。你浑身发冷，田里的苗刚喝到一点水。远处周老六的灯还亮着，像是在等这边的动静。',
    options: [
      { id: 'endure', days: 3 * 360, title: '守到天亮，把这一轮水放完', next: 'story-water-ox', outcome: '天蒙蒙亮时，水终于放满。你回家躺了一天，上游的人从此记住你不好说话。', effects: [flag('upstream-grudge'), health(-2), stat('ties', -1)] },
      { id: 'ask', days: 3 * 360, title: '去敲周老六的门，请他替你守一会儿', next: 'story-water-ox', outcome: '周老六披衣来替你守到天亮。你欠下一班工，也记住这份人情。', effects: [flag('neighbor-water-debt'), person('neighbor', { trust: 60 }), ties(1)] },
    ],
  },
  {
    id: 'story-water-neighbor', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'fiction',
    historyNote: '邻人让水、以后还工为游戏虚构；唐代村邻换工与渠水秩序需另核，本幕只写人情债的开始。',
    title: '周老六让了半夜水',
    text: '周老六把水让给你，自己家的田又干了一夜。第二天他扛着锄从你家门口过，没有提水的事，只问父亲的病好些没有。你知道这份人情不能当成白得的。',
    options: [
      { id: 'owe', days: 3 * 360, title: '记下这份情，秋后还他一天工', next: 'story-water-ox', outcome: '你把还工的日子记在门后木板上。周老六看见了，没有推辞。', effects: [flag('neighbor-water-debt'), obligation({ id: 'water-labor', kind: 'labor', creditor: 'neighbor', amount: 1, note: '还周老六半夜水', dueDay: 180 }), ties(1)] },
      { id: 'pay', days: 3 * 360, title: '拿一点钱给他，算买这半夜水', requires: { minResource: { money: 1 } }, next: 'story-water-ox', outcome: '周老六收了钱，神情却比先前淡了些。水是买来的，人情没有欠下。', effects: [resource('money', -1), person('neighbor', { trust: 50 }), flag('water-paid')] },
    ],
  },
  {
    id: 'story-water-official', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'fiction',
    historyNote: '里正按旧簿分水、立下水约为游戏虚构；唐代渠长、斗门与用水次序需按《唐六典》及地方资料另核，本幕只写一次分水凭据。',
    title: '旧簿上的轮次',
    text: '里正把旧簿摊在渠边，指着上面一行字说，你家该在明日午时。上游的人不服，说明日有雨，等不得。里正不看他，只问你：要不要把这一回写进簿子，往后都按这个来？',
    options: [
      { id: 'accept', days: 3 * 360, title: '请里正写进簿子，立个凭据', next: 'story-water-ox', outcome: '里正在簿子上添了一行。你拿到一张抄件，知道往后争水有据可依。', effects: [flag('water-right'), stat('ties', 1), person('clerk', { trust: 45, known: true })] },
      { id: 'decline', days: 3 * 360, title: '不写簿子，给上游留一步', next: 'story-water-ox', outcome: '你说今年先让一步。里正看了你一眼，把簿子合上。上游的人没有再争。', effects: [flag('water-giveup'), person('neighbor', { trust: 52 })] },
    ],
  },
  {
    id: 'story-water-giveup', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'fiction',
    historyNote: '旱年放弃争水、买水或离乡为游戏虚构；唐代农户抗灾方式需按史料另核，本幕只写一次退让的后果。',
    title: '田里裂了口',
    text: '你没有去争水。几日后，田里裂开的口子能塞进一根手指。父亲躺在床上，听见你进门，问水放到了没有。你没有答。母亲把最后一点粮倒进锅里，说先熬过这一阵。',
    options: [
      { id: 'hire', days: 3 * 360, title: '拿钱请人从别处挑水', requires: { minResource: { money: 1 } }, next: 'story-water-ox', outcome: '你请人挑了几担水，救活了靠渠的一小块。钱花出去了，田没有全死。', effects: [resource('money', -1), health(-1), flag('water-bought')] },
      { id: 'leave', days: 3 * 360, title: '锁门去别处找活，等旱过去', next: 'story-water-ox', outcome: '你把父亲托给邻人，去县里做了几天短工。回来时田已经救不回来了。', effects: [resource('food', -1), flag('water-left-field'), stat('ties', 1)] },
    ],
  },
  {
    id: 'story-water-ox', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 15, ageMax: 18 }, basis: 'fiction',
    historyNote: '春耕借牛、还工与雇牛为游戏虚构；唐代农户牛具与换工背景见《唐六典》卷三及项目农事资料，本幕只写一次借牛的因果。',
    title: '春耕时，牛从门口过',
    text: '又到春耕。旧犁翻不动板结的土，你蹲在田头看别人家的牛。周老六牵着牛从门口过，停了一下；上游的人也赶着牛过去，没有看你。父亲在屋里咳了一声。你知道，今天要么借牛，要么用手翻。',
    options: [
      { id: 'borrow', days: 3 * 360, title: '向周老六借牛，秋后还工', requires: { any: [{ flag: 'neighbor-water-debt' }, { flag: 'water-neighbor' }] }, next: 'story-water-harvest', outcome: '周老六把牛绳递给你，说秋后还一天工。牛走得稳，你跟在后面，心里记着那半夜水。', effects: [obligation({ id: 'ox-loan', kind: 'ox-loan', creditor: 'neighbor', amount: 1, note: '借牛一春', dueDay: 180 }), flag('ox-borrowed'), person('neighbor', { trust: 60 })] },
      { id: 'hire', days: 3 * 360, title: '拿钱雇牛，把这一季翻出来', requires: { minResource: { money: 2 } }, next: 'story-water-harvest', outcome: '你付了钱，牛犁了两天。田翻好了，钱袋也空了。', effects: [resource('money', -2), flag('ox-hired')] },
      { id: 'self', days: 3 * 360, title: '不借不雇，用锄头一垄一垄翻', next: 'story-water-harvest', outcome: '你翻了四天，手上磨出血泡。地比别家晚了几日，到底还是种下去了。', effects: [health(-2), skill('farm', 1), flag('ox-self')] },
    ],
  },
  {
    id: 'story-water-harvest', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 18, ageMax: 23 }, basis: 'fiction',
    historyNote: '秋收、还工与进城短工为游戏虚构；唐代农时、雇工与县城经济需另核，本幕只写一次“先还人情还是先挣钱”。',
    title: '秋收和县里的短工撞在一起',
    text: '田里的粟黄了，县里有人来招短工，当天结钱。周老六也托人带话，说今年他家人手紧，问你哪天能来还工。两件事撞在同一旬。你站在仓门口，手里捏着两张不同的口信。',
    options: [
      { id: 'return', days: 4 * 360, title: '先还周老六的工，自家秋收慢一天', requires: { obligation: { id: 'ox-loan', status: 'open' } }, next: 'story-water-end', outcome: '你去周老六家干了一天，他留你吃了饭。自家的粟晚收一天，好在没有下雨。', effects: [effect('obligation', { id: 'ox-loan', status: 'settled' }), person('neighbor', { trust: 65 }), ties(2), flag('ox-promise-kept')] },
      { id: 'city', days: 4 * 360, title: '先去县里做短工，回来再还工', next: 'story-water-end', outcome: '你挣到一笔现钱，回村时周老六的秋收已经过了。他没有说什么，只把借牛的账记着。', effects: [resource('money', 3), person('neighbor', { trust: 45 }), flag('ox-promise-broken')] },
      { id: 'family', days: 4 * 360, title: '让家人替你去还工，自己收自家的田', next: 'story-water-end', outcome: '家里人去周老六家帮了一天。你收完自家的粟，心里却记着这份替工。', effects: [ties(1), flag('family-returned-labor')] },
    ],
  },
  {
    id: 'story-water-end', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 22 }, basis: 'fiction',
    historyNote: '分家、守渠或离乡为游戏虚构；唐代家产分割、田界与水权需按律令及出土文书另核，本幕只收束这条水线。',
    title: '渠水还在流',
    text: '父亲已经能下地，但走不远了。他把渠口那块石头指给你，说往后这块地、这条水，得有人接着看。你可以留在渠边，也可以把田托给家里人，去县里找别的活。',
    options: [
      { id: 'stay', title: '留在渠边，接父亲的水口', days: 2, next: null, outcome: '你接过父亲的锄，站在渠口。水从上游下来，还是只够一畦，但你知道该往哪边拨。', effects: [flag('water-line-kept'), skill('farm', 1), person('father', { trust: 65 })] },
      { id: 'leave', title: '把田托给家人，去县里找活', days: 3, next: null, outcome: '你把渠口指给弟弟，收拾了两件衣服去县里。水声在身后越来越远。', effects: [flag('water-line-left'), resource('money', 2), stat('ties', 1)] },
    ],
  },
]
