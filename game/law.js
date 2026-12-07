// 唐律的能力表：只回答“这件事能不能做、是否待核”，不模拟刑罚。
// 返回 allowed / prohibited / pending。pending 不等于允许。
export const LAW_RESULTS = ['allowed', 'prohibited', 'pending']

const source = {
  marriage191: { article: '唐律疏议·户婚第191条', title: '奴娶良人女', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十四#191_奴娶良人女' },
  marriage192: { article: '唐律疏议·户婚第192条', title: '杂户不得娶良人', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十四#192_雜戶不得娶良人' },
  marriage178: { article: '唐律疏议·户婚第178条', title: '以妻为妾', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十三#178_以妻為妾' },
  pass83: { article: '唐律疏议·卫禁第83条', title: '不应度关而给过所', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八#83_不應度關而給過所' },
  market422: { article: '唐律疏议·杂律第422条', title: '买奴婢牛马不立券', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六#422_買奴婢牛馬不立券' },
  exam: { article: '唐六典·礼部/唐会要·贡举', title: '应举资格', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷004' },
}

const restrictedExam = new Set(['官奴婢', '私奴婢', '部曲', '客女'])
const allowedMarriagePairs = new Set([
  '良人|良人', '良人|太常音声人', '太常音声人|良人', '太常音声人|太常音声人',
  '官户|官户', '杂户|杂户', '工|工', '乐|乐',
])
const prohibitedMarriagePairs = new Set([
  '良人|官户', '官户|良人', '良人|杂户', '杂户|良人',
  '良人|官奴婢', '官奴婢|良人', '良人|私奴婢', '私奴婢|良人',
  '良人|客女',
  '太常音声人|官户', '官户|太常音声人', '太常音声人|杂户', '杂户|太常音声人',
])

function result(state, status, extra = {}) {
  return { result: status, legalStatus: state.household?.legalStatus ?? 'unknown', ...extra }
}

export function lawAction(state, action, context = {}) {
  const legalStatus = state.household?.legalStatus ?? 'unknown'

  if (action === 'exam') {
    const records = state.character?.record ?? []
    if (records.includes('banditry') || records.includes('escape')) {
      return result(state, 'prohibited', {
        source: source.exam,
        basis: 'inference',
        reason: '身负盗案或逃亡案底，不得应举',
        historyNote: '唐令与贡举条文中未见逐条列举“案底不得应举”的资格条文；此处由负案在身、不得辄入贡举的推断作禁，属游戏推演，不作唐律原文。',
      })
    }
    if (records.includes('wrongful-conviction')) {
      return result(state, 'prohibited', {
        source: source.exam,
        basis: 'inference',
        reason: '有罪案在身，不得应举',
        historyNote: '现存贡举资格条文未把“冤狱已结”逐条写死；本局按有罪案在身者先不得应举处理，属推演，翻案后可再议。',
      })
    }
    if (legalStatus === '良人' && state.character?.roleTags?.includes('craft')) {
      // 史实上工商之家不得预于士（《唐六典》卷三）；本局为保留窑户读书线，按虚构破例放行，并在 UI 说明里注明。
      return result(state, 'allowed', {
        source: source.exam,
        basis: 'fiction',
        reason: '窑户应举：本局虚构破例',
        historyNote: '史实：工、商之家不得预于士，见《唐六典》卷三。本局为可玩性允许窑户应举，属虚构破例，不作唐代制度。',
      })
    }
    if (legalStatus === '良人') return result(state, 'allowed', { source: source.exam, reason: '良人应举' })
    if (restrictedExam.has(legalStatus)) return result(state, 'prohibited', { source: source.exam, reason: '身份限制，不得应举；具体资格待个案核' })
    return result(state, 'pending', { source: source.exam, reason: '该身份应举资格未见明确依据，标为待核' })
  }

  if (action === 'marriage') {
    const withStatus = context.with ?? 'unknown'
    const form = context.form ?? 'wife'
    const key = `${legalStatus}|${withStatus}`
    if (form === 'concubine' && ['客女', '私婢', '官婢', '私奴婢', '官奴婢'].includes(withStatus)) {
      return result(state, 'pending', { source: source.marriage178, reason: '纳妾与放良、生子等事实未定，不能默认' })
    }
    if (allowedMarriagePairs.has(key)) {
      // 同色为婚、太常音声人婚同百姓；良贱为婚的禁条不适用于这些组合。
      return result(state, 'allowed', { source: source.marriage192, reason: '同色婚/婚同百姓' })
    }
    if (prohibitedMarriagePairs.has(key)) {
      return result(state, 'prohibited', { source: source.marriage192, reason: '良贱为婚有禁，须离正' })
    }
    return result(state, 'pending', { source: source.marriage191, reason: '该身份组合的婚姻依据不足，待核' })
  }

  if (action === 'pass') {
    if (legalStatus === '良人') return result(state, 'allowed', { source: source.pass83, reason: '良人可依程序申领过所；具体关津仍验文书' })
    return result(state, 'pending', { source: source.pass83, reason: '依附身份能否独立申领过所，待核' })
  }

  if (action === 'market') {
    if (legalStatus === '良人') return result(state, 'allowed', { source: source.market422, reason: '良人可立市券；买卖对象另有规定' })
    return result(state, 'pending', { source: source.market422, reason: '依附身份能否独立立券，待核' })
  }

  return result(state, 'pending', { reason: '未列入能力表的行动，按待核处理' })
}

export const marriageCapability = (state, withStatus, form) => lawAction(state, 'marriage', { with: withStatus, form })
export const examCapability = state => lawAction(state, 'exam')
export const passCapability = state => lawAction(state, 'pass')
export const marketCapability = state => lawAction(state, 'market')
