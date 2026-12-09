// 富室子弟：关中田庄大户，家有田庄、城中铺面与老管事赵伯。
// 初始家户、年度收益与终卷判词都收在本文件，engine / survival / ending 只读配置。
const childAtHome = state => (state.household?.children?.length ?? 0) > 0 || Boolean(state.world?.flags?.child)

const flagsOf = state => state.world?.flags ?? {}

export const wealthy = {
  id: 'wealthy',
  startable: true,
  seal: '富',
  label: '富室',
  tags: ['wealthy', 'land', 'trade'],
  storyStart: 'story-wealthy-birth',
  adultStoryStart: 'story-wealthy-teen',
  storyLine: 'wealthy',
  description: '田庄收租、城中铺面，家底厚，差科也重；守成、行商、赴举三路皆可走。',
  initial: {
    grade: 3,
    resources: { money: 30, food: 14, seed: 4, debt: 0 },
    stats: { learning: 36, craft: 8, ties: 58, force: 32, intellect: 46 },
    reputation: 45,
    people: {
      father: { name: '父亲', role: 'estate-owner', trust: 62, known: true, facts: { 'estate-master': true } },
      mother: { name: '母亲', role: 'lady', trust: 60, known: true, facts: {} },
      steward: { name: '赵伯', role: 'steward', trust: 65, known: true, facts: { 'old-servant': true } },
    },
    members: ['player', 'father', 'mother', 'steward'],
  },
  annualIncome: { food: 12, money: 22 },
  annualNeed: 3,
  taxExtra: 6,
  annualUpkeep: 11,
  upkeepPerChild: 2,
  cashReserve: 3,
  costScale: 3,
  hardshipRisk: 1.15,
  lifestyleDrain: { light: 0, heavy: 0.5 },
  dailyEvents: [
    'story-wealthy-birth', 'story-wealthy-child', 'story-wealthy-teen', 'story-wealthy-adult',
    'story-wealthy-crisis', 'story-wealthy-split', 'story-wealthy-old',
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-huangchao-880', 'story-huichang-845', 'story-yuanhe-816', 'story-boom-725', 'story-famine-682',
    'wealthy-rent-collect', 'wealthy-shop-ledger', 'wealthy-charity-porridge',
    'wealthy-steward-audit', 'wealthy-clan-banquet', 'wealthy-official-tax-levy',
    'wealthy-child-abacus', 'wealthy-youth-duty', 'wealthy-canal-turn',
    'wealthy-mill-dispute', 'wealthy-land-deed', 'wealthy-harvest-hands',
    'wealthy-betrothal', 'wealthy-household-split', 'wealthy-funeral-plot',
  ],
  identityPool: [
    'wealthy-rent-collect', 'wealthy-shop-ledger', 'wealthy-charity-porridge',
    'wealthy-steward-audit', 'wealthy-clan-banquet', 'wealthy-official-tax-levy',
    'wealthy-child-abacus', 'wealthy-youth-duty', 'wealthy-canal-turn',
    'wealthy-mill-dispute', 'wealthy-land-deed', 'wealthy-harvest-hands',
    'wealthy-betrothal',
  ],
  heritagePool: [
    'wealthy-rent-collect', 'wealthy-shop-ledger', 'wealthy-charity-porridge',
    'wealthy-steward-audit', 'wealthy-clan-banquet', 'wealthy-official-tax-levy',
    'wealthy-canal-turn', 'wealthy-mill-dispute', 'wealthy-land-deed',
    'wealthy-betrothal',
  ],
  objects: ['estate', 'shop', 'ledger', 'home'],
  ending: {
    birthLabel: '田庄富室',
    originFor(state, { birthPlace, birthLabel, place, moved }) {
      if (moved) return `你本是${birthPlace}的${birthLabel}，后来落脚${place}，庄子与铺面也跟着搬过`
      return `你生在${birthPlace}的${birthLabel}，从小看账本与佃租长大`
    },
    mainLineFor(state) {
      const flags = flagsOf(state)
      const office = state.character?.office ?? {}
      if (flags['wealthy-adult-study']) {
        if (flags['exam-passed'] || office.status === 'serving' || office.status === 'retired') {
          return '这一生从家塾读到官署，在簿书与田租之间周旋'
        }
        return '这一生守着田庄，也把半辈子留给了家塾的书卷'
      }
      if (flags['wealthy-adult-trade']) return '这一生守着田庄与城中铺面，在佃租和行商之间盘算'
      if (flags['wealthy-crisis-open'] || flags['wealthy-open-granary']) return '这一生守着田庄与仓门，荒年开仓平粜，乡里记得你的秤'
      if (flags['wealthy-crisis-hoarded']) return '这一生把田庄与粮仓攥得很紧，账上清楚，人情却薄'
      return '这一生守着田庄与铺面，把一进一出都记在账上'
    },
    legacy(state) {
      const flags = flagsOf(state)
      if (flags['wealthy-story-given-child']) return '总账和庄契交到孩子手里，田庄的租子与铺面的旧客都有人接着管。'
      if (flags['wealthy-story-given-kin']) return '总账和庄契交给族中稳重的后生，赵伯陪他把最后一页对完。'
      if (flags['wealthy-story-sold-far']) return '远庄卖了，只留旧宅和一间铺面；田契一张张点清，账也没有糊涂。'
      if (flags['wealthy-story-school']) return '捐出的田办成义学，村里孩子念书的声音，替代了账房里整夜的算筹声。'
      if (flags['wealthy-split-clan-land']) return '公田留在族里赡养孤寡，各家分灶而食，年节仍在一处祭祖。'
      if (flags['wealthy-split-divided']) return '分书写明各房田房，兄弟各自立灶；总账合上时，旧债也一笔笔划清。'
      if (flags['wealthy-crisis-open'] || flags['wealthy-open-granary']) return '荒年开仓平粜，仓里的陈粟换回一乡人的念想，也换回自家门前的一条路。'
      if (flags['wealthy-crisis-hoarded']) return '荒年闭庄囤粮，家底保住了，乡里见你时先低头，背后的议论没有停。'
      if (flags['wealthy-rent-lenient'] || flags['wealthy-rent-surveyed']) return '佃租减过几回，庄上的旧户没有走散；赵伯的租册上，名字比田界更清楚。'
      if (childAtHome(state)) return '孩子接过庄上的旧账，田庄和铺面都有了下一双手。'
      return '屋里没有子女，庄契最后由族中后生收着，赵伯的名字还写在旧册上。'
    },
    tradeFacts(state) {
      const flags = flagsOf(state)
      const estate = flags['wealthy-story-sold-far'] ? '远庄已卖'
        : flags['wealthy-story-school'] ? '捐作义学'
          : flags['wealthy-split-clan-land'] ? '公田赡族'
            : flags['wealthy-crisis-hoarded'] ? '荒年囤粮'
              : '旧庄仍在'
      const shop = flags['wealthy-adult-trade'] ? '西市有旧客'
        : flags['wealthy-crisis-donated'] ? '折过现钱'
          : '城中铺面'
      const ledger = flags['wealthy-story-given-child'] ? '交予孩子'
        : flags['wealthy-story-given-kin'] ? '交予族侄'
          : flags['wealthy-split-kept'] ? '自己掌着'
            : '锁在账房'
      return [['田庄', estate], ['铺面', shop], ['总账', ledger]]
    },
    extraFacts(state) {
      const flags = flagsOf(state)
      const facts = []
      if (flags['wealthy-story-given-child']) {
        facts.push(['家业', '孩子接过总账与庄契，年节仍给赵伯留一双筷子。'])
      } else if (flags['wealthy-story-given-kin']) {
        facts.push(['家业', '族中后生接过总账与庄契，赵伯把旧客名册交给他。'])
      } else if (childAtHome(state)) {
        facts.push(['家业', flags['wealthy-story-school']
          ? '孩子还在庄上，捐田设学后，铺面与旧宅仍由家里照看。'
          : '孩子还在庄上，田契与铺面账没有散。'])
      } else {
        facts.push(['家业', flags['wealthy-story-school']
          ? '屋里没有子女，捐田设学后，总账仍由赵伯收着。'
          : flags['wealthy-story-sold-far']
            ? '屋里没有子女，远庄已卖，旧宅的田契仍在自己手边。'
            : '屋里没有子女，庄契由族中长辈代管。'])
      }
      if (flags['wealthy-crisis-open'] || flags['wealthy-open-granary']) {
        facts.push(['乡里', '荒年开仓平粜，乡邻记得庄门前那杆秤。'])
      } else if (flags['wealthy-crisis-hoarded']) {
        facts.push(['乡里', '荒年闭庄囤粮，乡邻记得那扇早关的庄门。'])
      } else if (flags['wealthy-charity-porridge']) {
        facts.push(['乡里', '荒年设过粥棚，门口那两口大锅后来还有人提起。'])
      }
      if (flags['wealthy-split-clan-land']) {
        facts.push(['族中', '公田租子专供孤寡，年节祭祖仍由各房轮值。'])
      } else if (flags['wealthy-split-kept']) {
        facts.push(['族中', '分书压了几年，各房交用度时总要问一句何时分。'])
      }
      if (flags['wealthy-donate-755']) {
        facts.push(['旧事', '天宝末捐财助军，换回一张护庄帖，庄门那冬没有散。'])
      } else if (flags['wealthy-hoard-755']) {
        facts.push(['旧事', '天宝末闭庄囤粮，兵乱过去，仓里还有陈粟，乡里的议论也留了下来。'])
      }
      if (flags['fall-fortified-756']) {
        facts.push(['旧事', '潼关失守那年，你点起庄丁闭门守寨，庄子保住了。'])
      } else if (flags['wealthy-scatter-756']) {
        facts.push(['旧事', '潼关失守那年，你散陈粮安佃户，带家人入山避乱。'])
      }
      if (flags['recovery-estate-rebuilt']) {
        facts.push(['家业', '官军收复长安后，你招旧佃减租复耕，城中铺面重新开门。'])
      }
      if (flags['tibetan-shelter-tenants']) {
        facts.push(['乡里', '吐蕃入长安那年，你开庄门收留佃户乡邻，轮班守夜。'])
      }
      if (flags['wealthy-tax-declared-780']) {
        facts.push(['税事', '建中定两税，你照实报庄铺，按高户纳粮。'])
      } else if (flags['wealthy-tax-split-780']) {
        facts.push(['税事', '建中定两税，你把远庄寄名族人，压低户等，账上轻了一截。'])
      }
      if (flags['jingyuan-supply-783']) {
        facts.push(['旧事', '泾原兵变，你暗筹粮资送往奉天行在。'])
      } else if (flags['jingyuan-bribe-783']) {
        facts.push(['旧事', '泾原兵变，你破财打点过境兵马，保住了庄子。'])
      }
      return facts
    },
  },
}
