// 市井商贾：长安东西市的坐贾行商，听开市鼓起、散市钲落，在市券、过所与士商之壁间求存。
// 初始家户、年度收益与终卷判词都收在本文件，engine / survival / ending 只读配置。
const childAtHome = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child)
const flagsOf = state => state.world?.flags ?? {}

export const merchant = {
  id: 'merchant',
  startable: true,
  seal: '商',
  label: '市井商贾',
  tags: ['merchant', 'trade'],
  storyStart: 'story-merchant-birth',
  adultStoryStart: 'story-merchant-teen',
  storyLine: 'merchant',
  description: '长安东西市的坐贾行商，听开市鼓起、散市钲落；凭市券与过所货殖天下，也在士商之壁前自寻安身处。',
  initial: {
    grade: 4,
    resources: { money: 14, food: 6, seed: 0, debt: 0 },
    stats: { learning: 24, craft: 16, ties: 58, force: 34, intellect: 50 },
    reputation: 36,
    people: {
      father: { name: '父亲', role: 'shopkeeper', trust: 62, known: true, facts: { 'west-market-merchant': true } },
      mother: { name: '母亲', role: 'weaver', trust: 60, known: true, facts: {} },
      partner: { name: '康掌柜', role: 'merchant', trust: 55, known: true, facts: { 'hu-partner': true } },
    },
    members: ['player', 'father', 'mother'],
  },
  annualIncome: { food: 1, money: 14 },
  annualNeed: 3,
  taxExtra: 4,
  annualUpkeep: 5,
  upkeepPerChild: 1,
  cashReserve: 4,
  costScale: 2,
  hardshipRisk: 1.12,
  lifestyleDrain: { light: 0, heavy: 0.4 },
  dailyEvents: [
    'story-merchant-birth', 'story-merchant-child', 'story-merchant-teen', 'story-merchant-adult',
    'story-merchant-ceiling', 'story-merchant-crisis', 'story-merchant-old',
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
    'merchant-salt-monopoly', 'merchant-jianjia-783', 'merchant-feiqian-811', 'merchant-elder-ledger',
    'merchant-drum-market', 'merchant-livestock-voucher', 'merchant-pass-checkpoint',
    'merchant-guifang-deposit', 'merchant-price-collusion', 'merchant-sumptuary-ban',
    'merchant-hu-partner', 'merchant-forced-purchase',
  ],
  identityPool: [
    'merchant-drum-market', 'merchant-livestock-voucher', 'merchant-pass-checkpoint',
    'merchant-guifang-deposit', 'merchant-price-collusion', 'merchant-sumptuary-ban',
    'merchant-hu-partner', 'merchant-forced-purchase',
    'merchant-salt-monopoly', 'merchant-jianjia-783', 'merchant-feiqian-811', 'merchant-elder-ledger',
  ],
  objects: ['shop', 'abacus-rods', 'scale', 'home'],
  ending: {
    birthLabel: '市井商贾',
    originFor(state, { birthPlace, birthLabel, place, moved }) {
      if (moved) return `你本是${birthPlace}的${birthLabel}人家，后来落脚${place}，官印铜秤与旧账簿都带在身边`
      return `你生在${birthPlace}的${birthLabel}人家，从小听着开市鼓与散市钲长大`
    },
    mainLineFor(state) {
      const flags = flagsOf(state)
      if (flags['merchant-ceiling-estate']) {
        return '这一生从东西市铺面起家，后来斥资买田立庄，替后人洗去商籍旧名'
      }
      if (flags['merchant-patron'] || flags['path:merchant-patron']) {
        return '这一生在市券与过所间积下厚资，又借勋贵护货帖在两京商路里立稳脚跟'
      }
      if (flags['merchant-mode-caravan']) {
        return '这一生揣着过所走遍关津与江淮，在风霜货车与官印铜秤间挣出一份家业'
      }
      if (flags['merchant-mode-land']) {
        return '这一生敢押全副家当筑坊铺收租，从市井白手攒出两京闻名的字号'
      }
      return '这一生守在东西市铺面与账案前，凭市券与算筹在市道起落间稳住字号'
    },
    legacy(state) {
      const flags = flagsOf(state)
      if (flags['merchant-legacy-child']) return '散市钲响过，你把铺面字号与官印铜秤交给孩子，嘱他宁亏现钱，勿亏市券。'
      if (flags['merchant-legacy-kin']) return '屋里没有子女，你把铺面字号与四方客路托给族侄，叮嘱他守住童叟无欺的招牌。'
      if (flags['merchant-legacy-charity']) return '你将半产置成义田义学，半产分给老伙计，商人的名字头一回刻进了乡里石碑。'
      if (flags['merchant-legacy-retire']) return '晚年收摊关铺，在终南山下买了一方小院听雨，前半生逐利，后半生总算自在。'
      if (flags['merchant-crisis-honored']) return '当年挤兑风波里你变卖私宅全额兑付，家底薄了，两京客商却至今认你的字号。'
      if (flags['merchant-crisis-fled']) return '当年连夜卷款南下江淮，长安旧铺关了门，往后走到哪里都要重新立信。'
      if (flags['merchant-burned-debts']) return '临老一把火烧了陈年呆账欠契，贫客们念着你的恩，门前少了怨气。'
      if (childAtHome(state)) return '孩子守着西市旧铺与官印铜秤，算筹声在灯下没有断。'
      return '屋里没有子女，旧铺面最后由老伙计接手，柜台上的官印铜秤磨得发亮。'
    },
    tradeFacts(state) {
      const flags = flagsOf(state)
      const trade = flags['merchant-mode-caravan'] ? '四方行商'
        : flags['merchant-mode-land'] ? '坊铺邸店'
          : flags['merchant-ceiling-market'] ? '柜坊邸店'
            : '西市坐贾'
      const credit = flags['merchant-crisis-fled'] || flags['merchant-adult-smuggle'] ? '褒贬不一'
        : flags['merchant-crisis-honored'] || flags['merchant-adult-lawful'] ? '童叟无欺'
          : '通权达变'
      const wall = flags['merchant-ceiling-estate'] ? '置庄洗籍'
        : flags['merchant-ceiling-rank'] ? '纳粟护产'
          : '安守市井'
      const ledger = flags['merchant-legacy-child'] ? '传予孩子'
        : flags['merchant-legacy-kin'] ? '传予族侄'
          : flags['merchant-legacy-charity'] || flags['merchant-burned-debts'] ? '焚契济人'
            : flags['merchant-legacy-retire'] ? '收摊归隐'
              : '旧账留柜'
      return [['行当', trade], ['字号商誉', credit], ['士商之壁', wall], ['旧账去向', ledger]]
    },
    extraFacts(state) {
      const flags = flagsOf(state)
      const facts = []
      if (flags['merchant-legacy-child']) {
        facts.push(['商号', '铺面字号与官印铜秤传给孩子，嘱他宁亏现钱，勿亏市券。'])
      } else if (flags['merchant-legacy-kin']) {
        facts.push(['商号', '屋里没有子女，铺面字号与客路名册交给了稳重的族侄。'])
      } else if (flags['merchant-legacy-charity']) {
        facts.push(['商号', '半产置作义田义学，半产分给多年跟着奔波的老伙计。'])
      } else if (flags['merchant-legacy-retire']) {
        facts.push(['商号', '晚年收摊关铺，在终南山下买了一方小院安度余年。'])
      } else if (childAtHome(state)) {
        facts.push(['商号', '孩子还在铺里照看，官印铜秤与账簿没有散。'])
      } else {
        facts.push(['商号', '屋里没有子女，旧铺与客商名册最后托给了老伙计。'])
      }
      if (flags['merchant-patron'] || flags['path:merchant-patron']) {
        facts.push(['靠山', '当年出重金结交勋贵换得护货帖，商路畅行却也与朝局休戚相关。'])
      }
      if (flags['merchant-move-stock-756']) {
        facts.push(['旧事', '潼关失守前，你抢着把细软绢帛装车南运汉中，保住了大半本钱。'])
      } else if (flags['merchant-stay-west-market-756']) {
        facts.push(['旧事', '潼关失守那年，你留守西市地窖护货，趁乱低价收了几批奇货。'])
      }
      if (flags['merchant-thirty-one-tax-780']) {
        facts.push(['税事', '建中定行商税三十之一，你改重坐贾铺面并照章领验通商公验。'])
      }
      if (flags['merchant-jianjia-seen']) {
        facts.push(['旧事', '建中四年税间架、除陌钱并括富商钱，你亲历了长安两市罢市的风波。'])
      }
      if (flags['merchant-feiqian-official']) {
        facts.push(['汇兑', '元和年间你改走三司官办飞钱便换，每贯百文手续费换来一路安稳。'])
      }
      if (flags['merchant-buy-temple-goods-845']) {
        facts.push(['旧事', '会昌五年盐铁司发卖废寺铜器与庄园，你趁低承买，获利颇丰。'])
      }
      if (flags['merchant-huangchao-880']) {
        facts.push(['旧事', '广明元年冬西市起火，你抢出合券与总账，带着伙计奔赴蜀中另谋生计。'])
      }
      return facts
    },
  },
}
