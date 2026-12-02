import { effect } from '../../effect.js'

const liudianSource = {
  title: '《唐六典》卷五·尚书兵部',
  quote: '凡三年一简点，戍丁而入，六十而免……其居常则皆习射，唱大角歌。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷005',
}
const pensionSource = {
  title: '《资治通鉴》卷二二〇',
  quote: '战亡之家，给复二载。',
  url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6364.html#p39',
}

export const soldierEvents = [
  {
    id: 'soldier-drill',
    requires: { notFlag: 'soldier-retired' },
    basis: 'inference',
    source: liudianSource,
    historyNote: '军士番戍、居常习射与战功酬勋见《唐六典》卷五；某军镇操演、巡防和替新卒守夜的细节为游戏推演，人物对白为虚构。',
    stages: ['young', 'middle'], roles: ['soldier'], priority: 32, weight: 8,
    cooldownDays: 20, maxPerLife: 8,
    title: '军镇的操演',
    text: '天还没有亮，鼓声就响了。队正把一队人带到土场，先练列队，再练持矛。新来的几个总踩错步子，站在你旁边。远处城墙上有人换防，旗子被风吹得直响。',
    options: [
      { id: 'drill', title: '跟着操演，把每一趟走齐', days: 3, outcome: '你来来回回走了十几趟，肩背发酸，步子却稳了。队正没有夸你，只把你排到了前面。', effects: [effect('stat', { key: 'force', delta: 1 }), effect('health', { delta: -1 }), effect('flag', { key: 'soldier-drilled' })] },
      { id: 'cover', title: '替新卒多守半夜，让他先睡', days: 2, outcome: '你替新卒守了后半夜。他第二天没有再说想家，操演时跟上了队伍。', effects: [effect('health', { delta: -1 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'soldier-stood-watch' })] },
      { id: 'skulk', title: '借病躲过这一趟巡防', days: 2, outcome: '你留在营里，听着外面的鼓声。队正看了你一眼，没有多说。', effects: [effect('health', { delta: 1 }), effect('reputation', { delta: -1 }), effect('flag', { key: 'soldier-skulked' })] },
    ],
  },
  {
    id: 'soldier-pay-delay',
    requires: { notFlag: 'soldier-retired' },
    basis: 'inference',
    source: liudianSource,
    historyNote: '《唐六典》卷五记军镇募健儿“每年加常例给赐”；军粮迟发、冬衣折支到某军士头上的具体情形为游戏推演。',
    stages: ['young', 'middle'], seasons: ['autumn', 'winter'], roles: ['soldier'],
    priority: 30, weight: 7, cooldownDays: 30, maxPerLife: 6,
    title: '军粮迟了',
    text: '该发的军粮拖了半月，仓曹只说再等。冬衣也发不下来，队正说可以折成钱，自己去买旧衣。营里有人开始拿弓弩换粮，你把最后一把粟米倒进锅里。',
    options: [
      { id: 'wait', title: '再等一等，营里总会补发', days: 4, outcome: '你把腰带又收紧一格，等到月底，粮袋终于添了一点。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('flag', { key: 'soldier-pay-waited' })] },
      { id: 'ask', title: '去找队正，把缺的数目问清', days: 2, outcome: '队正翻了名册，承认漏了你一笔，答应下月补上。你回到营里，背后有人低声议论。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'soldier-pay-argued' })] },
      { id: 'commute', title: '把冬衣折成钱，先买双旧鞋', days: 3, outcome: '你领了折支的钱，在营外卖了一双旧鞋和一件补过的袄。钱袋鼓了一点，身上仍旧冷。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('health', { delta: -1 }), effect('flag', { key: 'soldier-cloth-commuted' })] },
    ],
  },
  {
    id: 'soldier-comrade-letter',
    requires: { notFlag: 'soldier-retired' },
    basis: 'inference',
    source: pensionSource,
    historyNote: '至德二载（757）十二月敕“战亡之家，给复二载”为史实；同伍阵亡、遗物家书由谁送去和送到后的情形为游戏推演，人物对白为虚构。',
    stages: ['young', 'middle', 'elder'], roles: ['soldier'], priority: 34, weight: 6,
    cooldownDays: 60, maxPerLife: 3,
    title: '同伍的遗物',
    text: '队里清点行装，翻出一封没有寄出的家书和一枚旧铜钱。东西是去年冬天没回来的那个同伍的。名册上写着他家在关中西边，家里还有母亲。队正把东西交给你，说顺路就送一趟。',
    options: [
      { id: 'deliver', title: '亲自走一趟，把东西送到他母亲手里', days: 8, outcome: '你找到了那户人家。老人接过信，没有哭，只问你他走的时候疼不疼。你把铜钱放在桌上，没有多留。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('health', { delta: -2 }), effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 3 }), effect('flag', { key: 'soldier-letter-delivered' })] },
      { id: 'post', title: '托驿使带过去，附上自己攒的一点钱', days: 3, outcome: '你把信和钱交给驿使，反复说了那户人家的村名。几个月后，回话才捎到营里。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'soldier-letter-sent' })] },
      { id: 'keep', title: '先把遗物留在营里，等有人同路再说', days: 2, outcome: '你把东西收进自己的行囊，想着总有人要往西边去。那封家书在包里放了一年。', effects: [effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'soldier-relic-kept' })] },
    ],
  },
  {
    id: 'soldier-old-wound',
    basis: 'inference',
    source: liudianSource,
    historyNote: '唐代军士长期戍守、负伤后仍在营为史实背景，见《唐六典》卷五；旧伤在阴雨天复发、军医如何处置为游戏推演。',
    stages: ['middle', 'elder'], roles: ['soldier'], priority: 28, weight: 6,
    cooldownDays: 45, maxPerLife: 4,
    title: '阴雨天的旧伤',
    text: state => state.world.flags['soldier-retired']
      ? '解甲回乡后，连着下了几天雨，你当年在城下挨的那一处又疼起来。夜里翻身要用手撑，白天拿农具也发虚。家里人劝你歇几日，别硬撑。'
      : '连着下了几天雨，你当年在城下挨的那一处又疼起来。夜里翻身要用手撑，白天握矛也发虚。营里的老军医说，这样的伤只能养，不能硬撑。',
    options: [
      { id: 'endure', title: '忍着，不耽误操演', requires: { notFlag: 'soldier-retired' }, days: 4, outcome: '你照常上操，疼得厉害了就咬一咬牙。队正没有说什么，只把你的位置往后挪了一位。', effects: [effect('health', { delta: -3 }), effect('healthCondition', { id: 'war-wound' }), effect('flag', { key: 'soldier-old-wound' })] },
      { id: 'doctor', title: '找军医上药，歇几日', requires: { notFlag: 'soldier-retired' }, days: 6, outcome: '军医给你敷了药，又用布条缠紧。你歇了几日，疼没有全消，胳膊却能抬起来了。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('health', { delta: 5 }), effect('healthCondition', { id: 'war-wound' }), effect('flag', { key: 'soldier-treated' })] },
      { id: 'moxa', title: '用热艾敷一敷，照旧去巡防', requires: { notFlag: 'soldier-retired' }, days: 3, outcome: '你借来一点艾草，烤热了敷在旧伤上。巡防没有落下，夜里还是睡得浅。', effects: [effect('health', { delta: -1 }), effect('healthCondition', { id: 'war-wound' }), effect('flag', { key: 'soldier-moxa' })] },
      { id: 'home-doctor', title: '请乡里郎中敷药，在屋里歇几日', requires: { flag: 'soldier-retired' }, days: 5, outcome: '乡里郎中看了旧伤，留下药，说阴雨天少下地。你歇了几日，胳膊总算能抬起来。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('health', { delta: 5 }), effect('healthCondition', { id: 'war-wound' })] },
      { id: 'home-moxa', title: '在灶边烤热艾草自己敷上', requires: { flag: 'soldier-retired' }, days: 3, outcome: '你把艾草在灶边烤热，敷在旧伤上。疼没有全消，屋里却比军营里暖。', effects: [effect('health', { delta: 1 }), effect('healthCondition', { id: 'war-wound' })] },
    ],
  },
  {
    id: 'soldier-retire',
    basis: 'inference',
    source: liudianSource,
    historyNote: '《唐六典》卷五有“六十而免”的番戍年限；本局把军士五十二岁后的解甲归乡或留营带新卒设为晚年节点，属游戏推演，对白与家庭细节为虚构。',
    stages: ['middle', 'elder'], roles: ['soldier'], priority: 48, weight: 10,
    requires: { ageMin: 52 }, maxPerLife: 1,
    title: '解甲归乡',
    text: '你的名字在军镇名册上已经挂了多年。新来的兵叫你老军士，队正也把巡防的差事减了一半。营外有人捎信来，说家里的屋还在，田或窑都等着人回去。你把旧甲擦了一遍，又翻开名册看了看。',
    options: [
      { id: 'retire', title: '解甲归乡，把余下的日子还给家里', days: 30, outcome: '你把旧甲交回军库，领了最后一笔粮钱，沿来路回去。村口的路没有变，走得却比当年慢。', effects: [effect('flag', { key: 'soldier-retired' }), effect('resource', { key: 'money', delta: 1 }), effect('health', { delta: 3 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'stay', title: '留在营里，带一带新来的兵', days: 20, outcome: '你没有解甲，只把巡防的班次换成了操演。新卒记不住旗号，你就一遍遍教，直到他们能在夜里认出自己一队的人。', effects: [effect('flag', { key: 'soldier-stayed-camp' }), effect('stat', { key: 'ties', delta: 1 }), effect('reputation', { delta: 2 })] },
    ],
  },
  {
    id: 'soldier-retired-home',
    basis: 'fiction',
    historyNote: '解甲归乡的老兵在村口被问起军镇旧事，为游戏虚构；唐代府兵、募兵还乡后的待遇与乡村生活需按《唐六典》卷五及户籍资料另核，本事件不写军镇操演或军粮支给。',
    stages: ['middle', 'elder'], roles: ['soldier'], priority: 20, weight: 4,
    cooldownDays: 180, maxPerLife: 2, requires: { flag: 'soldier-retired' },
    title: '村口有人问起军镇的事',
    text: '村口几个后生围过来，问你军镇在什么地方，城墙上冷不冷，操演是不是天天有。你坐在石碾边上，挑着能说的说了几句。有人问你怕不怕，你没有答，只把手里的旧绳结解了又系上。',
    options: [
      { id: 'tell', title: '挑几件旧事说给后生听', days: 2, outcome: '你说了守夜和换防，没有说城下那一段。后生们听得安静，散时还回头看你。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 })] },
      { id: 'silent', title: '只说都过去了，起身回家', days: 1, outcome: '你摆摆手，沿村路慢慢走回去。身后的后生没有再追着问。', effects: [effect('health', { delta: 1 })] },
      { id: 'teach-flag', title: '教他们认一认营里的旗号', days: 2, outcome: '你折了根树枝，在地上画出几种旗号。后生记住的不多，却知道营里认旗不认人。', effects: [effect('stat', { key: 'intellect', delta: 1 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'soldier-home-teaches' })] },
    ],
  },
]
