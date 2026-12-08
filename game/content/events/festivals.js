import { effect } from '../effect.js'

// 岁时四幕：中和、端午、岁除、重阳。制度骨架有馆藏史料出处，
// 村社里的角黍、艾、守岁火与登高细节按唐人岁时风俗推演，不写成全国通制。
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const health = delta => effect('health', { delta })
const reputation = delta => effect('reputation', { delta })
const learning = delta => effect('stat', { key: 'learning', delta })

const commoner = { classTags: ['household:commoner'] }
const wealthy = { classTags: ['origin:wealthy'] }
const elite = { classTags: ['origin:gentry', 'status:official', 'status:retired-official'], not: { classTags: ['origin:wealthy'] } }

const zhongheSource = {
  title: '《唐会要》卷二十九·节日',
  quote: '自今以后，以二月一日为中和节。内外官司，并休假一日……村社作中和酒，祭句芒神，聚会宴乐，名为飨句芒祈年谷。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷029#節日',
}
const duanwuSource = {
  title: '《唐会要》卷二十九·节日',
  quote: '建中元年四月癸卯……每岁端午及降诞日，四方贡献者数千，悉入内库。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷029#節日',
}
const newYearSource = {
  title: '《资治通鉴》卷二〇九·景龙二年十二月',
  quote: '敕中书、门下与学士、诸王、驸马入合守岁，设庭燎，置酒，奏乐。',
  url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6353.html#p31',
}
const chongyangSource = {
  title: '《唐会要》卷二十九·节日',
  quote: '贞元四年九月，重阳节，赐宰臣百僚宴于曲江亭……晋纪重阳，或说禳除，虽因旧俗，与众宴乐。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷029#節日',
}

