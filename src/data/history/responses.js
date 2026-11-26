import { choice, scene } from '../events/choices.js'

const responses = {
  register: [
    choice('check', '先把户籍、田契和旧据核清', '家里把缺页和错记逐一说明，留下一份自己能查的底账。', { learning: 3, means: -2 }),
    choice('share', '请熟悉规矩的亲邻一同核问', '几家把各自的凭据放到一处，约好谁去问哪一项。', { ties: 4, means: -2 }),
  ],
  security: [
    choice('check', '先问清亲人的去向，减少远行', '你们约好报信的地方，出门的人也知道家里在等。', { means: -3, ties: 3 }),
    choice('share', '和邻里约好互相接应', '几户人家定下了传话的顺序，有人晚归就去问一声。', { means: -2, ties: 5 }),
  ],
  travel: [
    choice('check', '问清路线，先接近处的差事', '你把能确认的路和水源记下，先接自己熟悉的一段。', { learning: 4, means: 2 }),
    choice('share', '与客舍和同行互通路上的消息', '几个人各说一段自己走过的路，约好有人回来便捎话。', { ties: 5, learning: 2 }),
  ],
  craft: [
    choice('check', '先核材料和工钱，再接小批活', '你们算清本钱，只接眼下做得完的那一份。', { means: 3, learning: 2 }),
    choice('share', '与熟悉的匠人分工接活', '几家分开备料，谁做好一段就交给下一家。', { means: 2, ties: 4 }),
  ],
  trade: [
    choice('check', '核清货物和欠款，再安排周转', '你把有回音和没回音的几笔账分开，先做能兑现的买卖。', { means: 3, learning: 3 }),
    choice('share', '找旧客和同行合着接应', '旧客补了几条消息，几家商量好各自能垫多少本钱。', { means: 2, ties: 4 }),
  ],
  policy: [
    choice('check', '按新规核一次家里的用度', '你们把口粮、差事和已交的钱粮重新记了一遍。', { learning: 4, means: -1 }),
    choice('share', '同邻里去问落实的办法', '几户人家一起问清要交什么、该找谁办，回来互留了底据。', { ties: 4, learning: 2 }),
  ],
  supply: [
    choice('check', '把余粮、工钱和交货期重新排好', '你们先留够吃用，再托人说明哪些活得往后缓。', { means: -3, learning: 3 }),
    choice('share', '与亲友商量粮货和报信的安排', '相熟的人分着打听，也留了能接应亲人的地方。', { means: -2, ties: 4 }),
  ],
  petition: [
    choice('check', '收齐旧据，再去递话', '你们将地界、欠账和经手人的名字写清，减少了几处说不明的地方。', { means: -2, learning: 4 }),
    choice('share', '请知情的邻人一起作证', '邻人答应说明亲眼见过的事，也劝家里留好原来的纸据。', { ties: 5, means: -2 }),
  ],
  tax: [
    choice('check', '先核田亩和旧账，再筹银', '家里将应纳和已纳的数对过一遍，换银也有了可比较的价。', { means: -3, learning: 4 }),
    choice('share', '同几户约好换银和问税的日子', '几家合着问到了价，约好留下收讫的凭据。', { means: -2, ties: 5 }),
  ],
  study: [
    choice('study', '借来读一读，记下不懂的地方', '你们腾出几晚工夫，把最想问的几处另记在纸上。', { means: -2, learning: 4, intellect: 1 }),
    choice('copy', '帮着抄写，留一份自家能用的', '你们边抄边核字句，留下一份还能往下传的抄本。', { means: -1, learning: 3, ties: 2 }),
  ],
  medicine: [
    choice('study', '请医者核对药名与产地', '你们只把医者确认的几条记下，相似的药材另放开，免得混淆。', { means: -2, learning: 4 }),
    choice('copy', '帮药铺抄清已经核过的条目', '药铺把核过的名字留在柜边，往后遇到疑问还会再请教。', { learning: 3, ties: 3 }),
  ],
  waterworks: [
    choice('check', '核一遍田土、用水和所需材料', '你们先把自家能试的一小块地量清，再问材料从哪里来。', { means: -2, learning: 4 }),
    choice('share', '和耕户、木匠商量合着试一小处', '几家说定各出什么，先看做成的一小段能不能派上用场。', { means: -2, ties: 4 }),
  ],
}

export function expandedHistoricalScene(record, age, status) {
  const local = record.regions.includes(status.place)
  const options = responses[record.theme].map(option => ({
    ...option,
    ...(age < 12 ? { title: '家人决定' + option.title } : {}),
  }))
  return scene(record.id, record.title, local ? record.local : record.away, options, {
    history: record.history, source: record.source, story: record.story,
    scheduleFrom: record.from, scheduleThrough: record.through,
    episodeKind: ['study', 'medicine'].includes(record.theme) ? 'history-study' : 'history-work',
  })
}
