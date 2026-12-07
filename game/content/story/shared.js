import { effect } from '../effect.js'

const flag = key => effect('flag', { key })

export const childPresent = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
export const ifChild = entry => ({ ...entry, when: childPresent })

// 788—790 年出生的开局只推进一季，让 790 年关辅大旱的幼年场景有机会发生。
const birthSkip = state => (state.clock.year >= 788 && state.clock.year <= 790 ? 90 : 5 * 360)

// 四条线共用的出生与六岁分岔；这里只决定“从哪条线开始”，不锁死一生。
export const sharedStory = [
  {
    id: 'story-farmer-birth', story: true, line: null, roles: ['farmer'],
    requires: { ageMax: 2 }, basis: 'fiction',
    historyNote: '出生、取名与农家第一夜的细节为游戏虚构；唐代关中农家生育、襁褓与村落生活需另核，本幕只做故事起点。',
    title: '你生在渠边',
    text: '这一年春天来得晚。你生在一间土屋里，屋外就是渠。父亲从渠口回来，手上还带着泥；母亲把你裹进旧布，说先别哭，听水声。牛铃在邻家响了一下，仓里有粮袋翻动的声音，私塾那边有孩子念书。你还看不清人脸，只记得这间屋很暗，水声很近。',
    options: [
      { id: 'remember', title: '记住这间屋，和水声', days: birthSkip, next: 'story-farmer-child', outcome: '你记住了水声。后来很多事，都从这条渠开始。', effects: [flag('story-farmer-born'), effect('person', { id: 'father', value: { trust: 62 } }), effect('person', { id: 'mother', value: { trust: 62 } })] },
    ],
  },
  {
    id: 'story-farmer-child', story: true, line: null, roles: ['farmer'],
    requires: { ageMin: 5, ageMax: 9 }, basis: 'fiction',
    source: { title: '项目史料整理《唐代职业与出身名册》' },
    historyNote: '孩童在渠口、牛棚、仓边与私塾窗外第一次认世界为游戏虚构；唐代农家儿童生活需另核，本幕只写四条线的第一次分岔。',
    title: '刚记事这年，你往哪边跑',
    text: '父亲天不亮就扛着锄去渠口。母亲在仓边翻粮袋，邻家把牛牵出来，私塾的窗纸也亮了。你站在院门口，四边都有声音。今天跟谁走，往后就会先记住哪一种日子。',
    options: [
      { id: 'water', title: '跟父亲去渠口，看水往哪走', line: 'water', days: 1, next: 'story-water-child', outcome: '你跟着父亲往渠口去，露水打湿了裤脚。', effects: [flag('water-seed')] },
      { id: 'ox', title: '去看邻家刚牵出来的牛', line: 'ox', days: 1, next: 'story-ox-child', outcome: '牛鼻子上还挂着草屑。你摸了摸它的角。', effects: [flag('ox-seed')] },
      { id: 'grain', title: '跟母亲去仓边，看今年留下的种', line: 'grain', days: 1, next: 'story-grain-child', outcome: '母亲把一把粟摊在你手心里，说这是明年的命。', effects: [flag('grain-seed')] },
      { id: 'study', title: '蹲在私塾窗外，听里面念书', line: 'study', days: 1, next: 'story-study-child', outcome: '先生念了一句，你跟着在心里念了一遍。', effects: [flag('study-seed')] },
    ],
  },
]
