import { choice, scene } from './choices.js'

export const neighborhood = [
  scene('neighbor-drywell', '共用的水井见了底', '井绳放到底也只提起一点水。邻人说远处还能打，问家里能不能轮一趟。', [
    choice('share', '随邻人走一趟，轮着挑水', '水一路洒了些，余下的也够几家先合着用。', { health: -4, ties: 10 }),
    choice('pay', '分一点工钱，请人帮着捎水', '家里省下力气，把原先赶着做的事做完。', { means: -5, health: 5 }),
  ], { ages: [16, 70], when: { military: false } }),
  scene('neighbor-storm-roof', '一夜大风吹松了屋瓦', '天刚亮就看见屋里多了几处漏水。师傅一时分不开身，街坊说可以先一起把家什搬到干处。', [
    choice('help', '请街坊搭手，先收拾屋子', '几家一起忙过半日，积下的旧物没受太多潮。', { means: -5, ties: 10 }),
    choice('hire', '出工钱请人，今日先不接别的活', '屋里终于能住了。花去的钱多些，家里人得以早早歇下。', { means: -9, health: 5 }),
  ], { ages: [18, 75], when: { military: false } }),
  scene('neighbor-new-child', '隔壁添了孩子', '月里忙不过来，街坊想轮着送几顿饭。你也约了人来谈一件要紧的事。', [
    choice('cook', '匀出一顿饭，顺道送过去', '送饭时大家说了几句近来的日子。下回你家忙时，也有人带东西来。', { means: -4, ties: 9 }),
    choice('send', '托随路的熟人送一点用得上的东西', '隔壁收下了东西，你也按时见到了约好的人。', { means: -2, ties: 4 }),
  ], { ages: [18, 80], when: { military: false } }),
  scene('neighbor-bridge', '常走那座小桥该修了', '从市集回来的路上，几块桥板开始松动。用这条路的人正在商量各出一点什么。', [
    choice('hands', '从手头的活里腾出半日', '好几个人到桥边一同忙，新补的几块板走起来安稳了。', { health: -4, ties: 11 }),
    choice('means', '拿点钱买用料，请街坊代劳', '街坊凑齐了东西，修完后特地到家里告诉你。', { means: -5, ties: 6 }),
  ], { ages: [19, 68], when: { military: false } }),
  scene('neighbor-lost-child', '外来的孩子找不到家人', '市集散了，一位小孩子说不清自己从哪里来，只记得和亲人约好等在一个路口。', [
    choice('ask', '带他在附近找找熟悉的脸', '走了几处，终于遇见急着问人的亲眷。', { health: -4, ties: 10 }),
    choice('ask-vendor', '请守在路口的熟摊主代为照看', '摊主认得附近的脚夫，很快让人带回那户亲眷的消息。', { ties: 6 }),
  ], { ages: [15, 68], when: { military: false } }),
  scene('neighbor-moving', '亲友寄来一封邀你搬家的信', '外地的亲友在信里说，暂时有个落脚处，也有几样活计能试。留下还有原来的住处和旧邻。', [
    choice('move', '收拾日用，去江南试住些日子', '熟人帮你把头几日安顿下来。过些时日，才知道常走的路怎么走。', { means: -9, learning: 7, ties: 4 }, { place: '江南', when: { regions: ['关中', '河西', '洛阳', '北方'] } }),
    choice('stay', '留在原地，先写封信问清楚', '信托人带走了，眼下当做要紧的事还是照旧做。', { means: 4, ties: 5 }),
  ], { ages: [20, 53], when: { military: false, regions: ['关中', '河西', '洛阳', '北方'] } }),
  scene('neighbor-new-place', '新住处有人请你去吃一顿饭', '自从搬来以后，你和这家人见过几面。他们问你是做什么营生的，或许能介绍一处用得上的地方。', [
    choice('visit', '去一趟，慢慢认识这处街坊', '吃过闲饭才知道，几户人和你原先的亲友也有往来。', { ties: 12, means: 3 }),
    choice('send', '还要收拾住处，先送几样薄礼', '人家收了东西，留话随时可以来串门。', { means: -4, ties: 8 }),
  ], { when: { regions: ['江南'], after: { event: 'neighbor-moving', option: 'move', wait: 1, within: 5 } } }),
  scene('neighbor-flood', '河水漫到住屋附近', '连续下过雨，寻常出门的小路已经过不去。邻人请你先把日用搬到高处，家中也有人需要照应。', [
    choice('move-goods', '把人和要用的东西先搬出去', '亲友帮你腾出一间临时住处。等水退了，又回来收拾原来的家。', { means: -9, ties: 8 }),
    choice('leave-goods', '先安顿家人，来不及带的暂且留下', '人都聚到干处，原来留在家里的一些东西没有保下来。', { means: -13, health: 5 }),
  ], { ages: [15, 82], when: { regions: ['江南', '东南', '岭南'], military: false, withoutEnvironment: ['flood'] } }),
]
