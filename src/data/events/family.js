import { choice, scene } from './choices.js'

export const familyEvents = [
  scene('youth-grain', '家里叫你看半日粮仓', '大人都去了田里，你要替家里看着粮袋。邻居小孩来叫你玩，说一会儿就能回来。', [
    choice('wait', '守到大人回来', '你顺便数清了还剩几袋种粮。大人回来时夸你记得明白。', { learning: 5, ties: 3 }),
    choice('play', '请邻家的大人照看一会儿', '邻人帮你把门带好。第二天你也去替他们挑了一趟水。', { health: 5, ties: 3 }),
  ], { ages: [6, 13], when: { groups: ['rural'] } }),
  scene('youth-count', '长辈让你认第一笔银钱账', '柜上有几笔零钱。长辈让你边数边写，正巧门外还有人等着买东西。', [
    choice('count', '耐心把数目理明白', '你没出过一笔差错。见你算得快，长辈以后常把旧账拿给你看。', { learning: 8 }),
    choice('greet', '先去招呼等在门口的人', '客人等得心平气和。后来他记得你，还介绍了两个熟人上门。', { ties: 8 }),
  ], { ages: [7, 14], when: { groups: ['trade'] } }),
  scene('youth-scraps', '作坊挑出些边角料', '收工之后，台上放着几块多余的料。长辈说它们也能做小东西，问你想不想学。', [
    choice('make', '试着做一件送给家人', '小物件不算齐整，倒是让你从头试完了一回。', { learning: 8, ties: 3 }),
    choice('tidy', '先帮着整理工具', '工具一件件归位。下次开工，师傅愿意留给你更简单的一段活。', { health: 4, ties: 5 }),
  ], { ages: [7, 14], when: { groups: ['craft'] } }),
  scene('youth-loan-book', '长辈借来一卷新书', '书能留几晚就要还。你还有家里的杂活，点灯也会多用一些油。', [
    choice('copy', '抄下几页自己看得懂的', '你把纸折好，后来每逢不认识的字，又能拿它出来照一照。', { means: -4, learning: 9 }),
    choice('listen', '请长辈挑一段讲给你听', '你没有留下纸页，却听明白其中一个从前想不通的问题。', { learning: 5, ties: 5 }),
  ], { ages: [6, 14], when: { groups: ['learning'] } }),
  scene('youth-home-letter', '家里收到远方来信', '从前一起住的亲人来信，说还要在外头多住一些时日。家里想请你学会写两句回信。', [
    choice('write', '自己起头写几句', '大人替你添了几个字。等下封信回来时，亲人专门夸了你的字。', { learning: 7, ties: 4 }),
    choice('carry', '替家里把信捎给熟人', '路口的人帮忙把信带走，还告诉你往后在哪儿等回信。', { ties: 7 }),
  ], { ages: [6, 14], when: { groups: ['military'] } }),
  scene('youth-visitor', '大人带你去办一趟差事', '老主顾娇气又慢性，家里人叫你在一旁等，顺便留心对方想要什么。', [
    choice('listen', '站在一旁把谈话听明白', '回来的路上，你能把事情讲得八九不离十。', { learning: 6, ties: 4 }),
    choice('help', '帮大人搬完该搬的东西', '晚饭比平日早些摆上桌，大人说以后办差可以再带你一道。', { health: 4, ties: 5 }),
  ], { ages: [6, 14], when: { groups: ['service'] } }),
  scene('family-new-house', '旧屋住得有些挤了', '家里人多，眼下住处又小。亲族说有间房可以借，修屋的人也愿延后收工钱。', [
    choice('repair', '修一角旧屋，多腾一间', '下雨天漏得少了。修好的地方也能让客人歇一歇。', { means: -11, ties: 6 }),
    choice('borrow', '借住亲族的空屋一季', '几家还能一起吃饭。你的东西暂时堆在一处，出门办事倒更近。', { means: 3, ties: 7 }),
  ], { ages: [29, 72], when: { partner: true } }),
  scene('family-child-lessons', '孩子想学认字', '孩子从邻家借来一块写字的旧板，隔几天就来问你一遍。附近有人肯教，但家里这些日子也缺人。', [
    choice('teach', '每天腾一点时间让孩子学', '孩子认得第一封家书了，有不明白的字，吃饭时还要拿来问。', { means: -5, learning: 5, ties: 7 }),
    choice('exchange', '和邻家合请一个先生', '两家轮流送些吃食。孩子一起学，也学会互相帮着记字。', { means: -3, ties: 10 }),
  ], { ages: [34, 46], when: { child: true } }),
  scene('family-child-letter', '孩子从学艺的地方来信', '许久没见的孩子托人捎信，说做活渐渐熟了，却仍欠着一些用料钱。', [
    choice('help', '请同路人捎一笔家用', '孩子先把欠款结清。后来有人去那处地方，他也肯替乡里人帮几次忙。', { means: -8, ties: 11 }),
    choice('advise', '回信教他先少接一单', '那头的人依着你的办法，把忙不过来的活推给同行，日子慢慢平稳。', { learning: 4, ties: 6 }),
  ], { when: { child: true, after: { event: 'child-path', option: 'support', wait: 1, within: 5 } } }),
  scene('family-old-belongings', '亲族送来一箱父亲的东西', '旧箱里有几样日常使用的物件，还有父亲没来得及交给亲族的一封信。', [
    choice('keep', '把物件留下，替父亲递信', '你认得信上几个人名，终于知道父亲年轻时在哪些地方做过活。', { learning: 7, ties: 7 }),
    choice('share', '请与父亲交好的亲族来分认', '大家各拿走一件眼熟的东西，散去前坐着说了许多旧事。', { ties: 11 }),
  ], { when: { after: { event: 'bereavement-父亲', wait: 1, within: 6 } } }),
  scene('family-mother-recipe', '收拾母亲留下的旧家什', '旧屋里有一件你小时候常见的东西。亲人问要不要卖掉，也可以留给家族里愿意学的人。', [
    choice('pass', '交给想学母亲手艺的晚辈', '晚辈拿回家试了几次。有一年过节，他把做出来的东西送给你。', { learning: 5, ties: 10 }),
    choice('sell', '换些钱，帮家里料理后事', '家人照母亲原先的习惯分好这笔钱，也留下一样不舍得卖的旧物。', { means: 8, ties: 4 }),
  ], { when: { after: { event: 'bereavement-母亲', wait: 1, within: 6 } } }),
  scene('family-shared-stove', '同灶几家要分长期的开销', '大家住在一起方便，但各家的吃用时多时少。有人想分开记账，也有人怕账分细了伤感情。', [
    choice('common', '几家同出一份，留下公账', '到了冬天才发现少漏了几笔用度。亲族说原先争论的事现在可以结了。', { means: 5, ties: 7, learning: 3 }),
    choice('split', '先把各家的钱粮分清楚', '日用各算各的。遇到忙时，大家还是肯相互搭把手。', { means: 7, ties: 2 }),
  ], { when: { housingKind: 'shared', after: { event: 'household', option: 'share', wait: 1, within: 7 } } }),
]
