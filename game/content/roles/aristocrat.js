// 旧士族子弟：五姓七望或关东清门支系，家藏郡望宗谱与礼法经史，却已两代无现役高官。
// 初始家户、年度收益与终卷判词都收在本文件，engine / survival / ending 只读配置。
const childAtHome = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child)
const flagsOf = state => state.world?.flags ?? {}
const officeOf = state => state.character?.office ?? {}

export const aristocrat = {
  id: 'aristocrat',
  startable: true,
  seal: '望',
  label: '旧士族',
  tags: ['aristocrat', 'scholar', 'old-clan'],
  storyStart: 'story-aristocrat-birth',
  adultStoryStart: 'story-aristocrat-teen',
  storyLine: 'aristocrat',
  description: '五姓清门之后，厅堂悬着旧朝郡望匾额，家中却已两代无现官；在禁婚清望、礼仪重负与怀牒科举之间自寻门第出路。',
  initial: {
    grade: 4,
    resources: { money: 10, food: 9, seed: 0, debt: 2 },
    stats: { learning: 56, craft: 4, ties: 50, force: 26, intellect: 52 },
    reputation: 62,
    people: {
      father: { name: '父亲', role: 'aristocrat', trust: 62, known: true, facts: { 'old-clan': true } },
      mother: { name: '母亲', role: 'lady', trust: 62, known: true, facts: { 'five-clans': true } },
      'clan-elder': { name: '大房族叔', role: 'clan-elder', trust: 50, known: true, facts: { 'keeps-genealogy': true } },
    },
    members: ['player', 'father', 'mother'],
  },
  annualIncome: { food: 6, money: 10 },
  annualNeed: 3,
  taxExtra: 2,
  annualUpkeep: 6,
  upkeepPerChild: 2,
  cashReserve: 2,
  costScale: 2.5,
  hardshipRisk: 1.1,
  lifestyleDrain: { light: 0, heavy: 0.4 },
  dailyEvents: [
    'story-aristocrat-birth', 'story-aristocrat-child', 'story-aristocrat-teen', 'story-aristocrat-marriage',
    'story-aristocrat-court', 'story-aristocrat-decline', 'story-aristocrat-old',
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
    'aristocrat-shizuzhi-638', 'aristocrat-ban-marriage-659', 'aristocrat-emperor-marriage', 'aristocrat-elder-genealogy',
    'aristocrat-peimencai-offer', 'aristocrat-corvee-shock', 'aristocrat-genealogy-repair',
    'aristocrat-xingjuan-pride', 'aristocrat-ritual-funeral', 'aristocrat-sell-heirloom',
    'aristocrat-clan-school',
  ],
  identityPool: [
    'aristocrat-peimencai-offer', 'aristocrat-corvee-shock', 'aristocrat-genealogy-repair',
    'aristocrat-xingjuan-pride', 'aristocrat-ritual-funeral', 'aristocrat-sell-heirloom',
    'aristocrat-clan-school',
    'aristocrat-shizuzhi-638', 'aristocrat-ban-marriage-659', 'aristocrat-emperor-marriage', 'aristocrat-elder-genealogy',
  ],
  objects: ['genealogy', 'old-books', 'ancestral-hall', 'home'],
  ending: {
    birthLabel: '旧士族子弟',
    originFor(state, { birthPlace, birthLabel, place, moved }) {
      if (moved) return `你本是${birthPlace}的${birthLabel}，后来迁居${place}，宗谱与旧藏礼书都带在身边`
      return `你生在${birthPlace}的${birthLabel}门第，厅堂里悬着前朝郡望匾额`
    },
    mainLineFor(state) {
      const flags = flagsOf(state)
      const inOffice = state.character.role === 'official' || ['serving', 'retired', 'mourning'].includes(officeOf(state).status)
      if (inOffice || flags['path:clan-reborn']) {
        return '这一生放下高门矜持怀牒赴举，凭千年家学重入清流官署，替没落房支挣回门第清名'
      }
      if (flags['aristocrat-choice-patron']) {
        return '这一生持名刺游幕清门，虽未走科举正途，仍以礼法文望在士林间守住旧族气度'
      }
      if (flags['aristocrat-reformed']) {
        return '这一生打破数百年旧规主持分房立灶，准许族人耕作治生，让衰微宗族熬过了寒冬'
      }
      if (flags['aristocrat-marriage-wealth']) {
        return '这一生为救祖宅旧债忍辱收下陪门财，保住了宗祠薄庄，也背了一辈子清议非难'
      }
      return '这一生在郡望清名与捉襟见肘的家计之间周旋，守着泛黄宗谱走完旧门阀的暮色'
    },
    legacy(state) {
      const flags = flagsOf(state)
      if (flags['aristocrat-legacy-child']) return '晚年重修宗谱交予孩子，叮嘱他清望不在血统，而在读书与骨气。'
      if (flags['aristocrat-legacy-kin']) return '屋里没有子女，你将重修的宗谱与家学遗文托付给好学的族侄，盼他以科举重振家声。'
      if (flags['aristocrat-legacy-books']) return '你将家藏礼书与先人遗文尽数整理捐入州学，让千年旧学散入人间。'
      if (flags['aristocrat-legacy-quiet']) return '临老合上泛黄宗谱安坐旧宅看落花，旧时代已去，此生总算无愧先人。'
      if (flags['aristocrat-court-refused']) return '当年面对权贵借名背书，你援礼法直言拒之，清名留在了士林口中。'
      if (flags['aristocrat-huangchao-880']) return '广明乱兵入城那夜，你毁去门匾易作布衣带宗谱出城，替房支留下一线香火。'
      if (childAtHome(state)) return '孩子守着宗谱与祖传经史，旧宅虽已斑驳，书声却没有断。'
      return '屋里没有子女，泛黄的宗谱与几箱礼书最后交给了族中晚辈保管。'
    },
    tradeFacts(state) {
      const flags = flagsOf(state)
      const inOffice = state.character.role === 'official' || ['serving', 'retired', 'mourning'].includes(officeOf(state).status)
      const clan = flags['aristocrat-marriage-pure'] ? '五姓清门' : '关东旧族'
      const marriage = flags['aristocrat-marriage-pure'] ? '守望清婚'
        : flags['aristocrat-marriage-wealth'] ? '收陪门财'
          : flags['aristocrat-marriage-moderate'] ? '折中良配'
            : '守礼待聘'
      const path = (inOffice || flags['path:clan-reborn']) ? '怀牒中兴'
        : flags['aristocrat-choice-patron'] ? '幕府清游'
          : flags['aristocrat-reformed'] ? '分房自救'
            : '困守旧宅'
      const books = (flags['aristocrat-legacy-child'] || flags['aristocrat-legacy-kin']) ? '重修传世'
        : flags['aristocrat-legacy-books'] ? '捐入州学'
          : flags['aristocrat-legacy-quiet'] ? '随风散尽'
            : '旧谱犹存'
      return [['郡望', clan], ['婚嫁抉择', marriage], ['转型之路', path], ['家学宗谱', books]]
    },
    extraFacts(state) {
      const flags = flagsOf(state)
      const facts = []
      if (flags['aristocrat-legacy-child']) {
        facts.push(['宗谱', '晚年重修宗谱传给孩子，嘱他清望不在血统，在读书与骨气。'])
      } else if (flags['aristocrat-legacy-kin']) {
        facts.push(['宗谱', '屋里没有子女，重修后的宗谱与家学遗文交给了踏实的族侄。'])
      } else if (flags['aristocrat-legacy-books']) {
        facts.push(['家学', '家藏礼书与先人遗文悉数捐入州学，让千年旧学散入人间。'])
      } else if (flags['aristocrat-legacy-quiet']) {
        facts.push(['晚境', '合上宗谱安坐旧宅看落花，旧门阀时代谢幕，此生无愧先人。'])
      } else if (childAtHome(state)) {
        facts.push(['宗谱', '孩子仍在灯下翻读祖传礼书，旧族书香没有断。'])
      } else {
        facts.push(['宗谱', '屋里没有子女，宗谱与旧藏经卷最后交由大房族人收存。'])
      }
      if (flags['aristocrat-marriage-pure']) {
        facts.push(['婚事', '你拒收陪门财而与清贫同门结亲，家计虽紧，士林至今称赞你的骨气。'])
      } else if (flags['aristocrat-marriage-wealth']) {
        facts.push(['婚事', '你收下陪门财清偿旧债、修缮祖宅，却一直背着族中清议的叹息。'])
      }
      if (flags['aristocrat-save-genealogy-756']) {
        facts.push(['旧事', '潼关失守那年，你舍下器玩独抱宗谱与祖传经卷南逃，保住了房支世系。'])
      } else if (flags['aristocrat-refuse-rebel-756']) {
        facts.push(['气节', '安史叛军慕名征召旧士族装点门面，你称疾佯狂拒受伪署，守住清名。'])
      }
      if (flags['aristocrat-two-tax-780']) {
        facts.push(['税事', '建中行两税法，因无现官优免，你照章纳清残庄两税。'])
      }
      if (flags['aristocrat-huichang-845']) {
        facts.push(['旧事', '会昌五年拆寺风波里，你凭旧契从古寺赎回昔年寄存的族产田契。'])
      }
      if (flags['aristocrat-huangchao-880']) {
        facts.push(['旧事', '广明元年冬齐军入长安，你毁去门匾易作布衣带宗谱逃出春明门。'])
      }
      return facts
    },
  },
}
