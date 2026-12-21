// 僧道：方外之身，红尘之网。持度牒免民户课役，受《道僧格》管束；
// 既可清修护法、传灯授徒，也可如贾岛般脱袍还俗赴举，或直面会昌法难。
const flagsOf = state => state.world?.flags ?? {}

export const monk = {
  id: 'monk',
  startable: true,
  seal: '释',
  label: '僧道',
  tags: ['monk', 'clergy', 'learning'],
  storyStart: 'story-monk-birth',
  adultStoryStart: 'story-monk-teen',
  storyLine: 'monk',
  description: '幼年寄名古寺或终南道观，持度牒免民户课役，受《道僧格》管束；在晨钟暮鼓、寺产俗务、脱袍还俗与法难风暴间安身立命。',
  initial: {
    legalStatus: '僧道',
    grade: 0,
    resources: { money: 2, food: 6, seed: 0, debt: 0 },
    stats: { learning: 38, craft: 10, ties: 42, force: 28, intellect: 46 },
    reputation: 40,
    people: {
      master: { name: '师父', role: 'monk-master', trust: 66, known: true, facts: { clergy: true } },
      abbot: { name: '寺主', role: 'abbot', trust: 52, known: true, facts: { clergy: true } },
      'lay-patron': { name: '周檀越', role: 'lay-patron', trust: 50, known: true, facts: { patron: true } },
    },
    members: ['player', 'master'],
  },
  annualIncome: { food: 4, money: 2 },
  annualNeed: 2,
  taxExtra: 0,
  annualUpkeep: 0,
  upkeepPerChild: 0,
  cashReserve: 1,
  costScale: 1,
  hardshipRisk: 0.95,
  lifestyleDrain: { light: 0, heavy: 0.25 },
  dailyEvents: [
    'story-monk-birth', 'story-monk-child', 'story-monk-teen', 'story-monk-adult',
    'story-monk-trial', 'story-monk-storm', 'story-monk-old',
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
    'monk-ordination-check', 'monk-sell-cert-756', 'monk-imperial-debate', 'monk-elder-disciple',
    'monk-temple-estate', 'monk-sutra-copy', 'monk-charity-clinic',
    'monk-ku-shi-labor', 'monk-private-contract', 'monk-travel-pass', 'monk-lay-patron-funeral',
  ],
  identityPool: [
    'monk-temple-estate', 'monk-sutra-copy', 'monk-charity-clinic',
    'monk-ku-shi-labor', 'monk-private-contract', 'monk-travel-pass', 'monk-lay-patron-funeral',
    'monk-ordination-check', 'monk-sell-cert-756', 'monk-imperial-debate', 'monk-elder-disciple',
  ],
  objects: ['robe', 'sutra-scroll', 'ordination-cert', 'temple-cell'],
  ending: {
    birthLabel: '方外僧道',
    originFor(state, { birthPlace, place, moved }) {
      const flags = flagsOf(state)
      const sect = flags['monk-sect-daoist'] ? '道观羽士' : '佛门沙门'
      if (moved) return `你本是${birthPlace}出身的${sect}，后来云游迁居${place}，一卷经书与旧衲衣始终带在身边`
      return `你幼年寄名${birthPlace}方外，以${sect}之身听着晨钟暮鼓长大`
    },
    mainLineFor(state) {
      const flags = flagsOf(state)
      const laicized = state.household?.legalStatus !== '僧道' || Boolean(flags['monk-laicized'])
      if (flags['path:laicized-scholar'] || (laicized && state.character.role === 'teacher')) {
        return '这一生曾身在方外却难忘经世诗文，终究交还度牒脱袍还俗，以良人读书之身在红尘里重开一局'
      }
      if (laicized) {
        return '这一生半世清修，终究在世变法难里奉敕交还度牒归入两税编户，以寻常布衣度过余生'
      }
      if (flags['monk-hid-sutras'] || flags['monk-huichang-hide-845']) {
        return '这一生严守戒行，风波骤起时甘冒寒苦携古经隐入深山，把一脉经卷与清名完整护了下来'
      }
      if (flags['monk-venerable-weina']) {
        return '这一生留在寺观掌管戒律与常住账目，在清规与俗务之间反复权衡，撑起了山门香火'
      }
      return '这一生守着方外清规与一盏青灯，抄经济苦、云游问法，在红尘边缘走完平淡而笃定的一世'
    },
    legacy(state) {
      const flags = flagsOf(state)
      if (flags['monk-legacy-disciple']) return '暮年将衣钵与亲手校过的经卷传给法嗣弟子，嘱他严守戒律，莫涉权贵是非。'
      if (flags['monk-legacy-charity']) return '临老散尽余财与藏书施作义仓粥棚，坊间孤老至今还念着你的法号。'
      if (flags['monk-legacy-quiet']) return '晚年独坐禅房默然坐化，不立塔铭，只留下一卷亲手所抄的经文。'
      if (flags['monk-laicized']) return '还俗后虽不再着法衣，案头仍常置一卷旧经，半生方外光阴始终留在心底。'
      return '灯尽油干时，山门前新剃度的沙弥替你合上经卷，钟声穿过松影传得很远。'
    },
    tradeFacts(state) {
      const flags = flagsOf(state)
      const laicized = state.household?.legalStatus !== '僧道' || Boolean(flags['monk-laicized'])
      const sect = flags['monk-sect-daoist'] ? '道门羽士' : '佛门沙门'
      const cert = laicized ? '已交还归籍'
        : flags['monk-cert-exam'] ? '祠部试经给牒'
          : flags['monk-cert-patron'] ? '檀越代请'
            : flags['monk-private-ordained'] ? '私度行者'
              : '官给度牒'
      const conduct = laicized ? '脱袍还俗'
        : flags['monk-kushi-accepted'] ? '寺内苦使守戒'
          : flags['monk-venerable-weina'] ? '掌理维那'
            : flags['monk-wandering'] ? '请过所云游'
              : '清修持戒'
      const heir = flags['monk-legacy-disciple'] ? '传衣钵法嗣'
        : flags['monk-legacy-charity'] ? '散财义仓'
          : flags['monk-legacy-quiet'] ? '独留经卷'
            : '青灯独老'
      return [['宗门', sect], ['度牒', cert], ['戒行', conduct], ['法嗣', heir]]
    },
    extraFacts(state) {
      const flags = flagsOf(state)
      const facts = []
      if (flags['monk-legacy-disciple']) {
        facts.push(['法嗣', '暮年将衣钵与经卷托付大弟子，嘱其严守戒律，远离权贵。'])
      } else if (flags['monk-legacy-charity']) {
        facts.push(['济世', '晚年散尽私蓄与藏书施作义仓粥棚，济助坊间孤老。'])
      } else if (flags['monk-legacy-quiet']) {
        facts.push(['晚境', '独坐静室默然坐化，不立塔铭，只留一卷手抄经文。'])
      }
      if (flags['path:laicized-scholar']) {
        facts.push(['还俗', '青年时得名士赏识，交还度牒恢复良人籍，脱袍归儒应举。'])
      } else if (flags['monk-laicized']) {
        facts.push(['还俗', '法难或世变之中交还度牒，归入两税编户度过余年。'])
      }
      if (flags['monk-hid-sutras'] || flags['monk-huichang-hide-845']) {
        facts.push(['护经', '法难骤起时将古经藏入深山石窟，熬过严冬保住了经藏。'])
      }
      if (flags['monk-shelter-refugees-756']) {
        facts.push(['乱世', '安史兵燹长安陷落时，你开山门收留避难坊民，耗尽常住余粮。'])
      }
      if (flags['monk-tax-exempt-780']) {
        facts.push(['税事', '建中行两税法，你呈验度牒与祠部名籍，替寺观守住了免课役界限。'])
      }
      if (flags['monk-huangchao-880']) {
        facts.push(['乱世', '广明兵乱焚寺时，你护送老弱僧众南逃终南山，保住了一脉香火。'])
      }
      return facts
    },
  },
}
