import { effect } from '../effect.js'

// 冤案厚版：集市收摊钱 → 货栈托付 → 漆匣碎了 → 县里问话 → 清白出县门。
// 薄版仍由 common-official-property / common-false-accusation 负责。
const clerk = value => effect('person', { id: 'clerk', value: { name: '王五', role: '差役', known: true, ...value } })
const neighbor = value => effect('person', { id: 'neighbor', value: { name: '周老六', role: '邻人', known: true, ...value } })
const shopkeeper = value => effect('person', { id: 'shopkeeper', value: { name: '赵三', role: '货栈掌柜', known: true, ...value } })
const scribe = value => effect('person', { id: 'scribe', value: { name: '李书吏', role: '书吏', known: true, ...value } })
const homeVerb = state => state.character.role === 'potter' ? '开窑' : state.character.role === 'teacher' || state.character.role === 'official' ? '做手上的文书' : '下地'

const favorText = state => state.world.flags['wrongful-clerk-grudge']
  ? '赵三听说你在集市上顶撞了王五，犹豫了半天才开口。他说这趟货本来想托别人，眼下缺人手，问你敢不敢接。'
  : '几天后，赵三的货栈缺人手。他把你叫到檐下，指着一只封好的木匣和一包货样，说县里的铺子等着回话，问你愿不愿意跑一趟，工钱当天结。木匣上的封条写着日子，赵三说，送到就盖个印回来。檐外有伙计在卸货，没人往这边看。赵三说话时看着门外，像怕被谁听见。'

