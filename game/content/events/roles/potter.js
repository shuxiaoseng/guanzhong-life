import { effect } from '../../effect.js'

export const potterEvents = [
{
    id: 'potter-firing',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], roles: ['potter'],
    weight: 8, cooldownDays: 8, maxPerLife: 4, priority: 30,
    title: '窑火烧到一半', text: '窑里的火候到了，柴还够，天色却不稳。是现在封窑，还是再等一阵？',
    options: [
      { id: 'fire', title: '按原定火候封窑', days: 1, outcome: '你封了窑，器物在火里慢慢定下来。', effects: [effect('health', { delta: -2 }), effect('object', { id: 'kiln', value: { condition: 'firing' } }), effect('flag', { key: 'potter-fired' }), effect('schedule', { eventId: 'potter-order', inDays: 4, reason: '窑货出窑' })] },
      { id: 'wait', title: '再添一把柴，等火稳', days: 1, outcome: '火稳了，柴却多烧掉一捆。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('object', { id: 'kiln', value: { condition: 'firing' } }), effect('flag', { key: 'potter-fired' }), effect('schedule', { eventId: 'potter-order', inDays: 4, reason: '窑货出窑' })] },
      { id: 'repair', title: '先停火，修一修窑壁', requires: { minResource: { money: 2 } }, days: 2, outcome: '窑壁补好了，这一窑却没有烧成。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('object', { id: 'kiln', value: { condition: 'repaired' } })] },
    ],
  },
{
    id: 'potter-order',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], roles: ['potter'], priority: 100, weight: 0, common: false, requires: { flag: 'potter-fired' },
    title: '窑货出窑', text: '器物出了窑。有客商在等货，也有邻人想先挑两件。',
    options: [
      { id: 'check-base', title: '先逐个试放，把底不平的器物留下', requires: { interest: '捏泥塑形' }, days: 2,
        outcome: '你还记得小时候那只一碰就倒的小碗。这回少交了两件，客商接过去的每一件都放得稳。',
        effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'craft', delta: 2 }), effect('person', { id: 'merchant', value: { trust: 60 } })] },
      { id: 'sell', title: '先交付客商的订货', days: 1, outcome: '客商收下货，付了余款。', effects: [effect('resource', { key: 'money', delta: 4 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'keep', title: '留几件给邻人，余下的再卖', days: 1, outcome: '邻人挑走两件，客商少拿了一点，却答应下回再来。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 3 })] },
    ],
  },
{
    id: 'potter-shoddy-order',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], roles: ['potter'], priority: 25,
    weight: 6, cooldownDays: 12, maxPerLife: 3,
    requires: { object: { id: 'kiln', condition: 'firing' } },
    title: '客商催着要货', text: '窑里的货还不够数。客商说今日就要装车，你手边有一堆次土和几件有裂纹的坯。',
    options: [
      { id: 'mix', title: '掺次土补足数目，先交这一车', days: 1, outcome: '客商把货装上车，没有细看。你多收了钱，也知道这事迟早会回来。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('reputation', { delta: -3 }), effect('person', { id: 'merchant', value: { trust: 30, facts: { cheated: true } } }), effect('trait', { id: 'passed-off-shoddy' }), effect('flag', { key: 'shoddy-order' }), effect('schedule', { eventId: 'potter-buyer-complaint', inDays: 5, reason: '客商验货' })] },
      { id: 'honest', title: '照实说少几件，重烧一窑', days: 2, outcome: '客商不太高兴，却答应等你重烧。你少赚了一笔，留下了能再来的主顾。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 2 }), effect('person', { id: 'merchant', value: { trust: 60 } })] },
      { id: 'delay', title: '请客商宽限一日，先把裂纹挑出来', days: 1, outcome: '客商看过裂纹，减了订货。你没有多挣，也没有把次货混进去。', effects: [effect('stat', { key: 'ties', delta: 1 }), effect('person', { id: 'merchant', value: { trust: 50 } })] },
    ],
  },
{
    id: 'potter-buyer-complaint',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], roles: ['potter'], priority: 100, weight: 0, common: false,
    requires: { flag: 'shoddy-order' },
    title: '客商把货退回来了', text: '客商把一车器物退到窑前，说有几件一装水就裂。周围已经有人在看。',
    options: [
      { id: 'refund', title: '照价退钱，把次货收回', days: 2, outcome: '你退了钱，把次货砸碎垫在窑脚。客商说以后还会来。', effects: [effect('resource', { key: 'money', delta: -3 }), effect('reputation', { delta: 2 }), effect('person', { id: 'merchant', value: { trust: 50 } })] },
      { id: 'replace', title: '不收钱，另烧一窑补上', days: 3, outcome: '你搭上几日工，客商收下新货，没有再提退货的事。', effects: [effect('health', { delta: -3 }), effect('resource', { key: 'money', delta: -1 }), effect('person', { id: 'merchant', value: { trust: 55 } })] },
      { id: 'deny', title: '说客商自己磕坏了，不认', days: 1, outcome: '客商没有证据，把货拉走。围观的人散了，你的名字在集上传了一阵。', effects: [effect('reputation', { delta: -4 }), effect('person', { id: 'merchant', value: { trust: 10 } })] },
    ],
  },
  {
    id: 'potter-clay',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['spring', 'summer'], roles: ['potter'],
    weight: 6, cooldownDays: 14, maxPerLife: 3, priority: 25,
    title: '新泥到了窑前', text: '送泥的人说这批土性黏，烧出来不易裂；另一批便宜，里面掺了砂。你手头的钱只够先要一批。',
    options: [
      { id: 'good', title: '要黏性好的一批，慢慢练泥', requires: { minResource: { money: 1 } }, days: 2, outcome: '泥在院里醒了两日，拉坯时顺手许多。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('object', { id: 'kiln', value: { condition: 'new' } }), effect('flag', { key: 'good-clay' })] },
      { id: 'cheap', title: '要便宜的一批，先把窑装满', days: 1, outcome: '泥里掺着砂，坯干得慢。你先把这一窑凑满。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('flag', { key: 'sandy-clay' }), effect('schedule', { eventId: 'potter-shoddy-order', inDays: 3, reason: '泥性不稳' })] },
      { id: 'split', title: '两批各要一半，好泥做细器', days: 1, outcome: '你把好泥留给细器，粗泥做寻常缸瓮。', effects: [effect('stat', { key: 'craft', delta: 2 }), effect('flag', { key: 'split-clay' })] },
    ],
  },
  {
    id: 'potter-kiln-repair',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['summer', 'autumn'], roles: ['potter'],
    weight: 5, cooldownDays: 20, maxPerLife: 3, priority: 25,
    title: '窑壁裂了一道缝', text: '窑壁上的裂缝又宽了一点。修要花几日和一笔钱，不修则下一窑可能烧不匀。',
    options: [
      { id: 'repair', title: '停窑修壁，先把火路补好', requires: { minResource: { money: 2 } }, days: 2, outcome: '你和泥补壁，火路重新顺过。下一窑的火稳了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('object', { id: 'kiln', value: { condition: 'repaired' } }), effect('flag', { key: 'kiln-repaired' })] },
      { id: 'patch', title: '先用泥抹一层，凑合再烧一窑', days: 1, outcome: '你抹上一层泥，裂缝暂时看不出来。火一旺，泥皮又掉了。', effects: [effect('health', { delta: -1 }), effect('flag', { key: 'kiln-patched' })] },
      { id: 'delay', title: '这一窑先不烧，等手头宽裕', days: 1, outcome: '你把窑门封上，先去接别的活。', effects: [effect('resource', { key: 'money', delta: 1 })] },
    ],
  },

  {
    id: 'potter-fuel',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['autumn', 'winter'], roles: ['potter'],
    weight: 5, cooldownDays: 16, maxPerLife: 4, priority: 25,
    title: '窑里的柴不够了', text: '下一窑要烧透，柴却只够半窑。买干柴、用湿柴凑数，还是先停一停？',
    options: [
      { id: 'buy', title: '买一批干柴', requires: { minResource: { money: 2 } }, days: 1, outcome: '干柴码进窑棚，火能稳住了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'dry-fuel' })] },
      { id: 'wet', title: '用湿柴凑一窑，先把货交了', days: 1, outcome: '湿柴冒了半日烟，火候不稳。货勉强出了窑。', effects: [effect('flag', { key: 'wet-fuel' }), effect('schedule', { eventId: 'potter-buyer-complaint', inDays: 4, reason: '火候不稳' })] },
      { id: 'stop', title: '先停窑，等柴价落一落', days: 1, outcome: '你把窑门封上，先去接别的活。', effects: [effect('resource', { key: 'money', delta: 1 })] },
    ],
  },
  {
    id: 'potter-apprentice',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['middle'], roles: ['potter'],
    weight: 4, cooldownDays: 60, maxPerLife: 2, priority: 25,
    title: '有个后生想学烧窑', text: '邻家后生天天蹲在窑边看。你说可以教，但教出来的手艺，往后也会在集上接活。',
    options: [
      { id: 'teach', title: '收下他，从练泥开始教', days: 3, outcome: '后生从练泥做起，你多了一个帮手，也把火候的门道讲了一遍。', effects: [effect('stat', { key: 'craft', delta: 2 }), effect('stat', { key: 'ties', delta: 3 }), effect('person', { id: 'apprentice', value: { name: '学徒', role: '陶工学徒', trust: 55, known: true } }), effect('flag', { key: 'apprentice' })] },
      { id: 'refuse', title: '不教，怕他日后抢生意', days: 1, outcome: '后生没有再蹲在窑边。你保住了手艺，也少了一个帮手。', effects: [effect('stat', { key: 'craft', delta: 1 }), effect('stat', { key: 'ties', delta: -1 })] },
    ],
  },

]
