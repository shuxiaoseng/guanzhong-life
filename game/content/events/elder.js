import { effect } from '../effect.js'
import { resolveChild } from '../../events.js'

// 五十岁以后的事：儿女成家、孙辈、故人、家底。
// 这些场景不替代农事、窑事与公事，只在年龄和家口都走到那一步时出现。
const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const stat = (key, delta) => effect('stat', { key, delta })
const reputation = delta => effect('reputation', { delta })
const person = (id, value) => effect('person', { id, value })


const livingPartner = state => {
  const id = state.household?.partnerId
  return Boolean(id && state.people?.[id] && state.people[id].dead !== true)
}
const hasKin = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child) || livingPartner(state)
const kinLabel = state => ((state.household?.children?.length ?? 0) > 0 || state.world?.flags?.child) ? '孩子' : livingPartner(state) ? '老伴' : '邻家后生'

export const elderEvents = [
  {
    id: 'elder-child-marriage',
    basis: 'fiction',
    historyNote: '儿女成家、分屋拨田与备礼为游戏虚构；唐代婚配年龄、良贱界限与家产分割需按《唐律疏议》户婚条及户籍资料另核，本事件只写一家人的取舍。',
    stages: ['middle', 'elder'], location: 'home',
    priority: 52, weight: 4, cooldownDays: 720, maxPerLife: 3,
    requires: { ageMin: 40, ageMax: 65, unmarriedChildAgeMin: 18 },
    title: '孩子的婚事',
    text: '媒人来了两回，说对方人家门第相当，只是礼钱和住处还要先说明白。孩子坐在灶边，没有插话。你手里有半间空屋、几亩薄田，也有一笔还没还清的旧账。婚事办到哪一步，今天得给一句准话。',
    options: [
      {
        id: 'betrothal', title: '备下礼钱，先把婚事定下来',
        requires: { minResource: { money: 2 } }, days: 4,
        outcome: '你把钱数出来，又请人写了庚帖。两家把日子定在秋后，屋里开始腾地方。',
        effects: state => {
          const childId = resolveChild(state, { minAge: 18, role: 'eldest', unmarried: true })
          return [resource('money', -2), flag('child-married'), ties(2), reputation(1),
            person(childId, { trust: 66, facts: { married: true } }),
            effect('household', { value: { addMarriedChild: childId } })]
        },
      },
      {
        id: 'split-room', title: '把半间屋和几亩田分给孩子', days: 5,
        outcome: '你把东屋腾空，又指了靠渠的一块田。孩子接过契纸，连夜把门框修了一遍。',
        effects: state => {
          const childId = resolveChild(state, { minAge: 18, role: 'eldest', unmarried: true })
          return [flag('child-married'), flag('child-got-house'), resource('food', -1), ties(2),
            person(childId, { trust: 64, facts: { married: true, gotHouse: true } }),
            effect('household', { value: { addMarriedChild: childId } })]
        },
      },
      {
        id: 'simple', title: '婚事从简，只请两桌近亲', days: 3,
        outcome: '没有吹打，也没有大车。两桌人吃完，孩子的铺盖就搬进了西屋。',
        effects: state => {
          const childId = resolveChild(state, { minAge: 18, role: 'eldest', unmarried: true })
          return [flag('child-married'), flag('child-married-simple'), ties(1), health(-1),
            person(childId, { trust: 60, facts: { married: true } }),
            effect('household', { value: { addMarriedChild: childId } })]
        },
      },
    ],
  },
  {
    id: 'elder-grandchild',
    basis: 'fiction',
    historyNote: '添孙、带孙与教认谷种字纸为游戏虚构；唐代家庭生育、抚养与家户结构需按户籍资料另核，本事件只写檐下的半日。',
    stages: ['middle', 'elder'], location: 'home',
    priority: 54, weight: 4, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 52, flag: 'child-married' },
    title: '院里添了孙辈',
    text: '孩子抱回来一个小的，裹在旧布里，眼睛还没有全睁开。屋里一下子多了哭声和尿布，粮袋和柴火都要重新算。你伸手去接，先想起自己当年抱孩子时手有多笨。',
    options: [
      {
        id: 'seed', title: '抱着孙辈在檐下认一认谷种', days: 2,
        outcome: '你把几粒粟摊在手心，让他抓。他抓不住，只把手指塞进嘴里。你笑了，又怕吵醒他。',
        effects: state => {
          const childId = state.household?.marriedChildId ?? resolveChild(state, { minAge: 18, role: 'eldest' })
          return [flag('grandchild'), health(1), ties(2), person(childId, { trust: 64 })]
        },
      },
      {
        id: 'paper', title: '把旧字纸摊开，念给他听', days: 2,
        outcome: '你念了两句，他听不懂，却盯着纸上的墨看。窗外有人走过，你放低了声音。',
        effects: state => {
          const childId = state.household?.marriedChildId ?? resolveChild(state, { minAge: 18, role: 'eldest' })
          return [flag('grandchild'), stat('learning', 1), ties(1), person(childId, { trust: 62 })]
        },
      },
      {
        id: 'mud', title: '让他抓一把和好的泥', days: 2,
        outcome: '泥是凉的，他先缩手，又伸过去按了个印。你把那个小印留在窗台上，没有舍得抹平。',
        effects: state => {
          const childId = state.household?.marriedChildId ?? resolveChild(state, { minAge: 18, role: 'eldest' })
          return [flag('grandchild'), stat('craft', 1), health(1), person(childId, { trust: 62 })]
        },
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
        effects: [flag('old-friend-gone'), flag('old-friend-attended'), health(-1), ties(2), reputation(1)],
      },
      {
        id: 'help', title: '帮着后辈把丧事里的重活做了',
        requires: { minStat: { ties: 40 } }, days: 3,
        outcome: '你帮着抬了桌凳，又看着后辈把账记下。忙完坐在门槛上，半天没有起身。',
        effects: [flag('old-friend-gone'), flag('old-friend-attended'), flag('old-friend-helped'), health(-2), ties(3), reputation(2)],
      },
      {
        id: 'sit', title: '不去，只在门前坐半日', days: 1,
        outcome: '你坐在门前，听见村东的唢呐断断续续。日头偏西，声音停了，你还坐着。',
        effects: [flag('old-friend-gone'), flag('old-friend-mourned-home'), ties(1), health(-1)],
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
        id: 'oral', title: state => `不写字据，把话当面交代给${hasKin(state) ? kinLabel(state) : '邻家后生'}`, days: 3,
        outcome: state => hasKin(state)
          ? `你把${kinLabel(state)}叫到床前，一桩一桩说。对方听得慢，你又从头说了一遍，直到点头。`
          : '你把邻家后生叫到床前，一桩一桩说。他听得慢，你又从头说了一遍，直到他点头，才让他去请里正做个见证。',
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
    text: state => hasKin(state)
      ? `窗外起了北风，屋里煨着一小盆柴炭。白日里各忙各的，到了夜里才坐在一处。${kinLabel(state)}问起从前的年景和村里的旧人，你手边还放着一件没补完的旧袄。这一晚不赶活，只看怎么打发。`
      : '窗外起了北风，屋里煨着一小盆柴炭。屋里没有别人，你手边放着一件没补完的旧袄，火光照着墙上的旧痕。这一晚不赶活，只看怎么打发。',
    options: [
      {
        id: 'tell', title: '把年轻时见过的年景慢慢讲一遍', days: 2,
        outcome: state => hasKin(state)
          ? '你从早年的收成说到路上的见闻，没添油加醋。屋里人听得安静，炭火落了一层白灰。'
          : '你对着火把早年的收成和路上的见闻说了一遍，没有人接话。炭火落了一层白灰，你添了一把，又坐了一会儿。',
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
  {
    id: 'elder-frail-winter',
    basis: 'fiction',
    historyNote: '唐代乡村老人如何过冬、请医抓药与后辈侍奉，正史只留下零散礼制，具体家户情形无考。本幕的见衰、调养与硬撑均属游戏虚构，只借《唐六典》卷三“六十为老”的生命阶段作背景，不称唐制。',
    stages: ['elder'], seasons: ['winter'], location: 'home',
    priority: 60, weight: 4, cooldownDays: 720, maxPerLife: 2,
    requires: { ageMin: 60, maxHealth: 38, minHealth: 17 },
    title: '入冬见衰',
    text: state => hasKin(state)
      ? `入冬后第一场北风刮过屋脊，你起身时膝盖发软，手也比往年凉得早。灶上还有半锅稀粥，${kinLabel(state)}问你今年要不要请医，你嘴上说不用，心里却知道这一冬比去年难熬。炭盆、汤药和搭手的人，总得先定下一头。`
      : '入冬后第一场北风刮过屋脊，你起身时膝盖发软，手也比往年凉得早。灶上还有半锅稀粥，屋里没有别人，你也没有提请医的事。炭盆、汤药和邻家肯不肯搭手，总得先定下一头。',
    options: [
      {
        id: 'medicine', title: '抓几服药，在热炕上静养过冬',
        requires: { minResource: { money: 2 } }, days: 3,
        outcome: '你请人抓了药，把炕烧得比往年暖。苦味在屋里散了几天，起身时腰背总算松了一些。',
        effects: [resource('money', -2), health(8), flag('elder-winter-recovered')],
      },
      {
        id: 'family-care', title: state => hasKin(state) ? `让家里${kinLabel(state)}接过杂事，按时热汤饭照看` : '请邻家后生搭手，每日送一碗热汤',
        requires: { any: [{ flag: 'child' }, { minStat: { ties: 45 } }] }, days: 4,
        outcome: state => hasKin(state)
          ? `${kinLabel(state)}把担水、劈柴的活接了过去，每日把热汤端到炕边。你少走了几趟路，胸口那口寒气慢慢散开。`
          : '邻家后生每日来担一趟水、送一碗热汤。你少走了几趟路，胸口那口寒气慢慢散开，只是夜里还是冷。',
        effects: [resource('food', -1), health(5), ties(1), flag('elder-winter-cared')],
      },
      {
        id: 'endure', title: state => hasKin(state) ? '不惊动家里人，靠炭盆慢慢熬过去' : '谁也不叫，靠炭盆慢慢熬过去', days: 5,
        outcome: state => hasKin(state) ? '你把炭盆挪近了些，夜里咳醒也不叫人。天暖时还能坐着，只是这一个冬天把底子又磨薄了一层。' : '你把炭盆挪到床边，夜里咳醒就自己坐一会儿。天暖时还能起身，只是这一个冬天把底子又磨薄了一层。',
        effects: [health(-5), flag('elder-winter-endured')],
      },
    ],
  },
  {
    id: 'elder-lamp-low',
    basis: 'fiction',
    historyNote: '临终交代、再看一眼家门与请医续命都是游戏虚构，并非唐代礼制原文。唐人“下寿六十、中寿七十、上寿八十”的寿命分层只作文化背景，具体寿数与家户反应仍由本局推演。',
    stages: ['elder'], urgent: true,
    priority: 96, weight: 4, cooldownDays: 180, maxPerLife: 2,
    requires: { ageMin: 60, any: [{ maxHealth: 16 }, { ageMin: 84 }] },
    title: state => state.character.age >= 80 ? '灯油将尽' : '半生亏空',
    text: state => {
      const kin = hasKin(state)
      if (state.character.age >= 80) {
        return kin
          ? '你已经年过八旬，耳目一天比一天远，屋里的说话声像隔着一层纸。气力收束得很快，这一季连坐久些都吃力。家里人都明白时候到了，只等你把最后的话说完。'
          : '你已经年过八旬，耳目一天比一天远，屋里没有替你记事的人。气力收束得很快，这一季连坐久些都吃力。邻家后生每日来看一眼，你知道时候近了，只是不知道跟谁说。'
      }
      return kin
        ? '这半年你总在夜里醒来，胸口发空，白天走几步也要扶墙。半生操劳积下的亏空在这一季一起浮上来，你自己知道日子不多了。家里人守在门外，不敢先开口。'
        : '这半年你总在夜里醒来，胸口发空，白天走几步也要扶墙。半生操劳积下的亏空在这一季一起浮上来，屋里只有你一个人。邻家后生来送水时问过一句，你说不要紧。'
    },
    options: [
      {
        id: 'gather-kin', title: state => hasKin(state) ? '把家里人叫到榻前，把最后几句话交代清楚' : '把邻家后生叫到榻前，把田界与旧账交代清楚', days: 1,
        outcome: state => hasKin(state)
          ? '你让人把家里人一一叫到榻前，田界、旧账和往后要照应的人都说了。话说得很慢，屋里没有人打断。'
          : '你让邻家后生坐到榻前，把田界、旧账和几件家什一桩桩交代给他。他听得慢，你又从头说了一遍，直到他点头。',
        effects: [flag('peaceful-passing'), flag('final-words-spoken'), health(-30)],
      },
      {
        id: 'look-out', title: '让人扶到门前，再看一眼自家的田垄与村路', days: 1,
        outcome: state => hasKin(state)
          ? `${kinLabel(state)}把你扶到门槛边。田垄在日头下泛着浅黄，村路上有人走过，朝这边望了一眼。你看够了，才让人扶回屋里。`
          : '你自己扶着门框挪到门槛边。田垄在日头下泛着浅黄，村路上有人走过，朝这边望了一眼。你看够了，才慢慢挪回屋里。',
        effects: [flag('peaceful-passing'), flag('last-look-home'), health(-30)],
      },
      {
        id: 'hold-on', title: '请医抓药，再往后撑一程',
        requires: { ageMax: 82, minHealth: 6, minResource: { money: 2 }, notFlag: 'elder-held-on' }, days: 4,
        outcome: state => hasKin(state)
          ? `药煎了一夜，${kinLabel(state)}守在灶边。几天后你能坐起来喝半碗粥，虽知道这是借来的日子，到底又多看了几季庄稼。`
          : '邻家后生替你煎了药，守到天亮才回去。几天后你能坐起来喝半碗粥，虽知道这是借来的日子，到底又多看了几季庄稼。',
        effects: [resource('money', -2), health(12), flag('elder-held-on')],
      },
    ],
  },
  {
    id: 'elder-seventy-banquet',
    basis: 'fiction',
    historyNote: '“人生七十古来稀”是后人对高龄难得的感叹，不能直接当作唐代乡村设宴的礼制。本幕的热面、薄酒与邻里道贺都是游戏虚构，只写一家人活过七十岁的心情。',
    stages: ['elder'], location: 'home',
    priority: 55, weight: 4, maxPerLife: 1,
    requires: { ageMin: 70, minHealth: 20 },
    title: '年过古稀',
    text: state => hasKin(state)
      ? `过了这个年，你就是村里少有的七十岁老人。${kinLabel(state)}说该擀一碗热面，邻家也提了半壶薄酒来。院里的旧凳不够坐，${kinLabel(state)}又去搬了两块石头。你坐在日头里，看他们忙来忙去，忽然想起自己年轻时也觉得七十岁是很远的事。`
      : '过了这个年，你就是村里少有的七十岁老人。你自己擀了一碗热面，邻家提了半壶薄酒来。院里的旧凳不够坐，你把门槛也擦了擦。你坐在日头里，忽然想起自己年轻时也觉得七十岁是很远的事。',
    options: [
      {
        id: 'noodles', title: state => hasKin(state) ? `吃一碗${kinLabel(state)}擀的热面，卧一个蛋` : '吃一碗自己擀的热面，卧一个蛋', days: 2,
        outcome: state => hasKin(state)
          ? `面端上来时还冒着热气，${kinLabel(state)}把唯一的蛋卧在碗底。你吃得很慢，连汤也喝完了。`
          : '面端上来时还冒着热气，你把唯一的蛋卧在碗底。你吃得很慢，连汤也喝完了，灶上还留着一点面汤。',
        effects: [flag('elder-seventy'), health(2), ties(1)],
      },
      {
        id: 'wine', title: '与老邻分饮半壶薄酒，说几句旧话', days: 2,
        outcome: '酒薄，话却长。你们从早年的渠水说到谁家添了孙，日头偏西时才各自回屋。',
        effects: [flag('elder-seventy'), ties(2), health(-1), reputation(1)],
      },
      {
        id: 'quiet', title: '不声张，只在门前晒半日太阳', days: 2,
        outcome: '你把面吃了，把酒留到晚上。门前没有人来，风从麦地那边吹过来，你觉得这样也很好。',
        effects: [flag('elder-seventy'), health(1)],
      },
    ],
  },
  {
    id: 'elder-eighty-sun',
    basis: 'fiction',
    historyNote: '唐代乡里尊老与老人指点田界旧事，只见于礼制与地方惯例的零星记载，具体问答无考。本幕的年轻里正登门、旧界与旧事重提均属游戏虚构，不作制度依据。',
    stages: ['elder'], location: 'home',
    priority: 55, weight: 4, maxPerLife: 1,
    requires: { ageMin: 77, minHealth: 18 },
    title: '村里最老的人',
    text: '同辈的人这些年陆续走了，村口晒太阳的位置换了后生。年轻里正拿着一卷旧簿来问几十年前的田界，又有人来问早年渠口在哪、谁家和谁家换过工。你记得的未必都对，可村里如今只剩你还见过那些旧事。',
    options: [
      {
        id: 'old-boundary', title: '指着旧界石，把几十年前的地界说清楚', days: 2,
        outcome: '你让人扶着走到地头，摸着那块半埋的石头，把几家田界一处处说过去。里正蹲在地上记了很久。',
        effects: [flag('elder-eighty'), ties(1), reputation(1), health(-1)],
      },
      {
        id: 'old-stories', title: '把旧人旧事慢慢讲给年轻人听', days: 2,
        outcome: '你从早年的渠水讲到兵灾那年，年轻人听得安静。讲到后来，你自己也分不清哪些是亲见，哪些是听来的。',
        effects: [flag('elder-eighty'), ties(2), stat('learning', 1)],
      },
      {
        id: 'rest', title: '说不动了，让他们自己去问后来的人', days: 2,
        outcome: '你摆摆手，让他们去问还在地里做活的人。日头照在门槛上，你靠着门框闭了一会儿眼。',
        effects: [flag('elder-eighty'), health(2)],
      },
    ],
  },
]
