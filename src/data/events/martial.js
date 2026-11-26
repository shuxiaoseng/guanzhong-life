import { choice, scene } from './choices.js'

export const martial = [
  scene('martial-discovery', '院里有人教少年练身手', '村里的长辈招呼几个人来，说能跟着练一练。你平日做活就费力，少玩一阵也未必愿意。', [
    choice('learn', '留下来，试着学几回', '练了几次后，你发现手脚听使唤了些。下回经过院门，你仍想进去看看。', { force: 3 }, {
      interests: { martial: 35 }, skills: { martial: 6 },
    }),
    choice('watch', '在旁看一会儿，再回家', '你同认识的人说了几句话，回家比平日早。', { ties: 4 }),
  ], { ages: [11, 13], topics: ['martial'] }),

  scene('martial-training', '有人愿陪你练一季', '邻里的伙伴说可以相约早起，练完才去各做各的事。前几日难熬，能一直来的也没几个人。', [
    choice('practice', '约好时间，一起坚持一季', '起初总打不起精神。日子久了，你做起费力的活，也不用一直让人代手。', { force: 9, health: -3 }, {
      interests: { martial: 12 }, skills: { martial: 21 },
    }),
    choice('rest', '把工夫先用在家里的事上', '你近来不用早起两头奔忙，等家里腾出手，还能再同伙伴商量。', { health: 5, ties: 2 }),
  ], { ages: [12, 23], topics: ['martial'], when: { minInterests: { martial: 25 } } }),

  scene('martial-training-return', '老伙伴问你还想不想练', '原来常在院里见的人如今有了固定的空闲，问你要不要和他约起来。许多从前会的事，如今都得慢慢找回来。', [
    choice('resume', '从做得动的地方重新练', '头几回总要多歇一会儿。几个月后，手脚又渐渐有了些从前的稳当。', { force: 7, health: 2 }, {
      interests: { martial: 32 }, skills: { martial: 13 },
    }),
    choice('decline', '婉拒邀约，记下他的住处', '两个旧相识仍能闲时说几句话，见得比原来勤了。', { ties: 5 }),
  ], { ages: [22, 51], topics: ['martial'], when: { anyOf: [
    { minInterests: { martial: 12 } },
    { roles: ['雇工', '乡里雇工', '军士'] },
  ] } }),

  scene('martial-escort', '旧伙伴邀你随商旅照应行李', '从前一同练过的人问你肯不肯一起跑一趟货。钱能多挣一点，走完这一程才有空回家。', [
    choice('join', '答应同行，挣些路上的工钱', '几日后你回到家，把钱交到账上。认识的人也知道你肯按约办完一趟差。', { means: 10, force: 3, ties: 6 }),
    choice('stay', '谢过旧伴，照料原先的营生', '旧伴按原来约好的时日出门。回来后你们仍约在集上见面。', { health: 5, ties: 3 }),
  ], { ages: [16, 57], topics: ['martial'], when: {
    military: false,
    allOf: [
      { after: { event: 'martial-discovery', option: 'learn' } },
      { after: { event: 'martial-training', option: 'practice' } },
      { minStats: { force: 33 } },
    ],
  } }),

  scene('martial-yard', '街坊请你指点想练身手的后生', '有几个年轻人约来问你，想在做活之外身体稳当一些。你得先想清楚一旬能腾出几天。', [
    choice('guide', '挑几个空日子，带他们一段', '慢慢有人肯照约来。以后赶上家里缺人手，你也认得几个愿意帮忙的后生。', { ties: 11, force: 3 }, {
      skills: { martial: 8 },
    }),
    choice('share', '告诉他们什么时候能去找熟人练', '几个人找到另一个愿意带他们的老相识。遇见你时，也会来说说近况。', { ties: 7 }),
  ], { ages: [29, 72], topics: ['martial'], when: {
    minSkills: { martial: 30 },
    anyOf: [
      { minStats: { force: 48 } },
      { after: { event: 'martial-escort', option: 'join' } },
    ],
  } }),

  scene('martial-return-work', '路上认识的商人捎来一份长活', '前次同行时你们见过几面。对方现在缺一个肯按期帮忙的人，问你愿不愿换一个营生。', [
    choice('switch', '先跟一季货，试试新营生', '忙完一季后，你认熟了客路。如今时不时有些活，能靠自己接下来。', { means: 12, force: 3, ties: 4 }, { role: '行商' }),
    choice('stay', '有急差再找我，平日留在这里', '偶尔有差事，他仍托人来问。平日你的日子还能照原来的时辰过。', { ties: 7, health: 4 }),
  ], { ages: [17, 61], topics: ['martial'], when: {
    military: false, after: { event: 'martial-escort', option: 'join', wait: 1, within: 6 },
  } }),
]
