import { effect } from '../effect.js'
import { hasChild } from '../../events.js'
import { ifChild } from './shared.js'

const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const skill = (id, delta = 1) => effect('skill', { id, delta })
const person = (id, value) => effect('person', { id, value })
const obligation = value => effect('obligation', value)

const hasOpenOxLoan = state => state.obligations?.['ox-loan']?.status === 'open'
const canalSource = {
  title: '《唐六典》卷七·尚书工部',
  quote: '凡用水自下始',
}

// 水线垂直切片：从出生到第一次分家。每一幕的 next 都是作者指定，
// 不由事件池抽选；history 记录“因为哪次选择走到这里”。
export const waterStory = [
  {
    id: 'story-water-child', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 5, ageMax: 9 }, basis: 'fiction',
    historyNote: '孩童在渠口认水、看牛、看仓、听书为游戏虚构；唐代农家儿童生活需另核，本幕只写四条线的第一次分岔。',
    title: '父亲带你去渠口',
    text: '父亲天不亮就扛着锄去渠口。你跟在他后面，裤脚被露水打湿。渠水从上游下来，到自家田边只剩一线。父亲蹲下，把水拨向你家的田，说：看清水往哪走，往后这块地就靠你认。远处有牛铃、有母亲翻粮袋的声音，私塾的窗纸也亮着。',
    options: [
      { id: 'water', days: 6, title: '把手伸进渠水，记住水往哪走', next: 'story-water-sick', outcome: '水从指缝里过去，凉得让你缩了一下。你记住了渠口那块石头。', effects: [flag('water-memory'), stat('learning', 2)] },
      { id: 'ask', days: 6, title: '问父亲，水为什么先到上游', next: 'story-water-sick', outcome: '父亲说，水从上头来，谁在上头谁先得。你把这句话记在心里。', effects: [flag('water-question'), stat('intellect', 2)] },
      { id: 'play', days: 6, title: '蹲在渠边玩泥，等父亲忙完', next: 'story-water-sick', outcome: '你把泥捏成一条小渠，水从指缝里流过去。父亲忙完，牵你回家。', effects: [flag('water-play'), ties(1)] },
    ],
  },
  {
    id: 'story-water-sick', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 11, ageMax: 14 }, basis: 'fiction',
    historyNote: '父亲病倒、渠水不足、夜里守水为游戏虚构；唐代关中渠系、轮灌与旱情需按《唐六典》及地方资料另核，本幕只写一家人的选择。',
    title: '父亲病倒，渠口没人守',
    text: '父亲在渠边受了凉，回来就起不来身。上游把闸口压住，自家田里的苗开始打蔫。母亲让你去渠口看看，说轮到你家的水不能断。你走到渠口，上游的人正坐在闸边，下游周老六的灯也亮着。你手里只有一把锄。',
    options: [
      { id: 'night', days: 3, title: '夜里守在渠口，等自家那一轮', next: 'story-water-night', outcome: '你在渠边坐到后半夜，露水把衣服浸透。水终于流进自家田里。', effects: [flag('water-night'), health(-2)] },
      { id: 'neighbor', days: 4, title: '去敲周老六的门，请他让半夜水', next: 'story-water-neighbor', outcome: '周老六披衣出来，看了看你家的田，答应把下半夜的水让给你。', effects: [flag('water-neighbor'), person('neighbor', { trust: 58, known: true })] },
      { id: 'official', days: 5, title: '找里正按旧例分水', next: 'story-water-official', outcome: '里正翻出旧簿，说按轮次你家该在明日。上游的人没有再争。', effects: [flag('water-official'), stat('ties', 1)] },
      { id: 'giveup', days: 3, title: '不争了，先回家照顾父亲', next: 'story-water-giveup', outcome: '你把锄扛回家。田里的苗又干了一日，父亲的药却按时吃了。', effects: [flag('water-giveup'), health(1)] },
    ],
  },
  {
    id: 'story-water-night', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 20 }, basis: 'fiction',
    historyNote: '夜里守水、上游争水为游戏虚构；唐代渠长、斗门与轮灌制度需按《唐六典》及地方资料另核，本幕只写一次守夜的后果。',
    title: '渠口的后半夜',
    text: '后半夜，上游的人又来看了一次闸。他见你还在，没说什么，只把闸门往下压了半寸。水声小了。你浑身发冷，田里的苗刚喝到一点水。远处周老六的灯还亮着，像是在等这边的动静。渠边的草叶上全是露水，鞋已经湿透。',
    options: [
      { id: 'endure', days: 3, title: '守到天亮，把这一轮水放完', next: 'story-water-ox', outcome: '天蒙蒙亮时，水终于放满。你回家躺了一天，上游的人从此记住你不好说话。', effects: [flag('upstream-grudge'), health(-2), stat('ties', -1)] },
      { id: 'ask', days: 2, title: '去敲周老六的门，请他替你守一会儿', next: 'story-water-ox', outcome: '周老六披衣来替你守到天亮。你欠下一班工，也记住这份人情。', effects: [flag('neighbor-water-debt'), person('neighbor', { trust: 60 }), ties(1)] },
    ],
  },
  {
    id: 'story-water-neighbor', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 20 }, basis: 'fiction',
    historyNote: '邻人让水、以后还工为游戏虚构；唐代村邻换工与渠水秩序需另核，本幕只写人情债的开始。',
    title: '周老六让了半夜水',
    text: '周老六把水让给你，自己家的田又干了一夜。第二天他扛着锄从你家门口过，没有提水的事，只问父亲的病好些没有。你知道这份人情不能当成白得的。灶上的粥还温着，你盛了一碗追出去，他已经走远了，碗沿烫手。',
    options: [
      { id: 'owe', days: 3, title: '记下这份情，秋后还他一天工', next: 'story-water-ox', outcome: '你把还工的日子记在门后木板上。周老六看见了，没有推辞。', effects: [flag('neighbor-water-debt'), obligation({ id: 'water-labor', kind: 'labor', creditor: 'neighbor', amount: 1, note: '还周老六半夜水', dueDay: 180 }), ties(1)] },
      { id: 'pay', days: 3, title: '拿一点钱给他，算买这半夜水', requires: { minResource: { money: 1 } }, next: 'story-water-ox', outcome: '周老六收了钱，神情却比先前淡了些。水是买来的，人情没有欠下。', effects: [resource('money', -1), person('neighbor', { trust: 50 }), flag('water-paid')] },
    ],
  },
  {
    id: 'story-water-official', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 20 }, basis: 'fiction',
    historyNote: '里正按旧簿分水、立下水约为游戏虚构；唐代渠长、斗门与用水次序需按《唐六典》及地方资料另核，本幕只写一次分水凭据。',
    title: '旧簿上的轮次',
    text: '里正把旧簿摊在渠边，指着上面一行字说，你家该在明日午时。上游的人不服，说明日有雨，等不得。里正不看他，只问你：要不要把这一回写进簿子，往后都按这个来？下游的周老六也来了，站在人群后头，没有往前挤。',
    options: [
      { id: 'accept', days: 5, title: '请里正写进簿子，立个凭据', next: 'story-water-ox', outcome: '里正在簿子上添了一行。你拿到一张抄件，知道往后争水有据可依。', effects: [flag('water-right'), stat('ties', 1), person('clerk', { trust: 45, known: true })] },
      { id: 'decline', days: 3, title: '不写簿子，给上游留一步', next: 'story-water-ox', outcome: '你说今年先让一步。里正看了你一眼，把簿子合上。上游的人没有再争。', effects: [flag('water-giveup'), person('neighbor', { trust: 52 })] },
    ],
  },
  {
    id: 'story-water-giveup', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 20 }, basis: 'fiction',
    historyNote: '旱年放弃争水、买水或离乡为游戏虚构；唐代农户抗灾方式需按史料另核，本幕只写一次退让的后果。',
    title: '田里裂了口',
    text: '你没有去争水。几日后，田里裂开的口子能塞进一根手指。父亲躺在床上，听见你进门，问水放到了没有。你没有答。夜里父亲醒了，问起水，你只说再等等。母亲把最后一点粮倒进锅里，说先熬过这一阵。',
    options: [
      { id: 'hire', days: 5, title: '拿钱请人从别处挑水', requires: { minResource: { money: 1 } }, next: 'story-water-ox', outcome: '你请人挑了几担水，救活了靠渠的一小块。钱花出去了，田没有全死。', effects: [resource('money', -1), health(-1), flag('water-bought')] },
      { id: 'leave', days: 10, title: '锁门去别处找活，等旱过去', next: 'story-water-ox', outcome: '你把父亲托给邻人，去县里做了几天短工。回来时田已经救不回来了。', effects: [resource('food', -1), flag('water-left-field'), stat('ties', 1)] },
    ],
  },
  {
    id: 'story-water-ox', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 15, ageMax: 30 }, basis: 'fiction',
    historyNote: '春耕借牛、还工与雇牛为游戏虚构；唐代农户牛具与换工背景见《唐六典》卷三及项目农事资料，本幕只写一次借牛的因果。',
    title: '春耕时，牛从门口过',
    text: '又到春耕。旧犁翻不动板结的土，你蹲在田头看别人家的牛。周老六牵着牛从门口过，停了一下；上游的人也赶着牛过去，没有看你。父亲在屋里咳了一声，你回头看了一眼。屋角还靠着那副旧犁，犁头磨得发亮。你知道，今天要么借牛，要么用手翻。',
    options: [
      { id: 'borrow', days: 15, title: '向周老六借牛，秋后还工', requires: { any: [{ flag: 'neighbor-water-debt' }, { flag: 'water-neighbor' }] }, next: 'story-water-harvest', outcome: '周老六把牛绳递给你，说秋后还一天工。牛走得稳，你跟在后面，心里记着那半夜水。', effects: [obligation({ id: 'ox-loan', kind: 'ox-loan', creditor: 'neighbor', amount: 1, note: '借牛一春', dueDay: 180 }), flag('ox-borrowed'), person('neighbor', { trust: 60 })] },
      { id: 'hire', days: 15, title: '拿钱雇牛，把这一季翻出来', requires: { minResource: { money: 2 } }, next: 'story-water-harvest', outcome: '你付了钱，牛犁了两天。田翻好了，钱袋也空了。', effects: [resource('money', -2), flag('ox-hired')] },
      { id: 'self', days: 20, title: '不借不雇，用锄头一垄一垄翻', next: 'story-water-harvest', outcome: '你翻了四天，手上磨出血泡。地比别家晚了几日，到底还是种下去了。', effects: [health(-2), skill('farm', 1), flag('ox-self')] },
    ],
  },
  {
    id: 'story-water-harvest', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 18, ageMax: 35 }, basis: 'fiction',
    historyNote: '秋收、还工与进城短工为游戏虚构；唐代农时、雇工与县城经济需另核，本幕只写一次“先还人情还是先挣钱”。',
    title: '秋收和县里的短工撞在一起',
    text: state => hasOpenOxLoan(state)
      ? '田里的粟黄了，县里有人来招短工，当天结钱。周老六也托人带话，说今年他家人手紧，问你哪天能来还工。两件事撞在同一旬。你站在仓门口，手里捏着两张不同的口信。'
      : '田里的粟黄了，县里有人来招短工，当天结钱。两件事撞在同一旬，只是这一回没有欠工压在头上，你只需算自家的农时。你站在仓门口，手里捏着招工的口信，天边压着雨。周老六家的车从地头过去，车辕上挂着半袋新粟。',
    options: [
      { id: 'return', days: 20, title: '先还周老六的工，自家秋收慢一天', requires: { obligation: { kind: 'ox-loan', status: 'open' } }, next: 'story-water-end', outcome: '你去周老六家干了一天，他留你吃了饭。自家的粟晚收一天，好在没有下雨。', effects: [effect('obligation', { id: 'ox-loan', status: 'settled' }), person('neighbor', { trust: 65 }), ties(2), flag('ox-promise-kept')] },
      { id: 'city', days: 20, title: '先去县里做短工，回来再还工', requires: { obligation: { kind: 'ox-loan', status: 'open' } }, next: 'story-water-end', outcome: '你挣到一笔现钱，回村时周老六的秋收已经过了。他没有说什么，只把借牛的账记着。', effects: [resource('money', 3), person('neighbor', { trust: 45 }), flag('ox-promise-broken')] },
      { id: 'family', days: 15, title: '让家人替你去还工，自己收自家的田', requires: { obligation: { kind: 'ox-loan', status: 'open' } }, next: 'story-water-end', outcome: '家里人去周老六家帮了一天。你收完自家的粟，心里却记着这份替工。', effects: [ties(1), flag('family-returned-labor')] },
      { id: 'settled-harvest', days: 20, title: '先收自家秋粟，不欠谁的工', requires: { not: { obligation: { kind: 'ox-loan', status: 'open' } } }, next: 'story-water-end', outcome: '你把自家的粟收进仓里。田里没有误时，仓门也比往年关得早。', effects: [resource('food', 2)] },
      { id: 'settled-city', days: 20, title: '请家里人看田，去县里做几天短工', requires: { not: { obligation: { kind: 'ox-loan', status: 'open' } } }, next: 'story-water-end', outcome: '家里人在田里看着，你去县里做了几天短工，当天结钱。回来时粟已经收了大半。', effects: [resource('money', 2), health(-1)] },
    ],
  },
  {
    id: 'story-water-end', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 22 }, basis: 'fiction',
    historyNote: '分家、守渠或离乡为游戏虚构；唐代家产分割、田界与水权需按律令及出土文书另核，本幕只收束这条水线。',
    title: '渠水还在流',
    text: '父亲已经能下地，但走不远了。他把渠口那块石头指给你，说往后这块地、这条水，得有人接着看。弟弟在门槛上坐着，没有接话。你可以留在渠边，也可以把田托给家里人，去县里找别的活。灶上的水开了，母亲没有去端。',
    options: [
      { id: 'stay', days: 20, title: '留在渠边，接父亲的水口', next: 'story-water-middle', outcome: '你接过父亲的锄，站在渠口。水从上游下来，还是只够一畦，但你知道该往哪边拨。', effects: [flag('water-line-kept'), skill('farm', 1), person('father', { trust: 65 })] },
      { id: 'leave', days: 20, title: '把田托给家人，去县里找活', next: 'story-water-middle', outcome: '你把渠口指给弟弟，收拾了两件衣服去县里。水声在身后越来越远。', effects: [flag('water-line-left'), resource('money', 2), stat('ties', 1)] },
    ],
  },
  {
    id: 'story-water-middle', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 25, ageMax: 45 }, basis: 'fiction',
    source: canalSource,
    historyNote: '《唐六典》卷七记沟渎修葺和用水次序。本局修渠、争水与托田为游戏虚构，村户如何分担工日仍待核。',
    title: state => hasChild(state) ? '渠又淤了' : '邻家后生来问修渠的事',
    text: state => `入夏前，渠底又淤了一层泥。上游的人说各家出工，下游的人说自家田远、水到得少。你站在渠口，手里还是那把锄。${hasChild(state) ? '家里孩子已经能提水。' : '邻家后生扛着锄来问要出多少工。'}修渠要占去几天农时，不修则这一季又要少浇一畦。`,
    options: [
      { id: 'repair', days: 30, title: state => hasChild(state) ? '按旧例出工，把渠底清出来' : '和邻家后生一起清渠', next: 'story-water-rights', outcome: state => hasChild(state) ? '你带着孩子去挖渠。泥很重，水终于又流到了自家田边。' : '你和邻家后生从渠尾往上清泥。忙到傍晚，水终于又流到了田边。', effects: [health(-2), stat('ties', 1), flag('water-canal-repaired'), ifChild(person('child', { trust: 58 }))] },
      { id: 'own', days: 20, title: '先顾自家田，渠等别人去修', next: 'story-water-rights', outcome: '你把水引进自家田里，渠底的泥留给了下游。水够这一季，人情却薄了一层。', effects: [flag('water-canal-neglected'), stat('ties', -2)] },
      { id: 'sell', days: 30, title: '把田托给邻人，自己进城找活', next: 'story-water-rights', outcome: '你把田契收进箱底，去县里找了一份活。渠水还在流，只是不再由你去看。', effects: [resource('money', 2), flag('water-field-leased'), stat('ties', 1)] },
    ],
  },
  {
    id: 'story-water-rights', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 35, ageMax: 44 }, basis: 'inference',
    source: { title: '《唐六典》卷七·水部', quote: '水部郎中、员外郎掌天下川渎、陂池之政令，以导达沟洫，堰决河渠。凡舟楫、溉灌之利，咸总而举之。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷007' },
    historyNote: '史实：水部掌川渎、陂池与溉灌之利，见《唐六典》卷七；里正、渠长按旧簿轮水的村规属游戏推演。虚构：私开渠口、联名递状与夜里堵口的具体情节。',
    title: '渠口多开了一道口子',
    text: '入夏前，上游几家在渠口私开了一道口子，把水引向新垦的坡地。下游的田又干了，周老六来找你，说再不管，这一季就白种了。里正旧簿上写着轮次，可上游的人说坡地也是新丁开出来的。你站在渠口，手里还是那把锄。下游几户人家都看着你，等你先开口。',
    options: [
      { id: 'file', days: 5, title: '联名去县里递状，请按旧簿断水', requires: { minStat: { learning: 30 } }, next: 'story-water-dry', outcome: '你把几家名字写在状纸上，递进县司。里正把旧簿翻出来，上游的人当面没有争，水总算按轮次放下来。', effects: [flag('water-rights-filed'), stat('ties', 2), effect('reputation', { delta: 1 }), person('neighbor', { trust: 62 })] },
      { id: 'block', days: 2, title: '夜里带人把私开的口子堵上', next: 'story-water-dry', outcome: '你带着锹摸黑上渠，把新开的口子一锹一锹填死。天亮时上游的人站在渠边，没有过来，但往后的来往也淡了。', effects: [flag('water-blocked'), health(-2), stat('ties', -2)] },
      { id: 'yield', days: 3, title: '让一步，先顾自家这一季', next: 'story-water-dry', outcome: '你没有去争，把自家田里的水口扒宽了些，先保住这一季。上游的人从门口过时点了点头，下游的怨气却记在了心里。', effects: [flag('water-yielded'), stat('ties', -1), resource('food', 1)] },
    ],
  },
  {
    id: 'story-water-dry', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 40, ageMax: 47 }, basis: 'inference',
    source: { title: '《唐六典》卷七·水部', quote: '水部郎中、员外郎掌天下川渎、陂池之政令，以导达沟洫，堰决河渠。' },
    historyNote: '史实：水部掌川渎陂池与溉灌之利，见《唐六典》卷七；关辅大旱“无麦苗”见《新唐书·五行志》贞元六年条。推断：某村某户的守渠、挖井与离乡为游戏推演；虚构：对白与选择。',
    title: '渠里只剩一线水',
    text: '入夏后一直没有透雨，渠底露出石头。上游把闸口压死，下游的井也见了底。县里在查旱情，里正说赈粮还要等。田里的苗等不得，家里的人也要吃饭。上游的人夜里还守着闸口，下游有人开始把水桶往家里挑。你手里那把锄，先往哪边落？',
    options: [
      { id: 'guard', days: 6, title: '守在渠口，日夜等自家那一轮', next: 'story-water-old', outcome: '你在渠口守了几天，水终于按旧簿放下来，只够浇半块田。上游的人从你身边过，没有停。', effects: [health(-2), stat('ties', -1), flag('water-dry-guard')] },
      { id: 'well', days: 8, title: '在院里挖一口井', requires: { minResource: { money: 1 } }, next: 'story-water-old', outcome: '挖到一人多深才见水，井台用碎砖砌好。邻家也来打水，你立在井边说先紧着各家的苗。', effects: [resource('money', -1), health(-3), flag('water-dry-well')] },
      { id: 'leave', days: 10, title: '锁门去县里找活，等雨下来', next: 'story-water-old', outcome: '你把田托给兄弟，去县里做了几日短工。回来时雨下过了，田里的苗却已经黄了一半。', effects: [resource('money', 1), resource('food', -1), flag('water-dry-left')] },
    ],
  },
  {
    id: 'story-water-old', story: true, line: 'water', roles: ['farmer'],
    requires: { ageMin: 50 }, basis: 'fiction',
    source: canalSource,
    historyNote: '《唐六典》卷七记用水先从下游开始。晚年交水口、旧账与去留为游戏虚构，唐代养老和水权继承需另核。',
    title: state => hasChild(state) ? '渠口那块石头' : '旧渠口来了个后生',
    text: state => {
      const father = state.people?.father?.dead
        ? '父亲已经走了。渠口那块石头还在，被水磨得发亮。'
        : '渠口那块石头被水磨得发亮。小时候，父亲曾牵着你从这里走过。'
      const visitor = hasChild(state) ? '孩子从田边过来' : '邻家后生从田边过来'
      return `${father}${visitor}，问你为什么先让下游用水。你想起刚记事时也问过同样的话。田还在，水还在，只是轮到你决定把水口交给谁。院里的鸡叫了一声，远处有人挑着水从渠边过。`
    },
    options: [
      { id: 'hand', title: state => hasChild(state) ? '带孩子去渠边，教他照看水口' : '教邻家后生看水口，托他照管', days: 10, next: null, outcome: state => `你把锄递给${hasChild(state) ? '孩子' : '邻家后生'}，指给他看水从哪边来、先浇哪一畦。水声盖过了你后面的话。`, effects: [flag('water-line-handed'), ifChild(person('child', { trust: 65 })), skill('farm', 1)] },
      { id: 'ledger', title: '把旧簿和欠账一并交出去', days: 10, next: null, outcome: state => `你把旧簿摊在桌上，哪一页是水，哪一页是欠工，一页页指给${hasChild(state) ? '孩子' : '邻家后生'}看。`, effects: [flag('water-line-ledger'), stat('ties', 1)] },
      { id: 'leave', title: state => hasChild(state) ? '不再管渠，搬去县里跟孩子住' : '把水口留给邻人，回旧屋住', days: 10, next: null, outcome: state => hasChild(state) ? '你锁了门，把渠口留给邻人。走远时，水声还跟在身后。' : '你把锄靠回旧屋的门边，自己在檐下坐了半日。水声还在，只是不用你再去守了。', effects: [flag('water-line-left-old'), resource('money', 1)] },
    ],
  },

]
