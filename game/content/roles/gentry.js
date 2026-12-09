// 官宦子弟：关中品官之家，家有宅第、书房与家藏告身，父亲在任，另配家塾馆师。
// 初始家户、年度收益与终卷判词都收在本文件，engine / survival / ending 只读配置。
const hasChild = state => (state.household?.children?.length ?? 0) > 0
  || Boolean(state.world?.flags?.child)

const flagsOf = state => state.world?.flags ?? {}
const officeOf = state => state.character?.office ?? {}

export const gentry = {
  id: 'gentry',
  startable: true,
  seal: '宦',
  label: '官宦',
  tags: ['gentry', 'scholar'],
  storyStart: 'story-gentry-birth',
  adultStoryStart: 'story-gentry-teen',
  storyLine: 'gentry',
  description: '品官门第，家有宅第、书房与告身；门荫、科举、外放与守制，每一条路都要拿官声去换。',
  initial: {
    grade: 2,
    resources: { money: 35, food: 18, seed: 0, debt: 0 },
    stats: { learning: 52, craft: 6, ties: 56, force: 30, intellect: 50 },
    reputation: 55,
    people: {
      father: { name: '父亲', role: 'official-father', trust: 64, known: true, facts: { 'in-office': true } },
      mother: { name: '母亲', role: 'lady', trust: 60, known: true, facts: {} },
      tutor: { name: '馆师', role: 'tutor', trust: 58, known: true, facts: { 'family-school': true } },
    },
    members: ['player', 'father', 'mother', 'tutor'],
  },
  annualIncome: { food: 16, money: 24 },
  annualNeed: 4,
  taxExtra: 5,
  annualUpkeep: 13,
  upkeepPerChild: 2,
  cashReserve: 3,
  costScale: 3,
  hardshipRisk: 1.18,
  lifestyleDrain: { light: 0, heavy: 0.5 },
  dailyEvents: [
    'story-gentry-birth', 'story-gentry-child', 'story-gentry-teen', 'story-gentry-adult',
    'story-gentry-crisis', 'story-gentry-mourning', 'story-gentry-old',
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-huangchao-880', 'story-huichang-845', 'story-yuanhe-816', 'story-boom-725', 'story-famine-682',
    'gentry-literary-gathering', 'gentry-court-memorial', 'gentry-selection-review',
    'gentry-patron-visit', 'gentry-estate-stipend', 'gentry-faction-rumor',
    'gentry-child-primer', 'gentry-youth-guest', 'gentry-xingjuan',
    'gentry-family-shrine', 'gentry-yin-privilege', 'gentry-family-school',
    'gentry-betrothal', 'gentry-clan-mourning', 'gentry-elder-gaoshen',
  ],
  identityPool: [
    'gentry-literary-gathering', 'gentry-court-memorial', 'gentry-selection-review',
    'gentry-patron-visit', 'gentry-estate-stipend', 'gentry-faction-rumor',
    'gentry-child-primer', 'gentry-youth-guest', 'gentry-xingjuan',
    'gentry-family-shrine', 'gentry-yin-privilege', 'gentry-family-school',
    'gentry-betrothal', 'gentry-clan-mourning',
  ],
  heritagePool: [
    'gentry-literary-gathering', 'gentry-patron-visit', 'gentry-estate-stipend',
    'gentry-family-shrine', 'gentry-yin-privilege', 'gentry-family-school',
    'gentry-betrothal', 'gentry-clan-mourning',
  ],
  objects: ['mansion', 'study-room', 'gaoshen', 'home'],
  ending: {
    birthLabel: '官宦人家',
    originFor(state, { birthPlace, birthLabel, place, moved }) {
      if (moved) return `你本是${birthPlace}的${birthLabel}，后来落脚${place}，告身与书箱都跟着搬过`
      return `你生在${birthPlace}的${birthLabel}，从小在宅第与书房里长大`
    },
    mainLineFor(state) {
      const flags = flagsOf(state)
      const office = officeOf(state)
      if (flags['gentry-old-donated-books']) return '这一生从家学走到官署，晚年把藏书捐进州县学舍'
      if (flags['gentry-mourning-returned']) return '这一生遇丧归田，把后半辈子还给了关中的旧宅'
      if (flags['gentry-mourning-duoqing']) return '这一生遇丧而留任，案牍没有断，清议也没有全断'
      if (flags['gentry-crisis-remonstrate']) return '这一生守着清议，在朝局风波里没有改口'
      if (flags['gentry-crisis-external']) return '这一生自请外放，在州县案牍里一季季攒下政绩'
      if (flags['gentry-crisis-neutral']) return '这一生谨守门户，在朝局起落里保全了家声'
      if (flags['gentry-adult-exam']) {
        if (flags['exam-passed'] || office.status === 'serving' || office.status === 'retired') {
          return '这一生从家学读到榜下，在清要与州县之间周旋'
        }
        return '这一生把半辈子的灯留给了书房，榜下的事没有全成'
      }
      if (flags['gentry-adult-scribe']) return '这一生以文墨入幕，靠一支笔在州县间行走'
      if (flags['gentry-adult-hereditary'] || office.status !== 'none') {
        return '这一生借门荫入仕，在案牍与考课里一年年熬资历'
      }
      return '这一生守着官宦门第，在告身与家学之间过日子'
    },
    legacy(state) {
      const flags = flagsOf(state)
      if (flags['gentry-story-given-child']) return '告身、书房钥匙和家藏旧卷交到孩子手里，门第有了下一双手。'
      if (flags['gentry-story-given-kin']) return '告身与书房钥匙交给族中读书的后生，家学没有断在你这一代。'
      if (flags['gentry-old-donated-books']) return '藏书捐入州县学舍，碑阴刻着你的名字，来借书的人不必再问门第。'
      if (flags['gentry-old-retired']) return '上表致仕后回到终南山麓，旧宅的灯还亮着，案上只留几卷闲书。'
      if (flags['gentry-mourning-observed']) return '丁忧守制的二十七月里，你把旧卷收好，也把家里的礼数重新立了一遍。'
      if (flags['gentry-mourning-duoqing']) return '夺情留任那些年，案牍没有断，乡里对你的议论也没有全断。'
      if (flags['gentry-mourning-returned']) return '借礼归田后，旧宅的书房重新开了门，族中后生常来借书。'
      if (flags['gentry-crisis-remonstrate']) return '直言抗疏的那道奏状没有留底，清议却替你记了一笔。'
      if (flags['gentry-crisis-external']) return '外放州县的考课簿留在衙里，政绩和人情都写在上面。'
      if (hasChild(state)) return '孩子接着读家里的旧卷，告身收在书房最上层。'
      return '族中后生常来借书，书房的门没有锁。'
    },
    tradeFacts(state) {
      const flags = flagsOf(state)
      const office = officeOf(state)
      const title = office.title ?? (flags['gentry-adult-scribe'] ? '掌书记' : '未入官')
      const rank = office.rank ?? (flags['gentry-adult-scribe'] ? '幕职' : '无品')
      const gaoshen = flags['gentry-story-given-child'] ? '交予孩子'
        : flags['gentry-story-given-kin'] ? '交予族侄'
          : flags['gentry-old-donated-books'] ? '随书捐出'
            : '收在书房'
      const voice = flags['gentry-crisis-remonstrate'] ? '清议有名'
        : flags['gentry-crisis-external'] ? '州县有绩'
          : flags['gentry-mourning-duoqing'] ? '夺情留任'
            : flags['gentry-crisis-neutral'] ? '谨守门户'
              : '循例任事'
      return [['门第', '二等户'], ['官职', `${title} · ${rank}`], ['告身', gaoshen], ['官声', voice]]
    },
    extraFacts(state) {
      const flags = flagsOf(state)
      const facts = []
      if (flags['gentry-story-given-child']) {
        facts.push(['家业', '孩子接过告身与书房钥匙，家藏旧卷有了下一双手。'])
      } else if (flags['gentry-story-given-kin']) {
        facts.push(['家业', '族中后生接过告身与书房钥匙，家庙的牌位也认全了。'])
      } else if (hasChild(state)) {
        facts.push(['家业', flags['gentry-old-donated-books']
          ? '孩子还在宅里，藏书捐出后，书房仍由家里人照看。'
          : '孩子还在宅里，告身与旧卷都没有散。'])
      } else {
        facts.push(['家业', flags['gentry-old-donated-books']
          ? '屋里没有子女，藏书捐入州学后，书房由族中后生照看。'
          : flags['gentry-old-retired']
            ? '屋里没有子女，致仕后旧宅的钥匙由族中长辈代管。'
            : '屋里没有子女，告身与书房钥匙最后由族中后生收着。'])
      }
      if (flags['gentry-mourning-duoqing']) {
        facts.push(['清议', '父母丧中夺情留任，考课簿上好看，乡里的议论没有停。'])
      } else if (flags['gentry-mourning-observed']) {
        facts.push(['清议', '按礼守制二十七月，谢绝宾客，任上的公事由同僚暂代。'])
      } else if (flags['gentry-mourning-returned']) {
        facts.push(['清议', '借守制之礼归田，印信交回，旧宅的书房重新开门。'])
      }
      if (flags['gentry-crisis-remonstrate']) {
        facts.push(['官声', '朝局风波里直言上疏，名声升了，仕途却退了一步。'])
      } else if (flags['gentry-crisis-external']) {
        facts.push(['官声', '自请外放州县，考课簿上的政绩一季季攒了起来。'])
      } else if (flags['gentry-crisis-neutral']) {
        facts.push(['官声', '风波里谨守中立，门户保住了，也没有得罪谁。'])
      }
      if (flags['gentry-old-donated-books']) {
        facts.push(['家学', '家藏旧卷捐入州县学舍，学官在碑阴刻下你的名字。'])
      }
      if (flags['gentry-draft-755']) {
        facts.push(['旧事', '天宝末替官署筹办文书军需，案牍堆到年关。'])
      } else if (flags['gentry-escort-kin-755']) {
        facts.push(['旧事', '天宝末护家眷西避，一路丢了车马，人没有散。'])
      }
      if (flags['gentry-follow-court-756']) {
        facts.push(['旧事', '潼关失守，你携告身奔赴行在，验身之后才有一碗热汤。'])
      } else if (flags['gentry-hide-identity-756']) {
        facts.push(['旧事', '长安陷落，你易服隐匿，拒了伪署的征召。'])
      }
      if (flags['recovery-record-cleared']) {
        facts.push(['官声', '收复长安后，你呈验告身与清白文状，重理旧宅书房。'])
      }
      if (flags['tibetan-books-saved']) {
        facts.push(['家学', '吐蕃入长安，你护家藏书卷与告身出坊避乱。'])
      }
      if (flags['gentry-tax-lead-780']) {
        facts.push(['税事', '建中定两税，你带头核报家产，不苛避新法。'])
      } else if (flags['gentry-tax-cite-780']) {
        facts.push(['税事', '建中定两税，你引品官旧例交涉职田赐宅优免。'])
      }
      if (flags['jingyuan-fengtian-783']) {
        facts.push(['旧事', '泾原兵变，你间道奔赴奉天，扈从守节。'])
      } else if (flags['jingyuan-refuse-783']) {
        facts.push(['旧事', '泾原兵变，你闭门称疾，拒了伪署，等官军收京。'])
      }
      return facts
    },
  },
}
