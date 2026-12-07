import { effect } from '../effect.js'

// 788—790 年出生的官宦开局同样只推进一季，保留幼年家变与京城消息的观察。
const birthSkip = state => (state.clock.year >= 788 && state.clock.year <= 790 ? 90 : 5 * 360)

const childAtHome = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
const noChildAtHome = { not: childAtHome }
const hasChildAtHome = state => (state.household?.children?.length ?? 0) > 0
  || Boolean(state.world?.flags?.child)

const parentAlive = state => ['father', 'mother']
  .some(id => state.people?.[id] && state.people[id].dead !== true)

const fishSource = {
  title: '《唐六典》卷四·尚书礼部',
  quote: '凡内外百官有鱼符之制。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷004',
}
const selectionSource = {
  title: '《唐六典》卷二·尚书吏部',
  quote: '凡三铨注拟讫，皆当铨团甲以过左、右丞相。若中铨、东铨，则亦先过尚书讫，乃上门下省。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002',
}
const schoolSource = {
  title: '《通典》卷十五·选举三',
  quote: '弘文、崇文馆学生五十员，国子、太学、四门、律、书、算凡二千二百一十员，州县学生六万七百一十员。',
  url: 'https://zh.wikisource.org/zh-hans/通典/卷015',
}
const evaluationSource = {
  title: '《唐六典》卷二·考功',
  quote: '凡考课之法有四善：一曰德义有闻，二曰清慎明著，三曰公平可称，四曰恪勤匪懈。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷002',
}
const mourningSource = {
  title: '《旧唐书》卷九十一·礼仪志',
  quote: '今皆二十七月复常，从郑议也。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷091',
}
const retirementSource = {
  title: '《唐会要》卷六十七·致仕官',
  quote: '致仕官旧制。年七十以上应致仕。若齿力未衰。亦听厘务。凡请致仕。五品以上奏闻。六品以下由尚书省录奏。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷067',
}

const observeEffects = state => {
  const effects = []
  if (parentAlive(state)) {
    effects.push(effect('mourning'), effect('flag', { key: 'gentry-mourning-new' }))
  } else {
    effects.push(effect('flag', { key: 'gentry-mourning-old-grief' }))
  }
  if (state.character?.office?.status === 'serving') {
    effects.push(effect('office', { value: { status: 'mourning' } }))
  }
  effects.push(
    effect('flag', { key: 'gentry-mourning-observed' }),
    effect('reputation', { delta: 3 }),
    effect('stat', { key: 'learning', delta: 2 }),
    effect('health', { delta: -1 }),
  )
  return effects
}

const duoqingEffects = state => {
  const effects = []
  if (parentAlive(state)) effects.push(effect('mourning'))
  else effects.push(effect('flag', { key: 'gentry-mourning-old-grief' }))
  if (state.character?.office?.status !== 'none') {
    effects.push(effect('office', { value: { status: 'serving' } }))
  }
  effects.push(
    effect('flag', { key: 'gentry-mourning-duoqing' }),
    effect('office', { merit: 2 }),
    effect('reputation', { delta: -3 }),
    effect('stat', { key: 'ties', delta: 1 }),
  )
  return effects
}

const returnEffects = state => {
  const effects = []
  if (parentAlive(state)) effects.push(effect('mourning'))
  else effects.push(effect('flag', { key: 'gentry-mourning-old-grief' }))
  if (['serving', 'mourning'].includes(state.character?.office?.status)) {
    effects.push(effect('office', { value: { status: 'retired' } }))
  }
  effects.push(
    effect('flag', { key: 'gentry-mourning-returned' }),
    effect('health', { delta: 1 }),
    effect('stat', { key: 'ties', delta: 2 }),
    effect('reputation', { delta: 1 }),
  )
  return effects
}

