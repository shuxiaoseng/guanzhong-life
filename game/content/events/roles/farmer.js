import { effect } from '../../effect.js'

export const farmerEvents = [
{
    id: 'farmer-irrigation',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['summer'], roles: ['farmer'],
    weight: 8, cooldownDays: 10, maxPerLife: 3, priority: 30,
    title: '渠水不够分', text: '田里等水，上游的人家也等着。有人提议按旧例轮水，也有人想先顾自家。',
    options: [
      { id: 'survey', title: '先沿渠看水，找出渗漏的一段', requires: { interest: '观察水路' }, days: 2,
        outcome: '你想起小时候看水绕石头的样子，找到了漏水处。几家人一起补实了土，再照旧轮水。',
        effects: [effect('object', { id: 'field', value: { condition: 'watered' } }), effect('flag', { key: 'field-watered' }), effect('schedule', { eventId: 'farmer-harvest', inDays: 5 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'open', title: '按旧例开渠轮水', days: 1, outcome: '水按旧例放下来，田里有了水，你也得罪了想抢先的人。', effects: [effect('health', { delta: -2 }), effect('object', { id: 'field', value: { condition: 'watered' } }), effect('flag', { key: 'field-watered' }), effect('schedule', { eventId: 'farmer-harvest', inDays: 5, reason: '田里收成' })] },
      { id: 'borrow', title: '先向上游人家说情', days: 1, outcome: '你说了半天好话，换来的水不多，却欠下一份人情。', effects: [effect('obligation', { kind: 'favor', creditor: 'upstream', amount: 1, note: '轮水人情' }), effect('object', { id: 'field', value: { condition: 'watered' } })] },
      { id: 'wait', title: '等下一轮水', days: 2, outcome: '水到得晚，田里干了一阵。', effects: [effect('health', { delta: -1 })] },
    ],
  },
{
    id: 'farmer-harvest',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], roles: ['farmer'], priority: 100, weight: 0, common: false, requires: { flag: 'field-watered' },
    title: '田里的粟熟了', text: '田里终于有了收成。是留作口粮，还是挑去集上换钱？',
    options: [
      { id: 'store', title: '先留足家里的口粮', days: 1, outcome: '粮进了屋，家里这个冬天安稳些。', effects: [effect('resource', { key: 'food', delta: 3 })] },
      { id: 'sell', title: '挑一部分去集上卖', days: 1, outcome: '你换回现钱，也留了一点种。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('resource', { key: 'food', delta: 1 })] },
    ],
  },
  {
    id: 'farmer-seed-select',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['spring'], roles: ['farmer'],
    weight: 6, cooldownDays: 12, maxPerLife: 3, priority: 25,
    title: '春播前，种粮要分等', text: '仓里的种粮有的饱满，有的被虫蛀过。集上有人拿便宜种来换，也有人说好种才保得住秋收。',
    options: [
      { id: 'good', title: '先留饱满的做种，少卖一点', requires: { minResource: { money: 1 } }, days: 1, outcome: '你留下好种，又从集上补了一点。秋收的底子稳了些。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('resource', { key: 'seed', delta: 1 }), effect('flag', { key: 'good-seed' })] },
      { id: 'cheap', title: '换便宜种，省下眼前现钱', days: 1, outcome: '你换回一袋便宜种，袋底混着瘪粒。眼前省了钱，秋天还看不出来。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('flag', { key: 'cheap-seed' })] },
      { id: 'share', title: '和邻家换一部分，两家都留好种', days: 1, outcome: '两家各出一部分好种，彼此记下这份来往。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'shared-seed' })] },
    ],
  },
  {
    id: 'farmer-land-tax',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['autumn'], roles: ['farmer'],
    weight: 6, cooldownDays: 20, maxPerLife: 4, priority: 25,
    title: '县里来催秋税', text: '里正拿着簿子来催秋税。今年收成一般，先交、拖一拖，还是把灾情报上去，都要有个说法。',
    options: [
      { id: 'pay', title: '先照数交上，免得再被催', requires: { minResource: { money: 2 } }, days: 1, outcome: '税交清了，里正在簿上划去你的名字。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 1 })] },
      { id: 'report', title: '把歉收的田亩报上去', days: 2, outcome: '里正来看过田，答应把灾情一并报县。税限暂时缓了几日。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'tax-reported' })] },
      { id: 'evade', title: '把新粮藏起一部分，只交旧数', days: 1, outcome: '里正没有细查。你少交了一点，心里却记着这事。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('reputation', { delta: -2 }), effect('flag', { key: 'tax-evaded' })] },
    ],
  },

  {
    id: 'farmer-ox-loan',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['spring'], roles: ['farmer'],
    weight: 5, cooldownDays: 20, maxPerLife: 3, priority: 25,
    title: '春耕缺一头牛', text: '田里的土还硬，家里的旧犁翻不动。邻家有牛，集市上也有人出租，只是都要欠一份人情或一笔钱。',
    options: [
      { id: 'borrow', title: '向邻家借牛，说好农忙后还工', days: 2, outcome: '邻家把牛借给你，你记下要还的几个工。', effects: [effect('obligation', { id: 'ox-loan', kind: 'ox-loan', creditor: 'neighbor', amount: 1, note: '农忙后还工', dueDay: 20 }), effect('object', { id: 'field', value: { condition: 'ploughed' } }), effect('flag', { key: 'ox-borrowed' }), effect('schedule', { eventId: 'farmer-ox-return', inDays: 20, reason: '还牛工' })] },
      { id: 'hire', title: '花钱雇牛和犁', requires: { minResource: { money: 2 } }, days: 1, outcome: '你付了钱，牛把田翻完，第二天就牵走了。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('object', { id: 'field', value: { condition: 'ploughed' } })] },
      { id: 'hand', title: '自己用旧犁慢慢翻', days: 3, outcome: '你翻得慢，手上磨出了泡，田还是翻完了。', effects: [effect('health', { delta: -3 }), effect('object', { id: 'field', value: { condition: 'ploughed' } })] },
    ],
  },
  {
    id: 'farmer-ox-return',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], roles: ['farmer'], priority: 100, weight: 0, common: false,
    requires: { obligation: { kind: 'ox-loan', status: 'open' } },
    title: '借牛的人情该还了', text: '邻家来问农忙后那几个工。你手头的活也紧，是先把工还上，还是再拖一拖？',
    options: [
      { id: 'work', title: '按约去还几个工', days: 2, outcome: '你把工还清，邻家把牛的事记作两清。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('obligation', { id: 'ox-loan', kind: 'ox-loan', status: 'settled', creditor: 'neighbor', amount: 0, note: '还工已清' }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'delay', title: '先忙自家，托人说缓几日', days: 1, outcome: '邻家答应再等几日，你把还工的日期往后挪。', effects: [effect('stat', { key: 'ties', delta: -1 })] },
    ],
  },

  {
    id: 'farmer-storage',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['autumn'], roles: ['farmer'],
    weight: 5, cooldownDays: 20, maxPerLife: 4, priority: 25,
    title: '收下来的粮怎么放', text: '新粮进了屋。是留足口粮和来年的种，还是趁集上价好先卖一部分？',
    options: [
      { id: 'store', title: '留足口粮和种粮，先不出手', days: 1, outcome: '粮进了瓮，家里这个冬天不慌。', effects: [effect('resource', { key: 'food', delta: 2 }), effect('resource', { key: 'seed', delta: 1 })] },
      { id: 'sell', title: '趁价好卖一部分，换现钱', days: 1, outcome: '你挑了几袋去集上，换回现钱，也留下够吃的。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('resource', { key: 'food', delta: 1 })] },
      { id: 'lend', title: '借给缺粮的邻人，秋后收还', requires: { minResource: { food: 2 } }, days: 1, outcome: '邻人借走一袋，说好来年还。', effects: [effect('resource', { key: 'food', delta: -1 }), effect('person', { id: 'neighbor', value: { trust: 55, known: true } }), effect('flag', { key: 'lent-harvest' })] },
    ],
  },
  {
    id: 'farmer-rent',
    basis: 'fiction',
    historyNote: '职业生活场景为游戏虚构；制度、年代和身份背景见公共事件与律法资料。', stages: ['young', 'middle'], seasons: ['autumn'], roles: ['farmer'],
    weight: 4, cooldownDays: 30, maxPerLife: 3, priority: 25,
    title: '田租与家里的余粮', text: '田主来收租，家里还要留下过冬的粮。先交租、先留口粮，还是同田主商量缓一缓？',
    options: [
      { id: 'pay', title: '先交租，剩下的再省着吃', requires: { minResource: { money: 2 } }, days: 1, outcome: '田主收了租，你在簿上记下这一季已清。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('reputation', { delta: 1 })] },
      { id: 'share', title: '交一部分粮，余下的用粮抵', days: 1, outcome: '田主收下粮，答应余租到下一季再说。', effects: [effect('resource', { key: 'food', delta: -2 }), effect('obligation', { id: 'rent', kind: 'rent', creditor: 'landlord', amount: 1, note: '余租待还', dueDay: 30 })] },
      { id: 'delay', title: '说明难处，请田主缓一季', days: 1, outcome: '田主没有逼你，只在旧账上添了一笔。', effects: [effect('stat', { key: 'ties', delta: -1 }), effect('obligation', { id: 'rent', kind: 'rent', creditor: 'landlord', amount: 1, note: '缓交田租', dueDay: 30 })] },
    ],
  },

]
