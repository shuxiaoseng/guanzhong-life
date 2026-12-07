import { effect } from '../../effect.js'

const skill = (id, delta = 1) => effect('skill', { id, delta })
const potterySource = {
  title: '《唐六典》卷二三·甄官署',
  quote: '甄官令掌供琢石、陶土之事……凡砖瓦之作，瓶缶之器，大小高下，各有程准。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷023',
}
const kilnSiteSource = {
  title: '《唐会要》卷八六·街巷',
  quote: '开元十九年六月敕：……城内不得穿掘为窑，烧造砖瓦。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷086',
}

const potterTexts = {
  'potter-wedge': [
    '泥堆在棚下，表面已经发硬。多练两日，泥性更顺；赶着做坯，能省出时间，也容易在窑里出裂。',
    '新挖回的泥湿气重，踩下去粘脚。翻晾两日再拉坯更稳，只是客商催得紧，手头也等着换钱。',
    '棚下的陈泥又该翻一遍。里面还夹着细砂，拣净了费工夫，不拣的话进窑后容易爆皮。',
  ],
  'potter-form': [
    '泥已经醒好。做碗盏来钱快，做缸瓮耐用，做砖瓦量大，只是装窑和烧火的法子不一样。',
    '轮盘擦干净了，坯板也码在墙边。这一窑是赶集日卖零碎碗盏，还是接大件缸瓮与砖瓦，要看手头柴钱。',
    '练好的泥堆在轮边，正好够满一窑。集上近来问粗碗的多，也有人家打听厚缸与新瓦。',
  ],
  'potter-firing': [
    '窑里的火候到了，柴还够，天色却不稳。是现在封窑，还是再等一阵？',
    '火眼透出亮白色，窑膛里发出轻响。柴棚里还剩两捆干柴，要看你是趁火稳封窑，还是再添一把把火逼透。',
    '守到下半夜，风向变了些，烟往棚口倒灌。窑温已经起来，封早了怕生，烧过了又怕流釉塌坯。',
  ],
  'potter-order': [
    '器物出了窑。有客商在等货，也有邻人想先挑两件。',
    '窑门拆开，余温还烫手。码出来的碗盏缸瓮摆满半院，来收货的客商和村里人都在棚外站着。',
    '这一窑火候还算匀，敲起来声清。客商的车停在路边，邻里也探头问能不能先留几只日用器。',
  ],
  'potter-clay': [
    '送泥的人说这批土性黏，烧出来不易裂；另一批便宜，里面掺了砂。你手头的钱只够先要一批。',
    '拉泥的车停在坡口。好土色沉、手捏不散，价钱硬；次土便宜一截，拉大件粗器倒也能凑合。',
    '雨后泥坑刚能下脚，泥贩拉来两车土。一车细润适合碗盏，一车粗砂多，全看你这一季打算烧什么。',
  ],
  'potter-kiln-repair': [
    '窑壁上的裂缝又宽了一点。修要花几日和一笔钱，不修则下一窑可能烧不匀。',
    '上一窑退火后，窑顶掉下一块焦泥。火路开始漏风，凑合着再烧一窑省事，却怕整窑火色偏了。',
    '窑膛内壁被火舔得发脆，东侧那道旧缝透出微光。趁着还没装坯，你盘算着是停窑大修还是先糊一层泥。',
  ],
  'potter-fuel': [
    '下一窑要烧透，柴却只够半窑。买干柴、用湿柴凑数，还是先停一停？',
    '柴棚空了大半，山里运柴的车价又涨了一点。干柴贵，湿柴烟大难起温，窑口还等着开火。',
    '入秋后柴价一天一变，院里码着的松柴不够烧满一窑。你要决定是咬牙买干柴，还是先停窑避过这一阵。',
  ],
}
const rotatePotter = (state, id) => {
  const list = potterTexts[id]
  return list[(state.eventState?.counts?.[id] ?? 1) % list.length]
}

// 卖掉、交出或封上窑口之后，陶工不再亲自练泥、制坯、接单、封窑。
// 这一组旗标同时供 common.js 的集市与雨天选项复用，避免各写一套漏掉一个。
export const kilnHandedOff = {
  any: [
    { flag: 'potter-story-sold' },
    { flag: 'potter-story-handed' },
    { flag: 'potter-story-kept' },
    { flag: 'potter-handover' },
    { flag: 'potter-last-firing' },
  ],
}