export const gentryStory = [
  {
    id: 'story-gentry-birth', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMax: 2 }, basis: 'fiction',
    source: fishSource,
    historyNote: '品官之家添丁、宅第前院悬鱼符告身、家塾馆师开讲为游戏虚构；《唐六典》卷四仅载内外百官有鱼符之制，唐代品官宅第、家学与子弟乳养的实际情形需按墓志、户籍和家产文书另核，本幕只做故事起点。',
    title: '朱门庭院的鱼符与书香',
    text: '你生在关中一座品官宅第里。前院悬着父亲上任时的鱼符和告身，后院的槐树下是家塾，馆师每日辰时开讲。母亲抱着你从廊下走过，宅门外有属吏候着回话，厨房里正温着待客的汤。你还听不懂这些，只记得纸墨的气味和门环上的铜光。',
    options: [
      {
        id: 'remember', title: '记住纸墨与门环的气味', days: birthSkip, next: 'story-gentry-child',
        outcome: '你记住了纸墨和门环的气味。后来很多事，都从这座宅第和书房里的一卷旧纸开始。',
        effects: [
          effect('flag', { key: 'gentry-story-born' }),
          effect('person', { id: 'father', value: { trust: 64 } }),
          effect('person', { id: 'mother', value: { trust: 62 } }),
          effect('person', { id: 'tutor', value: { trust: 60 } }),
        ],
      },
    ],
  },
  {
    id: 'story-gentry-child', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMin: 5, ageMax: 10 }, basis: 'inference',
    source: schoolSource,
    historyNote: '史实：唐代国子监、崇文馆与州县学生员额见于《通典》卷十五选举三，品官子弟入学有门第条件。推断：幼年在家塾读经、随父看公牍、随母习见客礼数为游戏推演。虚构：馆师、母亲与来客的具体对白。',
    title: '家学、律令与父执',
    text: '你到了坐得住的年纪。父亲请来的馆师先教《孝经》，再把家里的旧告身给你看，说门第不是白来的；母亲让你随她去前厅见客，学着行礼、称呼和进退。父亲案上还摊着公牍，偶尔叫你过去认几个字。经义、律令、礼数，三样都摆在面前，一日只有那么长。',
    options: [
      {
        id: 'classics', title: '跟着馆师读经，把字句读稳', days: 30, next: 'story-gentry-teen',
        outcome: '你从《孝经》读到《论语》，馆师说你坐得住。父亲听见了，只让人往书房多添一盏灯。',
        effects: [
          effect('stat', { key: 'learning', delta: 6 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('study', { value: { stage: 'curious', track: 'classic' } }),
          effect('flag', { key: 'gentry-child-classics' }),
        ],
      },
      {
        id: 'law', title: '翻父亲的律令公牍，先认律条', days: 30, next: 'story-gentry-teen',
        outcome: '你把律条抄在旧纸上，遇到不懂的就问馆师。律比经枯燥，却句句都有用处。',
        effects: [
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 5 }),
          effect('study', { value: { stage: 'curious', track: 'law' } }),
          effect('flag', { key: 'gentry-child-law' }),
        ],
      },
      {
        id: 'rites', title: '随母亲见客，学称呼与进退', days: 30, next: 'story-gentry-teen',
        outcome: '你在前厅站了半个时辰，记住了哪位该称世伯，哪位只能称官称。母亲说，礼数也是门第的一部分。',
        effects: [
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 2 }),
          effect('person', { id: 'father', value: { trust: 4 } }),
          effect('flag', { key: 'gentry-child-rites' }),
        ],
      },
    ],
  },
  {
    id: 'story-gentry-teen', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMin: 12, ageMax: 18 }, basis: 'historical',
    source: schoolSource,
    historyNote: '史实：《通典》卷十五记弘文、崇文馆与国子监、太学、四门学生员，品官子弟可依门荫入学；同卷又记千牛备身、斋郎等荫官名额。推断：少年在入馆、闭门应举与随父理牍之间择一为游戏推演。虚构：父亲与馆师的具体对白。',
    title: '国子监与崇文馆的门',
    text: '你长到能自己出门的年纪。父亲的官品够荫一子，国子监和崇文馆都留着门；州县贡举的文书也年年送来，馆师说你若肯闭门读经，未必不能从榜下走一遭。父亲却想让你先到衙门里看公牍，认一认吏事。三条路都要花几年，门第能替你开门，走进去以后却只能靠自己。',
    options: [
      {
        id: 'academy', title: '凭父荫入馆，跟监生一起读经', days: 60, next: 'story-gentry-adult',
        outcome: '你带着家里的名帖进了馆。监生们出身不同，读的却是同一部经；馆师点名时，你第一次觉得门第只帮你坐到这里。',
        effects: [
          effect('stat', { key: 'learning', delta: 7 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('study', { value: { stage: 'school', track: 'classic' } }),
          effect('flag', { key: 'gentry-teen-academy' }),
        ],
      },
      {
        id: 'exam', title: '闭门读经，准备州县贡举', days: 60, next: 'story-gentry-adult',
        outcome: '你把书房的门关上，晨起读经，午后抄义，夜里温习旧卷。馆师隔几日来一趟，留下几句批语就走。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('stat', { key: 'learning', delta: 9 }),
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('study', { value: { stage: 'classics', track: 'classic' } }),
          effect('flag', { key: 'gentry-teen-exam' }),
        ],
      },
      {
        id: 'clerk', title: '随父理牍，先学一套吏事', days: 60, next: 'story-gentry-adult',
        outcome: '你每天到父亲的值房坐一个时辰，替他分公牍、记日子、看来文的格式。字写得慢，却渐渐知道哪一句要紧。',
        effects: [
          effect('stat', { key: 'intellect', delta: 4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('skill', { id: 'writing', delta: 1 }),
          effect('flag', { key: 'gentry-teen-clerk' }),
        ],
      },
    ],
  },
  {
    id: 'story-gentry-adult', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMin: 21, ageMax: 32 }, basis: 'historical',
    source: selectionSource,
    historyNote: '史实：《唐六典》卷二载吏部三铨注拟、过左右丞相与门下省审核的程序，选人以身言书判为择官之目。推断：凭门荫补县尉、应进士或明经、入幕府掌书记三条起家路为游戏推演。虚构：父亲、馆师与幕府来人的具体对白。',
    title: '门荫补官，还是科举正途',
    text: '二十几岁，吏部的选簿和州县的贡举文书同时到了家里。父亲的意思，是凭门荫先补一个县尉，品阶虽低，好歹是正途出身；馆师却劝你应进士或明经，搏一个清要的名声。另有幕府来请掌书记，走得远，资历却攒得快。三条路都有人走过，也都有人走到半路就折了。',
    options: [
      {
        id: 'hereditary', title: '走门荫铨选，先补一个县尉', days: 60, next: 'story-gentry-crisis',
        outcome: '吏部的注拟下来，你补了县尉，从九品下。父亲把告身和印信的样子一一指给你看，说这只是起家，不是终点。',
        effects: [
          effect('office', { value: { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, since: 0 } }),
          effect('resource', { key: 'money', delta: 6 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'gentry-adult-hereditary' }),
        ],
      },
      {
        id: 'exam', title: '应科举，把名字送到榜下', days: 60, next: 'story-gentry-crisis',
        outcome: '你把家中的旧卷收进书箱，搬到城外借住。馆师替你看了几篇旧文，只说火候还差一层，路却要你自己走。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'learning', delta: 10 }),
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('study', { value: { stage: 'classics', track: 'classic' } }),
          effect('flag', { key: 'gentry-adult-exam' }),
        ],
      },
      {
        id: 'scribe', title: '入幕府掌书记，先攒资历', days: 60, next: 'story-gentry-crisis',
        outcome: '你带着几卷旧文去了幕府。掌书记的活不轻，檄文、奏状、书信都要写，写完还要等上官改。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('skill', { id: 'writing', delta: 2 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'gentry-adult-scribe' }),
        ],
      },
    ],
  },
  {
    id: 'story-gentry-crisis', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMin: 33, ageMax: 45 }, basis: 'historical',
    source: evaluationSource,
    historyNote: '史实：《唐六典》卷二考功条列四善，以德义、清慎、公平、恪勤为考课标准，官声与迁转相系。推断：朝局风波中直言抗疏、自请外放或谨守中立的具体后果为游戏推演。虚构：同僚私信、上官递话与奏状底稿的情节。',
    title: '朝局风波与外放历练',
    text: '朝中换了主事的人，旧日的座主被贬，衙门里人人都在看风向。有人递话，让你在奏状上附一个名字；也有人说，此时自请外放州县，反倒能避开锋芒。你手里有一份该递的公文，案上还压着几封同僚的私信。直言、外放、谨守中立，三条路都要拿官声和前程去换。',
    options: [
      {
        id: 'remonstrate', title: '直言上疏，把该说的话写在奏状里', days: 60, next: 'story-gentry-mourning',
        outcome: '你把奏状递了上去，没有附任何人的名字。上官没有召见你，衙门里的座位却像往后退了一尺；清议里开始有人提起你。',
        effects: [
          effect('reputation', { delta: 6 }),
          effect('office', { merit: -2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'gentry-crisis-remonstrate' }),
        ],
      },
      {
        id: 'external', title: '自请外放州县，避开这一阵锋芒', days: 60, next: 'story-gentry-mourning',
        outcome: '你上了请外的状子，调令下来得比预想快。州县的事杂，却每一件都落在地上；考课簿上，政绩一栏开始有了字。',
        effects: [
          effect('office', { merit: 2 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'gentry-crisis-external' }),
        ],
      },
      {
        id: 'neutral', title: '谨守中立，把门户先保稳', days: 60, next: 'story-gentry-mourning',
        outcome: '你没有附名，也没有递请外的状子，只把案上的公事一件件办完。风波过去后，没有人谢你，也没有人怪你。',
        effects: [
          effect('office', { merit: 1 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
          effect('flag', { key: 'gentry-crisis-neutral' }),
        ],
      },
    ],
  },
  {
    id: 'story-gentry-mourning', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMin: 45, ageMax: 56 }, basis: 'historical',
    source: mourningSource,
    historyNote: '史实：《旧唐书》卷九十一礼仪志载唐人丧服多从郑玄之说，以二十七月复常；同书卷一百八十五又见夺情授官之例。推断：解官守制、夺情留任与借礼归田的具体后果为游戏推演。虚构：丧讯、上官递话与族中长辈丧事的情节。父母已故时，本幕改承旧丧或族中长辈丧事，不硬造新丧。',
    title: '丁忧守制与清议',
    text: state => {
      const fatherAlive = state.people?.father && state.people.father.dead !== true
      const motherAlive = state.people?.mother && state.people.mother.dead !== true
      if (fatherAlive) {
        return '父亲的身体一日不如一日，丧讯终于从旧宅传来。按礼，你该解官守制二十七月，在墓侧结庐，谢绝宾客；可朝中正在用人，上官递话来，说若肯夺情留任，考课簿上不会亏待你。也有人劝你借此归田，把剩下的日子还给关中的旧宅。礼法、朝廷、家门，三样都压在这一回。'
      }
      if (motherAlive) {
        return '母亲的身体一日不如一日，丧讯终于从旧宅传来。按礼，你该解官守制二十七月，在墓侧结庐，谢绝宾客；可朝中正在用人，上官递话来，说若肯夺情留任，考课簿上不会亏待你。也有人劝你借此归田，把剩下的日子还给关中的旧宅。礼法、朝廷、家门，三样都压在这一回。'
      }
      return '父母都已先后过世，旧丧的日期你记得清清楚楚。族中又有一位长辈病故，丧讯送到任上，按礼仍该告假守制；朝中却正在用人，上官递话来，说若肯夺情留任，考课簿上不会亏待你。也有人劝你借此归田，把剩下的日子还给关中的旧宅。旧丧、新丧、仕途，三样都压在这一回。'
    },
    options: [
      {
        id: 'observe', title: '按礼解官，守制二十七月', days: 60, next: 'story-gentry-old',
        effects: observeEffects,
        outcome: state => state.world.flags['gentry-mourning-old-grief']
          ? '旧丧已过，你仍按礼告假，在墓侧住了二十七月。任上的公事由同僚暂代，回来时案上的灰已经积了一层。'
          : '你解了官，在墓侧结庐二十七月。宾客谢绝，酒肉不入口，任上的公牍由同僚暂代。',
      },
      {
        id: 'duoqing', title: '应诏夺情留任，把案牍接过来', days: 60, next: 'story-gentry-old',
        effects: duoqingEffects,
        outcome: state => state.world.flags['gentry-mourning-old-grief']
          ? '旧丧的礼数没有补完，你便接了上官的札子留在任上。考课簿上多了一笔，乡里的议论也添了一句。'
          : '丧服还没有除，你便接了上官的札子留在任上。考课簿上多了一笔，乡里的议论也添了一句。',
      },
      {
        id: 'return', title: '借礼归田，退回关中旧宅', days: 60, next: 'story-gentry-old',
        effects: returnEffects,
        outcome: state => state.world.flags['gentry-mourning-old-grief']
          ? '你以旧丧未远为由告了假，把印信交回，退回关中旧宅。族中长辈的丧事办完，案上只剩几卷闲书。'
          : '你以守制为由把印信交回，退回关中旧宅。墓前的树还小，宅里的灯却先亮了。',
      },
    ],
  },
  {
    id: 'story-gentry-old', story: true, line: 'gentry', roles: ['gentry'],
    requires: { ageMin: 58, ageMax: 72 }, basis: 'historical',
    source: retirementSource,
    historyNote: '史实：《唐会要》卷六十七载致仕旧制，年七十以上应致仕，齿力未衰者亦可厘务，五品以上奏闻、六品以下由尚书省录奏。推断：五十八岁请致仕、交告身与藏书为游戏推演。虚构：孩子或族中后生接告身、捐书入学舍的具体场景。有子与无子两条晚年严格分开。',
    title: '致仕归林与告身传家',
    text: state => hasChildAtHome(state)
      ? '你到了该把案上的东西一件件收起来的年纪。孩子已经能读家里的旧卷，书房的钥匙、父亲的告身和这些年攒下的公牍都该有个去处。上表致仕，可以回到终南山麓的旧宅；把藏书捐入州县学舍，也能让名字留在碑阴。孩子站在案边，等你先开口。'
      : '你到了该把案上的东西一件件收起来的年纪。屋里没有子女，书房里只有旧卷和父亲的告身；族中倒有几个肯读书的后生，常来借书问字。上表致仕，可以回到终南山麓的旧宅；把藏书捐入州县学舍，也能让名字留在碑阴。案上的钥匙，总要交给一个人。',
    options: [
      {
        id: 'to-child', title: '把告身与书房钥匙交给孩子', requires: childAtHome, days: 45, next: null,
        outcome: '孩子接过告身、书房钥匙和家藏的旧卷。你让他先把最上一层的公牍读一遍，再告诉他哪几卷不能借出门。',
        effects: [
          effect('flag', { key: 'gentry-story-given-child' }),
          effect('object', { id: 'gaoshen', value: { condition: 'remembered' } }),
          effect('object', { id: 'study-room', value: { condition: 'shared' } }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'to-kin', title: '把告身与书房钥匙交给族中后生', requires: noChildAtHome, days: 45, next: null,
        outcome: '族中读书的后生接过告身、书房钥匙和家藏的旧卷。你让他先把家庙的牌位认全，再告诉他哪几卷是父亲的手批。',
        effects: [
          effect('flag', { key: 'gentry-story-given-kin' }),
          effect('object', { id: 'gaoshen', value: { condition: 'remembered' } }),
          effect('object', { id: 'study-room', value: { condition: 'shared' } }),
          effect('person', { id: 'clan-heir', value: { name: '族侄', role: 'kin', trust: 62, known: true } }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'retire', title: '上表致仕，退居终南山麓', days: 60, next: null,
        outcome: '你把印信交回，带着几箱旧书回到终南山麓。旧宅的门轴响了一声，院里没有人迎出来，只有檐下的风。',
        effects: [
          effect('office', { value: { status: 'retired' } }),
          effect('flag', { key: 'gentry-old-retired' }),
          effect('health', { delta: 1 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('stat', { key: 'ties', delta: 1 }),
        ],
      },
      {
        id: 'donate', title: '捐书入州县学舍，把名字留在碑阴', days: 60, next: null,
        outcome: '你把家藏的书卷和几份旧公牍捐进州县学舍。学官在碑阴刻下你的名字，来借书的人不必再问门第。',
        effects: [
          effect('resource', { key: 'money', delta: -8 }),
          effect('object', { id: 'study-room', value: { condition: 'shared' } }),
          effect('flag', { key: 'gentry-old-donated-books' }),
          effect('reputation', { delta: 8 }),
          effect('stat', { key: 'ties', delta: 4 }),
        ],
      },
    ],
  },
]
