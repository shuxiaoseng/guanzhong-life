const daily = { basis: 'fiction', historyNote: '家庭生活与兴趣经历为虚构。用具和劳作只作生活背景。', maxPerLife: 1 }
const interest = id => ({ type: 'interest', id })
const practice = (key, delta) => ({ type: 'stat', key, delta })
const commoner = { classTags: ['household:commoner'] }
const wealthy = { classTags: ['origin:wealthy'] }
const elite = { classTags: ['origin:gentry', 'status:official', 'status:retired-official'], not: { classTags: ['origin:wealthy'] } }

export const childEvents = [
  {
    ...daily, id: 'child-courtyard', stages: ['child'], priority: 24,
    title: '雨停后的院子',
    text: {
      default: '檐下剩着一团软泥，墙根的小水沟还在流。一群大孩子蹲在那里，你也挤过去。',
      'origin:wealthy': '雨停后，庭里的青砖还湿着，檐下摆着几只空花盆。乳母怕你弄脏衣裳，管事却搬来一盆软泥，让你在廊下捏着玩。远处账房有人拨弄筹子，声音一下一下传过来。',
      'origin:gentry': '雨停后，庭院里的石阶还湿着，书房窗下积了一小洼水。家塾今日散得早，你蹲在廊边看水从瓦当滴下来。乳母要抱你回屋，你却想再待一会儿，看那水流到何处。',
      'status:official': '雨停后，庭院里的石阶还湿着，书房窗下积了一小洼水。家塾今日散得早，你蹲在廊边看水从瓦当滴下来。乳母要抱你回屋，你却想再待一会儿，看那水流到何处。',
    },
    options: [
      { id: 'mud', title: '跟着捏一只放得稳的小碗', requires: commoner, outcome: '第一只底太圆，放手就倒。你把第二只的底按平，特意留下来晾。', effects: [interest('捏泥塑形')] },
      { id: 'water', title: '沿着水沟，看水流到哪儿', requires: commoner, outcome: '一片叶子卡住了，你挪开小石头，看着它顺水漂出去。', effects: [interest('观察水路')] },
      { id: 'play', title: '喊同伴跳过水洼', requires: commoner, outcome: '你们裤脚全湿了，只好排排坐在门口晾。', effects: [practice('ties', 1)] },
      { id: 'wealthy-mud', title: '在廊下捏一只放得稳的小碗', requires: wealthy, outcome: '乳母替你挽起袖子，你把泥按在廊砖上。第一只底太圆，管事笑着让你再试，第二只果然站稳了。', effects: [interest('捏泥塑形')] },
      { id: 'wealthy-water', title: '顺着石阶看水沟流到哪儿', requires: wealthy, outcome: '你沿着石阶看水拐了几道弯，最后流进墙根的花盆。管事说这水路是匠人特意留的，你记了很久。', effects: [interest('观察水路')] },
      { id: 'wealthy-tally', title: '拿账房的筹子学点数', requires: wealthy, outcome: '你从账房门口拿了几根筹子，照着里头的报数摆。数目对不上时，管事弯腰替你挪了一根。', effects: [interest('点数记账')] },
      { id: 'gentry-water', title: '看瓦当的水落到石阶哪一处', requires: elite, outcome: '你盯着瓦当看，水一滴一滴落在石阶的凹处，又顺着缝流走。婢女来催了两回，你才肯起身。', effects: [interest('观察水路')] },
      { id: 'gentry-mud', title: '用湿泥捏一只小砚台', requires: elite, outcome: '你把湿泥按成一只小砚台，还学着书房里的样子挖了墨池。晒干后裂了一道缝，你却舍不得扔。', effects: [interest('捏泥塑形')] },
      { id: 'gentry-books', title: '翻一页书房里的字纸', requires: elite, outcome: '你从书房门槛边捡起一张字纸，照着上头的数目数了一遍。有几个字不认识，你便记下笔画，等家塾开课再问。', effects: [interest('点数记账')] },
    ],
  },
  {
    ...daily, id: 'child-market', stages: ['child'], requires: { ageMin: 5 }, priority: 25,
    title: {
      default: '赶集时停在哪一摊',
      'origin:wealthy': '随乳母去西市铺面看哪一处',
      'origin:gentry': '随家人去书肆街市看哪一处',
      'status:official': '随家人去书肆街市看哪一处',
    },
    text: {
      default: '你跟着大人赶集，手还被牵着。前头有人清点货物，旁边有人把小泥鸟排成一排。',
      'origin:wealthy': '你跟着乳母去西市铺面。铺里有人拨着筹子清点货物，柜上摆着一排新到的泥鸟。管事与客商说话，你在柜台边站着，手被乳母牵着。',
      'origin:gentry': '你跟着家人去县市。前头有人清点货物，书铺门口摆着新到的字帖与泥鸟。家人与熟人拱手说话，你在摊边停住脚，看那泥鸟怎么站稳。',
      'status:official': '你跟着家人去县市。前头有人清点货物，书铺门口摆着新到的字帖与泥鸟。家人与熟人拱手说话，你在摊边停住脚，看那泥鸟怎么站稳。',
    },
    options: [
      { id: 'count', title: '听摊主报数，用石子跟着排', requires: commoner, outcome: '数到后面乱了，你又从头摆。回到家还想找东西数。', effects: [interest('点数记账')] },
      { id: 'look', title: '绕到摊边，看泥鸟的脚怎么站稳', requires: commoner, outcome: '摊主翻过一只给你看。回家你也想团一只试试。', effects: [interest('捏泥塑形')] },
      { id: 'leave', title: '拉着大人去找熟人玩', requires: commoner, outcome: '两家人坐在一处歇脚，你和同伴玩了一路。', effects: [practice('ties', 1)] },
      { id: 'wealthy-count', title: '听铺里报数，用筹子跟着排', requires: wealthy, outcome: '你站在柜台边，听管事一项项报数，用筹子在案上跟着摆。摆到后头没有乱，管事多看了你一眼。', effects: [interest('点数记账')] },
      { id: 'wealthy-look', title: '看泥鸟的脚怎么站稳', requires: wealthy, outcome: '铺里新到的泥鸟摆在柜上，你翻过一只看它的脚。管事说这是匠人一笔一笔捏出来的，你回家便想试。', effects: [interest('捏泥塑形')] },
      { id: 'wealthy-customers', title: '跟管事认铺里的客商', requires: wealthy, outcome: '管事教你认了几位常来的客商，谁家要货、谁家赊账。你记不住名字，却记住了他们进门时的招呼。', effects: [practice('ties', 1)] },
      { id: 'gentry-count', title: '听摊主报数，用石子跟着排', requires: elite, outcome: '你蹲在摊边，把石子按摊主报的数排开。数到后头乱了一次，你自己从头又摆了一遍。', effects: [interest('点数记账')] },
      { id: 'gentry-look', title: '看泥鸟的脚怎么站稳', requires: elite, outcome: '摊主把泥鸟翻过来给你看，脚下有一小块平底。你回家用湿泥照做，捏出的鸟还是站不稳。', effects: [interest('捏泥塑形')] },
      { id: 'gentry-bookshop', title: '在书铺翻一页字帖', requires: elite, outcome: '书铺掌柜见你伸手，便把一页旧字帖递过来。你认不得几个字，却把那笔画看了很久。', effects: [practice('learning', 1)] },
    ],
  },
  {
    ...daily, id: 'child-try-again', stages: ['child'], requires: { ageMin: 6 }, priority: 18,
    title: '又得了半日空闲',
    text: {
      default: '家里腾出一个大人陪你。你可以把惦记的那件小事再做一遍，也可以走出去换个玩法。',
      'origin:wealthy': '家里腾出半日，乳母与管事都不来催。你可以在廊下把惦记的那件小事再做一遍，也可以去账房看人清点，或到庭中找同伴玩。',
      'origin:gentry': '家塾放了你半日假。你可以在书房把昨日没做完的事再做一遍，也可以到庭中看水，或随家人去前厅见客。',
      'status:official': '家塾放了你半日假。你可以在书房把昨日没做完的事再做一遍，也可以到庭中看水，或随家人去前厅见客。',
    },
    options: [
      { id: 'shape', title: '拿出自己捏过的东西，再修一回', requires: { ...commoner, interest: '捏泥塑形' }, outcome: '你学会先把底压实，再慢慢把边往上提。', effects: [practice('craft', 2)] },
      { id: 'ditch', title: '带大人看你发现的水沟', requires: { ...commoner, interest: '观察水路' }, outcome: '你们一起拿两片叶子试水，原来高低只差一点，叶子就往不同方向走。', effects: [practice('intellect', 2)] },
      { id: 'tally', title: '用石子帮家里清点小物', requires: { ...commoner, interest: '点数记账' }, outcome: '你给每只碗摆一粒石子，这次没有漏掉。', effects: [practice('learning', 2)] },
      { id: 'roam', title: '今天想出门找人玩', requires: commoner, outcome: '你们一路追着自己的影子跑，直到有人喊你吃饭。', effects: [practice('ties', 1)] },
      { id: 'wealthy-shape', title: '把廊下那只小碗再修一回', requires: { ...wealthy, interest: '捏泥塑形' }, outcome: '你把碗底重新压实，边沿一点点往上提。管事拿起来看了看，说这一只可以留下来盛墨。', effects: [practice('craft', 2)] },
      { id: 'wealthy-ditch', title: '再去石阶旁看一回排水暗沟', requires: { ...wealthy, interest: '观察水路' }, outcome: '你拿两片落叶放进沟口，看水从哪一处分流到墙外。管事路过时夸你眼尖。', effects: [practice('intellect', 2)] },
      { id: 'wealthy-tally', title: '用筹子帮账房清点小物', requires: { ...wealthy, interest: '点数记账' }, outcome: '你把筹子按数目摆开，帮账房点过一遍。这次没有漏，管事把剩下的筹子也交给你收着。', effects: [practice('learning', 2)] },
      { id: 'wealthy-roam', title: '到庭中找同伴玩', requires: wealthy, outcome: '庄上几个年纪相仿的孩子在庭里追跑，你加入进去，直到乳母来喊才停。', effects: [practice('ties', 1)] },
      { id: 'gentry-shape', title: '用湿泥把昨日的东西再修一回', requires: { ...elite, interest: '捏泥塑形' }, outcome: '你把昨日歪掉的边沿重新捏正，又照着砚台的样子挖了墨池。晒干后虽然没有裂，却还是不太像。', effects: [practice('craft', 2)] },
      { id: 'gentry-ditch', title: '带家人看瓦当水落到哪一处', requires: { ...elite, interest: '观察水路' }, outcome: '你拉着家人到廊下看水，指着石阶的凹处说水总往那里走。家人让人拿纸记下，说改日请匠人来修。', effects: [practice('intellect', 2)] },
      { id: 'gentry-tally', title: '用石子帮家里清点书匣', requires: { ...elite, interest: '点数记账' }, outcome: '你给每只书匣摆一粒石子，数完又对了一遍。管事说这一回数目对了，你便把石子收进自己的小盒。', effects: [practice('learning', 2)] },
      { id: 'gentry-roam', title: '随家人去前厅看长辈待客', requires: elite, outcome: '你端正站在屏风侧边，看长辈与来客揖让寒暄，记住了投刺与奉茶的次序。', effects: [practice('ties', 1)] },
    ],
  },
  {
    ...daily, id: 'child-long-walk', stages: ['child','youth'], requires: { ageMin: 5, healthCondition: '病后易倦' }, priority: 26,
    title: '同伴已经走到下一个坡头', text: '他们还想往前走，你的腿已经有些发沉。前头的人回过头来等你。',
    options: [
      { id: 'together', title: '喊大家等一等，分几段走', outcome: '你们在坡上坐了一会儿才继续。回去时，他们也记得在路口等你。', effects: [practice('ties', 2)] },
      { id: 'return', title: '留力气，和熟识的大人先回家', outcome: '你少走了一段，回家时还有精神玩上一阵。', effects: [{ type: 'health', delta: 1 }] },
    ],
  },
]
