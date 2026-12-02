import { effect } from '../effect.js'

// 五十岁以后的事：儿女成家、孙辈、故人、家底。
// 这些场景不替代农事、窑事与公事，只在年龄和家口都走到那一步时出现。
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const stat = (key, delta) => effect('stat', { key, delta })
const reputation = delta => effect('reputation', { delta })
const person = (id, value) => effect('person', { id, value })

export const elderEvents = [
  {
    id: 'elder-child-marriage',
    basis: 'fiction',
    historyNote: '儿女成家、分屋拨田与备礼为游戏虚构；唐代婚配年龄、良贱界限与家产分割需按《唐律疏议》户婚条及户籍资料另核，本事件只写一家人的取舍。',
    stages: ['middle', 'elder'], location: 'home',
    priority: 52, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 40, ageMax: 65, minChildAge: 18 },
    title: '孩子的婚事',
    text: '媒人来了两回，说对方人家门第相当，只是礼钱和住处还要先说明白。孩子坐在灶边，没有插话。你手里有半间空屋、几亩薄田，也有一笔还没还清的旧账。婚事办到哪一步，今天得给一句准话。',
    options: [
      {
        id: 'betrothal', title: '备下礼钱，先把婚事定下来',
        requires: { minResource: { money: 2 } }, days: 4,
        outcome: '你把钱数出来，又请人写了庚帖。两家把日子定在秋后，屋里开始腾地方。',
        effects: [
          resource('money', -2), flag('child-married'), ties(2), reputation(1),
          person('child', { trust: 66, facts: { married: true } }),
        ],
      },
      {
        id: 'split-room', title: '把半间屋和几亩田分给孩子', days: 5,
        outcome: '你把东屋腾空，又指了靠渠的一块田。孩子接过契纸，连夜把门框修了一遍。',
        effects: [
          flag('child-married'), flag('child-got-house'), resource('food', -1), ties(2),
          person('child', { trust: 64, facts: { married: true, gotHouse: true } }),
        ],
      },
      {
        id: 'simple', title: '婚事从简，只请两桌近亲', days: 3,
        outcome: '没有吹打，也没有大车。两桌人吃完，孩子的铺盖就搬进了西屋。',
        effects: [
          flag('child-married'), flag('child-married-simple'), ties(1), health(-1),
          person('child', { trust: 60, facts: { married: true } }),
        ],
      },
    ],
  },
  {
    id: 'elder-grandchild',
    basis: 'fiction',
    historyNote: '添孙、带孙与教认谷种字纸为游戏虚构；唐代家庭生育、抚养与家户结构需按户籍资料另核，本事件只写檐下的半日。',
    stages: ['middle', 'elder'], location: 'home',
    priority: 54, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 52, any: [{ flag: 'child-married' }, { minChildAge: 20 }] },
    title: '院里添了孙辈',
    text: '孩子抱回来一个小的，裹在旧布里，眼睛还没有全睁开。屋里一下子多了哭声和尿布，粮袋和柴火都要重新算。你伸手去接，先想起自己当年抱孩子时手有多笨。',
    options: [
      {
        id: 'seed', title: '抱着孙辈在檐下认一认谷种', days: 2,
        outcome: '你把几粒粟摊在手心，让他抓。他抓不住，只把手指塞进嘴里。你笑了，又怕吵醒他。',
        effects: [flag('grandchild'), health(1), ties(2), person('child', { trust: 64 })],
      },
      {
        id: 'paper', title: '把旧字纸摊开，念给他听', days: 2,
        outcome: '你念了两句，他听不懂，却盯着纸上的墨看。窗外有人走过，你放低了声音。',
        effects: [flag('grandchild'), stat('learning', 1), ties(1), person('child', { trust: 62 })],
      },
      {
        id: 'mud', title: '让他抓一把和好的泥', days: 2,
        outcome: '泥是凉的，他先缩手，又伸过去按了个印。你把那个小印留在窗台上，没有舍得抹平。',
        effects: [flag('grandchild'), stat('craft', 1), health(1), person('child', { trust: 62 })],
      },
    ],
  },
  {
    id: 'elder-old-friend',
    basis: 'fiction',
    historyNote: '老邻故人离世、送灵与帮衬后辈为游戏虚构；唐代乡里丧葬、互助与老人处境需按礼制及地方资料另核，本事件只写一个人去或不去。',
    stages: ['middle', 'elder'], location: 'home',
    priority: 50, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 55 },
    title: '老熟人走了一个',
    text: '有人捎话来，说当年换过工、同过窗的老邻故人夜里走了。灵棚搭在村东，去的人不多。你翻出一件干净衣裳，又想起许多年前一起做过的那点活。去不去，怎么去，今天要定。',
    options: [
      {
        id: 'go', title: '去灵前站一会儿，送他一程', days: 2,
        outcome: '你在灵前站了半日，没有哭，也没有多说。回来时把路上的土在门槛上蹭干净了。',
        effects: [flag('old-friend-gone'), health(-1), ties(2), reputation(1)],
      },
      {
        id: 'help', title: '帮着后辈把丧事里的重活做了',
        requires: { minStat: { ties: 40 } }, days: 3,
        outcome: '你帮着抬了桌凳，又看着后辈把账记下。忙完坐在门槛上，半天没有起身。',
        effects: [flag('old-friend-gone'), flag('old-friend-helped'), health(-2), ties(3), reputation(2)],
      },
      {
        id: 'sit', title: '不去，只在门前坐半日', days: 1,
        outcome: '你坐在门前，听见村东的唢呐断断续续。日头偏西，声音停了，你还坐着。',
        effects: [flag('old-friend-gone'), ties(1), health(-1)],
      },
    ],
  },
  {
    id: 'elder-will-ledger',
    basis: 'fiction',
    historyNote: '立分家字据、交代旧账与身后规矩为游戏虚构；唐代家产分割、遗嘱与里正见证需按律令及出土文书另核，本事件只写一个人趁眼还没花时把话说明白。',
    stages: ['elder'], location: 'home',
    priority: 56, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 60 },
    title: '趁眼还没花，把家底理一理',
    text: '眼还没有全花，手也还能握笔。田界、旧账、几件家什和身后要守的规矩，都还散在门后的木板上。请里正来当面立一张字据，或自己动笔写清，都可以；再拖几年，怕就说不明白了。',
    options: [
      {
        id: 'clerk', title: '请里正来，当面把字据立下',
        requires: { minResource: { money: 1 } }, days: 4,
        outcome: '里正把田界、旧账和分拨的话一行行写下，又让在场的人按了指印。纸收进木匣，你心里空出一块。',
        effects: [resource('money', -1), flag('elder-settled-house'), reputation(1), ties(1)],
      },
      {
        id: 'self', title: '自己动笔，把田界和旧账写清',
        requires: { minStat: { learning: 35 } }, days: 5,
        outcome: '你写得慢，遇到拿不准的数目就停下来想。写到最后一行，手腕发酸，灯芯也短了一截。',
        effects: [flag('elder-settled-house'), stat('learning', 1), ties(2)],
      },
      {
        id: 'oral', title: '不写字据，把话当面交代给后辈', days: 3,
        outcome: '你把后辈叫到床前，一桩一桩说。他听得慢，你又从头说了一遍，直到他点头。',
        effects: [flag('elder-settled-house'), flag('elder-settled-oral'), ties(2)],
      },
    ],
  },
  {
    id: 'elder-winter-hearth',
    basis: 'fiction',
    historyNote: '冬夜围炉话旧与缝补旧物为游戏虚构；唐代乡村家户冬藏与养老起居需按礼制及户籍资料另核，本事件只写深冬一晚。',
    stages: ['elder'], seasons: ['winter'], location: 'home',
    priority: 49, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 63 },
    title: '冬夜围着炭盆',
    text: '窗外起了北风，屋里煨着一小盆柴炭。白日里各忙各的，到了夜里才坐在一处。年轻一辈问起从前的年景和村里的旧人，你手边还放着一件没补完的旧袄。这一晚不赶活，只看怎么打发。',
    options: [
      {
        id: 'tell', title: '把年轻时见过的年景慢慢讲一遍', days: 2,
        outcome: '你从早年的收成说到路上的见闻，没添油加醋。屋里人听得安静，炭火落了一层白灰。',
        effects: [flag('elder-hearth-told'), ties(2), reputation(1)],
      },
      {
        id: 'mend', title: '借着火光，把旧袄和麻袋补好', days: 2,
        outcome: '针脚比年轻时粗了些，好歹结实。补完折好放在炕头，开春家里还能接着用。',
        effects: [flag('elder-hearth-mended'), resource('food', 1), health(1)],
      },
      {
        id: 'sleep', title: '添一把灰压住火，早些歇下', days: 2,
        outcome: '你把炭火拨进灰里，吹了灯。这一觉睡得沉，醒来时窗纸已经发白。',
        effects: [health(3)],
      },
    ],
  },
  {
    id: 'elder-spring-eaves',
    basis: 'fiction',
    historyNote: '老人门前看春耕与乡邻问候为游戏虚构；唐代乡里尊老与农时节候背景见《唐六典》及地方资料，本事件只写门前半日。',
    stages: ['elder'], seasons: ['spring', 'autumn'], location: 'home',
    priority: 48, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 66 },
    title: '坐在门前看人下地',
    text: '日头暖了些，你搬了张矮凳坐在檐下。村路上有扛锄头的，也有推车赶集的，经过门口时都放慢脚步叫你一声。你不用再赶着下地，只看这一季的风色和土气，心里还算得清早晚。',
    options: [
      {
        id: 'advise', title: '顺口提两句今年的水路与节气', days: 2,
        outcome: '后生停下听了半晌，记住了哪几日该先看渠口。你目送他们走远，晒够了日头才回屋。',
        effects: [flag('elder-eaves-advised'), ties(2), reputation(1)],
      },
      {
        id: 'errand', title: '托赶集的熟人顺路捎一点盐茶',
        requires: { minResource: { money: 1 } }, days: 2,
        outcome: '傍晚熟人回来，把纸包递到你手里，没多收跑腿钱。你们在门口说了几句集上的新价。',
        effects: [resource('money', -1), health(2), ties(1)],
      },
      {
        id: 'sun', title: '什么也不交代，晒着日头静坐半日', days: 2,
        outcome: '风从麦地那边吹过来，檐下的麻雀落了又起。坐到晌午，肩膀比早上松快了许多。',
        effects: [health(2)],
      },
    ],
  },
]
