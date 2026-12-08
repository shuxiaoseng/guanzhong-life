import { effect } from '../effect.js'

// 人生岔路的入口：不替玩家决定职业，只把“读书/去县里/留在本行”摆到面前。
// 后续剧情仍由各自的事件链接手，入口只负责设 flag 和排期。
export const pathEvents = [
  {
    id: 'common-life-crossroads',
    basis: 'fiction',
    historyNote: '少年/青年面临“读书、去县里、留在本行”的选择为游戏虚构；唐代读书应举、县里谋生和户籍约束需另核，本事件只做入口。',
    location: 'home', stages: ['youth', 'young'], priority: 60, weight: 5, maxPerLife: 1,
    requires: { classTags: ['household:commoner'], ageMin: 14, ageMax: 20, notFlag: 'path-chosen' },
    title: '往后的路',
    text: '你到了能自己拿主意的年纪。家里的活、县里的门路、书上的字，都在眼前。父亲没有替你决定，只说选一条，就别老回头。',
    options: [
      { id: 'study', title: '去私塾问一问，先看看门', days: 3, outcome: '你换了身干净衣裳，往私塾去。先生收不收你，要看你拿得出什么。', effects: [effect('flag', { key: 'path-study' }), effect('flag', { key: 'path-chosen' }), effect('schedule', { eventId: 'study-school', inDays: 2, reason: '私塾的门' })] },
      { id: 'county', title: '去县里找一条门路', days: 2, outcome: '你换了身干净衣裳，往县里去。城门口人多，什么活都有人接，什么人也都有。', effects: [effect('flag', { key: 'path-county' }), effect('flag', { key: 'path-chosen' }), effect('location', { value: 'county-gate' }), effect('schedule', { eventId: 'common-county-trip', inDays: 1, reason: '县门口' })] },
      { id: 'stay', title: '留在家里，先把本行的活做好', days: 2, outcome: '你没有走远。第二天照旧起身，把手上的活一件件做完。', effects: [effect('flag', { key: 'path-stay' }), effect('flag', { key: 'path-chosen' }), effect('stat', { key: 'craft', delta: 1 })] },
    ],
  },
  {
    id: 'common-county-trip',
    basis: 'fiction',
    historyNote: '去县里送货、替人看行李、找短工为游戏虚构；官物、失主告讼与县狱情节见 crime 链说明，本事件只做入口。',
    common: false, priority: 100, maxPerLife: 1, stages: ['youth', 'young', 'middle'], location: 'county-gate',
    requires: { classTags: ['household:commoner'], ageMax: 50, flag: 'path-county', notFlag: 'wrongful-toll-seen' },
    title: '县门口',
    text: '县门口有人卸货，有人等活，也有人托陌生人看一会儿东西。你站在人堆外，先看哪一行的价钱合适。',
    options: [
      { id: 'delivery', title: '接一趟往县里送货的活', days: 2, outcome: '货主把担子交给你，说送到县里的铺子就结钱。你挑起担子，往城门里走。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('schedule', { eventId: 'common-official-property', inDays: 1, reason: '县里遇上差役' })] },
      { id: 'watch', title: '替一个面生的客人看一会儿行李', days: 1, outcome: '客人说去去就回。你把行李挪到脚边，等到日头偏西，他才带着里正回来。', effects: [effect('flag', { key: 'official-case' }), effect('flag', { key: 'framed' }), effect('schedule', { eventId: 'common-false-accusation', inDays: 1, reason: '失主带里正上门' })] },
      { id: 'work', title: '在县里接两天短工', days: 2, outcome: '你替人搬了两天货，工钱不多，至少当天能结。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('health', { delta: -1 }), effect('flag', { key: 'county-work' }), effect('location', { value: 'home' })] },
      { id: 'back', title: '看了一圈，还是回村去', days: 1, outcome: '你没有接活，顺着原路回去。县门口的人声留在身后。', effects: [effect('flag', { key: 'county-declined' }), effect('location', { value: 'home' })] },
    ],
  },
]