export const wrongfulEvents = [
  {
    id: 'wrongful-market-toll',
    basis: 'fiction',
    historyNote: '集市差役收摊钱、邻里争执为游戏虚构；唐代差役、市易与官物管理需另核，本事件只写场景和人情。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle'], places: ['关中'], location: 'market',
    requires: { classTags: ['household:commoner'], not: { any: [{ flag: 'wrongful-toll-seen' }, { flag: 'wrongful-toll-missed' }, { officeStatus: 'serving' }] } },
    title: '收摊钱',
    text: '日头偏西，集市散了半条街。王五把佩刀往摊板上一搁，挨户收摊钱。周老六的菜筐被踢翻，青菜滚进泥里；王五说少一文，明天就别摆。周围人低头收摊，没人接话。你手里攥着几文钱，前面还有两个摊子，王五的靴子已经踩到你脚边。你听见周老六低声骂了一句，又咽回去。',
    options: [
      { id: 'pay', title: '数出一文钱，少惹事', requires: { minResource: { money: 1 } }, days: 1, outcome: '你数出一文钱，王五接了，随手在摊板上划了一下。周老六看了你一眼，没说话。', effects: [effect('resource', { key: 'money', delta: -1 }), clerk({ trust: 40, facts: { paidToll: true } }), neighbor({ trust: 50 }), effect('flag', { key: 'wrongful-toll-seen' }), effect('flag', { key: 'wrongful-clerk-paid' }), effect('schedule', { eventId: 'wrongful-warehouse-favor', inDays: 40, reason: '货栈缺人手' })] },
      { id: 'speak', title: '替周老六说一句', days: 1, outcome: '你说菜筐是王五踢的。王五盯了你一会儿，把刀往肩上一扛，走了。周老六弯腰捡菜，低声说了句谢。', effects: [clerk({ trust: 25, facts: { grudge: true } }), neighbor({ trust: 60, facts: { helped: true } }), effect('reputation', { delta: 1 }), effect('flag', { key: 'wrongful-toll-seen' }), effect('flag', { key: 'wrongful-clerk-grudge' }), effect('schedule', { eventId: 'wrongful-warehouse-favor', inDays: 40, reason: '货栈缺人手' })] },
      { id: 'leave', title: '低下头，从人群外绕过去', days: 1, outcome: '你低下头，从人群外绕过去。身后王五还在收钱，周老六的菜还在地上。', effects: [effect('location', { value: 'home' }), effect('flag', { key: 'wrongful-toll-missed' })] },
    ],
  },
  {
    id: 'wrongful-warehouse-favor',
    basis: 'fiction',
    historyNote: '货栈托带货物、给货单为游戏虚构；唐代货栈、凭据与市券制度需另核，本事件只提供时间线和凭据。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle'], places: ['关中'],
    requires: { ageMax: 50, flag: 'wrongful-toll-seen' },
    title: '货栈的托付',
    text: favorText,
    options: [
      { id: 'accept', title: '接下这趟，工钱当天结', requires: { not: { flag: 'wrongful-clerk-grudge' } }, days: 2, outcome: '你接过木匣，赵三把一张写了日期的货单塞给你。工钱先结了一半，他说剩下的回来再算。', effects: [effect('resource', { key: 'money', delta: 1 }), shopkeeper({ trust: 55, facts: { trusted: true } }), effect('object', { id: 'receipt', value: { kind: 'document', condition: 'in-hand', tags: ['evidence'], note: '赵三货栈的日期凭据' } }), effect('flag', { key: 'wrongful-favor' }), effect('schedule', { eventId: 'wrongful-broken-box', inDays: 50, reason: '县门口出事' })] },
      { id: 'ask', title: '先问清送到哪、什么时候回', days: 2, outcome: '你问送到哪、什么时候回。赵三答了，又把货单往你手里一塞，说照着上面的日子送。', effects: [shopkeeper({ trust: 52, facts: { trusted: true } }), effect('object', { id: 'receipt', value: { kind: 'document', condition: 'in-hand', tags: ['evidence'], note: '赵三货栈的日期凭据' } }), effect('stat', { key: 'learning', delta: 1 }), effect('flag', { key: 'wrongful-knows-seal' }), effect('flag', { key: 'wrongful-favor' }), effect('schedule', { eventId: 'wrongful-broken-box', inDays: 50, reason: '县门口出事' })] },
      { id: 'refuse', title: '推说家里有活，先不接', days: 1, outcome: '你说家里还有活。赵三没有勉强，只把木匣往柜台里挪了挪。', effects: [shopkeeper({ trust: 40, facts: { refused: true } }), effect('flag', { key: 'wrongful-favor-refused' }), effect('schedule', { eventId: 'wrongful-broken-box', inDays: 55, reason: '县门口出事' })] },
    ],
  },
  {
    id: 'wrongful-broken-box',
    basis: 'fiction',
    historyNote: '官用漆匣摔碎、差役当场拿人为游戏虚构；唐代官物赔偿与诉讼程序需另核，本事件只写“被挑出来顶罪”的场景。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle'], places: ['关中'],
    requires: { ageMax: 50, flag: 'wrongful-toll-seen', not: { any: [{ flag: 'wrongful-accused' }, { flag: 'wrongful-paid' }, { flag: 'wrongful-escaped' }] } },
    title: '漆匣碎了',
    text: '县门口忽然乱了。一只官用漆匣从差役的担子上滑下来，匣角磕碎，封条也断了。王五一把抓住你的胳膊，说刚才只有你在旁边。失主从人群里挤出来，赵三的货栈在街那头，周老六站在更远的摊子边，谁都没有先开口。王五的手很重，像早就等着这一下。你闻到漆和土混在一起的气味。',
    options: [
      { id: 'receipt', title: '把赵三的货单摊开', requires: { object: { id: 'receipt' } }, days: 2, outcome: '你把货单摊在匣子旁。王五看了日期，手松了一点，说这也不能证明你没碰。', effects: [effect('flag', { key: 'wrongful-evidence-receipt' }), effect('flag', { key: 'wrongful-accused' }), effect('flag', { key: 'official-case' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'seal', title: '指出封条上的日期对不上', requires: { flag: 'wrongful-knows-seal' }, days: 2, outcome: '你指着封条上的日子，说这匣子在你接手前就被人动过。围观的人安静下来，王五的手松了一点。', effects: [effect('flag', { key: 'wrongful-evidence-seal' }), effect('flag', { key: 'wrongful-accused' }), effect('flag', { key: 'official-case' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'witness', title: '请周老六过来说一句', requires: { relation: { id: 'neighbor', minTrust: 55 } }, days: 2, outcome: '周老六从人群外挤进来，说刚才你在他摊子边。王五回头瞪他，他没有退。', effects: [effect('flag', { key: 'wrongful-evidence-witness' }), effect('flag', { key: 'wrongful-accused' }), effect('flag', { key: 'official-case' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'both', title: '货单和证人一起摆出来', requires: { all: [{ object: { id: 'receipt' } }, { relation: { id: 'neighbor', minTrust: 55 } }] }, days: 2, outcome: '货单和证人一起摆出来。围观的人开始低声说话，王五的手从你胳膊上挪开了。', effects: [effect('flag', { key: 'wrongful-evidence-both' }), effect('flag', { key: 'wrongful-accused' }), effect('flag', { key: 'official-case' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'pay', title: '赔三份钱，把事了结', requires: { minResource: { money: 3 } }, days: 2, outcome: '你数出三份钱，失主收了，王五骂了一句，转身走了。漆匣的碎片还在地上。', effects: [effect('resource', { key: 'money', delta: -3 }), effect('flag', { key: 'wrongful-paid' })] },
      { id: 'argue', title: '不认，跟他们去县里', days: 2, outcome: '你越说越急，王五反手把你胳膊拧到背后。人群让开一条路，你被推着往县里走。', effects: [effect('flag', { key: 'wrongful-accused' }), effect('flag', { key: 'official-case' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'flee', title: '转身就走，先躲过这一回', days: 1, outcome: '你猛地挣开，钻进人群。身后铜锣响起来，你没有回头。', effects: [effect('custody', { value: 'escape' }), effect('wanted', { delta: 1 }), effect('flag', { key: 'wrongful-escaped' }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'wrongful-after-clear',
    basis: 'fiction',
    historyNote: '清白出县门后的道谢、远走与找王五为游戏虚构；唐代刑徒/被告遇赦后的处境需另核，本事件不写制度结论。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { any: [{ flag: 'wrongful-cleared' }, { flag: 'wrongful-cleared-partial' }] },
    title: '清白出县门',
    text: '县门开时，日头正好。王五站在阶下，没有看你。赵三的货栈开着门，周老六在街对面等你。王五没有过来，赵三也没有先开口。你身上没有案底，街上的人却都知道了这件事。你可以回村，也可以往西走；也可以去问一句，这桩事到底算不算完。你知道，这件事不会因为一张状纸就真的过去。',
    options: [
      { id: 'home', title: '回村，照旧过日子', days: 2, outcome: state => `你回到村里，照旧${homeVerb(state)}。有人问起，你只说是一场误会。`, effects: [effect('flag', { key: 'returned-home' }), effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'thanks', title: '去货栈道谢', requires: { flag: 'wrongful-favor' }, days: 1, outcome: '你到货栈道谢。赵三留你喝了碗水，说往后有活还找你。', effects: [shopkeeper({ trust: 65 }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'leave', title: '往西走，换个地方', days: 3, outcome: '你收拾了能带走的东西，往西去。县门在身后越来越小。', effects: [effect('place', { value: '河西' }), effect('flag', { key: 'left-home' })] },
      { id: 'confront', title: '去找王五问清楚', days: 2, outcome: '你去找王五。他站在街角，手按着刀，听你把话说完，只说了一句：往后小心点。', effects: [clerk({ trust: 20, facts: { grudge: true } }), effect('trait', { id: 'harbored-grievance' }), effect('flag', { key: 'wrongful-confronted' })] },
    ],
  },
]
