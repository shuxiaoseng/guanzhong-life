// 统一的显示标签：UI、结局、日志都从这里取，避免两份表漂移。
export const seasonLabels = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
export const registrationLabels = { registered: '已登记', pending: '待附户', disputed: '有争' }
export const custodyLabels = { free: '自由身', prison: '在狱', escape: '逃亡', bandit: '亡命' }
export const officeStatusLabels = { none: '未入官', clerk: '流外任差', serving: '在任', mourning: '守制中', retired: '已致仕' }
export const lineLabels = { water: '水线', ox: '牛线', grain: '粮线', study: '学线', adult: '成家线', potter: '陶工线', wealthy: '富室线', gentry: '官宦线', clerk: '胥吏线', merchant: '商贾线', aristocrat: '旧士族线', monk: '僧道线' }
export const storyLineLabels = lineLabels

export const locationLabels = {
  home: '家中', market: '集市', 'county-gate': '县门', school: '学堂', warehouse: '货栈',
  field: '田间', kiln: '窑上', road: '路上', prison: '狱中', camp: '山寨',
}

export const personRoleLabels = {
  farmer: '农户', potter: '陶工', weaver: '织作', neighbor: '邻人', clerk: '差役', shopkeeper: '货栈掌柜',
  scribe: '书吏', 'tax-clerk': '里正', 'neighbor-east': '东邻', teacher: '塾师',
  classmate: '同窗', bookseller: '书铺', father: '父亲', mother: '母亲', spouse: '配偶',
  child: '孩子', merchant: '客商', apprentice: '学徒', aunt: '姨母', landlord: '田主',
  broker: '牙人', guard: '狱吏', official: '官员', bandit: '绿林', cellmate: '同监',
  kin: '亲戚', soldier: '军士', comrade: '同伍', officer: '队正',
  'estate-owner': '庄主', steward: '管事', tenant: '佃户', lady: '主母', wealthy: '富室',
  'official-father': '在任官', tutor: '馆师', patron: '座主', censor: '御史', gentry: '官宦',
  'senior-clerk': '老典吏', 'county-magistrate': '县令',
  aristocrat: '旧士族', 'clan-elder': '族老',
  monk: '僧道', 'monk-master': '师父', abbot: '寺主', 'lay-patron': '檀越',
}

export const studyLabels = {
  none: '未入学', curious: '蒙学', school: '入塾', classics: '治经举业',
  prefectural: '待州县试', capital: '待省试', failed: '落第', dropped: '退学', done: '结业',
}
export const studyTrackLabels = { classic: '经', law: '律', scribe: '书算', mixed: '杂览' }
export const recordLabels = { 'wrongful-conviction': '冤狱', banditry: '盗案', escape: '越狱' }

export const objectLabels = {
  field: '田地', kiln: '窑口', ox: '耕牛', 'ox-calf': '牛犊', granary: '粮仓',
  plough: '农犁', home: '屋舍', house: '屋舍', book: '书卷', books: '书卷',
  cart: '木车', receipt: '字据', 'water-right': '水权凭据', document: '凭据', store: '铺存',
  estate: '田庄', shop: '铺面', ledger: '总账',
  gaoshen: '告身', 'study-room': '书房', mansion: '宅第',
  'brush-box': '刀笔公牍匣', 'register-copy': '手实副册',
  'abacus-rods': '算筹账簿', scale: '官印铜秤', warehouse: '货栈', caravan: '商队驼马',
  genealogy: '房支宗谱', 'old-books': '礼书旧藏', 'ancestral-hall': '宗祠祖宅',
  robe: '法衣衲衣', 'sutra-scroll': '手抄经卷', 'ordination-cert': '官给度牒', 'temple-cell': '寺观禅房',
}
export const objectKindLabels = objectLabels

export const objectConditionLabels = {
  'in-hand': '在手', standing: '完好', sown: '已下种', tended: '已锄草', watered: '有水',
  drained: '已排水', ploughed: '已耕', drought: '受旱', flooded: '受淹', repaired: '已修',
  new: '新置', firing: '烧过', loaded: '装窑', fired: '出窑', bought: '新买', covered: '已遮盖',
  sold: '已卖', mortgaged: '已典押', leased: '已租', sick: '有病', recovering: '将好', remembered: '留作念想', shared: '共用',
}
export const conditionLabels = objectConditionLabels

export const obligationKindLabels = {
  labor: '还工', grain: '粮债', money: '钱债', tax: '赋税', favor: '人情', rent: '租约',
  'grain-loan': '粮债', 'money-loan': '钱债', 'labor-loan': '还工',
  'ox-loan': '借牛约', 'ox-share': '合养牛约', 'seed-loan': '借种约', 'ox-labor': '换工约', promise: '约定', 'care-grain': '照护粮',
}

export const skillLabels = { farm: '农事', kiln: '窑火', writing: '文书', trade: '经营', politics: '政事' }
export const healthConditionLabels = {
  'year-hardship': '年景吃紧', starvation: '饥饿', illness: '疾病', injured: '伤病',
  'war-wound': '战伤', 'chronic-illness': '久病',
}
