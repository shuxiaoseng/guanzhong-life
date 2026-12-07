import { effect } from '../effect.js'

// 岁时四幕：中和、端午、岁除、重阳。制度骨架有馆藏史料出处，
// 村社里的角黍、艾、守岁火与登高细节按唐人岁时风俗推演，不写成全国通制。
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const health = delta => effect('health', { delta })
const reputation = delta => effect('reputation', { delta })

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
    historyNote: '史实：贞元五年敕以二月一日为中和节，村社作中和酒、祭句芒、聚会宴乐，见《唐会要》卷二十九。推断：出粮、赠尺刀与分酒的具体村社做法为游戏推演；虚构：对白与选择。',
    stages: ['young', 'middle', 'elder'],
    seasons: ['spring'],
    priority: 30,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 1,
    chancePerLife: 0.7,
    requires: { ageMin: 12, not: { yearMax: 789 } },
    title: '中和酒与句芒',
    text: '二月一日，里正把新敕念了一遍：这一日叫中和节，村社要酿中和酒、祭句芒神，祈一年谷事。社树下支起锅，家家出一点粮，士庶还兴互赠尺刀。有人把去年收的黍种捧出来，说今年要换一块坡地试试。你手里也有一份要出。',
    options: [
      { id: 'join', title: '出一份粮，去社树下祭句芒、分酒', requires: { minResource: { food: 1 } }, days: 2, outcome: '你把粮倒进公斗，跟着众人祭了句芒，分到一勺中和酒。酒薄，祈年的话却说得认真。', effects: [resource('food', -1), ties(3), health(1), flag('joined-zhonghe')] },
      { id: 'knife', title: '打一把小尺刀送给邻家，不去吃酒', requires: { minResource: { money: 1 } }, days: 2, outcome: '你请铁匠打了一把小尺刀，用布包好送到邻家。对方回赠一升粟种，说开春一起下地。', effects: [resource('money', -1), ties(2), flag('zhonghe-knife')] },
      { id: 'skip', title: '家里紧，关起门来过自己的日子', days: 1, outcome: '你没有去社树底下。外头的鼓声和酒气隔着门板传进来，你把仓里的粮又数了一遍。', effects: [resource('food', 1), flag('skipped-zhonghe')] },
    ],
  },
  {
    id: 'life-duanwu',
    family: 'life',
    basis: 'inference',
    source: duanwuSource,
    historyNote: '史实：端午为唐人所重，宫廷每岁端午有四方进奉，见《唐会要》卷二十九。推断：村社采艾、系五色丝、包角黍与河下竞渡的地方形态为游戏推演；虚构：对白与选择。',
    stages: ['youth', 'young', 'middle', 'elder'],
    seasons: ['summer'],
    priority: 31,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 2,
    chancePerLife: 0.8,
    requires: { ageMin: 12 },
    title: '五月五，角黍与艾',
    text: '五月五，天刚亮就有人去坡上采艾。家里把艾插在门楣，给小的系五色丝；河下有人赛船，鼓声一阵阵传上来。角黍要包，艾要分，地里的草也等着人薅。家里把去年攒的黍米舀了半升，说一年只这一次。',
    options: [
      { id: 'zongzi', title: '包一锅角黍，分给邻家孩子', requires: { minResource: { food: 1 } }, days: 2, outcome: '你把角黍分给门口几个孩子，自己家只留了两只。邻家女人第二天送来一把新艾。', effects: [resource('food', -1), ties(2), flag('duanwu-zongzi')] },
      { id: 'race', title: '去河下看竞渡，给家里小的买一根彩线', requires: { minResource: { money: 1 } }, days: 2, outcome: '河下挤满了人，鼓声催得船头一起一落。孩子攥着彩线，回来路上一直没松手。', effects: [resource('money', -1), ties(1), health(1), flag('duanwu-race')] },
      { id: 'weed', title: '不过节，趁天好下地薅草', days: 1, outcome: '你一个人在田里薅到晌午。回来时门楣上的艾已经蔫了，锅里没有角黍。', effects: [resource('food', 1), health(-1), flag('duanwu-work')] },
    ],
  },
  {
    id: 'life-new-year',
    family: 'life',
    basis: 'inference',
    source: newYearSource,
    historyNote: '史实：唐人岁除守岁、设庭燎、置酒奏乐，见《资治通鉴》卷二〇九景龙二年条。推断：农家院中烧竹、分肉与守到天明的做法为游戏推演；虚构：对白与选择。',
    stages: ['youth', 'young', 'middle', 'elder'],
    seasons: ['winter'],
    priority: 32,
    weight: 5,
    cooldownDays: 330,
    maxPerLife: 3,
    chancePerLife: 0.8,
    requires: { ageMin: 12 },
    title: '岁除守岁',
    text: '腊月三十，天黑得早。院里点起一堆火，桌上摆着仅有的几样吃食。老人说这一夜要守到天明，火不能灭；家里小的困得直点头，还惦记着门外那挂烧竹。锅里炖着一点肉，香气在院里绕来绕去，邻家的门也开着。',
    options: [
      { id: 'watch', title: '一家人守岁到天亮，火不灭', days: 2, outcome: '你添了几回柴，孩子在你怀里睡过去。天蒙蒙亮时，院里的火还剩一点红。', effects: [health(-1), ties(2), flag('kept-new-year-watch')] },
      { id: 'sleep', title: '让小的先睡，自己添火守到半夜', days: 1, outcome: '你把小的抱进屋，回来把火压小，坐到半夜才歇。院里静下来，远处有零星的爆竹声。', effects: [health(1), ties(1)] },
      { id: 'share', title: '把锅里仅有的一点肉分给隔壁孤老', requires: { minResource: { food: 1 } }, days: 2, outcome: '你端了一碗过去，老人接碗时手有些抖。回来时锅里的汤还温着，家里人没有埋怨。', effects: [resource('food', -1), ties(3), reputation(1), flag('new-year-shared')] },
    ],
  },
  {
    id: 'life-chongyang',
    family: 'life',
    basis: 'inference',
    source: chongyangSource,
    historyNote: '史实：唐人重重阳，宫廷有曲江赐宴、赋诗，见《唐会要》卷二十九贞元四年条；晋纪重阳、禳除旧俗亦见同卷。推断：农家登坡、采菊、插茱萸为游戏推演；虚构：对白与选择。',
    stages: ['youth', 'young', 'middle', 'elder'],
    seasons: ['autumn'],
    priority: 29,
    weight: 5,
    cooldownDays: 900,
    maxPerLife: 1,
    chancePerLife: 0.7,
    requires: { ageMin: 12 },
    title: '九月九，坡上的菊',
    text: '九月九，坡上的菊开了一片。老人说重阳要登高，插茱萸，饮一点菊酒；县里也有人家结伴去坡上。家里的活还没收完，场上的粟只翻了一半。你站在门口，看日头正好，孩子在院里追一只鸡，笑声一阵阵传过来。',
    options: [
      { id: 'climb', title: '带家人登坡，采一把菊回来', days: 3, outcome: '坡上的风比村里凉。你采了一把菊，给孩子插了茱萸，回来时腿有些酸，心里却松快。', effects: [health(1), ties(2), flag('climbed-chongyang')] },
      { id: 'sell', title: '采菊去集上换几个钱', days: 2, outcome: '你把菊扎成小把，在集上换了几个铜钱。回来时天已经擦黑，秋收的活落下半日。', effects: [resource('money', 1), health(-1), flag('sold-chrysanthemum')] },
      { id: 'home', title: '不登高，在家把秋收的活收尾', days: 2, outcome: '你把场上的粟又翻了一遍，赶在天黑前收进仓。夜里听见邻家说坡上的菊开得好。', effects: [resource('food', 1), health(1)] },
    ],
  },
]
