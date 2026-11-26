import { choice, scene } from './choices.js'

export const travel = [
  scene('boat-learn', '渡口缺个懂本地水路的人', '家里认识的船家问你肯不肯去搭手。头几个月专做杂事，熟了才分到一份工钱。', [
    choice('join', '跟着学一季，试试以舟为业', '你慢慢认得两岸的码头和客人。忙时有人专程来找你搭船。', { means: 7, health: -5, learning: 8 }, { role: '船工' }),
    choice('pass', '只帮一趟，回家再想别的营生', '船家谢过你，说以后遇到临时的忙也会来问一句。', { ties: 7, means: 3 }),
  ], { ages: [16, 32], when: { tags: ['water'], military: false, roles: ['农人', '匠人', '雇工', '行商', null] } }),
  scene('boat-delivery', '有人托你载一批赶期的货', '货主肯另外付钱，前提是赶到下一场集日。你手里已有熟客约好的渡运。', [
    choice('take', '先和原来的客人换定日子', '两边都说清楚了，忙完这一趟，手里也有了些能用来修船的钱。', { means: 10, health: -5, ties: 5 }),
    choice('regular', '先照顾等在旧渡口的客人', '额外的货让给同行，老客下回还是肯先来找你。', { means: 3, ties: 10 }),
  ], { ages: [18, 59], when: { roles: ['船工'] } }),
  scene('boat-cargo-storm', '送货途中天色变坏', '天边压过一重乌云。靠岸要耽误一日，货主先前说得很清楚，等晚了就得少付工钱。', [
    choice('wait', '靠岸歇着，等天气好些', '货到得晚一些，钱也少收一点，但船和人都平安。', { means: -5, ties: 4 }),
    choice('go', '继续赶这一程', '等到下一处埠头时，你手还没从绳上松开，所幸货能交齐。', { means: 12, health: -4 }, {
      risk: { cause: '行船遇险身亡', injured: '同行把你带回岸上。你带伤歇了很久，过些时日才重新到渡口做事。' },
    }),
  ], { ages: [19, 62], when: { roles: ['船工'] } }),
  scene('boat-repair', '老船板松动了几处', '载人的船老了，修起来要歇一段日子。也有人愿借一条小船给你，暂时只够运轻货。', [
    choice('repair', '请熟人修船，少跑几趟活', '等重新下水时，船上最响的那处缝也安稳了。', { means: -11, health: 6 }),
    choice('borrow', '借小船，先做些近处的活', '本钱暂时留下了。渡口客人见你还在，照旧来打招呼。', { means: 4, ties: 6 }),
  ], { ages: [25, 67], when: { roles: ['船工'] } }),
  scene('wood-learn', '熟人问你要不要跟着做山里的活', '你认得几条近路。熟人肯带你做一季山里的活，工钱得等把柴和山货卖完再分。', [
    choice('join', '跟熟人做一季', '几趟下来你认得几种能卖的山货，也知道哪些日子在村里等更好。', { means: 5, health: -4, learning: 10 }, { role: '樵夫' }),
    choice('decline', '仍在山下找活做', '熟人没有勉强，下回出门还是愿意帮你捎些东西。', { means: 4, ties: 6 }),
  ], { ages: [16, 33], when: { tags: ['mountain'], military: false, roles: ['农人', '雇工', '行商', null] } }),
  scene('wood-bundle', '村里有人整季都要柴', '平日一捆捆卖，这回有人愿包下一整季。但逢雨雪也得另约日子交货。', [
    choice('schedule', '只答应能供应的几日', '对方照约收货，你也能留些时日照顾家里的其他事情。', { means: 9, health: -3, ties: 4 }),
    choice('partner', '请识得的同行合着送', '不忙的人去送，空出的时日换你做别的，两边都能过得去。', { means: 4, ties: 11 }),
  ], { ages: [18, 65], when: { roles: ['樵夫'] } }),
  scene('wood-icy-path', '山路结薄冰', '小路还能走，却有几处一点都不趁脚。约好的客人明日还会等，今日走可能赶在天黑前到。', [
    choice('wait', '改日再上山，先捎句话给客人', '少了一日工钱，熟人替你把消息带到，客人也同意缓一缓。', { means: -3, ties: 5 }),
    choice('continue', '照原定日子出门', '你迟些才回到村里，柴卖掉了，家门口的人已经等了许久。', { means: 8 }, {
      risk: { cause: '山路意外身亡', injured: '你跌了一跤，幸亏有人从山里带你下来，往后很久走不了远路。' },
    }),
  ], { ages: [19, 69], when: { roles: ['樵夫'] } }),
  scene('army-delayed-pay', '军中的用钱没按时发到', '同伍凑钱买用得上的东西，也问你能不能先垫一点。留给家人的钱本就不多。', [
    choice('share', '拿出一小份，写明各人先用了多少', '钱发下来后，几个熟人照之前记的数目把钱补齐。', { means: -3, ties: 12 }),
    choice('keep', '留下钱托人捎回家', '家里先过了眼下这一关。同伍也知道你有一家人的用度要顾。', { means: 6, ties: -3 }),
  ], { ages: [17, 57], when: { military: true } }),
  scene('army-home-pass', '有机会请假回一趟家', '熟人说这次可以递话回乡，亦可把机会留给比你更久没回去的同伍。', [
    choice('visit', '回家看看，把旧事慢慢谈清', '亲人早早摆好饭，几年里漏掉的消息，这几日才一点点听来。', { means: -5, health: 6, ties: 9 }),
    choice('yield', '同伍先回去，托他带一句话', '隔月他回来，说亲人知道你平安就安心了。', { ties: 9 }),
  ], { ages: [19, 58], when: { military: true } }),
  scene('army-return-trade', '回乡后有人介绍一份轻活', '早年一起做差的人认得本地铺户，愿请他试着留下你。再上路也还有人肯捎你做一程。', [
    choice('settle', '先接铺里看货的活', '日子能按月盘算了，你也时时碰见曾经熟悉的人。', { means: 8, health: 4 }, { role: '雇工' }),
    choice('travel', '跟熟人去邻县做买卖', '一路辛苦，摸得着客路之后，几趟生意也能自己做。', { means: 7, health: -4, learning: 5 }, { role: '行商' }),
  ], { when: { military: false, after: { event: 'family-path', option: 'retire', wait: 1, within: 7 } } }),
  scene('army-clerk-missing', '同一批物资少记了几件', '送到手里的数目和纸上对不上。经手人已经在路上，收下一批的人却在等你签认。', [
    choice('recheck', '把两份账都留着，重问一遍', '对出一处错记，其余交接照原来的人重新核过。', { learning: 9, health: -4, ties: 4 }),
    choice('reject', '先照实收货，其余另写一条说明', '说明随下一趟一起递出去，欠着的那一笔后来有了交代。', { learning: 6, ties: 6 }),
  ], { ages: [19, 62], when: { roles: ['军需书手'] } }),
]
