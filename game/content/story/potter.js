import { effect } from '../effect.js'

// 788—790 年出生的窑户开局同样只推进一季，保留幼年旱灾与病后观察。
const birthSkip = state => (state.clock.year >= 788 && state.clock.year <= 790 ? 90 : 5 * 360)

// 陶工短故事线：从泥到窑，再到交窑。
const potterySource = {
  title: '《唐六典》卷二三·甄官署',
  quote: '凡砖瓦之作，瓶缶之器，大小高下，各有程准。',
}
const hasApprentice = { any: [{ flag: 'potter-apprentice' }, { flag: 'apprentice' }] }

export const potterStory = [
  {
    id: 'story-potter-birth', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMax: 2 }, basis: 'fiction',
    historyNote: '窑户人家添丁为游戏虚构；唐代陶窑、窑户与匠籍需另核，本幕只做故事起点。',
    title: '你生在窑边',
    text: '你生在一间靠近窑棚的土屋里。父亲的手上总有泥，母亲说，窑火一亮，家里就有饭吃。你还看不清窑，只记得空气里有土和柴烟的味道。',
    options: [
      { id: 'remember', title: '记住窑火的味道', days: birthSkip, next: 'story-potter-child', outcome: '你记住了窑火的味道。后来很多事，都从这口窑开始。', effects: [effect('flag', { key: 'potter-story-born' })] },
    ],
  },
  {
    id: 'story-potter-child', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMin: 5, ageMax: 10 }, basis: 'fiction',
    historyNote: '孩童在窑棚看泥、看火为游戏虚构；唐代陶工家庭劳作与童工需另核。',
    title: '泥棚里的第一双手',
    text: '父亲把一团泥放在你面前，说先别急着做器，先摸清土的脾气。泥里有细砂，也有小石子；母亲在窑口添柴，火光照着她的脸。',
    options: [
      { id: 'clay', title: '跟着父亲认泥、拣石', days: 10, next: 'story-potter-teen', outcome: '你学会了看土的黏性，也记住了哪一坑土烧出来容易裂。', effects: [effect('stat', { key: 'craft', delta: 1 }), effect('flag', { key: 'potter-clay-eye' })] },
      { id: 'fire', title: '蹲在窑口看火色', days: 10, next: 'story-potter-teen', outcome: '你看不懂火候，却记住了父亲在哪一刻封窑。', effects: [effect('stat', { key: 'craft', delta: 1 }), effect('flag', { key: 'potter-fire-eye' })] },
    ],
  },
  {
    id: 'story-potter-teen', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMin: 12, ageMax: 18 }, basis: 'fiction',
    historyNote: '少年学拉坯、装窑为游戏虚构；唐代陶器器式见《唐六典》卷二三甄官署，具体民营窑场工序为推演。',
    title: '第一次独自看一窑',
    text: '父亲去县里送器，把窑棚交给你。泥已经醒好，坯要装窑，火候却没有人替你看着。你知道这一窑烧坏，家里这个月就白干。',
    options: [
      { id: 'wheel', title: '先做一窑碗盏，稳稳出手', days: 20, next: 'story-potter-adult', outcome: '你做得慢，碗口却齐。父亲回来看了，没有夸你，只把下一批泥指给你。', effects: [effect('stat', { key: 'craft', delta: 2 }), effect('resource', { key: 'money', delta: 2 }), effect('flag', { key: 'potter-steady' })] },
      { id: 'risk', title: '试做一批大缸，赌一个好价', days: 20, next: 'story-potter-adult', outcome: '大缸占窑，火候难匀。出窑时坏了两口，剩下的却卖出了好价。', effects: [effect('stat', { key: 'craft', delta: 1 }), effect('resource', { key: 'money', delta: 3 }), effect('flag', { key: 'potter-risk' })] },
      { id: 'ask', title: '去请老窑工来看火', requires: { minStat: { ties: 45 } }, days: 20, next: 'story-potter-adult', outcome: '老窑工替你守了半夜，教你看火色。你欠下一份人情。', effects: [effect('person', { id: 'neighbor', value: { trust: 60 } }), effect('flag', { key: 'potter-asked' })] },
    ],
  },
  {
    id: 'story-potter-adult', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMin: 22, ageMax: 40 }, basis: 'fiction',
    source: potterySource,
    historyNote: '《唐六典》甄官署所记是官署陶作。成年窑户接订单、修窑与带徒为游戏虚构；唐代窑场经营与行会需另核。',
    title: '独立掌窑的日子',
    text: '窑已经旧了，订单却比从前多。修窑要停火，接单要添人手，带徒要分走一部分活。你手里的钱只够先做一样。',
    options: [
      { id: 'repair', title: '先修窑，宁可少接一单', days: 45, next: 'story-potter-crisis', outcome: '窑壁补好，火稳了。少挣的一单，换来后面几窑的安稳。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('stat', { key: 'craft', delta: 1 }), effect('flag', { key: 'potter-kiln-fixed' })] },
      { id: 'orders', title: '先接单，窑等下一季再修', days: 45, next: 'story-potter-crisis', outcome: '订单接下来了，窑壁的裂缝却又长了一寸。', effects: [effect('resource', { key: 'money', delta: 4 }), effect('flag', { key: 'potter-orders-first' })] },
      { id: 'apprentice', title: '收一个学徒，把手艺分出去', days: 45, next: 'story-potter-crisis', outcome: '学徒笨手笨脚，却肯学。你第一次把火候讲给别人听。', effects: [effect('person', { id: 'apprentice', value: { name: '学徒', role: '学徒', trust: 55, known: true } }), effect('flag', { key: 'potter-apprentice' })] },
    ],
  },
  {
    id: 'story-potter-crisis', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMin: 34, ageMax: 44 }, basis: 'inference',
    source: potterySource,
    historyNote: '史实：《唐六典》卷二十三甄官署“凡砖瓦之作，瓶缶之器，大小高下，各有程准”；官差砖瓦与私窑接单的关系需另核。推断：窑壁裂缝、柴价与赶单为游戏推演；虚构：具体对白。',
    title: '窑壁裂了，柴也贵了',
    text: '入秋后窑壁裂了一道缝，烧到后半程火不匀，出了一窑废器。柴价又涨，客商催着交货，官差也来问砖瓦。修窑要停火，赶单要带病烧，接官差能换现钱却要看人脸色。你站在窑口，火光从裂缝里透出来，窑工都等着你开口。棚外堆着烧裂的废器，没有人先说话。',
    options: [
      { id: 'repair', days: 25, title: '停火修窑，宁可误一单', next: 'story-potter-grade', outcome: '你把窑火撤了，和窑工一起补壁、换砖。误了一单，后面的火却稳了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('health', { delta: -1 }), effect('stat', { key: 'craft', delta: 1 }), effect('flag', { key: 'potter-crack-repaired' })] },
      { id: 'push', days: 15, title: '带裂赶单，先把客商的货交了', next: 'story-potter-grade', outcome: '你连夜烧了一窑，成器交出去了，裂缝却又长了一寸。窑工的手上都添了烫痕。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('health', { delta: -2 }), effect('flag', { key: 'potter-crack-ignored' })] },
      { id: 'corvee', days: 20, title: '应下官差的砖瓦，换一份稳钱', next: 'story-potter-grade', outcome: '你把窑让出一半烧砖瓦，官差验过尺寸，给了钱。私客商的单子往后挪了挪。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'potter-corvee' })] },
    ],
  },
  {
    id: 'story-potter-grade', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMin: 42, ageMax: 49 }, basis: 'inference',
    source: { title: '《唐六典》卷二十·太府寺', quote: '以三贾均市。精为上贾，次为中贾，粗为下贾。凡与官交易及悬平赃物，并用中贾。' },
    historyNote: '史实：两京诸市署以三贾均市、官交易用中贾，见《唐六典》卷二十；州县私窑与客商如何按成色议价需另核。推断：压价、挑上贾成色与改烧粗器为游戏推演；虚构：对白与选择。',
    title: '一窑器，三等价',
    text: '县市把器物分上、中、下三贾，官市交易只按中贾。客商来收器，把你的一窑碗盏压成下贾，说口沿不齐；窑工这个月的工钱还等着。你可以按他的价出手，也可以挑出成色好的另找主顾，或索性改烧粗器走量。你蹲在窑棚口，把一只碗翻过来看底。',
    options: [
      { id: 'accept', days: 6, title: '按下贾出手，先保住窑工工钱', next: 'story-potter-old', outcome: '客商把碗盏一摞摞点过，钱数在棚口的木板上。窑工的工钱发下去了，你手里只剩几个铜钱。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('flag', { key: 'potter-sold-low-grade' })] },
      { id: 'sort', days: 10, title: '挑出上贾成色，另找主顾', requires: { minStat: { craft: 4 } }, next: 'story-potter-old', outcome: '你把口沿圆整、釉色匀的挑出来，重新码了一摞。另一位主顾看了半晌，按中贾收了去，价钱比客商高出一截。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('health', { delta: -1 }), effect('flag', { key: 'potter-sorted-grade' })] },
      { id: 'coarse', days: 8, title: '改烧粗器走量，不再争成色', next: 'story-potter-old', outcome: '你把细器停了，改烧粗碗粗瓮，一窑出得多，价也压得低。客商照收，窑火没有停，手艺却生了一层。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'craft', delta: -1 }), effect('flag', { key: 'potter-coarse-ware' })] },
    ],
  },
  {
    id: 'story-potter-old', story: true, line: 'potter', roles: ['potter'],
    requires: { ageMin: 50 }, basis: 'fiction',
    source: potterySource,
    historyNote: '《唐六典》甄官署所记是官署陶作。晚年交窑、出租与卖器为游戏虚构；唐代窑户传承与养老需另核。',
    title: '窑火该交给谁',
    text: '你的手已经不稳，拉坯时要靠臂力补。窑棚里有人愿意接，也有人只想要这口窑的旧客商。你站在窑口，火光照着几十年的裂纹。',
    options: [
      { id: 'hand', title: '把手艺和窑一起交给学徒', requires: hasApprentice, days: 10, next: null, outcome: '你把火候、泥性和老客商一处处指给学徒。窑火没有灭。', effects: [effect('flag', { key: 'potter-story-handed' }), effect('stat', { key: 'craft', delta: 1 })] },
      { id: 'lease-neighbor', title: '把窑租给同村肯干的后生，按季分一点柴米', requires: { not: hasApprentice }, days: 10, next: null, outcome: '你和后生约好，往后每季匀一点柴米。钥匙交到他手上，隔天窑棚便又升起了烟。', effects: [effect('flag', { key: 'potter-story-handed' }), effect('flag', { key: 'potter-leased-out' })] },
      { id: 'sell', title: '卖掉窑，换养老的钱', days: 10, next: null, outcome: '买主量了窑，付了钱。你最后看一眼窑口，转身走了。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('object', { id: 'kiln', value: { condition: 'sold' } }), effect('flag', { key: 'potter-story-sold' })] },
      { id: 'keep', title: '再烧最后一窑，自己留着', days: 10, next: null, outcome: '你烧了最后一窑，器物没有卖，摆在屋里。', effects: [effect('flag', { key: 'potter-story-kept' })] },
    ],
  },
]
