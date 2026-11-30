import { effect } from '../effect.js'

// 集市试点：地点优先，事件只是场景里的内容。
// 只有 world.location 匹配的带 location 事件才会出现；没带 location 的日常仍按原规则走。
export const marketEvents = [
  {
    id: 'common-go-market',
    basis: 'fiction',
    historyNote: '“去不去集市”为游戏虚构的日常选择；唐代集市周期与里坊限制需另核，本事件只做地点入口。',
    location: 'home', stages: ['youth', 'young', 'middle', 'elder'], priority: 30, weight: 4, cooldownDays: 10, maxPerLife: 30,
    requires: { ageMin: 8 },
    title: '去不去集市',
    text: '今天不是非去不可，但家里缺点现钱，集上也许有活、有行情，也有闲话。母亲问你要不要顺路带点东西回来。',
    options: [
      { id: 'go', title: '去集市走一趟', days: 1, outcome: '你出了村口，顺着人声往集市去。', effects: [effect('location', { value: 'market' })] },
      { id: 'stay', title: '留在家里做活', days: 1, outcome: '你留在家里，把手上那点活做完了。', effects: [effect('resource', { key: 'food', delta: 1 })] },
    ],
  },
  {
    id: 'market-rain',
    basis: 'fiction',
    historyNote: '雨天散集为游戏虚构的日常场景；本事件只做集市的兜底，不写唐代市制。',
    location: 'market', stages: ['youth', 'young', 'middle', 'elder'], priority: 45, weight: 6, cooldownDays: 5, maxPerLife: 20,
    title: '雨把集市打散了',
    text: '雨来得急，摊子收了一半。地上都是烂菜叶和泥水，剩下的人挤在檐下等雨停。',
    options: [
      { id: 'home', title: '不等了，先回家', days: 1, outcome: '你把衣领竖起来，踩着泥水往家走。', effects: [effect('location', { value: 'home' })] },
      { id: 'wait', title: '在檐下再等一会儿', days: 1, outcome: '雨没有停，檐下的人也没有散。你听了一耳朵闲话。', effects: [effect('stat', { key: 'ties', delta: 1 })] },
    ],
  },
  {
    id: 'market-county-gate',
    basis: 'fiction',
    historyNote: '县门候见、看告示为游戏虚构；唐代县衙与告示制度需另核，本事件只是县门地点的占位。',
    location: 'county-gate', priority: 90, weight: 5, maxPerLife: 20,
    title: '县门前',
    text: '县门半开，檐下坐着两个打盹的差役。墙上贴着旧告示，字被雨冲得发白。你要找的人或事，还没有着落。',
    options: [
      { id: 'market', title: '回集市去', days: 1, outcome: '你转身往集市走，街上的人又多了起来。', effects: [effect('location', { value: 'market' })] },
      { id: 'home', title: '回家去', days: 1, outcome: '你没有进县门，顺着原路回家。', effects: [effect('location', { value: 'home' })] },
    ],
  },
  {
    id: 'market-school-gate',
    basis: 'fiction',
    historyNote: '学堂门口的场景为游戏虚构；唐代私塾与官学制度需另核，本事件只做学堂地点的占位。',
    location: 'school', priority: 90, weight: 4, maxPerLife: 20,
    requires: { flag: 'path-study' },
    title: '学堂门前',
    text: '学堂的门半开着，里面有人念书。你在门口站了一会儿，没有进去打扰。',
    options: [
      { id: 'market', title: '回集市去', days: 1, outcome: '你离开学堂门口，回到街上。', effects: [effect('location', { value: 'market' })] },
      { id: 'home', title: '回家去', days: 1, outcome: '你转身回家，书声留在身后。', effects: [effect('location', { value: 'home' })] },
    ],
  },
]
