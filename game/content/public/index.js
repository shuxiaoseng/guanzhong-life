// 公共事件注册表（Public Layer）：
// 显式声明对所有角色可见的公共事件分类，废除 `event.common !== false` 隐式混入。
// 任何角色专属事件（farmer-* / potter-* / wealthy-* / gentry-* / official-* / teacher-* / soldier-*）
// 不得进入本注册表，统一归入 game/content/tracks/<role>.js。

const crises = [
  // 朝代危机（era-crises.js）
  'crisis-quake-shock',
  'crisis-amnesty-decree',
  'crisis-prosperity-feast',
  'crisis-war-requisition',
  'crisis-era-famine',
  // 战乱、税法与灾荒救济（common.js / stages/infant.js）
  'common-war-shortage',
  'common-tax-register',
  'common-jingyuan',
  'common-drought-relief',
  'common-locust-relief',
  'common-flood-relief',
  'common-famine-shortage',
  'common-debt-collector',
  'infant-dry-spring',
]

const lifeNodes = [
  // 人生岔路与通用节点（paths.js / common.js / study.js / era-life.js / side-scenes.js / elder.js / stages/infant.js）
  'common-life-crossroads',
  'common-marriage',
  'life-wedding-feast',
  'common-child',
  'common-second-child',
  'common-child-loss',
  'life-birth-register',
  'life-parent-illness',
  'common-mourning',
  'life-spouse-companion',
  'life-spouse-loss',
  'common-settle-old-debt',
  'common-exam-notice',
  'common-exam-capital',
  'common-exam-waiting',
  'study-capital',
  'common-scholar-gathering',
  'common-office-entry',
  'common-county-reputation',
  'common-prefectural-recommendation',
  'common-rest',
  'infant-recovered',
  'infant-lingering',
  // 晚年节点（elder.js）
  'elder-child-marriage',
  'elder-grandchild',
  'elder-old-friend',
  'elder-will-ledger',
  'elder-winter-hearth',
  'elder-spring-eaves',
  'elder-frail-winter',
  'elder-seventy-banquet',
  'elder-eighty-sun',
  'elder-lamp-low',
]

const festivals = [
  // 通用节令、乡里与岁时天时（festivals.js / era-life.js / hardships.js / side-scenes.js）
  'life-zhonghe',
  'life-duanwu',
  'life-new-year',
  'life-chongyang',
  'life-cold-food-grave',
  'life-village-she',
  'life-temple-fair',
  'life-temple-porridge',
  'life-epidemic',
  'life-night-theft',
  'life-corvee',
  'life-boundary-dispute',
  'life-boundary-harvest',
  'life-harmonious-purchase',
  'life-fled-neighbor-bao',
  'life-two-tax-commute',
]

const shared = [
  // 通用日常、集市、求学、刑狱案底与幼童阶段（受各自 requires / location / stages / classTags 约束）
  'common-market-day',
  'common-rain',
  'common-neighbor-request',
  'common-found-grain',
  'common-study',
  'common-adult-study',
  'common-pass',
  'common-market-contract',
  'common-release',
  'common-registration-check',
  'common-relief-register',
  'common-official-property',
  'outlaw-road-late',
  'common-record-whispers',
  'common-record-bad-deal',
  'common-record-work-refused',
  'common-record-solidarity',
  'common-record-reopen-case',
  'common-go-market',
  'market-toll-entry',
  'market-rain',
  'market-county-gate',
  'market-school-gate',
  'study-window',
  'infant-care',
  'infant-first-steps',
  'infant-grain-return',
  'child-courtyard',
  'child-market',
  'child-try-again',
  'child-long-walk',
]

// 仅能通过 state.scheduled 排期触发的公共后续幕，不进入常规随机池。
const scheduledOnly = [
  'common-neighbor-thanks',
  'common-grain-rumor',
  'common-neighbor-ill',
  'common-exam-pass',
  'common-exam-fail',
  'common-market-dispute',
  'common-exam-final-pass',
  'common-exam-final-fail',
  'common-mourning-end',
  'common-county-trip',
  'common-false-accusation',
  'common-magistrate-hearing',
  'prison-arrival',
  'prison-interrogation',
  'prison-release',
  'after-prison',
  'outlaw-road',
  'bandit-initiation',
  'bandit-raid',
  'bandit-heat',
  'after-bandit',
  'wrongful-market-toll',
  'wrongful-warehouse-favor',
  'wrongful-broken-box',
  'wrongful-after-clear',
  'study-borrow',
  'study-school',
  'study-classics',
  'study-rival',
  'study-prefectural-prep',
  'study-after-fail',
]

const randomIds = new Set([...crises, ...lifeNodes, ...festivals, ...shared])
const nodeIds = new Set([...crises, ...lifeNodes])
const festivalIds = new Set(festivals)
const scheduledOnlyIds = new Set(scheduledOnly)
const publicEventIds = new Set([...randomIds, ...scheduledOnly])

export const publicRegistry = {
  crises,
  lifeNodes,
  festivals,
  shared,
  scheduledOnly,
  randomIds,
  nodeIds,
  festivalIds,
  scheduledOnlyIds,
  publicEventIds,
  isPublicEvent: id => publicEventIds.has(id),
  isPublicRandomEvent: id => randomIds.has(id),
}