export const potterEvents = [
  {
    id: 'potter-youth-clay',
    basis: 'fiction',
    historyNote: '少年在窑边学练泥、拉坯、看火的家庭场景为虚构；唐代陶工作坊与器类背景见《唐六典》卷二三甄官署。',
    stages: ['youth'], roles: ['potter'], priority: 35, weight: 7, maxPerLife: 1,
    requires: { ageMin: 8, not: kilnHandedOff },
    title: '窑边的第一件活',
    text: '父亲在院里摊开一堆泥。你蹲在旁边看了一上午，他只让你先选一样跟着做。',
    options: [
      { id: 'wedge', title: '跟着踩泥、翻泥，把泥练匀', days: 10, outcome: '你踩得脚酸，泥里的小石子被一点点拣出来。父亲说，泥不匀，烧出来就会裂。', effects: [skill('kiln'), effect('stat', { key: 'craft', delta: 2 })] },
      { id: 'wheel', title: '坐在轮边，试着把坯拉高', days: 10, outcome: '第一只碗歪了，第二只底又太薄。你没有扔，把它们并排放在墙根。', effects: [skill('kiln'), effect('stat', { key: 'craft', delta: 2 }), effect('interest', { id: '捏泥塑形' })] },
      { id: 'fire', title: '守着窑口，看火色怎么变', days: 10, outcome: '你从早看到晚，记住了火从红到白的那一段。父亲说，火候比力气难学。', effects: [skill('kiln'), effect('stat', { key: 'intellect', delta: 1 }), effect('flag', { key: 'potter-fire-eye' })] },
    ],
  },
  {
    id: 'potter-wedge',
    basis: 'inference',
    source: potterySource,
    historyNote: '陶土需练匀、陈腐是制陶工序推演；官营甄官署的器式标准为史实，民营窑场的具体做法为游戏虚构。',
    stages: ['young', 'middle'], seasons: ['spring', 'summer'], roles: ['potter'], priority: 30,
    weight: 7, cooldownDays: 30, maxPerLife: 4,
    requires: { not: { any: [{ flag: 'clay-ready' }, kilnHandedOff] } },
    title: '泥要醒到什么时候',
    text: state => rotatePotter(state, 'potter-wedge'),
    options: [
      { id: 'fine', title: '多练两日，让泥吃透水', days: 15, outcome: '你把泥翻了几遍，盖上湿席。泥变得顺手，拉坯时不再老是断口。', effects: [effect('health', { delta: -1 }), skill('kiln'), effect('flag', { key: 'clay-ready' }), effect('flag', { key: 'fine-clay' })] },
      { id: 'quick', title: '赶着做坯，泥性差一点也先用', days: 10, outcome: '泥还没有完全醒开，你已经开始拉坯。坯子立住了，边口却有些毛。', effects: [effect('flag', { key: 'clay-ready' }), effect('flag', { key: 'rough-clay' })] },
      { id: 'buy', title: '去集上买一担练好的细泥', requires: { minResource: { money: 1 } }, days: 10, outcome: '你买回一担细泥，省下练泥的工夫，钱袋却轻了一些。', effects: [effect('resource', { key: 'money', delta: -1 }), skill('kiln'), effect('flag', { key: 'clay-ready' }), effect('flag', { key: 'fine-clay' })] },
    ],
  },
  {
    id: 'potter-form',
    basis: 'inference',
    source: potterySource,
    historyNote: '砖瓦、瓶缶各有器式见《唐六典》卷二三；本局把制坯、装窑排成一条工序，具体器形与产量为推演。',
    stages: ['young', 'middle'], seasons: ['spring', 'summer', 'autumn'], roles: ['potter'], priority: 32,
    weight: 8, cooldownDays: 30, maxPerLife: 4,
    requires: { flag: 'clay-ready', not: kilnHandedOff },
    title: '这一窑做什么器形',
    text: state => rotatePotter(state, 'potter-form'),
    options: [
      { id: 'bowls', title: '做一窑碗盏，赶下一个集日', days: 15, outcome: '你把碗一盏盏排进窑，口沿压得齐。这样的货在集上最好出手。', effects: [skill('kiln'), effect('stat', { key: 'craft', delta: 1 }), effect('flag', { key: 'greenware' }), effect('flag', { key: 'clay-ready', value: false }), effect('flag', { key: 'potter-fired', value: false }), effect('object', { id: 'kiln', value: { condition: 'loaded' } }), effect('schedule', { eventId: 'potter-firing', inDays: 4, reason: '装窑点火' })] },
      { id: 'jars', title: '做缸瓮，卖给收粮的人家', days: 15, outcome: '缸壁拍得厚实，窑里占地方，却能卖个稳当价钱。', effects: [skill('kiln'), effect('flag', { key: 'greenware' }), effect('flag', { key: 'clay-ready', value: false }), effect('flag', { key: 'potter-fired', value: false }), effect('flag', { key: 'jar-batch' }), effect('object', { id: 'kiln', value: { condition: 'loaded' } }), effect('schedule', { eventId: 'potter-firing', inDays: 4, reason: '装窑点火' })] },
      { id: 'tiles', title: '接一批砖瓦，先收定钱', days: 20, outcome: '砖瓦坯码满了半个院子。定钱先到手，工期也压在了肩上。', effects: [effect('health', { delta: -1 }), effect('resource', { key: 'money', delta: 2 }), skill('kiln'), effect('flag', { key: 'greenware' }), effect('flag', { key: 'tile-batch' }), effect('flag', { key: 'clay-ready', value: false }), effect('flag', { key: 'potter-fired', value: false }), effect('object', { id: 'kiln', value: { condition: 'loaded' } }), effect('schedule', { eventId: 'potter-firing', inDays: 3, reason: '砖瓦装窑' })] },
    ],
  },
  {
    id: 'potter-firing',
    basis: 'inference',
    source: potterySource,
    historyNote: '窑温与火候决定成败为制陶常识与工序推演；唐代陶窑的具体形制、燃料和成品率为游戏假设。',
    stages: ['young', 'middle'], roles: ['potter'],
    weight: 8, cooldownDays: 20, maxPerLife: 4, priority: 30,
    requires: { flag: 'greenware', not: kilnHandedOff },
    title: '窑火烧到一半',
    text: state => rotatePotter(state, 'potter-firing'),
    options: [
      { id: 'fire', title: '按原定火候封窑', days: 10, outcome: '你封了窑，器物在火里慢慢定下来。', effects: [effect('health', { delta: -1 }), effect('object', { id: 'kiln', value: { condition: 'firing' } }), effect('flag', { key: 'potter-fired' }), effect('flag', { key: 'kiln-batch-completed' }), effect('flag', { key: 'shoddy-order', value: false }), effect('flag', { key: 'greenware', value: false }), effect('schedule', { eventId: 'potter-order', inDays: 4, reason: '窑货出窑' })] },
      { id: 'wait', title: '再添一把柴，等火稳', days: 10, outcome: '火稳了，柴却多烧掉一捆。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('object', { id: 'kiln', value: { condition: 'firing' } }), effect('flag', { key: 'potter-fired' }), effect('flag', { key: 'kiln-batch-completed' }), effect('flag', { key: 'shoddy-order', value: false }), effect('flag', { key: 'greenware', value: false }), effect('schedule', { eventId: 'potter-order', inDays: 4, reason: '窑货出窑' })] },
      { id: 'repair', title: '先停火，修一修窑壁', requires: { minResource: { money: 2 } }, days: 12, outcome: '窑壁补好了，这一窑却没有烧成。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('object', { id: 'kiln', value: { condition: 'repaired' } })] },
    ],
  },
  {
    id: 'potter-order',
    basis: 'fiction',
    historyNote: '出窑、交货、邻里挑货为游戏虚构；唐代陶器在集市与客商间的流通背景见项目《唐代职业与出身名册》T21。',
    stages: ['young', 'middle'], roles: ['potter'], priority: 100, weight: 0, common: false, maxPerLife: 6,
    requires: { flag: 'potter-fired', not: kilnHandedOff },
    title: '窑货出窑',
    text: state => rotatePotter(state, 'potter-order'),
    options: [
      { id: 'check-base', title: '先逐个试放，把底不平的器物留下', requires: { interest: '捏泥塑形' }, days: 10, outcome: '你还记得小时候那只一碰就倒的小碗。这回少交了两件，客商接过去的每一件都放得稳。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'craft', delta: 2 }), effect('person', { id: 'merchant', value: { trust: 60 } }), effect('health', { delta: 1 }), effect('object', { id: 'kiln', value: { condition: 'fired' } })] },
      { id: 'sell', title: '先交付客商的订货', days: 10, outcome: '客商收下货，付了余款。', effects: [effect('resource', { key: 'money', delta: 4 }), effect('stat', { key: 'ties', delta: 1 }), effect('health', { delta: 1 }), effect('object', { id: 'kiln', value: { condition: 'fired' } })] },
      { id: 'sell-kiln', title: '用自己的窑交货，价钱谈得硬些', requires: { flag: 'own-kiln' }, days: 10, outcome: '窑是你自己的，交货的时辰由你定。客商看过货，按你开的价付了钱。', effects: [effect('resource', { key: 'money', delta: 5 }), effect('stat', { key: 'ties', delta: 1 }), effect('health', { delta: 1 }), effect('object', { id: 'kiln', value: { condition: 'fired' } })] },
      { id: 'keep', title: '留几件给邻人，余下的再卖', days: 10, outcome: '邻人挑走两件，客商少拿了一点，却答应下回再来。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 3 }), effect('health', { delta: 1 }), effect('object', { id: 'kiln', value: { condition: 'fired' } })] },
    ],
  },
  {
    id: 'potter-shoddy-order',
    basis: 'fiction',
    historyNote: '掺次土、赶工交货为游戏虚构；唐代陶器按器式交货的背景见《唐六典》卷二三甄官署。',
    stages: ['young', 'middle'], roles: ['potter'], priority: 25,
    weight: 6, cooldownDays: 12, maxPerLife: 8,
    requires: { object: { id: 'kiln', condition: 'firing' }, not: kilnHandedOff },
    title: '客商催着要货',
    text: '窑里的货还不够数。客商说今日就要装车，你手边有一堆次土和几件有裂纹的坯。',
    options: [
      { id: 'mix', title: '掺次土补足数目，先交这一车', days: 10, outcome: '客商把货装上车，没有细看。你多收了钱，也知道这事迟早会回来。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('reputation', { delta: -3 }), effect('person', { id: 'merchant', value: { trust: 30, facts: { cheated: true } } }), effect('trait', { id: 'passed-off-shoddy' }), effect('flag', { key: 'shoddy-order' }), effect('schedule', { eventId: 'potter-buyer-complaint', inDays: 5, reason: '客商验货' })] },
      { id: 'honest', title: '照实说少几件，重烧一窑', days: 12, outcome: '客商不太高兴，却答应等你重烧。你少赚了一笔，留下了能再来的主顾。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 2 }), effect('person', { id: 'merchant', value: { trust: 60 } })] },
      { id: 'delay', title: '请客商宽限一日，先把裂纹挑出来', days: 10, outcome: '客商看过裂纹，减了订货。你没有多挣，也没有把次货混进去。', effects: [effect('stat', { key: 'ties', delta: 1 }), effect('person', { id: 'merchant', value: { trust: 50 } })] },
    ],
  },
  {
    id: 'potter-buyer-complaint',
    basis: 'fiction',
    historyNote: '退货、赔补与重烧为游戏虚构；唐代市券与器物质量纠纷的制度背景见唐律杂律第422条及项目律法资料。',
    stages: ['young', 'middle'], roles: ['potter'], priority: 100, weight: 0, common: false,
    requires: { flag: 'shoddy-order', not: kilnHandedOff },
    title: '客商把货退回来了',
    text: '客商把一车器物退到窑前，说有几件一装水就裂。周围已经有人在看。',
    options: [
      { id: 'refund', title: '照价退钱，把次货收回', days: 10, outcome: '你退了钱，把次货砸碎垫在窑脚。客商说以后还会来。', effects: [effect('resource', { key: 'money', delta: -3 }), effect('reputation', { delta: 2 }), effect('person', { id: 'merchant', value: { trust: 50 } })] },
      { id: 'replace', title: '不收钱，另烧一窑补上', days: 15, outcome: '你搭上几日工，客商收下新货，没有再提退货的事。', effects: [effect('health', { delta: -3 }), effect('resource', { key: 'money', delta: -1 }), effect('person', { id: 'merchant', value: { trust: 55 } })] },
      { id: 'deny', title: '说客商自己磕坏了，不认', days: 10, outcome: '客商没有证据，把货拉走。围观的人散了，你的名字在集上传了一阵。', effects: [effect('reputation', { delta: -4 }), effect('person', { id: 'merchant', value: { trust: 10 } })] },
    ],
  },
  {
    id: 'potter-clay',
    basis: 'inference',
    source: potterySource,
    historyNote: '陶土有黏性差异、需拣选练匀为工序推演；唐代陶土与器类背景见《唐六典》卷二三甄官署。',
    stages: ['young', 'middle'], seasons: ['spring', 'summer'], roles: ['potter'],
    weight: 6, cooldownDays: 25, maxPerLife: 4, priority: 25,
    requires: { not: kilnHandedOff },
    title: '新泥到了窑前',
    text: state => rotatePotter(state, 'potter-clay'),
    options: [
      { id: 'good', title: '要黏性好的一批，慢慢练泥', requires: { minResource: { money: 1 } }, days: 10, outcome: '泥在院里醒了两日，拉坯时顺手许多。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('object', { id: 'kiln', value: { condition: 'new' } }), effect('flag', { key: 'good-clay' })] },
      { id: 'cheap', title: '要便宜的一批，先把窑装满', days: 10, outcome: '泥里掺着砂，坯干得慢。你先把这一窑凑满。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('flag', { key: 'sandy-clay' })] },
      { id: 'split', title: '两批各要一半，好泥做细器', days: 10, outcome: '你把好泥留给细器，粗泥做寻常缸瓮。', effects: [effect('stat', { key: 'craft', delta: 2 }), effect('flag', { key: 'split-clay' })] },
    ],
  },
  {
    id: 'potter-kiln-repair',
    basis: 'inference',
    source: potterySource,
    historyNote: '窑壁裂缝需停窑修补为工序推演；唐代砖瓦、瓶缶的器式标准见《唐六典》卷二三。',
    stages: ['young', 'middle'], seasons: ['summer', 'autumn'], roles: ['potter'],
    weight: 5, cooldownDays: 30, maxPerLife: 8, priority: 25,
    requires: { not: kilnHandedOff },
    title: '窑壁裂了一道缝',
    text: state => rotatePotter(state, 'potter-kiln-repair'),
    options: [
      { id: 'repair', title: '停窑修壁，先把火路补好', requires: { minResource: { money: 2 } }, days: 10, outcome: '你和泥补壁，火路重新顺过。下一窑的火稳了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('object', { id: 'kiln', value: { condition: 'repaired' } }), effect('flag', { key: 'kiln-repaired' })] },
      { id: 'patch', title: '先用泥抹一层，凑合再烧一窑', days: 10, outcome: '你抹上一层泥，裂缝暂时看不出来。火一旺，泥皮又掉了。', effects: [effect('health', { delta: -1 }), effect('flag', { key: 'kiln-patched' })] },
      { id: 'delay', title: '这一窑先不烧，等手头宽裕', days: 10, outcome: '你把窑门封上，先去接别的活。', effects: [effect('resource', { key: 'money', delta: 1 })] },
    ],
  },
  {
    id: 'potter-fuel',
    basis: 'inference',
    source: potterySource,
    historyNote: '烧窑需柴、湿柴影响火候为工序推演；唐代陶窑燃料与器式标准见《唐六典》卷二三。',
    stages: ['young', 'middle'], seasons: ['autumn', 'winter'], roles: ['potter'],
    weight: 5, cooldownDays: 25, maxPerLife: 4, priority: 25,
    requires: { not: kilnHandedOff },
    title: '窑里的柴不够了',
    text: state => rotatePotter(state, 'potter-fuel'),
    options: [
      { id: 'buy', title: '买一批干柴', requires: { minResource: { money: 2 } }, days: 10, outcome: '干柴码进窑棚，火能稳住了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'dry-fuel' })] },
      { id: 'wet', title: '用湿柴凑一窑，先把货交了', days: 10, outcome: '湿柴冒了半日烟，火候不稳。货勉强出了窑。', effects: [effect('flag', { key: 'wet-fuel' })] },
      { id: 'stop', title: '先停窑，等柴价落一落', days: 10, outcome: '你把窑门封上，先去接别的活。', effects: [effect('resource', { key: 'money', delta: 1 })] },
    ],
  },
  {
    id: 'potter-apprentice',
    basis: 'fiction',
    historyNote: '收徒、传艺的家庭作坊场景为游戏虚构；唐代工匠师徒与家传技艺背景见项目《唐代职业与出身名册》T21 与 T24。',
    stages: ['middle'], roles: ['potter'],
    weight: 4, cooldownDays: 60, maxPerLife: 2, priority: 25,
    requires: { not: kilnHandedOff },
    title: '有个后生想学烧窑',
    text: '邻家后生天天蹲在窑边看。你说可以教，但教出来的手艺，往后也会在集上接活。',
    options: [
      { id: 'teach', title: '收下他，从练泥开始教', days: 15, outcome: '后生从练泥做起，你多了一个帮手，也把火候的门道讲了一遍。', effects: [skill('kiln'), effect('stat', { key: 'craft', delta: 2 }), effect('stat', { key: 'ties', delta: 3 }), effect('person', { id: 'apprentice', value: { name: '学徒', role: '陶工学徒', trust: 55, known: true } }), effect('flag', { key: 'apprentice' })] },
      { id: 'refuse', title: '不教，怕他日后抢生意', days: 10, outcome: '后生没有再蹲在窑边。你保住了手艺，也少了一个帮手。', effects: [skill('kiln'), effect('stat', { key: 'ties', delta: -1 })] },
    ],
  },
  {
    id: 'potter-kiln-build',
    basis: 'inference',
    source: kilnSiteSource,
    historyNote: '京洛两都城内禁掘窑烧砖瓦见《唐会要》卷八六开元十九年敕；本局把选址、建窑成本与窑主身份当作推演，事件只放在关中。',
    stages: ['middle'], places: ['关中'], roles: ['potter'], priority: 38, weight: 4, maxPerLife: 1,
    requires: { ageMax: 55, minResource: { money: 3 }, not: kilnHandedOff },
    title: '窑老了，是修还是另起一座',
    text: '旧窑的火路越来越不顺。城里不准穿地起窑，若要另建，只能去城外坡地；留下来修修补补也能再烧几年。',
    options: [
      { id: 'build', title: '在城外坡地另起一座新窑', requires: { minResource: { money: 4 } }, days: 20, outcome: '你在坡地上起了新窑，窑口朝风，火路比旧窑顺。钱花得心疼，往后的日子却长。', effects: [effect('resource', { key: 'money', delta: -4 }), skill('kiln'), effect('object', { id: 'kiln', value: { condition: 'new' } }), effect('flag', { key: 'own-kiln' }), effect('reputation', { delta: 1 })] },
      { id: 'move', title: '搬到城外旧窑场，借别人的窑烧', requires: { minResource: { money: 2 } }, days: 15, outcome: '你租下城外一座旧窑，收拾了火路。窑不是自己的，至少不必再和城里的禁令相争。', effects: [effect('resource', { key: 'money', delta: -2 }), skill('kiln'), effect('object', { id: 'kiln', value: { condition: 'repaired' } }), effect('flag', { key: 'kiln-outside' })] },
      { id: 'repair', title: '先修旧窑，等攒够钱再说', requires: { minResource: { money: 2 } }, days: 12, outcome: '你补了窑壁和火眼，旧窑还能再撑几窑。', effects: [effect('resource', { key: 'money', delta: -2 }), skill('kiln'), effect('object', { id: 'kiln', value: { condition: 'repaired' } }), effect('flag', { key: 'improved-kiln' })] },
    ],
  },
  {
    id: 'potter-regular-buyer',
    basis: 'fiction',
    historyNote: '窑场与客商长期订货为游戏虚构；唐代陶器流通与器式标准背景见《唐六典》卷二三及项目职业名册 T21。',
    stages: ['young', 'middle'], roles: ['potter'], priority: 28, weight: 5,
    cooldownDays: 60, maxPerLife: 4,
    requires: { flag: 'potter-fired', not: kilnHandedOff },
    title: '客商想定下下一窑',
    text: '常来的客商说，若这一窑能按期交货，往后可以长期要你的碗盏。他也在意价钱。',
    options: [
      { id: 'contract', title: '让一点价，换一份长期的订货', days: 15, outcome: '你把价钱压下来，客商当场定下下一窑。往后的货有了去处，赚头却薄。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('flag', { key: 'regular-buyer' }), effect('stat', { key: 'ties', delta: 2 }), effect('schedule', { eventId: 'potter-order', inDays: 30, reason: '客商回头取货' })] },
      { id: 'premium', title: '咬住价钱，先把这一窑卖高', days: 10, outcome: '客商皱着眉付了钱。这一窑多赚了一些，下一回他未必还来。', effects: [effect('resource', { key: 'money', delta: 4 }), effect('reputation', { delta: -2 }), effect('flag', { key: 'gouged-buyer' })] },
      { id: 'decline', title: '不接长单，仍按集市零卖', days: 10, outcome: '客商没有勉强。你仍旧把货挑去集上，一件件卖。', effects: [effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },
  {
    id: 'potter-elder-legacy',
    basis: 'fiction',
    historyNote: '老窑工传火候、交窑给后辈为游戏虚构；唐代工匠家传与师徒背景见项目《唐代职业与出身名册》T21 与 T24。',
    stages: ['elder'], roles: ['potter'], priority: 55, weight: 6, maxPerLife: 1,
    requires: { ageMin: 60, not: { any: [{ flag: 'potter-story-handed' }, { flag: 'potter-story-sold' }, { flag: 'potter-story-kept' }, { flag: 'potter-handover' }, { flag: 'potter-last-firing' }] } },
    title: '最后一窑怎么烧',
    text: '手已经稳不住轮了，窑边的后生却还没真正掌过火。你可以把火候教给他，也可以把窑交代出去。',
    options: [
      { id: 'teach', title: '把看火的门道教给学徒', requires: { flag: 'apprentice' }, days: 20, outcome: '你让学徒守在窑口，自己坐在旁边听火声。他问一句，你答一句，不再替他动手。', effects: [skill('kiln'), effect('flag', { key: 'potter-master' }), effect('reputation', { delta: 3 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'handover', title: '把窑和旧客商交给后辈', requires: { flag: 'child' }, days: 15, outcome: '孩子接过窑门的钥匙和一本记客商的旧账。你把哪几家要按期、哪几家爱压价，都指给他看。', effects: [effect('flag', { key: 'potter-handover' }), effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'last-firing', title: '再烧一窑，把火看到底', days: 20, outcome: '你最后一次守在窑口，看火从红转白。器物出窑时，你把最稳的那只碗留在了自己手边。', effects: [effect('health', { delta: -2 }), effect('resource', { key: 'money', delta: 3 }), effect('flag', { key: 'potter-last-firing' }), skill('kiln')] },
    ],
  },
  {
    id: 'potter-retired-visit',
    basis: 'fiction',
    source: potterySource,
    historyNote: '《唐六典》甄官署条是陶作工艺的制度背景。交出或封上窑口后，老窑工到棚外听火声、指点后生、与旧客商叙旧，为游戏虚构；唐代工匠晚年传艺与养老的实际情形需另核，本事件不写重新接单或封窑。',
    stages: ['middle', 'elder'], roles: ['potter'], priority: 20, weight: 4,
    cooldownDays: 240, maxPerLife: 2, requires: kilnHandedOff,
    title: state => state.world.flags['potter-story-sold'] ? '路过卖掉的那口旧窑' : '去窑棚边看一眼火色',
    text: state => state.world.flags['potter-story-sold']
      ? '你从卖掉的旧窑前经过，恰逢新主人在棚里添柴。窑门透出一道红光，地上堆着他备下的木柴。你在路边站了片刻，看了一眼火色，才提起篮子继续走。'
      : '你走到旧窑旁，想再听听当年守惯了的火声。若窑里有人开火，你便在棚外看一眼，遇到旧相识也停下说几句话。',
    options: [
      { id: 'listen-fire', title: '站在棚外看一眼火色', days: 3, outcome: state => state.world.flags['potter-story-sold'] ? '新主人守着窑门拨柴。你顺着那道红光看了一眼，提着篮子走了。' : '你在棚外站了一会儿，想起从前一蹲就是半夜的光景。', effects: [effect('health', { delta: 1 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'advise', title: '隔门指点后生看火色', requires: { notFlag: 'potter-story-sold' }, days: 4, outcome: '后生问一句，你答一句。说到关键处，你让他自己看，不再替他动手。', effects: [skill('kiln'), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'old-buyer', title: '陪老主顾在棚外叙几句旧', requires: { notFlag: 'potter-story-sold' }, days: 3, outcome: '老主顾说还是认这口窑的器。你笑了笑，让他往后直接找棚里的后生。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('resource', { key: 'money', delta: 1 })] },
    ],
  },
]
