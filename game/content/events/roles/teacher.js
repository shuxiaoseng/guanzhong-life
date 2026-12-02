import { effect } from '../../effect.js'

// 塾师转职后的日常：束脩、学童、县学考课、晚年书箱。
const teacher = {
  roles: ['teacher'], location: 'home', stages: ['young', 'middle', 'elder'],
  basis: 'fiction', historyNote: '塾师束脩、学童与县学考课为游戏虚构；唐代私塾、官学与教书收入需另核，本组只写转职后的日常。',
  priority: 28, weight: 4, cooldownDays: 60, maxPerLife: 6,
}

export const teacherEvents = [
  {
    ...teacher,
    id: 'teacher-tuition',
    title: '学童的束脩',
    text: state => state.world.flags['teacher-bookbox-sold']
      ? '学童的家里送来的束脩比去年薄。家长说秋后补，孩子的书却已经翻到下一册。书箱早就腾空了，米缸也快见底。'
      : '学童的家里送来的束脩比去年薄。家长说秋后补，孩子的书却已经翻到下一册。你手里还有几本旧书，米缸也快见底。',
    options: [
      { id: 'demand', title: '照旧例收足，不能坏了规矩', days: 2, outcome: '家长把欠的束脩补齐，脸色却不太好看。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'teacher-strict' })] },
      { id: 'waive', title: '免了这一季，让孩子继续读', days: 1, outcome: '孩子第二天照常来了，家长在门口站了很久。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'teacher-kind' })] },
      { id: 'grain', title: '不收钱，收一袋粮抵束脩', days: 1, outcome: '家长扛来半袋粟，你把书又往孩子面前推了推。', effects: [effect('resource', { key: 'food', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'teacher-grain-pay' })] },
    ],
  },
  {
    ...teacher,
    id: 'teacher-county-school',
    requires: { notFlag: 'teacher-county' },
    title: '县学缺一个抄书的人',
    text: '县学来人，说缺一个会抄文书、也能教童子的先生。去县学，束脩稳定，却要离开村里的学屋；留下，村里的孩子还有人管。',
    options: [
      { id: 'go', title: '去县学，按月领束脩', days: 4, outcome: '你收拾了书箱，去县学报到。衙门的纸比村里的粗，规矩也多。', effects: [effect('resource', { key: 'money', delta: 3 }), effect('reputation', { delta: 1 }), effect('flag', { key: 'teacher-county' })] },
      { id: 'stay', title: '留在村学，继续教这几个孩子', days: 2, outcome: '你回绝了县学，第二天照常开门。孩子们不知道你推掉了什么。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'teacher-village' })] },
    ],
  },
  {
    ...teacher,
    id: 'teacher-student-exam',
    seasons: ['spring'],
    title: '学生想去应举',
    text: '一个学童把州县试的告示抄回来，问你他能不能去。他的经书只读了一半，家里也拿不出盘缠。你看着他，想起自己当年站在榜下的样子。',
    options: [
      { id: 'coach', title: '替他补经书，再写一封荐书', days: 5, outcome: '你陪他把经文过了一遍，又写了荐书。他走时把书抱得很紧。', effects: [effect('stat', { key: 'learning', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'teacher-student-recommended' })] },
      { id: 'blunt', title: '直说他的火候不够，再读一年', days: 2, outcome: '孩子低下头，把告示折好。你知道这话不好听，却没有骗他。', effects: [effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: -1 }), effect('flag', { key: 'teacher-student-held' })] },
      { id: 'money', title: '拿一点钱给他做盘缠', requires: { minResource: { money: 1 } }, days: 2, outcome: '你把钱塞给他，说路上别省饭。他走后，学屋空了一张案。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'teacher-student-funded' })] },
    ],
  },
  {
    ...teacher,
    id: 'teacher-old-books',
    requires: { ageMin: 50 },
    priority: 35, maxPerLife: 1, cooldownDays: 0,
    title: '书箱底下的旧书',
    text: '书箱底下压着几卷旧书，纸边已经发脆。村里的孩子来问能不能借，县里的书铺也肯出钱收。你摸了摸书脊，想起第一次读它们时的灯。',
    options: [
      { id: 'give', title: '把书留给村学，谁想读就来借', days: 2, outcome: '你把书一本本摆到学屋的架上，孩子们围过来看。', effects: [effect('stat', { key: 'ties', delta: 2 }), effect('reputation', { delta: 2 }), effect('flag', { key: 'teacher-bookbox-given' })] },
      { id: 'sell', title: '卖给书铺，换一点养老钱', days: 1, outcome: '书铺给了钱，你把书箱腾空。出门时回头看了一眼。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('flag', { key: 'teacher-bookbox-sold' })] },
      { id: 'keep', title: '留在身边，偶尔自己翻一翻', days: 1, outcome: '你把书放回箱底，没有上锁。夜里仍会点灯读一页。', effects: [effect('health', { delta: 1 }), effect('flag', { key: 'teacher-bookbox-kept' })] },
    ],
  },
]