export const festivalEvents = [
  {
    id: 'life-zhonghe',
    family: 'life',
    basis: 'inference',
    source: zhongheSource,
    historyNote: '史实：贞元五年敕以二月一日为中和节，村社作中和酒、祭句芒、聚会宴乐，见《唐会要》卷二十九。推断：出粮、赠尺刀与分酒的具体村社做法为游戏推演；富室与官宦以社首、酒礼、周济乡里的方式参与，同属推演；虚构：对白与选择。',
    stages: ['young', 'middle', 'elder'],
    seasons: ['spring'],
    priority: 30,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 1,
    chancePerLife: 0.7,
    requires: { ageMin: 12, not: { yearMax: 789 } },
    title: '中和酒与句芒',
    text: {
      default: '二月一日，里正把新敕念了一遍：这一日叫中和节，村社要酿中和酒、祭句芒神，祈一年谷事。社树下支起锅，家家出一点粮，士庶还兴互赠尺刀。有人把去年收的黍种捧出来，说今年要换一块坡地试试。你手里也有一份要出。',
      'origin:wealthy': '二月一日，中和节的敕文传到庄上。你家的社酒由庄客抬到社树底下，粮斗比别家满，里正笑着请你先祭句芒。新打的尺刀早已备好，分送邻庄与铺户。管事问今年出多少，你看着满仓的黍种，知道这一份既要在乡里落个好，也不能让别家难做。',
      'origin:gentry': '二月一日，中和节。县里休假一日，你家的祭器与酒具早已拭净。族人先到祠堂，再赴社树下行礼；句芒神前，里正执盏，你按长幼献酒。阶前有人送来新打的尺刀，门客说今年宜多赠几户寒素。你点头，却要斟酌这酒礼的分寸。',
      'status:official': '二月一日，中和节，官署休假一日。你换了便服到社树下，里正与父老迎你执盏。祭过句芒，众人分酒，你把带来的黍种与尺刀交给社司，嘱他先给孤寡人家。回署路上，门客说今年乡里都看着这一份酒礼，你只让车慢些走。',
    },
    options: [
      { id: 'join', title: '出一份粮，去社树下祭句芒、分酒', requires: { ...commoner, minResource: { food: 1 } }, days: 2, outcome: '你把粮倒进公斗，跟着众人祭了句芒，分到一勺中和酒。酒薄，祈年的话却说得认真。', effects: [resource('food', -1), ties(3), health(1), flag('joined-zhonghe')] },
      { id: 'knife', title: '打一把小尺刀送给邻家，不去吃酒', requires: { ...commoner, minResource: { money: 1 } }, days: 2, outcome: '你请铁匠打了一把小尺刀，用布包好送到邻家。对方回赠一升粟种，说开春一起下地。', effects: [resource('money', -1), ties(2), flag('zhonghe-knife')] },
      { id: 'skip', title: '家里紧，关起门来过自己的日子', requires: commoner, days: 1, outcome: '你没有去社树底下。外头的鼓声和酒气隔着门板传进来，你把仓里的粮又数了一遍。', effects: [resource('food', 1), flag('skipped-zhonghe')] },
      { id: 'wealthy-feast', title: '出粮酿酒，宴请庄客与邻庄父老', requires: wealthy, days: 3, outcome: '庄客把社酒抬到树下，你请父老先祭句芒，再按长幼分酒。肉香从晌午一直飘到日头偏西，邻庄的人也说今年这一社办得厚。', effects: [resource('food', -2), resource('money', -1), ties(4), reputation(2), flag('joined-zhonghe')] },
      { id: 'wealthy-gift', title: '备尺刀与黍种，分赠佃户与邻庄', requires: wealthy, days: 2, outcome: '你让人把新打的尺刀和选过的黍种分成几十份，挨户送去。佃户接了东西，话不多，开春下地时却都比往年早。', effects: [resource('money', -2), resource('food', -1), ties(3), flag('zhonghe-knife')] },
      { id: 'wealthy-trade', title: '趁节后市面开张，把余粮发往铺面', requires: wealthy, days: 3, outcome: '你留下社里要用的粮，把余下的装车发往铺面。节后行市正好，账上多了一笔进项，乡里的社酒却只出了中等的份。', effects: [resource('food', -2), resource('money', 3), flag('zhonghe-traded')] },
      { id: 'elite-clan', title: '先祠后社，按长幼献酒不僭', requires: elite, days: 2, outcome: '你先到祠堂上香，再赴社树下行礼。句芒神前，你按长幼献酒，没有摆出官宦人家的仪仗。里正与父老都松了一口气。', effects: [resource('money', -1), ties(2), reputation(2), flag('joined-zhonghe')] },
      { id: 'elite-gift', title: '以尺刀黍种赠寒素门生与邻家', requires: elite, days: 2, outcome: '你让门客把尺刀与黍种分送寒素门生和几户邻家，没有张扬。受赠的人记着这份情，开春后有人特意来道谢。', effects: [resource('money', -2), learning(1), reputation(2), ties(1)] },
      { id: 'elite-record', title: '命人记下社中孤寡，秋后周济', requires: elite, days: 2, outcome: '你让管事把社中孤寡与缺种的人家逐一记下，约好秋后再送粮。社酒照出，席上没有多说，散时却有人朝你这边多看了一眼。', effects: [resource('money', -1), ties(2), reputation(2), flag('zhonghe-recorded')] },
    ],
  },
  {
    id: 'life-duanwu',
    family: 'life',
    basis: 'inference',
    source: duanwuSource,
    historyNote: '史实：端午为唐人所重，宫廷每岁端午有四方进奉，见《唐会要》卷二十九。推断：村社采艾、系五色丝、包角黍与河下竞渡的地方形态为游戏推演；富室设宴、官宦分馈族邻亦属推演；虚构：对白与选择。',
    stages: ['youth', 'young', 'middle', 'elder'],
    seasons: ['summer'],
    priority: 31,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 2,
    chancePerLife: 0.8,
    requires: { ageMin: 12 },
    title: '五月五，角黍与艾',
    text: {
      default: '五月五，天刚亮就有人去坡上采艾。家里把艾插在门楣，给小的系五色丝；河下有人赛船，鼓声一阵阵传上来。角黍要包，艾要分，地里的草也等着人薅。家里把去年攒的黍米舀了半升，说一年只这一次，省着吃。',
      'origin:wealthy': '五月五，天还没大亮，庄上已把艾束插满门楣。厨下包角黍，乳母给小儿系五色丝，河下的竞渡鼓声隔着庄墙传进来。庄客问要不要放半日假去看船，你看着仓里新收的黍米，又想到铺面今日要盘账，节要过，活也不能全停。',
      'origin:gentry': '五月五，门楣插艾，庭中悬着五色丝。家塾放了一日，孩子们围着厨下看包角黍。河下竞渡的鼓声传来，门客邀你同去；官署今日休假，可案上还有未批的公文。你让人把角黍分作几份，先送族中长者与邻家，再定自己去不去河下。',
      'status:official': '五月五，官署休假，门楣插艾，庭中悬着五色丝。厨下包了角黍，先送族中长者与邻家。河下竞渡的鼓声一阵阵传来，门客邀你同去看船。你换了便服，临出门又回头看一眼案上的公文，到底还是把它收进了匣中。',
    },
    options: [
      { id: 'zongzi', title: '包一锅角黍，分给邻家孩子', requires: { ...commoner, minResource: { food: 1 } }, days: 2, outcome: '你把角黍分给门口几个孩子，自己家只留了两只。邻家女人第二天送来一把新艾。', effects: [resource('food', -1), ties(2), flag('duanwu-zongzi')] },
      { id: 'race', title: '去河下看竞渡，给家里小的买一根彩线', requires: { ...commoner, minResource: { money: 1 } }, days: 2, outcome: '河下挤满了人，鼓声催得船头一起一落。孩子攥着彩线，回来路上一直没松手。', effects: [resource('money', -1), ties(1), health(1), flag('duanwu-race')] },
      { id: 'weed', title: '不过节，趁天好下地薅草', requires: commoner, days: 1, outcome: '你一个人在田里薅到晌午。回来时门楣上的艾已经蔫了，锅里没有角黍。', effects: [resource('food', 1), health(-1), flag('duanwu-work')] },
      { id: 'wealthy-feast', title: '在庄上设角黍宴，犒庄客并分邻家', requires: wealthy, days: 2, outcome: '厨下包了几大锅角黍，庄客与邻家孩子都有一份。你让人把艾束也分到门上去，院里热闹到天黑，账上多了一笔节礼开销。', effects: [resource('food', -2), resource('money', -1), ties(4), reputation(1), flag('duanwu-zongzi')] },
      { id: 'wealthy-boat', title: '备彩线携家眷去河下看竞渡', requires: wealthy, days: 2, outcome: '你让管事备下车马与彩线，带家眷到河下看船。鼓声一起，孩子攥着彩线不肯松手，回来时还在说哪条船先到岸。', effects: [resource('money', -2), ties(2), health(1), flag('duanwu-race')] },
      { id: 'wealthy-shop', title: '把新黍与艾送铺面应节发卖', requires: wealthy, days: 2, outcome: '你留下自家要用的角黍，把新黍与扎好的艾送进城。节前铺面正缺这些，账上添了一笔进项，庄上却少放了一日假。', effects: [resource('food', -1), resource('money', 3), flag('duanwu-traded')] },
      { id: 'elite-clan-gift', title: '依长幼分角黍与五色丝给族中孩童', requires: elite, days: 2, outcome: '你让厨下把角黍分成小份，又备了五色丝，按长幼送到族中各房。孩子们在庭里跑来跑去，长辈说这一节过得有体面。', effects: [resource('food', -1), ties(2), reputation(1), flag('duanwu-zongzi')] },
      { id: 'elite-river', title: '赴河下观竞渡并赋诗纪事', requires: elite, days: 2, outcome: '你与门客到河下看船，回来把所见写成一首短诗。诗在席间传看，有人说今年这一日没有白过，也有人说你太有闲。', effects: [resource('money', -1), learning(1), reputation(2), flag('duanwu-race')] },
      { id: 'elite-ledger', title: '登记各房节礼往来，裁去浮费', requires: elite, days: 2, outcome: '你闭门把各房送来的节礼逐一登记，退回了几份过厚的，也裁掉两笔可省的用度。管事说这样虽少了些热闹，账上却清爽。', effects: [resource('money', 1), reputation(1), ties(-1), flag('duanwu-ledger')] },
    ],
  },
  {
    id: 'life-new-year',
    family: 'life',
    basis: 'inference',
    source: newYearSource,
    historyNote: '史实：唐人岁除守岁、设庭燎、置酒奏乐，见《资治通鉴》卷二〇九景龙二年条。推断：农家院中烧竹、分肉与守到天明的做法为游戏推演；富室与官宦以庭燎、年酒、周济佃户族邻过年，亦属推演；虚构：对白与选择。',
    stages: ['youth', 'young', 'middle', 'elder'],
    seasons: ['winter'],
    priority: 32,
    weight: 5,
    cooldownDays: 330,
    maxPerLife: 3,
    chancePerLife: 0.8,
    requires: { ageMin: 12 },
    title: '岁除守岁',
    text: {
      default: '腊月三十，天黑得早。院里点起一堆火，桌上摆着仅有的几样吃食。老人说这一夜要守到天明，火不能灭；家里小的困得直点头，还惦记着门外那挂烧竹。锅里炖着一点肉，香气在院里绕来绕去，邻家的门也开着。',
      'origin:wealthy': '腊月三十，庄门挂起灯笼，庭中烧着粗竹，火光照到檐下。厨下炖着年肉，庄客与佃户家的孩子都来领一份。管事把一年的账本捧来，请你趁着守岁核个大概。屋里暖，门外风紧，你既想让上下都过个丰足年，也知道开春还有一笔笔用度等着。',
      'origin:gentry': '腊月三十，祠堂里的灯先点亮，族人按长幼辞岁。庭中烧竹，设酒守夜；厨下分肉，先送族中孤寡与邻家。门客说起县里官署已封印，来年考课与家事都要早做打算。你坐在火边，听远处爆竹零星，心里盘算着这一夜该守到几更。',
      'status:official': '腊月三十，官署封印，你回到宅中。祠堂里的灯先点亮，族人按长幼辞岁；庭中烧竹，设酒守夜。厨下分肉，先送族中孤寡与邻家。门客说起开春的考课与几件旧案，你坐在火边听远处爆竹零星，知道这一夜既要守岁，也要把来年的事想清。',
    },
    options: [
      { id: 'watch', title: '一家人守岁到天亮，火不灭', requires: commoner, days: 2, outcome: '你添了几回柴，孩子在你怀里睡过去。天蒙蒙亮时，院里的火还剩一点红。', effects: [health(-1), ties(2), flag('kept-new-year-watch')] },
      { id: 'sleep', title: '让小的先睡，自己添火守到半夜', requires: commoner, days: 1, outcome: '你把小的抱进屋，回来把火压小，坐到半夜才歇。院里静下来，远处有零星的爆竹声。', effects: [health(1), ties(1)] },
      { id: 'share', title: '把锅里仅有的一点肉分给隔壁孤老', requires: { ...commoner, minResource: { food: 1 } }, days: 2, outcome: '你端了一碗过去，老人接碗时手有些抖。回来时锅里的汤还温着，家里人没有埋怨。', effects: [resource('food', -1), ties(3), reputation(1), flag('new-year-shared')] },
      { id: 'wealthy-feast', title: '设庭燎摆年酒，与庄客佃户同守岁', requires: wealthy, days: 2, outcome: '庭中火烧得旺，年酒一坛坛抬出来。庄客与佃户轮流来坐，说今年的租子与来年的种子。你陪到后半夜，账本还摊在案上。', effects: [resource('food', -2), resource('money', -1), ties(4), reputation(1), flag('kept-new-year-watch')] },
      { id: 'wealthy-gift', title: '给庄上孤寡与佃户送年肉', requires: wealthy, days: 2, outcome: '你让人把年肉切成份，挨户送到孤寡与佃户门上。回庄时天已经黑透，厨下给你留的那一碗还温着。', effects: [resource('money', -2), resource('food', -1), ties(3), reputation(2), flag('new-year-shared')] },
      { id: 'wealthy-ledger', title: '守岁核庄铺旧账，裁掉来年浮费', requires: wealthy, days: 2, outcome: '你守着火把旧账一页页翻过，划掉几笔不必再支的浮费。天亮时眼睛发涩，管事却把新一年的用度理出了眉目。', effects: [resource('money', 2), health(-1), flag('new-year-ledger')] },
      { id: 'elite-clan', title: '祠堂辞岁后与族人守夜', requires: elite, days: 2, outcome: '你先到祠堂辞岁，再回庭中与族人守夜。火一直添到天明，长者说了几件旧事，小辈们听得不肯去睡。', effects: [resource('money', -1), ties(3), reputation(1), flag('kept-new-year-watch')] },
      { id: 'elite-poor', title: '以年肉周济族中贫户与邻家', requires: elite, days: 2, outcome: '你让厨下把年肉分出一半，先送族中贫户，再送几户邻家。自家的桌上少了些，门外的谢声却一直没断。', effects: [resource('food', -1), resource('money', -1), reputation(2), ties(2), flag('new-year-shared')] },
      { id: 'elite-letters', title: '闭门写贺岁书与来年条陈', requires: elite, days: 2, outcome: '你没有赴几处年酒，只在灯下写贺岁书与来年的条陈。写完时火已矮了，案上的纸却比往年都厚。', effects: [learning(1), reputation(1), health(-1), flag('new-year-letters')] },
    ],
  },
  {
    id: 'life-chongyang',
    family: 'life',
    basis: 'inference',
    source: chongyangSource,
    historyNote: '史实：唐人重重阳，宫廷有曲江赐宴、赋诗，见《唐会要》卷二十九贞元四年条；晋纪重阳、禳除旧俗亦见同卷。推断：农家登坡、采菊、插茱萸为游戏推演；富室以菊酒犒庄客、官宦赴宴赋诗与周济族老，同为推演；虚构：对白与选择。',
    stages: ['youth', 'young', 'middle', 'elder'],
    seasons: ['autumn'],
    priority: 29,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 1,
    chancePerLife: 0.7,
    requires: { ageMin: 12 },
    title: '九月九，坡上的菊',
    text: {
      default: '九月九，坡上的菊开了一片。老人说重阳要登高，插茱萸，饮一点菊酒；县里也有人家结伴去坡上。家里的活还没收完，场上的粟只翻了一半。你站在门口，看日头正好，孩子在院里追一只鸡，笑声一阵阵传过来。',
      'origin:wealthy': '九月九，庄后坡上的菊开得正好。管事早早备下菊酒、茱萸与几盒糕，庄客说今年收成不坏，正该登高散一散。铺面也有人来请，说重阳前后客商走动，若把新菊与酒送进城，能卖个好价。你站在庄门前，看日头高，风里已有凉意。',
      'origin:gentry': '九月九，庭中菊开，案上摆着茱萸与菊酒。族人约好同去坡上登高，县里同僚也有曲江宴集的传闻。门客提醒，重阳前后人情往来最密，既要顾族中长幼，也要斟酌哪些帖子该回、哪些礼该收。你看着日头，心里先排了一遍今日的去处。',
      'status:official': '九月九，庭中菊开，案上摆着茱萸与菊酒。族人约好同去坡上登高，官署同僚也有曲江宴集的传闻。门客提醒，重阳前后人情往来最密，既要顾族中长幼，也要斟酌哪些帖子该回、哪些礼该收。你把今日的公文理过一遍，才起身更衣。',
    },
    options: [
      { id: 'climb', title: '带家人登坡，采一把菊回来', requires: commoner, days: 3, outcome: '坡上的风比村里凉。你采了一把菊，给孩子插了茱萸，回来时腿有些酸，心里却松快。', effects: [health(1), ties(2), flag('climbed-chongyang')] },
      { id: 'sell', title: '采菊去集上换几个钱', requires: commoner, days: 2, outcome: '你把菊扎成小把，在集上换了几个铜钱。回来时天已经擦黑，秋收的活落下半日。', effects: [resource('money', 1), health(-1), flag('sold-chrysanthemum')] },
      { id: 'home', title: '不登高，在家把秋收的活收尾', requires: commoner, days: 2, outcome: '你把场上的粟又翻了一遍，赶在天黑前收进仓。夜里听见邻家说坡上的菊开得好。', effects: [resource('food', 1), health(1)] },
      { id: 'wealthy-climb', title: '携家眷登坡，设菊酒犒庄客', requires: wealthy, days: 3, outcome: '车马停在坡下，菊酒与糕分给跟来的庄客。孩子插着茱萸跑在前头，你走到坡顶，看见自家的田与铺面都在眼底。', effects: [resource('food', -1), ties(3), health(1), flag('climbed-chongyang')] },
      { id: 'wealthy-market', title: '把新菊菊酒送铺面应节发卖', requires: wealthy, days: 2, outcome: '你让人把坡上采的菊与新酿的菊酒送进城。节前铺面正缺这些，账上添了一笔进项，庄上却只登了半日坡。', effects: [resource('food', -1), resource('money', 3), flag('sold-chrysanthemum')] },
      { id: 'wealthy-gift', title: '备茱萸菊酒分送邻庄长者', requires: wealthy, days: 2, outcome: '你让管事把茱萸与菊酒分成份，送到邻庄几位长者门上。东西不重，话却说得体面，往后庄界上的事也好商量。', effects: [resource('money', -2), ties(2), reputation(2), flag('chongyang-gift')] },
      { id: 'elite-climb', title: '与族人登高，依长幼分菊酒', requires: elite, days: 3, outcome: '族人按长幼上山，你在坡顶把菊酒一盏盏分下去。风把衣角吹得响，长辈说起旧年重阳，小辈们只在旁边笑。', effects: [ties(3), health(1), reputation(1), flag('climbed-chongyang')] },
      { id: 'elite-banquet', title: '赴县中重阳宴集，赋诗纪事', requires: elite, days: 2, outcome: '你赴了县中的重阳宴集，席上分韵赋诗。诗不算最好，却也没有失礼，回来时袖里多了几张贴子。', effects: [resource('money', -1), learning(1), reputation(2), flag('chongyang-banquet')] },
      { id: 'elite-poor', title: '省下宴费周济族中贫老', requires: elite, days: 2, outcome: '你推了两处宴集，把省下的钱换成米与菊酒，送到族中贫老家里。重阳的坡没有登，门内的长辈却都念你的好。', effects: [resource('money', -2), ties(2), reputation(2), flag('chongyang-poor')] },
    ],
  },
]
