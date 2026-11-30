export const phases = [
  { id: 'youth', label: '出生与长成', years: '730–754' },
  { id: 'war', label: '战乱与去留', years: '755–757' },
  { id: 'repair', label: '复业与新税', years: '758–783' },
  { id: 'later', label: '晚年与交接', years: '790–800' },
]

export const places = { home: '关中 · 原村', town: '京畿 · 集镇', kin: '关中 · 亲族村落', city: '京兆府 · 长安城' }

const source = (year, title, fact, url) => ({ year, title, fact, url })
export const world = {
  uprising: source(755, '范阳起兵', '天宝十四载，安禄山起兵。京师随后招募兵员。', 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html'),
  fall: source(756, '长安失陷', '潼关失守后，玄宗出奔，叛军进入长安。', 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6362.html#p27'),
  recovery: source(757, '收复长安', '唐军收复长安，其后又取洛阳。', 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6364.html#p6'),
  tax: source(780, '两税法', '建中元年开始实行两税法。按现居造赋税簿，主要在夏、秋两次征收。', 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6370.html#p24'),
  jingyuan: source(783, '泾原兵变', '泾原军变后进入长安，德宗出奔奉天。受影响的具体村户与道路另外判断。', 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6372.html#p43'),
}

export const resources = {
  food: { label: '口粮', unit: '份', symbol: '粟' },
  seed: { label: '种粮', unit: '份', symbol: '种' },
  money: { label: '现钱', unit: '份', symbol: '钱' },
  debt: { label: '粮债', unit: '份', symbol: '契' },
}

const option = (id, title, detail, outcome, change = {}, set = {}, reason = '') =>
  ({ id, title, detail, outcome, change, set, reason })
const scene = (id, phase, year, era, season, category, title, text, choices, history) =>
  ({ id, phase, year, era, season, category, title, text, choices, history })
const enough = (state, key, amount, reason) => state[key] >= amount ? '' : reason

function fallNear(state) {
  if (state.place === 'city') return {
    title: '城里骤然乱了',
    text: '你受托送粮进城，货主还没结钱，街上已传来城门失守的消息。货和人都在城里，拖得越久，越难与家人会合。',
  }
  if (state.place === 'kin') return {
    title: '故乡的信迟迟没来',
    text: '亲族村落离通往长安的大路有段距离。你听到城陷的消息，原村却还没有送信的人回来。借住多一天，便多吃亲戚一天的粮。',
  }
  return {
    title: '去长安的路断了',
    text: '去城里卖粮的人没有如期回来。村里还能下地，可原定来收粮的小贩也没了踪影。先前留在屋里的粮，眼下成了家人度日的指望。',
  }
}

export const scenes = [
  scene('birth', 'youth', 730, '开元十八年', '春', '出生',
    '关中一生', '你是京兆府郊外一户种粟人家的儿子。父亲守着两畦地，母亲在院里养蚕。家中已有口粮和少量种粮，在册家户亦有名有姓。春天到来，田里先有了新芽。',
    () => [option('begin', '长到十二岁', '看看家里的本事，你愿意学哪一样。', '父母把你养到了能跟在他们身后做活的年纪。')]),
  scene('learn', 'youth', 742, '天宝元年', '春', '学艺',
    '父母各留了一件事给你', '父亲从粮袋里捧出一把粟，叫你挑出能发芽的粒。母亲也在等你，她的茧快上锅了，眼下正缺一双能理细丝的手。',
    () => [
      option('seed', '跟父亲学辨种', '以后缺种粮时，能从口粮里挑出还能下地的粟。', '你认得了哪种粟粒能留作种，也把一小袋种粮分藏起来。', { seed: 1 }, { skill: '辨种' }),
      option('silk', '跟母亲学缫丝', '以后能用手艺换粮，也可以在外乡找活。', '第一次从热水里牵出长丝时，母亲让你自己把这小团丝收好。', { money: 1 }, { skill: '缫丝' }),
    ]),
  scene('work', 'youth', 746, '天宝五载', '夏', '初做营生',
    '第一回自己拿主意', '父亲愿分出一块田让你试种。集上的缫丝人也缺帮手，亲邻能替你问一个位置。家里眼下还能匀出一个人来试一试。',
    (state) => [
      option('farm', '接手家里的粟田', '眼下多留些粮食，家中的生计更依赖田地。', '秋收时，你第一次搬回了自己种下的粟。', { food: 2, seed: 1 }, { work: '自耕' }),
      option('earn', state.skill === '缫丝' ? '到集上接缫丝活' : '到集上接搬运零工', '多添一点现钱，还能认得集上可以帮忙的人。', '你把第一笔工钱带回家，也记熟了几户收活的门路。', { money: 3 }, { work: state.skill === '缫丝' ? '缫丝' : '短工', marketContact: true }),
    ]),
  scene('household', 'youth', 752, '天宝十一载', '秋', '成家',
    '和谁把日子过在一处', '同里的周家愿与你结亲。两家都在乡里有登记，也说清了亲事。办下来要添些眼前开销，以后合灶也就多了一双手。',
    (state) => [
      option('marry', '办妥亲事，与周家成家', '支出 2 份现钱。周家亲族是日后可投靠的一家人。', '两家办妥亲事。伴侣随你同住，家里有一处确切可投靠的亲族村落。', { money: -2 }, { spouse: true, kinContact: true }, enough(state, 'money', 2, '眼下至少要备 2 份现钱。')),
      option('wait', '先顾营生，暂缓婚事', '先留住用度，可以继续靠原来的亲族互助。', '亲事缓了下来，你和本家的亲人继续一起打理田与日用。', { money: 1 }),
    ]),

  scene('neighbor', 'youth', 753, '天宝十二载', '春', '邻里',
    '邻人周老六来借种粮', '邻人周老六来敲门，说家里还缺一袋种粮，想先借去，秋后还。你手边的种粮也刚够自家用。',
    (state) => [
      option('lend', '借他这一袋，把数目记下', '种粮少 1 份。邻里知道你肯在难处搭手。', '你把一袋种粮借给周老六，说好秋后还。', { food: -1 }, { neighborLoan: 1, neighborFavor: 1, neighborPromise: true }, enough(state, 'food', 1, '家里至少要有 1 份粮。')),
      option('exchange', '让他用一日工换一袋', '你多留一日力气，换来的粮够补眼前。', '你多留一日力气，换来的粮够补眼前。', { food: 1, health: -2 }, { neighborFavor: 1 }),
      option('short', '借粮，但把陈粮掺进袋底', '省下一点好粮，邻人还当你是肯帮忙的人。', '你把陈粮压在袋底，上面盖了一层新粮。周老六连声道谢。', { food: -1, reputation: -1 }, { neighborShortchanged: true, neighborFavor: 1 }, enough(state, 'food', 1, '家里至少要有 1 份粮。')),
      option('refuse', '自家也紧，先不借', '你没有开门。两家往后见面，仍只是点头。', { neighborFavor: -1 }),
    ]),


  scene('neighbor-ill', 'youth', 754, '天宝十三载', '冬', '旧事',
    '邻家孩子吃坏了肚子', '周老六说孩子吃了你借的粮，夜里拉了几回。他们还不知道袋底掺了陈粮。',
    (state) => [
      option('cover', '拿钱请医，把这件事按住', '出 2 份现钱，邻家只当孩子吃杂了。', '你请了医，周老六收下药，仍说了几句谢。', { money: -2 }, { reputation: 0, neighborFavor: 1 }, enough(state, 'money', 2, '至少要有 2 份现钱。')),
      option('confess', '说出袋底掺了陈粮', '少一份人情，却不用再瞒。', '周老六沉默了很久，最后没有要你赔。两家的来往淡了。', { reputation: 1 }, { neighborFavor: -1 }),
      option('deny', '说自家粮没有问题', '把话顶回去，名声和来往一起受损。', '周老六没有证据，不再追问。此后借粮的事，他们不再找你。', { reputation: -2 }, { neighborFavor: -2 }),
    ]),

  scene('child', 'youth', 754, '天宝十三载', '冬', '家中添口',
    '把孩子添到户内', '家中添了孩子。两人的亲子关系明确，父亲所在原村民户仍在册。你请邻人帮忙写清家口添了一人，孩子按这户登记。',
    () => [
      option('care', '分出一季，自己多照应', '少些工钱，自己安排家中照护。', '你把原定的工活缓了下来，也给孩子留出了一份粮。', { money: -1 }, { child: true, childCare: '自己照应' }),
      option('kin', '托周家亲族搭手', '还可以出门谋生，日后多了一处相熟的照养地。', '周家接过几日照料的事，说有动静也会捎话来。', { food: 1 }, { child: true, childCare: '亲族照应', kinContact: true }),
    ]),

  scene('zhou-help', 'youth', 754, '天宝十三载', '冬', '亲族',
    '周家来问要不要搭手', '周家亲族听说孩子添了，托人问要不要来帮几天。他们也能先匀出一袋种粮，等秋后再说。',
    (state) => [
      option('accept', '让他们来帮几日', '周家替你看了几日孩子，家里多了一袋粮。', '周家轮流来看了几日孩子。你收下他们带来的一袋粮，也记下这份人情。', { food: 1 }, { zhouFavor: 1, childCare: '周家搭手' }),
      option('borrow-seed', '先借一袋种粮，秋后还', '添了 1 份种粮，也记下一笔周家的粮债。', '周家把一袋种粮留下，说秋后再说。你把数目记在旧账背面。', { seed: 1 }, { zhouFavor: 1, zhouDebt: 1, childCare: '周家搭手' }),
      option('decline', '谢过他们，自家先撑一撑', '周家没有多留，只说有难处再开口。', '你把周家送到门口，回头把孩子的被褥重新铺好。', { zhouFavor: -1 }),
    ]),


  scene('found', 'war', 755, '天宝十四载', '秋', '路边',
    '路边有一只粮袋', '路边的草垛旁有一只粮袋，扎口还新，四下看不见人。',
    (state) => [
      option('return', '沿路问一问是谁丢的', '还回去，费两日，换一点名声。', '你找到失主，把粮袋还了回去。失主记住了你的名字。', { reputation: 5 }, {}),
      option('keep', '扛回家，先不声张', '家里多 3 份粮，名声却要担着。', '你把粮倒进自家瓮里。此后几天，你总忍不住想那袋粮是谁的。', { food: 3, reputation: -3 }, { keptGrain: true }),
      option('sell', '卖给过路的粮贩', '换 2 份现钱，粮贩不问来路。', '粮贩没有问来路，数了钱就把袋子搬上车。', { money: 2, reputation: -4 }, { soldGrain: true }),
    ]),
  scene('rumor', 'war', 755, '天宝十四载', '冬', '旧事',
    '村里有人问起那只粮袋', '邻村有人说丢过一袋粮。你听见几个人在井边低声议论，话头正往你家转。',
    (state) => [
      option('admit', '承认捡到过，照价赔补', '还 1 份粮，把事情压下去。', '你赔了粮，事情没有闹大，但井边的人记住了。', { food: -1, reputation: 2 }, {}, enough(state, 'food', 1, '至少要留 1 份粮赔补。')),
      option('deny', '说没有见过', '咬定没见过，闲话不会立刻停。', '问的人走了，闲话没有停。', { reputation: -2 }, {}),
      option('blame', '把话头引到另一户身上', '保住自己，伤到另一户。', '你说了另一户的名字。井边的人散了，那户却开始躲着你。', { reputation: -3, neighborFavor: -1 }, { shiftedBlame: true }),
    ]),

  scene('reserve', 'war', 755, '天宝十四载', '冬', '种粮与口粮',
    '今年的粮，要留下多少', '北方起兵的消息刚传来，粮贩正在村口收粮。价钱比先前好一点。家里分着吃的粮和来春播的种，动哪一袋，会过两季才看出代价。',
    (state) => [
      option('save', '留足种粮，缩一缩开支', '保住来春所用。眼下要从手头的钱里补日用。', '你扣住了种粮袋。进城一趟的货钱没有到手，春耕有了着落。', { seed: 2, money: -1 }),
      option('sell', '卖一袋粮，手里留些现钱', '补足现钱，但会动用 2 份种粮。', '粮贩出了现钱。你重新扎好袋口，记住里面少掉的两个量。', { seed: -2, money: 3 }, {}, enough(state, 'seed', 2, '要拿出 2 份种粮。')),
      option('deliver', '受托送粮进长安', '得预付的工钱，但失陷时你可能还在城里。', '你跟车送粮到城里，收下预付的钱。尾款还等着货主点数。', { money: 2 }, { place: 'city', cityDelivery: true, work: '送粮短工' }, state.marketContact ? '' : '须先在集上做过活，才有人托你送货。'),
    ], 'uprising'),
  scene('fall', 'war', 756, '天宝十五载', '夏', '去留',
    (state) => fallNear(state).title, (state) => fallNear(state).text,
    (state) => state.place === 'city' ? [
      option('back', '放下尾款，先回村与家人会合', '回村还需吃用和路钱。田可接着管。', '你没等到点账，摸回村里。家人见你回来，才敢合计余下的粮。', { money: -1, food: -1 }, { place: 'home', field: '在手', work: '自耕' }),
      option('shelter', '随相熟的脚夫出城，投靠亲族', '避开城内滞留，田地须交代别人照看。', '出城后你在亲族村落落脚。家中人带折信回去，托邻户替你看田。', { food: -1 }, { place: 'kin', field: '托人照看', work: '短工', kinContact: true }),
    ] : [
      option('stay', '留村守田，向邻家借粮', '得 3 份口粮，也记下 3 份粮债。', '邻家倒给你一袋粟，叫你秋后再还。你把答应的数目记了下来。', { food: 3, debt: 3 }, { place: 'home', field: '在手', work: '自耕' }),
      option('leave', '带家人投亲，托邻户代看田地', '要拿出 2 份现钱请人兼顾田地。', '你托人照看田界，带家人去了亲族村落。赶不到这一季的收成了。', { money: -2, food: -1 }, { place: 'kin', field: '托人照看', work: '零工', kinContact: true }, enough(state, 'money', 2, '须有 2 份现钱托人看田。')),
      option('silk', '留下缫丝，向邻户换粮', '用在家学的手艺解决眼前口粮。', '有人拿粟换你缫好的丝。粮袋添了些，田也有人出门照看。', { food: 2 }, { place: 'home', work: '缫丝' }, state.skill === '缫丝' ? '' : '小时候要学过缫丝。'),
    ], 'fall'),
  scene('recovery', 'war', 757, '至德二载', '秋', '收复之后',
    '探问田地与旧路', (state) => state.place === 'kin' ? '收复长安的消息传到亲族村落。原村有人捎信来，说替你看过旧田。你可以回去看，但留下也已经有了做活的地方。' : '进城的人陆续带回消息。路还未完全通顺，你先盘点手里的种粮，并问邻里是继续备耕还是先找一份现钱。',
    (state) => {
      const options = [
        option('prepare', '归整田地，留下来春的种', '口粮少 1 份。学过辨种的还能挑出更多可用的种粮。', '田界理清了。你把能下地的粮分装，不再拿这一袋待客。', { food: -1, seed: state.skill === '辨种' ? 2 : 1 }, { place: 'home', field: '在手' }),
        option('wage', '先到集镇做工，记住来路', '得工钱与口粮。旧田继续托人照看。', '集镇有活，你先换回家里急用的粮。原村田地的事另请人照应。', { money: 3, food: 2 }, { place: 'town', work: state.skill === '缫丝' ? '缫丝' : '短工', marketContact: true, field: '托人照看' }),
      ]
      if (state.neighborLoan) options.push(option('neighbor-return', '等邻人把借的种粮送来', '邻人还回 1 份粮，两家的来往接上了。', '周老六把粮送到门口，另带了一小篮菜。你收下粮，把旧账划掉。', { food: 1 }, { neighborLoan: 0, neighborFavor: 1 }))
      if (state.zhouFavor > 0 || state.neighborFavor > 0) options.push(option('borrow-plow', '向周家或邻人借一张犁', '用一日工换一张犁，先把田翻出来。', '你把借来的犁扛回田边。犁是旧的，却比手翻快得多。', { food: 1, health: -1 }, { plow: '借来的犁', field: '在手' }))
      return options
    }, 'recovery'),
  scene('rebuild', 'repair', 758, '乾元元年', '春', '战后复业',
    '种下这一季，还是另找活计', (state) => state.field === '在手' ? '你能在原来的田边蹲下来，摸得到去年的田埂。前头缺的是把田再种起来的人手和种粮。' : '雇主愿你继续留在集上。旧田还有人看着，回去仍有路，只要拿得出足够的种粮。',
    (state) => [
      option('sow', '拿出种粮，回村复耕', '用 2 份种粮，入秋后收回口粮。', '忙过一季，田又出粮了。你在原村重新立住营生。', { seed: -2, food: 5 }, { place: 'home', work: '自耕', field: '在手', rebuilt: true }, enough(state, 'seed', 2, '至少要有 2 份种粮。')),
      option('rent', '借种租一块能下手的田', '留下 2 份粮债。把新租约和旧田分别登记。', '你赁到一片田，先把借来的种种下。收了粟仍要算租和种债。', { debt: 2, food: 3 }, { work: '佃作', field: '租种', rebuilt: true }),
      option('stay', state.skill === '缫丝' ? '接缫丝活，在集镇落脚' : '接长一点的工，在集镇落脚', '补现钱。靠手艺或工钱继续养家。', '你靠接下的活安顿了住处，家里渐渐有了固定工钱。', { money: 4, food: 1 }, { place: 'town', work: state.skill === '缫丝' ? '缫丝' : '短工', field: '托人照看', rebuilt: false, marketContact: true }),
    ]),
  scene('debt', 'repair', 768, '大历三年', '秋', '旧账与人情',
    (state) => state.debt || state.zhouDebt ? '旧账上又添了一笔' : '再帮曾照应过你的人一把',
    (state) => state.debt || state.zhouDebt ? '借粮时说过秋后再还。眼下家里已有些收成，债主也等粮吃。你得拿出一个能兑现的办法。' : '到了秋收，曾替你搭过手的人也缺帮工。眼下有一季余力，可以帮人收粮，也可以留给自家添储备。',
    (state) => state.debt || state.zhouDebt ? [
      ...(state.zhouDebt ? [option('zhou-pay', '先还周家那袋种粮', '还清周家的种粮，亲族往来不再拖着这笔账。', '你把一袋粮送到周家，周家把旧话收住。', { food: -1 }, { zhouDebt: 0, zhouFavor: 1 }, enough(state, 'food', 1, '至少要留 1 份粮还周家。'))] : []),
      option('pay', '用新粮偿还旧债', '还清现欠的粮债。', '你按记下的数把粮送回去，借约上这一项也勾销了。', { food: -state.debt, debt: -state.debt }, { repaid: true }, enough(state, 'food', state.debt, '口粮暂不足以全还。')),
      option('partial', '先还一份，商量余下的日子', '减少 1 份债务，余下的继续记账。', '债主收下一份，和你重新议定余粮何时交。', { food: -1, debt: -1 }, {}, enough(state, 'food', 1, '至少要有 1 份粮可还。')),
      option('wait', '拿出借约，求缓一季', '本季留住粮，晚年仍需交代这笔债。', '读清旧约后，对方答应缓一季。欠帐还留在家户手记上。'),
    ] : [
      option('help', '帮邻家把粮收回仓', '有一份人情，晚年遇事有熟人可托。', '两家一道将余粮收齐。邻家记下这回相助，日后也愿搭手。', { food: -1 }, { repaid: true }),
      option('store', '先存下家里的余粮', '多留口粮，下次家中有事更从容。', '你腾出一只粮瓮，把额外的一份口粮收了起来。', { food: 1 }),
    ]),
  scene('tax', 'repair', 780, '建中元年', '夏', '改制与凭据',
    '县里重新核家户', (state) => state.place === 'home' ? '县里按现居和家计核征。你仍在原村，手边有家户旧记与田的凭据。先前的每项出入，都得和眼前的日子对得上。' : '县里按现居和家计核征。你在别处落脚已经许久，原户仍记着你是谁家的孩子。这回要说明如今住哪、靠何种营生过活。',
    (state) => [
      option('record', state.place === 'home' ? '核对家口和田地，再按口径申报' : '拿住处和营生凭据，按现居申报', '交本次折算的用度。原户记录留存，税籍记实际居处。', '官吏按你的现居及营生核了这回的簿账。你记下已办的时间。', { money: -1 }, { tax: '已按现居登记' }, enough(state, 'money', 1, '先得筹出 1 份现钱。')),
      option('proof', '请熟人帮忙核对并补齐凭据', '先要腾出一段做活的时间，征收事项稍后还要处理。', '熟人帮你对过住处与家况。账目有了眉目，这回的钱仍要留待核定。', { food: -1 }, { tax: '凭据已补，款项待核' }),
    ], 'tax'),
  scene('roads', 'repair', 783, '建中四年', '秋', '道路与家计',
    '长安的消息再次传来', (state) => state.place === 'town' ? '市场来人说近京的路变了，旧雇主也停了一批活。你手里的工钱还在，可这一季得另筹用度。' : '近京的变化先传到集上，村里有人想趁早备粮。你可以留下口粮过冬，也可以拿家里的余钱托熟人换粮。',
    (state) => [
      option('store', '留粮过冬，推掉这趟差事', '保住自家吃用，少些额外工钱。', '你把能安心存下的粮放回屋里。冬天不必急着出门。', { food: 2 }),
      option('work', '去熟人的地方接一段短活', '添 2 份工钱，离家几日会消耗 1 份口粮。', '相识的人让你接了一段短活，工钱够周转下一阵。', { money: 2, food: -1 }, {}, state.marketContact || state.kinContact || state.repaid ? '' : '须有相熟的主顾、亲族或曾互相帮过的邻人。'),
    ], 'jingyuan'),
  scene('old', 'later', 790, '贞元六年', '春', '晚年的依靠',
    '把会做的事教给后辈', (state) => state.rebuilt ? '犁过的地你闭着眼也认得，腿脚却不像从前。有人愿接手几畦田，问你春天最该留心什么。' : '你早已知道哪户收活、哪处可以投宿。如今眼力和脚程都差了些，有人来问你从前靠什么把日子接下去。',
    (state) => [
      option('teach', state.rebuilt ? '教后辈管田和留种' : '教后辈本事，引见做活的熟人', '把你的手艺和来往关系留给接下来过日子的人。', '有人按着你教的办法试了一回。看着那双手，你认出自己年轻时做活的样子。', {}, { legacy: state.rebuilt ? '传下耕作与留种' : '传下手艺与熟人门路' }),
      option('care', '把日用理清，投靠相熟的人', '晚年有人照应，也得交代家中的欠项。', '你把吃用与待办的事一笔笔讲给来接你的人。住处换了，旧日的来往照样还有。', {}, { legacy: '与亲友互相照应', place: 'kin' }),
      ...(state.child ? [option('heir', '把田界、旧账和邻里的往来交给孩子', '孩子接下田界，也接下你欠过和帮过的人。', '你把旧犁、田界和一本往来账交到孩子手里。往后这块田由他接着看。', {}, { heir: true, legacy: '传下田界、旧账与邻里往来' })] : []),
    ]),
  scene('close', 'later', 800, '贞元十六年', '秋', '交接家计',
    '把这一本账交代完', (state) => state.debt ? '你翻到早年借粮的那页，那里还记着欠下的粟。今天有人来接你的家计，你想把旧事说明白。' : '你翻了翻照旧放在案边的手记。曾留下的选择已经成了田、门路和熟人的往来。到这时，可以让后面的人接过去了。',
    (state) => [
      option('finish', state.debt ? '照实说明旧债，交给后人接续' : '交代完家计，合上这本手记', '查看这一生留下的东西与结局。', state.heir ? '你把最后一页交给孩子。田界、旧账和邻里往来都有人接着看。' : '你把最后一页交给后来的人。这一生走完了。'),
    ]),
]
