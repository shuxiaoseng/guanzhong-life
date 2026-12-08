// 照料由家人安排。两种病后走向共用一个待观察标记，结算其一即关闭另一条。
const watching = { type: 'flag', key: 'infant-convalescence' }
const finished = { ...watching, value: false }
const commoner = { classTags: ['household:commoner'] }
const wealthy = { classTags: ['origin:wealthy'] }
const elite = { classTags: ['origin:gentry', 'status:official', 'status:retired-official'], not: { classTags: ['origin:wealthy'] } }
const householdFiction = {
  basis: 'fiction', historyNote: '照料者、身体感受和家计取舍为本局虚构。', maxPerLife: 1,
}

export const infantEvents = [
  {
    ...householdFiction, id: 'infant-care', stages: ['infant'], priority: 30,
    title: '忙时谁抱你一会儿',
    text: {
      default: '家里天亮便要干活。你刚睡着，抱你的人一走开，你又哭醒了。',
      'origin:wealthy': '庄上天亮便有仆妇走动。乳母刚把你哄睡，窗外扫院的声音又把你惊醒。你哭起来，屋里几个人轮流来抱，炭盆一直温着。',
      'origin:gentry': '宅里天亮便有人当值。乳母刚把你哄睡，廊下传话的脚步又把你惊醒。你哭起来，内眷与婢女轮流来抱，窗外还有人等着回话。',
      'status:official': '宅里天亮便有人当值。乳母刚把你哄睡，廊下传话的脚步又把你惊醒。你哭起来，内眷与婢女轮流来抱，窗外还有人等着回话。',
    },
    options: [
      { id: 'parents', title: '家里人错开做活的时辰', requires: commoner, days: 3, outcome: '父亲回来接手，母亲才腾出手。几日下来，家里少做了一点活。',
        effects: [{ type: 'resource', key: 'money', delta: -1 }, { type: 'person', id: 'father', value: { trust: 65 } }] },
      { id: 'aunt', title: '请常来串门的姨母搭手', requires: commoner, days: 2, outcome: '姨母收工后来抱你。日子久了，你听见她进院便伸手。',
        effects: [{ type: 'person', id: 'aunt', value: { name: '姨母', known: true, trust: 65 } }] },
      { id: 'wet-nurse', title: '乳母整夜守着，婢女轮换', requires: wealthy, days: 3, outcome: '乳母夜里守在你旁边，婢女按时来换手。你哭得少了，庄上的人却说内院这一阵子灯灭得最晚。',
        effects: [{ type: 'resource', key: 'money', delta: -1 }, { type: 'person', id: 'nurse', value: { name: '乳母', known: true, trust: 70 } }] },
      { id: 'steward', title: '命管事添一个稳妥仆妇专抱', requires: wealthy, days: 2, outcome: '管事从庄外寻来一个带过孩子的仆妇，专管抱你。乳母腾出手来，内院的活计也顺了些。',
        effects: [{ type: 'resource', key: 'money', delta: -1 }, { type: 'stat', key: 'ties', delta: 1 }] },
      { id: 'milk-nurse', title: '乳母与婢女轮班，内眷得空歇息', requires: elite, days: 3, outcome: '乳母与婢女轮班守着你，内眷终于能睡一个整觉。廊下的脚步声轻了，你醒来时总有人在旁边。',
        effects: [{ type: 'resource', key: 'money', delta: -1 }, { type: 'person', id: 'nurse', value: { name: '乳母', known: true, trust: 70 } }] },
      { id: 'inner-kin', title: '请族中婶母入宅帮带', requires: elite, days: 2, outcome: '族中婶母入宅住了几日，抱你的手法比婢女还稳。内眷与她说话，屋里的气氛也松下来。',
        effects: [{ type: 'person', id: 'aunt', value: { name: '婶母', known: true, trust: 65 } }, { type: 'stat', key: 'ties', delta: 1 }] },
    ],
  },
  {
    ...householdFiction, id: 'infant-first-steps', stages: ['infant'], requires: { ageMin: 1 }, priority: 15,
    title: '扶着门框走两步',
    text: {
      default: '你想跟着家人出门。门槛有些高，旁边一只倒扣的筐却正好扶手。',
      'origin:wealthy': '你想跟着人出门。门槛高，廊下摆着一只倒扣的漆盒，正好扶手。乳母蹲在不远处，管事怕你磕着，想伸手来抱。',
      'origin:gentry': '你想跟着人出门。门槛高，阶前放着一只倒扣的木匣，正好扶手。乳母与婢女守在两边，内眷在廊下看着，想让你自己试一试。',
      'status:official': '你想跟着人出门。门槛高，阶前放着一只倒扣的木匣，正好扶手。乳母与婢女守在两边，内眷在廊下看着，想让你自己试一试。',
    },
    options: [
      { id: 'walk', title: '大人蹲在旁边，让你自己试', requires: commoner, outcome: '你坐回地上，又扶筐站起来。这一小段路走了好一阵。', effects: [{ type: 'health', delta: 1 }] },
      { id: 'carry', title: '姨母牵着你迈过去', requires: { ...commoner, relation: { id: 'aunt', minTrust: 60 } }, outcome: '你攥着她的一根手指，过了门槛还不肯放。', effects: [{ type: 'person', id: 'aunt', value: { trust: 70 } }] },
      { id: 'sit', title: '坐着看，等你伸手再扶', requires: commoner, outcome: '大人坐到你身边，你把筐沿拍得咚咚响。', effects: [{ type: 'stat', key: 'ties', delta: 1 }] },
      { id: 'nurse-walk', title: '乳母蹲在旁边，让你扶着漆盒自己走', requires: wealthy, outcome: '乳母没有伸手，只蹲在两步外等着。你扶着漆盒挪过去，最后一步扑进她怀里，笑得很大声。', effects: [{ type: 'health', delta: 1 }, { type: 'person', id: 'nurse', value: { trust: 70 } }] },
      { id: 'steward-carry', title: '管事抱起你绕过门槛', requires: wealthy, outcome: '管事怕你磕着，弯腰把你抱过门槛。你在他肩上看见院里的石榴树，伸手要去够。', effects: [{ type: 'stat', key: 'ties', delta: 1 }, { type: 'person', id: 'steward', value: { name: '管事', known: true, trust: 65 } }] },
      { id: 'self-walk', title: '内眷不许人扶，让你自己迈', requires: elite, outcome: '内眷让乳母退开，只在你身后护着。你扶着木匣迈过门槛，回头看了一眼，才又往前走了两步。', effects: [{ type: 'health', delta: 1 }, { type: 'stat', key: 'ties', delta: 1 }] },
      { id: 'aunt-carry', title: '请族中婶母牵你迈过去', requires: elite, outcome: '婶母伸出一根手指，你攥住了，慢慢迈过门槛。到了院里你还舍不得放，她便牵着你多走了半圈。', effects: [{ type: 'person', id: 'aunt', value: { name: '婶母', known: true, trust: 70 } }] },
    ],
  },
  {
    ...householdFiction, id: 'infant-dry-spring', stages: ['infant'], places: ['关中'], priority: 80, urgent: true,
    requires: { classTags: ['household:commoner'], year: 790, flag: 'drought-790', ageMin: 1, maxResource: { food: 3 } },
    source: { title: '《新唐书》卷三十五·五行二', quote: '六年春，關輔大旱，無麥苗。', url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p183' },
    historyNote: '贞元六年关辅春旱见《新唐书》。这户人家缺粮、孩子同期生病及其后续均为虚构，抽取权重用于游戏节奏。',
    title: '麦田空着，孩子也病了一场', text: '麦田里没见着苗，家里剩粮也少了。这些天你吃不下东西，夜里常醒。大人商量怎么把眼前这段日子撑过去。',
    options: [
      { id: 'trade', title: '用现钱换粮，家里轮流照看', requires: { minResource: { money: 1 } }, days: 18, outcome: '家人换回一小袋粮，轮着守夜。过了些日子，你渐渐肯吃东西了。',
        effects: [{ type: 'resource', key: 'money', delta: -1 }, { type: 'resource', key: 'food', delta: 1 }, watching] },
      { id: 'help', title: '向邻家借粮，约好秋后补工', days: 18, outcome: '邻家送来口粮，大人应下了半日工。你开始能睡上一阵，体力还要慢慢看。',
        effects: [{ type: 'resource', key: 'food', delta: 1 }, { type: 'obligation', id: 'infant-grain', kind: 'care-grain', creditor: 'neighbor', amount: 1, note: '旱年照料幼儿时借粮，约补半日工' }, watching] },
    ],
  },
  {
    ...householdFiction, id: 'infant-recovered', stages: ['infant','child'], priority: 60, weight: 3, urgent: true, requires: { flag: watching.key },
    title: '你又要下地玩了', text: '过了这些日子，你吃饭渐有胃口。家人把你放在席上，你很快又往筐边爬去。',
    options: [{ id: 'play', title: '陪你在院里待一会儿', outcome: '你玩够了才肯进屋。后来家里再说起那年，只记得大家轮着抱过你。', effects: [finished, { type: 'health', delta: 1 }] }],
  },
  {
    ...householdFiction, id: 'infant-lingering', stages: ['infant','child'], priority: 60, weight: 1, urgent: true, requires: { flag: watching.key },
    title: '玩不了多久就要歇', text: '饭已经能吃下了。可从病后到现在，大人几次见你刚玩了一会儿就要坐下，和病前不大一样。',
    options: [{ id: 'notice', title: '家人记住你容易累', outcome: '家里出门会多留些歇脚的工夫。以后和同伴走远路时，你也会想起这件事。', effects: [finished, { type: 'healthCondition', id: '病后易倦' }, { type: 'health', delta: -2 }] }],
  },
  {
    ...householdFiction, id: 'infant-grain-return', stages: ['infant', 'child'], seasons: ['autumn', 'winter'],
    requires: { classTags: ['household:commoner'], obligation: { kind: 'care-grain', status: 'open' } },
    title: '借粮那户人家捎了口信', text: '邻家腾不出人手来收拾晒场。家人记得当初借粮时答应过帮忙。',
    options: [
      { id: 'work', title: '家里匀出半日去帮工', days: 1, outcome: '扫净了晒场，那笔旧账也说清了。',
        effects: [{ type: 'obligation', id: 'infant-grain', kind: 'care-grain', creditor: 'neighbor', amount: 0, status: 'settled', note: '照料时借粮，已还工' }] },
      { id: 'repay', title: '送粮抵这半日工', requires: { minResource: { food: 1 } }, outcome: '邻家收下口粮，答应另找帮手。',
        effects: [{ type: 'resource', key: 'food', delta: -1 }, { type: 'obligation', id: 'infant-grain', kind: 'care-grain', creditor: 'neighbor', status: 'settled', amount: 0, note: '照料时借粮，已还粮' }] },
    ],
  },
]
