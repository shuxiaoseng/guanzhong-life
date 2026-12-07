import { effect } from '../effect.js'
import { hasChild } from '../../events.js'

// 16 岁开局：不写童年，只给成年后第一段可走的路。
export const adultStory = [
  {
    id: 'story-adult-start', story: true, line: 'adult', roles: ['farmer', 'potter'],
    requires: { ageMin: 16, ageMax: 18 }, basis: 'fiction',
    historyNote: '十六岁自己拿主意的场景为游戏虚构；唐代成丁、分家与谋生选择需另核，本幕只给成年开局一个入口。',
    title: '十六岁这年，家里让你自己拿主意',
    text: '你已经能顶半个劳力。父亲说，往后的路不能一直跟着他走；母亲把家里的现钱和粮数说了一遍。本行的活、县里的短工、镇上的书，都摆在眼前。',
    options: [
      { id: 'stay', title: '留在本行，先把家业接稳', days: 1, next: 'story-adult-year', outcome: '你留下来，接过家里最熟的那份活。', effects: [effect('flag', { key: 'adult-stayed' }), effect('resource', { key: 'food', delta: 1 })] },
      { id: 'county', title: '去县里找一份短工', days: 2, next: 'story-adult-year', outcome: '你背着一小包干粮去了县里，先找能当天结钱的活。', effects: [effect('flag', { key: 'adult-county' }), effect('resource', { key: 'money', delta: 2 })] },
      { id: 'study', title: '找先生问一问，能不能读书', days: 2, next: 'story-adult-year', outcome: '先生看了看你的手，说先来听几晚，束脩以后再算。', effects: [effect('flag', { key: 'adult-study' }), effect('stat', { key: 'learning', delta: 4 }), effect('study', { value: { stage: 'curious' } })] },
      { id: 'army', title: '去县门看看募兵的消息', days: 2, next: 'story-adult-year', outcome: '募兵的榜已经旧了，你还是把上面的字看了一遍。', effects: [effect('flag', { key: 'adult-army' })] },
    ],
  },
  {
    id: 'story-adult-year', story: true, line: 'adult', roles: ['farmer', 'potter'],
    requires: { ageMin: 18, ageMax: 22 }, basis: 'fiction',
    source: { title: '项目史料整理《唐代出身职业与婚配组合》' },
    historyNote: '自己当家头两年的谋生与去留为游戏虚构；唐代州县雇工、行会与家户负担需另核。',
    title: '自己当家这两年，手里剩了什么',
    text: '两年下来，钱袋、粮缸和身子都记着这两年的活。有人劝你趁年轻再走远一点，也有人说先把家里稳住。',
    options: [
      { id: 'settle', title: '把这两年挣的攒下来，先不折腾', days: 2, next: 'story-adult-crossroads', outcome: '你把钱和粮分开收好，第一次觉得日子有一点底。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('flag', { key: 'adult-saved' })] },
      { id: 'move', title: '换个地方，再试一年', days: 3, next: 'story-adult-crossroads', outcome: '你收拾了行李，往另一个方向去。', effects: [effect('location', { value: 'road' }), effect('flag', { key: 'adult-moved' })] },
      { id: 'learn', title: state => state.character.role === 'potter' ? '把晚上的时间留给学手艺' : '把晚上的时间留给读书', days: 2, next: 'story-adult-crossroads', outcome: state => state.character.role === 'potter' ? '你白天做活，晚上跟着父亲学一点火候和器样，日子紧，却没有白过。' : '你白天做活，晚上就着灯读几页书，日子紧，却没有白过。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'craft', delta: 1 }), effect('flag', { key: 'adult-learned' })] },
    ],
  },
  {
    id: 'story-adult-crossroads', story: true, line: 'adult', roles: ['farmer', 'potter'],
    requires: { ageMin: 23, ageMax: 30 }, basis: 'fiction',
    source: { title: '《唐律疏议》卷十三·户婚', quote: '诸居父母及夫丧而嫁娶者，徒三年' },
    historyNote: '居父母丧禁嫁娶见《唐律疏议》户婚第179条。成年后的成家、留乡或远走为游戏虚构；唐代婚配、户籍与迁居需按律令及地方资料另核。',
    title: '二十几岁，日子要定一个方向',
    text: '同龄人有的成了家，有的去了县里，有的还在本行熬。你手里有一点积蓄，也有一身做活的力气。再往后，选择会比现在更贵。',
    options: [
      { id: 'root', title: '留在本行，把家安下来', days: 3, next: 'story-adult-end', outcome: '你修了屋，添了用具，决定在这里把日子过下去。', effects: [effect('flag', { key: 'adult-rooted' }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'city', title: '去县里长住，找更稳的活', days: 4, next: 'story-adult-end', outcome: '你把本行的工具收好，去县里租了一间小屋。', effects: [effect('location', { value: 'county-gate' }), effect('flag', { key: 'adult-city' }), effect('resource', { key: 'money', delta: 2 })] },
      { id: 'family', title: '先成家，再想以后', requires: { married: false, notFlag: 'mourning' }, days: 3, next: 'story-adult-end', outcome: '两家把婚事定了，日子多了一个人，也多了一份要算的账。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('flag', { key: 'married' }), effect('flag', { key: 'adult-married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'tend-family', title: state => hasChild(state) ? '把妻儿与屋舍安顿稳当' : '与家里那口人把日子理顺', requires: { married: true }, days: 3, next: 'story-adult-end', outcome: '你把家里的事一件件理顺，屋舍、口粮和往后的日子都有了着落。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'adult-family-settled' })] },
    ],
  },
  {
    id: 'story-adult-end', story: true, line: 'adult', roles: ['farmer', 'potter'],
    requires: { ageMin: 28 }, basis: 'fiction',
    historyNote: '成年开局的收束为游戏虚构；之后仍接普通生活与晚年结局。',
    title: '这一段落了地',
    text: '你不再是刚接家里担子的那个十六岁。本行、县里、家里的人，都已经和你绑在一起。往后的日子还长，但这一程先有了一个说法。',
    options: [
      { id: 'continue', title: '接着过下去', days: 2, next: null, outcome: '你把工具收好，明天照常起身。', effects: [effect('flag', { key: 'adult-line-done' }), effect('schedule', { eventId: 'common-adult-study', inDays: 1, reason: '成年后的夜读' })] },
    ],
  },
]
