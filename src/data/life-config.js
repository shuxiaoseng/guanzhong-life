import { expandedHistoryChances } from './history/chances.js'
import { educationPolicies } from './education-config.js'
import { everydayChoices } from './events/everyday-choices.js'
import { tangOriginDailyChoices } from './tang-origin-dailies.js'

// 游戏概率与日常文案，网页与微信共用。
// 所有概率都用 0 到 100 的百分数，0.8 表示 0.8%。触发率填 0 可关闭该项。
// 判定资格、抽签与同年顺序见 docs/事件概率算法.md。
export const startingTraits = {
  ranges: { force: [26, 45], intellect: [27, 46] },
  originBonus: {
    rural: { force: 3 }, trade: { intellect: 3 }, craft: { force: 1 },
    learning: { intellect: 6 }, military: { force: 7 },
  },
}

export const pursuits = {
  calligraphy: { label: '书法' },
  martial: { label: '习武' },
}

export const lifeChances = {
  educationPolicies,
  adultCareers: true,
  adultDebtSettlement: true,
  personality: { evidenceCount: 2, evidenceYears: 10, familyCasePercent: 45, yanRoadCasePercent: 100 },
  // 正向奖励先乘 rate。达到 softFrom 后越接近 ceiling，增长越慢。
  statGrowth: {
    ceiling: 99,
    minimumGain: 0.1,
    stats: {
      means: { rate: 0.80, softFrom: 75 },
      health: { rate: 0.85, softFrom: 80 },
      learning: { rate: 0.70, softFrom: 65 },
      ties: { rate: 0.18, softFrom: 70 },
      force: { rate: 0.85, softFrom: 75 },
      intellect: { rate: 0.80, softFrom: 75 },
    },
  },
  // 选择之后才抽签。每高于 baseline 一点，成功率加 perPoint 个百分点。
  optionSuccess: {
    'ming-school-entry': {
      basePercent: 42, minPercent: 12, maxPercent: 85,
      weights: { learning: { baseline: 40, perPoint: 0.7 }, intellect: { baseline: 40, perPoint: 0.35 } },
    },
    'shop-rent-stay': {
      basePercent: 48, minPercent: 12, maxPercent: 85,
      weights: { ties: { baseline: 50, perPoint: 0.6 }, means: { baseline: 45, perPoint: 0.25 } },
    },
    'daily-field-help': {
      basePercent: 58, minPercent: 20, maxPercent: 92,
      weights: { force: { baseline: 40, perPoint: 0.7 }, health: { baseline: 60, perPoint: 0.22 } },
    },
    'daily-market-strength': {
      basePercent: 46, minPercent: 12, maxPercent: 88,
      weights: { force: { baseline: 42, perPoint: 1.35 }, health: { baseline: 60, perPoint: 0.35, belowOnly: true } },
    },
    'daily-well-dispute': {
      basePercent: 54, minPercent: 18, maxPercent: 93,
      weights: { ties: { baseline: 45, perPoint: 1.25 } },
    },
    'daily-muddy-cart': {
      basePercent: 57, minPercent: 18, maxPercent: 95,
      weights: { force: { baseline: 40, perPoint: 1.15 }, health: { baseline: 60, perPoint: 0.45, belowOnly: true } },
    },
    'daily-lost-letter': {
      basePercent: 56, minPercent: 18, maxPercent: 92,
      weights: { ties: { baseline: 45, perPoint: 1.2 } },
    },
    'daily-shared-stove': {
      basePercent: 62, minPercent: 24, maxPercent: 94,
      weights: { ties: { baseline: 45, perPoint: 1.1 } },
    },
    'daily-loose-shutter': {
      basePercent: 57, minPercent: 18, maxPercent: 93,
      weights: { force: { baseline: 42, perPoint: 1.25 } },
    },
    'daily-split-kindling': {
      basePercent: 55, minPercent: 18, maxPercent: 94,
      weights: { force: { baseline: 40, perPoint: 1.3 } },
    },
    'grain-hide': {
      basePercent: 52, minPercent: 15, maxPercent: 90,
      weights: { intellect: { baseline: 40, perPoint: 0.5 }, ties: { baseline: 45, perPoint: 0.5 } },
    },
    'fraud-check': {
      basePercent: 52, minPercent: 15, maxPercent: 90,
      weights: { intellect: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'repair-self': {
      basePercent: 55, minPercent: 15, maxPercent: 92,
      weights: { force: { baseline: 45, perPoint: 0.7 }, intellect: { baseline: 40, perPoint: 0.3 } },
    },
    'war-stand': {
      basePercent: 52, minPercent: 15, maxPercent: 90,
      weights: { force: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'grain-guard': {
      basePercent: 52, minPercent: 15, maxPercent: 90,
      weights: { force: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'market-force': {
      basePercent: 52, minPercent: 15, maxPercent: 90,
      weights: { force: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'war-hide': {
      basePercent: 55, minPercent: 15, maxPercent: 92,
      weights: { intellect: { baseline: 40, perPoint: 0.6 }, ties: { baseline: 45, perPoint: 0.4 } },
    },
    'night-guard': {
      basePercent: 55, minPercent: 15, maxPercent: 90,
      weights: { force: { baseline: 45, perPoint: 0.7 }, health: { baseline: 60, perPoint: 0.3, belowOnly: true } },
    },
    'grain-scatter': {
      basePercent: 52, minPercent: 15, maxPercent: 92,
      weights: { intellect: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'market-expose': {
      basePercent: 50, minPercent: 12, maxPercent: 90,
      weights: { intellect: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'pressgang-vault': {
      basePercent: 55, minPercent: 15, maxPercent: 90,
      weights: { force: { baseline: 45, perPoint: 0.7 }, health: { baseline: 60, perPoint: 0.3, belowOnly: true } },
    },
    'straggler-talk': {
      basePercent: 50, minPercent: 12, maxPercent: 90,
      weights: { intellect: { baseline: 45, perPoint: 0.7 }, ties: { baseline: 45, perPoint: 0.3 } },
    },
    'war-raider-hide': {
      basePercent: 50, minPercent: 12, maxPercent: 90,
      weights: { force: { baseline: 40, perPoint: 0.5 }, intellect: { baseline: 40, perPoint: 0.4 } },
    },
    'straggler-hide': {
      basePercent: 50, minPercent: 12, maxPercent: 88,
      weights: { intellect: { baseline: 40, perPoint: 0.6 }, health: { baseline: 60, perPoint: 0.3, belowOnly: true } },
    },
    'bandit-escape': {
      basePercent: 48, minPercent: 15, maxPercent: 88,
      weights: { intellect: { baseline: 40, perPoint: 0.6 }, force: { baseline: 40, perPoint: 0.25 } },
    },
  },
  // 取剧情相关兴趣里最高的一项。40 点兴趣给原概率加一倍。
  interestOdds: { pointsPerBoost: 40, maxMultiplier: 3 },
  // 常规小抉择共享每月的抽签机会，数值为池内权重。
  // 生病和比力后续独立按日抽签，数值为百分比。
  dailyChoiceMinGap: 7,
  dailyChoiceRepeatDays: 90,
  ordinaryOpportunities: {
    gapDays: 21,
    roleYear: [{ fromAge: 8, percent: 35 }, { fromAge: 16, percent: 60 }, { fromAge: 60, percent: 40 }],
    dailyMonth: [{ fromAge: 8, percent: 7 }, { fromAge: 16, percent: 18 }, { fromAge: 60, percent: 12 }],
  },
  dailyVariety: true,
  everydayLifeExpansion: true,
  tangOriginStories: true,
  mildIllness: { fromAge: 8, maxHealth: 35, daysBelow: 30, cooldown: 300, recoveredHealth: 42 },
  dailyChoices: {
    'daily-shop-end': 0.16,
    'daily-field-help': 0.13,
    'daily-brush-practice': 0.18,
    'daily-fraud': 0.2,
    'daily-broken-tool': 0.4,
    'daily-copy-receipt': 0.12,
    'daily-take-a-break': 10,
    'daily-water-load': 0.15,
    'daily-market-strength': 0.52,
    'daily-well-neighbor': 0.8,
    'daily-well-dispute': 0.48,
    'daily-muddy-cart': 0.70,
    'daily-market-hauling': 100,
    ...Object.fromEntries(everydayChoices.map(event => [event.id, 0.52])),
    ...Object.fromEntries(tangOriginDailyChoices.map(event => [event.id, 0.52])),
  },
  // 角色剧情逐条配置，百分数用于每个符合条件且尚未发生的年份。
  // 在 src/data/events/ 下修改资格、文案、选项和后续关系。0 表示停用这一条。
  roleEvents: {
    'ming-candidate-post': 12,
    // 书法与习武。额外倍率的生效条件写在事件模块，数值写在这里。
    'brush-discovery': 30,
    'brush-practice': 12,
    'brush-neighbor-letter': 7,
    'brush-mentor': { percent: 8, boosts: { highIntellect: 1.25 } },
    'brush-adult-return': 5,
    'brush-paid-work': 7,
    'brush-teach': 8,
    'martial-discovery': 20,
    'martial-training': 12,
    'martial-training-return': 6,
    'martial-escort': 8,
    'martial-yard': 7,
    'martial-return-work': 38,

    // 家庭和童年
    'youth-grain': 11,
    'youth-count': 11,
    'youth-scraps': 11,
    'youth-loan-book': 11,
    'youth-home-letter': 11,
    'youth-visitor': 11,
    'family-new-house': 3,
    'family-child-lessons': 8,
    'family-child-letter': 55,
    'family-old-belongings': 45,
    'family-mother-recipe': 45,
    'family-shared-stove': 37,

    // 商铺和行商
    'shop-credit': 8,
    'shop-credit-due': 62,
    'shop-inventory': 5,
    'shop-rent': 4,
    'shop-joint': 5,
    'shop-joint-audit': 46,
    'shop-fire': { percent: 2, outcomes: { return: { death: 7, lasting: 22 } } },
    'shop-reopen': 55,
    'peddler-partner': 8,
    'peddler-orders': 55,
    'peddler-bad-batch': 5,
    'salt-ledger': 10,
    'silk-order': 11,

    // 农事、手艺和雇工
    'farm-seed': 8,
    'farm-repay': 56,
    'farm-water': 6,
    'farm-yield': 6,
    'farm-rent': 9,
    'craft-break': 7,
    'craft-apprentice': 7,
    'craft-first-order': 45,
    'craft-tool': 4,
    'craft-loom-shift': 11,
    'craft-kiln': 11,
    'daylabor-wages': 7,
    'daylabor-referral': 6,

    // 读书、公门、医药和游艺
    'books-copy': 7,
    'books-mentor': 8,
    'books-exam-return': 49,
    'books-school': 5,
    'books-pupil': 45,
    'clerk-wrong-name': 9,
    'medicine-learn': 12,
    'medicine-care': 8,
    'medicine-ledger': 7,
    'performer-invite': 10,
    'performer-new-host': 8,

    // 船工、樵夫和军伍
    'boat-learn': 11,
    'boat-delivery': 8,
    'boat-cargo-storm': { percent: 4, outcomes: { go: { death: 9, lasting: 23 } } },
    'boat-repair': 7,
    'wood-learn': 11,
    'wood-bundle': 8,
    'wood-icy-path': { percent: 4, outcomes: { continue: { death: 6, lasting: 21 } } },
    'army-delayed-pay': 7,
    'army-home-pass': 7,
    'army-return-trade': 47,
    'army-clerk-missing': 8,

    // 邻里和迁居
    'neighbor-drywell': 0.4,
    'neighbor-storm-roof': 0.4,
    'neighbor-new-child': 2.5,
    'neighbor-bridge': 2.5,
    'neighbor-lost-child': 2.5,
    'neighbor-moving': 3,
    'neighbor-new-place': 44,
    'neighbor-flood': 0,

    // 边缘营生：补足只有身份标签的角色。
    'translate-commission': 10,
    'army-clerk-transfer': 12,
    'music-patron': 10,
    'join-group-choice': 12,
    'army-clerk-ledger': 10,
    'medicine-apprentice': 10,
    'performer-troupe': 10,
    'print-shop': 10,
    'wood-trade': 10,
    'boat-owner': 10,
    'farmhand-foreman': 10,

    // 迁线角色的日常剧情
    'teacher-month-exam': 10,
    'school-repair': 10,
    'professor-lecture': 10,
    'registrar-register': 10,
    'assistant-grain': 10,
    'magistrate-lawsuit': 12,
    'official-impeach': { percent: 5, outcomes: { defend: { death: 8, lasting: 30 }, settle: { death: 6, lasting: 26 } } },
    'official-clerk-fraud': 7,
    'official-bandit-case': { percent: 6, outcomes: { chase: { death: 6, lasting: 24 } } },
    'magistrate-tax': 10,
    'county-patrol': 10,
    'tang-magistrate-farm': 10,
    'secretary-memorial': 10,
    'judge-case': 10,
    'censor-impeach': 10,
    'low-official-desk': 10,
    'teacher-student-petition': 10,
    'school-land-rent': 10,
    'school-library': 10,
    'office-request': 10,
    'registrar-migrants': 10,
    'assistant-bandits': 10,
    'magistrate-disaster': 12,
    'county-escort': 10,
    'tang-county-tax': 10,
    'secretary-guest': 10,
    'judge-grain': 10,
    'censor-tour': 10,
    'office-appeal': 10,
    'translate-dispute': 10,
    'translate-route': 10,
    'music-festival': 10,
    'music-teach': 10,
    'performer-patron': 10,
    'performer-rival': 10,
    'outlaw-raid': 10,
    'outlaw-split': 10,
    'scribe-contract': 10,
    'scribe-petition': 10,
    'clan-old-house': 10,
    'relative-recommendation': 10,
    'silk-old-debt': 10,
    'tea-shed-night': 10,
    'wood-shuttle-owner': 10,
    'old-music-troupe': 10,
    'pension-register': 10,
    'frontier-fallen-roll': 10,
    'copy-shop-commission': 10,
    'market-interpret': 10,
    'salt-account-book': 10,
    'print-apprentice': 10,
    'old-mansion-sale': 10,
    'widow-workshop': 10,
    'aunt-apprentice': 10,
    'lost-military-kin': 10,
    'street-shelter': 10,
    'courtyard-name': 10,
    'qinhuai-mother': 10,
    'aunt-monthly': 10,
    'palace-child': 10,
    'servant-household': 10,
    'temple-garden': 10,
    'umbrella-repair': 10,
    'craft-guild-levy': 10,
    'craft-apprentice-contract': 10,
    'lineage-genealogy': 10,
    'gentry-school': 10,
    'port-tariff': 10,
    'caravan-route': 10,
    'temple-register': 10,
    'temple-fair': 10,
    'village-well': 10,
    'mulberry-blight': 10,
    'orchard-tax': 10,
    'winter-livestock': 10,
    'charcoal-kiln': 10,
    'tiger-tracks': 10,
    'fishing-season': 10,
    'ferry-flood': 10,
    'land-sale': 10,
    'landlord-work': 10,
    'manor-rent': 10,
    'village-corvee': 10,
    'salt-boiler': 10,
    'poor-scholar-light': 10,
    'school-tuition': 10,
    'copy-order': 10,
    'scroll-mount': 10,
    'tea-stall': 10,
    'temple-work': 10,
    'city-servant': 10,
    'famine-flight': 10,
    'widow-shop': 10,
    'tea-hills': 10,
    'militia-duty': 10,
    'frontier-beacon': 10,
    'military-family-school': 10,
    'post-supply': 10,
    'frontier-interpret': 10,
    'wounded-soldier': 10,
    'wartime-conscription': 10,
    'refugee-resettle': 10,
    'garrison-land': 10,
    'garrison-farm': 10,
    'hereditary-post': 10,
    'horse-household': 10,
    'coastal-guard': 10,
    'militia-night': 10,
    'horse-doctor': 10,
    'capital-military-family': 10,
    'grain-transport': 10,
    'coastal-migrant': 10,
    'capital-post': 10,
    'market-office': 10,
    'gate-duty': 10,
    'post-horse': 10,
    'village-head': 10,
    'taxed-merchant': 10,
    'poor-school': 10,
    'xiucai-exam': 10,
    'failed-exam': 10,
    'school-official-family': 10,
    'juren-family': 10,
    'post-runner': 10,
    'food-stall': 10,
    'wine-tax': 10,
    'inn-guest': 10,
    'cloth-road': 10,
    'caravan-water': 10,
    'grain-price': 10,
    'horse-market': 10,
    'port-cargo': 10,
    'failed-silk': 10,
    'huizhou-trade': 10,
    'sea-trader': 10,
    'yuegang': 10,
    'canal-boat': 10,
    'ferry-boat': 10,
    'pawnshop': 10,
    'inn-store': 10,
    'broker': 10,
    'iron-order': 10,
    'wood-order': 10,
    'paper-order': 10,
    'ship-order': 10,
    'lacquer-order': 10,
    'shift-craft': 10,
    'village-carpenter': 10,
    'copper-craft': 10,
    'print-carve': 10,
    'paper-mill': 10,
    'capital-build': 10,
  },

  // 在特定年龄且符合资格时抽一次。每个事件可以单独改。
  milestones: {
    mingSchoolEntry: 100, // 入学前置考核的机会，取中再按能力抽签
    childhood: 100,      // 8 岁，第一次跟着家里做事
    livelihood: 100,     // 16 岁，第一次选营生（已从军则略过）
    tangFirstExam: 100,  // 唐代 22 岁，初次贡举机会
    tangSecondExam: 100, // 唐代 30 岁，再试
    mingFirstExam: 100,  // 明代 21–23 岁的乡试年，初次机会
    mingSecondExam: 100, // 明代 29–31 岁的乡试年，再试
    household: 100,      // 26 岁，另立门户
    child: 100,          // 29 岁，已成家可遇到添孩子
    'later-household': 100, // 32/38 岁，未成家者再问一次
    'later-child': 100,     // 36/42 岁，已成家未有子女
    'hardship-infant': 100, // 幼年逢饥荒/战事，0–4 岁
    'family-path': 100,  // 34 岁，家里的老营生
    'child-path': 100,   // 47 岁，孩子想拜师（有孩子）
    elders: 100,         // 47 岁，照看仍在世的父母或养育者
    'military-retire': 100, // 60 岁，军士退伍
    legacy: 100,         // 62 岁，传艺或卸下重活
  },

  // 史事的年份和风物志固定。这里只调玩家在该年是否遇到相关个人剧情。
  // near / far 分别用于事发地附近和其他地区。全国性事件只用 near。
  history: {
    ...expandedHistoryChances,
    'famine-628':    { near: 100, far: 100 }, // 628 关内旱饥
    'tang-755':      { near: 25, far: 4 }, // 755 安禄山在范阳起兵
    'tang-756':      { near: 60, far: 5 }, // 756 长安失守
    'tang-757':      { near: 45, far: 4 }, // 757 长安收复
    'tang-780':      { near: 100, far: 100 }, // 780 两税法推行
    'ming-schools':  { near: 100, far: 100 }, // 1369 府州县设学
    'ming-register': { near: 100, far: 100 }, // 1381 编造赋役黄册
    'ming-1421':     { near: 100, far: 100 }, // 1421 永乐迁都
    'ming-1449':     { near: 45, far: 3 }, // 1449 土木之变
    'ming-1555':     { near: 35, far: 3 }, // 1555 倭患波及苏州属县
    'ming-1567':     { near: 100, far: 100 }, // 1567 福建月港开放海贸
    'ming-1644':     { near: 60, far: 5 }, // 1644 北京失守
    'ming-1645':     { near: 60, far: 5 }, // 1645 南京失守
  },

  // 大病按年龄段抽。按 fromAge 从小到大排列。
  seriousIllness: [
    { fromAge: 0, percent: 0.8 },
    { fromAge: 5, percent: 0.64 },
    { fromAge: 18, percent: 1.5 },
    { fromAge: 40, percent: 2.0 },
    { fromAge: 57, percent: 5.0 },
  ],
  illnessHealth: {
    baseline: 60, belowPerPoint: 0.4 / 30, abovePerPoint: 0.3 / 25,
    minMultiplier: 0.6, maxMultiplier: 1.5, recoveryDays: 30,
  },

  // 每种事件各抽一次。意外三选一，由家庭的出行场景决定使用哪一项。
  accident: {
    mountain: { fromAge: 12, percent: 7.5 }, // 山路虎迹
    water: { fromAge: 12, percent: 0.8 },    // 水势上涨
    road: { fromAge: 12, percent: 2.8 },     // 雨后出门
  },
  military: { fromAge: 17, throughAge: 58, percent: 9 }, // 已入伍才能遇到随军差事
  wartime: {
    impactPercent: { local: 45, indirect: 4 },
    occupationMultiplier: { ordinary: 1, trade: 1.25, military: 1.25 },
    localDelayDays: 4, indirectDelayDays: 18,
    sideJobMultiplier: { local: 0.70, indirect: 0.97 },
    recruitPercent: 6, disruptionPercent: 10, recruitFromAge: 17, recruitThroughAge: 48,
    wars: {
      'an-shi': { impactPercent: { local: 55, indirect: 4 } },
      'huang-chao': { impactPercent: { local: 55, indirect: 5 } },
      'tibetan-changan': { impactPercent: { local: 45, indirect: 2 } },
      'jingyuan': { impactPercent: { local: 50, indirect: 2 } },
      'tumu': { impactPercent: { local: 45, indirect: 2 } },
      'coastal-raids': { impactPercent: { local: 30, indirect: 2 }, recruitPercent: 3, disruptionPercent: 6 },
      'ming-qing': { impactPercent: { local: 55, indirect: 5 } },
    },
  },
  // 按年抽拦路劫掠。地点、营生和当时的战乱、饥荒共同改变概率。
  banditry: {
    fromAge: 12, throughAge: 72, minimumAgeGap: 8,
    percent: { settled: 2.2, traveller: 3.5 },
    travellingRoles: ['行商', '船工', '樵夫'],
    regions: { 关中: 0.6, 洛阳: 0.8, 江南: 0.8, 东南: 1, 北方: 1.2, 河西: 1.5, 岭南: 1.2, 西南: 1.3, 内陆: 1.2 },
    wartimeMultiplier: { local: 6, indirect: 1.4 },
    famineMultiplier: 1.8, maximumPercent: 40,
    forceMitigation: { baseline: 40, deathPerPoint: 0.1, lastingPerPoint: 0.2, minimumDeath: 0.5, minimumLasting: 5 },
  },
  // 地区洪涝、近邻进水和水路水势上涨共用个人遭遇间隔。
  waterIncidents: { minimumAgeGap: 22 },
  // 史实灾难按地区和日期开放。householdPercent 决定当地角色一家是否亲历。
  // hazards 的随机灾情默认关闭，仍可单独填写概率以补充推演。
  environment: {
    seed: 18473,
    useHistoricalCalendar: true,
    householdPercent: 45,
    hazards: {
      drought: { percent: 0, months: [5, 8], days: 55, severeDays: 82, severePercent: 30 },
      famine: { percent: 0, months: [2, 5], days: 42, severeDays: 68, severePercent: 33, afterDroughtPercent: 0, lagDays: 10 },
      flood: { percent: 0, months: [5, 9], days: 6, severeDays: 12, severePercent: 28 },
      earthquake: { percent: 0, months: [1, 12], days: 2, severeDays: 4, severePercent: 30 },
    },
    regions: {
      河西: { drought: 1.65, flood: 0.55 },
      北方: { drought: 1.35 },
      关中: { drought: 1.3, earthquake: 1.35 },
      江南: { flood: 1.4 },
      东南: { flood: 1.25 },
      西南: { earthquake: 1.6 },
    },
    losses: {
      drought: { harvestLoss: [0.30, 0.68], marketLoss: [0.10, 0.22] },
      famine: {
        buyLoss: [0.18, 0.32], grainPriceMultiplier: [1.35, 1.80],
        warPriceMultiplier: { local: 1.25, indirect: 1.10 }, minimumBuyMeans: 6, rationHealthLoss: [5, 13],
      },
      flood: { wealthLoss: [0.25, 0.95], salvageLoss: [0.16, 0.72], exposureHealthLoss: [6, 15] },
      earthquake: { wealthLoss: [0.18, 0.45], familyLossPercent: [8, 32], shelterRiskMultiplier: 0.6, healthLoss: [5, 14] },
    },
    migration: {
      maximumMeans: 12,
      minimumKinTies: 28,
      routes: {
        关中: { via: '洛阳', destination: '江南', kin: ['河西', '内陆'], work: ['内陆', '江南', '西南'] },
        洛阳: { via: '关中', destination: '内陆', kin: ['江南', '内陆'], work: ['江南', '西南'] },
        河西: { via: '关中', destination: '内陆', kin: ['内陆', '北方'], work: ['江南', '西南'] },
        北方: { via: '洛阳', destination: '江南', kin: ['内陆', '江南'], work: ['内陆', '东南'] },
        江南: { via: '洛阳', destination: '北方', kin: ['内陆', '东南'], work: ['东南', '西南'] },
        东南: { via: '江南', destination: '内陆', kin: ['岭南', '内陆'], work: ['岭南', '西南'] },
        岭南: { via: '东南', destination: '江南', kin: ['内陆', '西南'], work: ['内陆', '江南'] },
        西南: { via: '内陆', destination: '江南', kin: ['关中', '内陆'], work: ['江南', '关中'] },
        内陆: { via: '洛阳', destination: '北方', kin: ['关中', '江南'], work: ['江南', '东南'] },
      },
    },
  },
  sideJob: { fromAge: 17, throughAge: 65, percent: 10 }, // 熟人捎来一件差事

  // startPercent 是起始年龄的概率，perYear 每年增加百分点，maxPercent 封顶。
  parentLoss: {
    father: { fromAge: 28, startPercent: 1.02, perYear: 0.204, maxPercent: 100 },
    mother: { fromAge: 28, startPercent: 1.02, perYear: 0.204, maxPercent: 100 },
  },
  oldAge: {
    fromAge: 66, startPercent: 1.17647, perYear: 0.588235, maxPercent: 32,
    healthThreshold: 60, perHealthPoint: 0.147059,
    forceAt: 103, // 指定年龄必触发，可填 0 关闭必触发。游戏最多推演到 103 岁。
  },

  // 事件发生后，选了下列做法才用这些概率。未列出的选择直接执行其文字和属性变动。
  // death 是死亡基准率，lasting 是死亡区间后接着占用的伤病区间，剩下的是平安或恢复。
  outcomes: {
    illnessWithPhysician: { death: 4, lasting: 21 }, // 大病，请医
    illnessAtHome: { death: 13, lasting: 28 },       // 大病，在家休养
    mountainAccident: { death: 10, lasting: 25 },    // 虎迹，仍然上山
    waterAccident: { death: 10, lasting: 25 },       // 水涨，仍然行船
    roadAccident: { death: 10, lasting: 25 },        // 路滑，仍然出门
    banditFight: { death: 6, lasting: 22 },          // 拦路劫掠，冒险抵抗
    nightTheft: { death: 3, lasting: 12 },           // 夜盗，追出去
    grainLevy: { death: 5, lasting: 16 },            // 护粮
    marketToughs: { death: 2, lasting: 9 },          // 街市争执
    stragglers: { death: 8, lasting: 18 },           // 乱兵
    warForagers: { death: 6, lasting: 18 },          // 战时搜粮
    warPressgang: { death: 4, lasting: 16 },         // 拉夫
    warRaiders: { death: 9, lasting: 20 },           // 倭寇
    infantHardshipCare: { death: 0, lasting: 8 },    // 荒年幼儿，家里匀粮请人
    infantHardshipKin: { death: 1, lasting: 10 },    // 荒年幼儿，投亲
    infantHardshipEndure: { death: 2, lasting: 12 }, // 荒年幼儿，硬撑
    militaryDuty: { death: 17, lasting: 32 },        // 随军，继续同行
    militaryAssist: { death: 6, lasting: 18 },       // 随军，照顾伤病人员
    historicalDuty: { death: 24, lasting: 36 },      // 史实战事，留在队伍
    historicalAssist: { death: 7, lasting: 22 },
    officialImpeach: { death: 8, lasting: 30 },
    officialClerkFraud: { death: 2, lasting: 16 },
    officialBanditCase: { death: 6, lasting: 24 },     // 史实战事，照顾伤病人员
  },

  // 史事中的战斗可单独覆盖上一组的数值。留空时用 outcomes 里的默认值。
  historicalOutcomes: {
    'tang-756': {
      duty: { death: 24, lasting: 36 },
      assist: { death: 10, lasting: 22 },
    }, // 长安失守
    'ming-1449': {
      duty: { death: 24, lasting: 36 },
      assist: { death: 10, lasting: 22 },
    }, // 土木之变
    'ming-1555': {
      duty: { death: 24, lasting: 36 },
      assist: { death: 10, lasting: 22 },
    }, // 倭患波及苏州属县
    'ming-1644': {
      duty: { death: 24, lasting: 36 },
      assist: { death: 10, lasting: 22 },
    }, // 北京失守
    'ming-1645': {
      duty: { death: 24, lasting: 36 },
      assist: { death: 10, lasting: 22 },
    }, // 南京失守
  },

  // 死亡基准率上再按年龄、康健加百分点。幼龄和老龄加成只影响大病。
  deathAdjustment: {
    healthThreshold: 68, perHealthPoint: 0.32,
    illnessYoungBelow: 5, illnessOldFrom: 65, illnessExtraPercent: 7, capPercent: 90,
  },

  // 有应试资格且选择赴考后才计算。按日科举在放榜时计入体力扣分。
  exam: {
    'tang-mingjing': {
      basePercent: 48, minPercent: 12, maxPercent: 85,
      weights: { learning: { baseline: 50, perPoint: 0.65 }, intellect: { baseline: 40, perPoint: 0.20 }, health: { baseline: 60, perPoint: 0.25, belowOnly: true } },
    },
    tang: {
      basePercent: 45, minPercent: 10, maxPercent: 82,
      weights: { learning: { baseline: 50, perPoint: 0.55 }, intellect: { baseline: 40, perPoint: 0.30 }, health: { baseline: 60, perPoint: 0.25, belowOnly: true } },
    },
    ming: {
      basePercent: 45, minPercent: 10, maxPercent: 82,
      weights: { learning: { baseline: 50, perPoint: 0.55 }, intellect: { baseline: 40, perPoint: 0.30 }, health: { baseline: 60, perPoint: 0.25, belowOnly: true } },
    },
    'ming-huishi': {
      basePercent: 24, minPercent: 5, maxPercent: 65,
      weights: { learning: { baseline: 60, perPoint: 0.6 }, intellect: { baseline: 45, perPoint: 0.3 }, health: { baseline: 60, perPoint: 0.25, belowOnly: true } },
    },
  },
}

// 旧逐年存档最后一个年份的兼容文案。逐日配置见 daily-scenes.js。
export const dailyText = {
  infant: [
    '院里晾着细布，大人轮着抱你去檐下晒暖。暮色下来，家里才腾出手吃饭。',
    '你渐渐认得家人的声音。白天有人出门做活，回来时总先往你这边看一眼。',
    '这一年你多半在家里度过。窗外下雨时，家人把摇篮往火边挪了挪。',
  ],
  child: [
    '你跟着家人走熟了门前那段路，也记住了哪家邻居总在傍晚开门。',
    '你已经能帮忙看火、扫院子。手边的活做完了，还有时候去街坊家玩。',
    '家里去赶集时带上了你。你先帮着提东西，临走才得空看一看摊上的小物件。',
    '日子照常过。你在墙根用小石头记下几笔，等家人回来给你看得对不对。',
  ],
  shopkeeper: [
    '铺子照常开门。老主顾在午后过来买货，打烊后你把进出账一笔笔记好。',
    '你趁清早进了些货。生意平稳，柜上还剩几样货，留着下次集日再卖。',
    '这一年铺面正常经营。换季时你整理了一遍柜上存货，也结清了几笔小账。',
    '铺里有几个常来的熟客。忙的时候你在柜前招呼，空闲便把招牌擦一擦。',
  ],
  merchant: [
    '你照旧在两地之间跑货。去时带的是本地的货，回来顺路捎几封熟人的信。',
    '你和熟客照原价做了几笔生意。结账之后，你先把下一趟的路费留下。',
    '货到集市时天还早。你把摊位支好，等买家来慢慢挑。',
  ],
  farmer: [
    '春里整地，秋后收粮。一家人先留出下一季的种子，再商量多余的粮怎么用。',
    '田里的活照节气往前走。得空时你修了农具，顺手帮隔壁捎回一捆柴。',
    '天一亮你就去田里。忙过几场雨之后，家里的粮袋也渐渐有了着落。',
  ],
  artisan: [
    '作坊照常接活。你做完手里的那件，顺手教后生怎么看成色。',
    '送走一位主顾，桌上还堆着下一单的用料。你盘算着在集日之前交货。',
    '你给常用的工具磨了刃。手上的活熟了，傍晚还赶得上回家吃饭。',
  ],
  scholar: [
    '你每隔几日借一卷书，白天找空抄几行，晚上再照着练一遍。',
    '有街坊来问文书怎么写。你替他理明白几处字句，自己也新认得了几种写法。',
    '纸墨用得差不多了，你把旧纸翻个面接着写。先生说这回的字比上回稳。',
  ],
  military: [
    '营中按例当差。休息时你缝好磨破的袖口，攒着几句话托人带回家。',
    '这阵子没有远差。同伍得空在一起说家里的事，谁寄到信就借着灯读一遍。',
    '你办完手头的差事回到住处。熟人捎来乡里的口信，说家中日用还过得去。',
  ],
  household: [
    '家里添了些针线和米。你带孩子走了一趟熟门熟路的市集，回来时赶上灶上开饭。',
    '忙时家人各做各的活，到了傍晚才凑在一起。孩子新学了几个字，非要写给你看。',
    '你这阵子在外做活，得空便回去看看孩子。屋里积了几件坏东西，正好一并修理。',
  ],
  laborer: [
    '天没亮就有人来叫工。你把工具收进布袋，跟着走到街口。',
    '东家说今日的活不多，工钱按半日算。你看了看天，还是去了。',
    '收工后你把工钱数了一遍，留下明日的饭钱。',
  ],
  water: [
    '渡口的风比岸上大。你把缆绳又收紧了一道。',
    '船底积了水，你一边撑船一边舀水。客人看着河面，没有说话。',
    '收船后你把船板晾开，顺便补了一处小缝。',
  ],
  mountain: [
    '山里的露水重。你把柴刀别在腰后，先看了一遍常走的路。',
    '这担柴比往常重。你在半山歇了一回，才继续往下走。',
    '下山时遇到熟人，问你明日还进不进山。',
  ],
  healer: [
    '药铺里新到一批药材。你先把产地和成色分开，才让学徒往柜上摆。',
    '有人天没亮就来敲门，说家里老人发热。你背起药箱，回来时街上已经有人扫水。',
    '诊金还欠着几家。你把能收的和该免的分开记，柜上的药却不能断。',
  ],
  performer: [
    '你在院里练一段旧曲，隔壁的人隔着墙听，末了拍了两下手。',
    '班主托人捎话，说下个月有一场堂会。你先把要用的曲子和行头理出来。',
    '散场后你坐在后台，把今天唱错的一处反复哼了几遍。',
  ],
  interpreter: [
    '商队拿来两份货单，两种写法各说各的。你先把货名和数目一项项对上。',
    '市上有人为一句译错的话争起来。你听完两边，才知道差的是一个量词。',
    '你跟着熟客跑了一趟码头。回来的路上，他又问起下批货的时辰。',
  ],
  clerk: [
    '案上的账簿又添了几笔。你把经手人的名字和日期对齐，才交给上官。',
    '有人来问一笔旧账，你翻出前年的底册，发现中间缺了一页。',
    '灯下你把今日的出入另抄一份，免得交接时说不清。',
  ],
  outlaw: [
    '队伍在破庙里歇脚。分粮的人先看谁站得近，你把自己的那份往后挪了挪。',
    '外头有人来探消息。队伍里没人先开口，你也只听着。',
    '你开始想，若离开这支人，原来的短工还能不能接上。',
  ],
  official: [
    '衙门里的旧册又送来一批。你先把经手人的名字和日期对过，才让人誊清。',
    '上官问起这一季的差事。你把能报的和还要核的分开说，案上的文书堆到午后。',
    '散衙后你留在灯下，把今天经手的凭据另抄一份收好。家里人知道你会晚些回来。',
  ],
  elder: [
    '你近来起得早，喜欢搬把矮凳在门口晒太阳。有人路过时，总肯停下来说几句。',
    '几件从前常做的活，现在交给年轻人去做。你坐在旁边，想起来便提醒一句。',
    '家里晚饭还是原来的时辰。你吃得慢些，也愿意多听一会儿近邻的闲话。',
  ],
  ordinary: [
    '这一年没有大事。你照常出门做活，添置了些日用，傍晚便回家吃饭。',
    '街坊见面照旧招呼一声。家里忙活几日，也挪出了一天去看熟人。',
    '手头的活一件接着一件。到了天凉的时候，你和家人收拾出几件还能穿的旧衣。',
  ],
}
