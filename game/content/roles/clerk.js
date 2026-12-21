// 流外胥吏：关中县署公门书吏人家，掌手实、仓粮与公验，夹在上官苛政与乡邻人情之间。
// 初始家户、年度收益与终卷判词都收在本文件，engine / survival / ending 只读配置。
const childAtHome = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child)
const flagsOf = state => state.world?.flags ?? {}
const officeOf = state => state.character?.office ?? {}

export const clerk = {
  id: 'clerk',
  startable: true,
  seal: '吏',
  label: '流外胥吏',
  tags: ['clerk', 'learning', 'service'],
  storyStart: 'story-clerk-birth',
  adultStoryStart: 'story-clerk-teen',
  storyLine: 'clerk',
  description: '县署曹司的刀笔人家，掌手实、仓粮与公验；积考入流或守案终老，都在一笔之间。',
  initial: {
    grade: 5,
    resources: { money: 6, food: 6, seed: 0, debt: 0 },
    stats: { learning: 34, craft: 18, ties: 52, force: 30, intellect: 48 },
    reputation: 32,
    people: {
      father: { name: '父亲', role: 'scribe', trust: 62, known: true, facts: { 'county-scribe': true } },
      mother: { name: '母亲', role: 'weaver', trust: 60, known: true, facts: {} },
      'senior-clerk': { name: '陈典吏', role: 'senior-clerk', trust: 56, known: true, facts: { 'old-clerk': true } },
    },
    members: ['player', 'father', 'mother'],
  },
  annualIncome: { food: 3, money: 5 },
  annualNeed: 2,
  taxExtra: 1,
  annualUpkeep: 2,
  upkeepPerChild: 1,
  cashReserve: 2,
  costScale: 1.5,
  hardshipRisk: 1.05,
  lifestyleDrain: { light: 0.25, heavy: 0.5 },
  dailyEvents: [
    'story-clerk-birth', 'story-clerk-child', 'story-clerk-teen', 'story-clerk-adult',
    'story-clerk-humiliation', 'story-clerk-crisis', 'story-clerk-old',
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
    'clerk-shengong-limit-697', 'clerk-dali-ban-779', 'clerk-small-selection',
    'clerk-child-brush', 'clerk-shoushi-audit', 'clerk-pass-issuance',
    'clerk-granary-check', 'clerk-lawsuit-draft', 'clerk-corvee-roster',
    'clerk-market-scale', 'clerk-two-tax-ledger', 'clerk-salt-smuggle-case',
  ],
  identityPool: [
    'clerk-child-brush', 'clerk-shoushi-audit', 'clerk-pass-issuance',
    'clerk-granary-check', 'clerk-lawsuit-draft', 'clerk-corvee-roster',
    'clerk-market-scale', 'clerk-two-tax-ledger', 'clerk-salt-smuggle-case',
    'clerk-small-selection',
  ],
  objects: ['brush-box', 'register-copy', 'home'],
  ending: {
    birthLabel: '流外胥吏',
    originFor(state, { birthPlace, birthLabel, place, moved }) {
      if (moved) return `你本是${birthPlace}的${birthLabel}人家，后来落脚${place}，刀笔匣与旧抄律例都带在身边`
      return `你生在${birthPlace}的${birthLabel}人家，从小看着手实簿册与朱墨长大`
    },
    mainLineFor(state) {
      const flags = flagsOf(state)
      const office = officeOf(state)
      if (flags['clerk-entered-official'] || office.status === 'serving' || office.status === 'retired') {
        return '这一生从曹司书手熬到流外铨，凭考课出职入流，却始终背着刀笔出身的旧名'
      }
      if (flags['clerk-joined-fanzhen']) {
        return '这一生辞了吏部冷眼，凭实务才干入幕掌案，在文书与军粮之间立稳脚跟'
      }
      if (flags['clerk-corrupt'] || flags['clerk-bent-law']) {
        return '这一生在县署曹司里翻检手实与案卷，笔下沾过常例，也替上官圆过旧账'
      }
      if (flags['clerk-branch-granary']) {
        return '这一生在仓曹与县署之间核粮查账，斗斛与簿册记满了大半辈子'
      }
      return '这一生守在县署曹司的案前，抄手实、核差科、拟判词，把一县的细账记清'
    },
    legacy(state) {
      const flags = flagsOf(state)
      if (flags['clerk-legacy-child']) return '刀笔匣收进了箱底，你把半生积蓄留给孩子读书赴举，嘱他莫再走流外老路。'
      if (flags['clerk-legacy-kin']) return '屋里没有子女，你把积蓄托给族中读书的后生，盼他走科举正途，不再受公门白眼。'
      if (flags['clerk-legacy-archive']) return '那只磨旧的刀笔匣与三十年律例抄本交给了得意学徒，县署案前又多了一双稳手。'
      if (flags['clerk-legacy-burn']) return '告老那夜你焚尽私藏旧账，只留一卷干净律例在案头，不把是非留给后来人。'
      if (flags['clerk-crisis-exposed']) return '巡按御史带走了你呈上的原档副册，县里少了一桩糊涂账，乡邻至今记得你的笔。'
      if (flags['clerk-crisis-patched']) return '散尽积蓄补平亏空后，全曹保住了体面，老同僚年节还来门前坐一坐。'
      if (flags['clerk-bent-law']) return '当年顺着上官改过的供词压在库底，后半生门前清静，夜里却总想起那枚朱印。'
      if (childAtHome(state)) return '孩子守着旧屋与那只刀笔匣，没有再进县署当差，日子过得安稳。'
      return '屋里没有子女，旧律例抄本最后归了县署后生，案头那方砚台磨出了浅窝。'
    },
    tradeFacts(state) {
      const flags = flagsOf(state)
      const office = officeOf(state)
      const bureau = flags['clerk-joined-fanzhen'] ? '幕府掌案'
        : flags['clerk-branch-granary'] ? '仓曹书手'
          : flags['clerk-branch-study'] ? '州学游历'
            : '户曹书手'
      const path = (flags['clerk-entered-official'] || office.status === 'serving' || office.status === 'retired')
        ? '积考入流'
        : flags['clerk-joined-fanzhen'] ? '入幕掌案'
          : '老死曹司'
      const integrity = flags['clerk-corrupt'] || flags['clerk-bent-law'] ? '收受常例'
        : flags['clerk-crisis-exposed'] || flags['clerk-adult-upright'] ? '秉笔直书'
          : '周旋保曹'
      const heirloom = flags['clerk-legacy-child'] ? '嘱子赴举'
        : flags['clerk-legacy-kin'] ? '助侄赴举'
          : flags['clerk-legacy-archive'] ? '传档学徒'
            : flags['clerk-legacy-burn'] ? '焚册归隐'
              : '旧匣留案'
      return [['曹司', bureau], ['出身归宿', path], ['笔下清浊', integrity], ['家学去向', heirloom]]
    },
    extraFacts(state) {
      const flags = flagsOf(state)
      const facts = []
      if (flags['clerk-legacy-child']) {
        facts.push(['家学', '半生积蓄留给孩子读书赴举，嘱他莫再入流外。'])
      } else if (flags['clerk-legacy-kin']) {
        facts.push(['家学', '屋里没有子女，积蓄用来资助族中后生读书赴举。'])
      } else if (flags['clerk-legacy-archive']) {
        facts.push(['家学', '刀笔匣与律例抄本交给得意学徒，公门实务有了接手人。'])
      } else if (flags['clerk-legacy-burn']) {
        facts.push(['家学', '告老后焚尽私藏旧账，归乡安度余年。'])
      } else if (childAtHome(state)) {
        facts.push(['家学', '孩子还在旧屋，刀笔匣与手实副册收在箱底。'])
      } else {
        facts.push(['家学', '屋里没有子女，律例抄本留给了县署里肯下苦功的后生。'])
      }
      if (flags['clerk-dali-ban-seen']) {
        facts.push(['旧制', '大历十四年敕下，流外出身不得授刺史、县令与录事参军，仕途止于佐官。'])
      } else if (flags['clerk-shengong-seen']) {
        facts.push(['旧制', '神功元年敕限流外不得入京清要，迁转多以勋阶酬劳。'])
      }
      if (flags['clerk-save-archives-756']) {
        facts.push(['旧事', '潼关失守那年，你冒火抢出县署户籍田册藏入地窖，战后复籍立了大功。'])
      } else if (flags['clerk-flee-county-756']) {
        facts.push(['旧事', '潼关失守那年，你丢下官印簿书携家避乱，回来时县署已换了新吏。'])
      }
      if (flags['clerk-draft-two-tax-780']) {
        facts.push(['税事', '建中定两税，你主持重造本县户等册，田宅商铺一一核实。'])
      } else if (flags['clerk-bribe-two-tax-780']) {
        facts.push(['税事', '建中定两税，你在户等册上替豪强留了情面，私囊骤丰而清名有损。'])
      }
      if (flags['clerk-register-monks-845']) {
        facts.push(['旧事', '会昌五年奉命清点拆寺田产，将还俗僧尼编入两税户，暗中放过了老弱。'])
      }
      if (flags['clerk-huangchao-880']) {
        facts.push(['旧事', '广明元年冬乱军索要县库钱粮籍册，你提前焚册隐匿，保住乡邻名籍。'])
      }
      return facts
    },
  },
}
