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
  merchantExam: { article: '唐六典·卷三·尚书户部', title: '工商之家不得预于士', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03' },
  shengong697: { article: '通典·卷十五·选举三', title: '神功元年敕禁流外任京清要官', url: 'https://zh.wikisource.org/zh-hans/通典/卷015' },
  dali779: { article: '唐会要·卷五十八·尚书省诸司中', title: '大历十四年敕禁流外授刺史县令录事参军', url: 'https://zh.wikisource.org/zh-hans/唐會要/卷058' },
  banMarriage659: { article: '资治通鉴·卷二百·显庆四年', title: '显庆四年七姓十家禁婚诏', url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷200' },
  daosengge: { article: '道僧格（令义解·僧尼令第21条）', title: '僧道戒律与司法管辖', url: 'https://zh.wikisource.org/zh-hans/唐會要/卷047' },
  monkPass855: { article: '大中九年圆珍过所', title: '僧道云游请领过所', url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八#83_不應度關而給過所' },
}

const PURE_CAPITAL_TARGETS = new Set(['capital-pure', 'pure', '京清要官', '清要官'])
const LOCAL_CHIEF_TARGETS = new Set(['prefect', 'magistrate', 'recorder', '刺史', '县令', '录事参军'])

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
    if (legalStatus === '良人' && (state.character?.role === 'merchant' || state.character?.roleTags?.includes('merchant')) && !state.world?.flags?.['merchant-deregistered']) {
      return result(state, 'prohibited', {
        source: source.merchantExam,
        basis: 'statute',
        reason: '《唐六典》明定工商之家不得预于士，在籍商贾须先脱去商籍改业方能应举',
        historyNote: '史实：唐律虽定商贾为良人，然《唐六典》卷三明言“工商之家，不得预于士”，在籍商贾不得直接应贡举。',
      })
    }
    if (legalStatus === '僧道') {
      return result(state, 'prohibited', {
        source: source.daosengge,
        basis: 'statute',
        reason: '在籍僧道不得应贡举，须先交还度牒还俗附入良人籍后方可应举',
        historyNote: '唐制在籍僧道属方外之身，不得直接应贡举；如贾岛须先还俗归良人籍方可应进士举。',
      })
    }
    if (legalStatus === '良人') return result(state, 'allowed', { source: source.exam, reason: '良人应举' })
    if (restrictedExam.has(legalStatus)) return result(state, 'prohibited', { source: source.exam, reason: '身份限制，不得应举；具体资格待个案核' })
    return result(state, 'pending', { source: source.exam, reason: '该身份应举资格未见明确依据，标为待核' })
  }

  if (action === 'marriage') {
    if (legalStatus === '僧道') {
      return result(state, 'prohibited', {
        source: source.daosengge,
        basis: 'statute',
        reason: '依《道僧格》，在籍僧道不得婚娶；未还俗私婚者须强制还俗并科罪',
        historyNote: '唐《道僧格》明禁在籍僧尼道士婚娶，违者强制还俗依律科断。',
      })
    }
    const withStatus = context.with ?? 'unknown'
    const form = context.form ?? 'wife'
    const role = state.character?.role
    const originRole = state.character?.originRole ?? state.character?.birthRole ?? role
    const year = context.year ?? state.clock?.year ?? state.world?.year ?? 0
    if ((role === 'aristocrat' || originRole === 'aristocrat') && withStatus === 'seven-clans') {
      if (year >= 659) {
        return result(state, 'prohibited', {
          source: source.banMarriage659,
          basis: 'historical',
          reason: '显庆四年七姓十家禁婚诏：七姓十家不得自为婚姻，亦禁受陪门财',
          historyNote: '显庆四年（659）朝廷诏禁七姓十家自为婚姻并禁受陪门财，见《资治通鉴》卷二百。',
        })
      }
      return result(state, 'allowed', {
        source: source.banMarriage659,
        basis: 'historical',
        reason: '显庆四年禁婚诏颁行前，山东旧族自为婚姻尚无明诏所禁',
      })
    }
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
    if (legalStatus === '僧道') {
      return result(state, 'allowed', {
        source: source.monkPass855,
        basis: 'historical',
        reason: '僧道云游求法可持度牒赴州府或尚书省司门申领过所公验',
      })
    }
    if (legalStatus === '良人') return result(state, 'allowed', { source: source.pass83, reason: '良人可依程序申领过所；具体关津仍验文书' })
    return result(state, 'pending', { source: source.pass83, reason: '依附身份能否独立申领过所，待核' })
  }

  if (action === 'market') {
    if (legalStatus === '僧道') {
      return result(state, 'prohibited', {
        source: source.daosengge,
        basis: 'statute',
        reason: '依《道僧格》，在籍僧道不得私自兴贩蓄财',
        historyNote: '《道僧格》明禁僧道兴贩与私蓄财物；寺观公事经手或民间私契属违戒风险。',
      })
    }
    if (legalStatus === '良人') return result(state, 'allowed', { source: source.market422, reason: '良人可立市券；买卖对象另有规定' })
    return result(state, 'pending', { source: source.market422, reason: '依附身份能否独立立券，待核' })
  }

  if (action === 'offense') {
    const severity = context.severity ?? 'light'
    if (legalStatus === '僧道') {
      if (severity === 'heavy') {
        return result(state, 'laicize-and-trial', {
          source: source.daosengge,
          basis: 'statute',
          penalty: '强制还俗，准告牒当徒一年，移送官府依唐律定罪',
          reason: '依《道僧格》，僧道犯徒以上重罪，须强制还俗移送官府依常律科断',
        })
      }
      return result(state, 'temple-jurisdiction', {
        source: source.daosengge,
        basis: 'statute',
        penalty: '苦使（每杖十，苦使十日）或三纲依内律科罚',
        reason: '依《道僧格》，僧道犯笞杖以下轻罪，归寺内三纲依内律科罚苦使',
      })
    }
    return result(state, 'court-jurisdiction', {
      basis: 'statute',
      reason: '民户犯法归州县官府依唐律科断',
    })
  }

  if (action === 'office-promotion') {
    const role = state.character?.role
    const originRole = state.character?.originRole ?? state.character?.birthRole ?? role
    const isClerkOrigin = role === 'clerk' || originRole === 'clerk'
    const year = context.year ?? state.clock?.year ?? state.world?.year ?? 0
    const target = context.target ?? ''
    if (isClerkOrigin) {
      if (LOCAL_CHIEF_TARGETS.has(target)) {
        if (year >= 779) {
          return result(state, 'prohibited', {
            source: source.dali779,
            basis: 'historical',
            reason: '大历十四年敕：流外出身不得授刺史、县令、录事参军',
            historyNote: '大历十四年（779）七月十九日敕明禁流外出身授刺史、县令、录事参军，见《唐会要》卷五十八。',
          })
        }
        return result(state, 'allowed', {
          source: source.dali779,
          basis: 'historical',
          reason: '大历十四年敕前，流外累考尚偶有授外任之例',
        })
      }
      if (PURE_CAPITAL_TARGETS.has(target)) {
        if (year >= 697) {
          return result(state, 'prohibited', {
            source: source.shengong697,
            basis: 'historical',
            reason: '神功元年敕：流外出身不得任京清要官',
            historyNote: '神功元年（697）敕禁流外出身任京清要官，见《通典》卷十五。',
          })
        }
        return result(state, 'allowed', {
          source: source.shengong697,
          basis: 'historical',
          reason: '神功元年敕前，初唐流外尚偶有破格入清要者',
        })
      }
      if (!target) {
        if (year >= 779) {
          return result(state, 'prohibited', {
            source: source.dali779,
            basis: 'historical',
            reason: '大历十四年敕：流外出身不得授刺史、县令、录事参军，亦不得任京清要官',
          })
        }
        if (year >= 697) {
          return result(state, 'prohibited', {
            source: source.shengong697,
            basis: 'historical',
            reason: '神功元年敕：流外出身不得任京清要官',
          })
        }
      }
      return result(state, 'allowed', {
        source: source.shengong697,
        basis: 'historical',
        reason: '流外出身可凭考课出职授佐官、丞尉或仓库监当',
      })
    }
    if (legalStatus === '良人') return result(state, 'allowed', { reason: '良人依格迁转' })
    return result(state, 'pending', { reason: '该身份迁转资格待核' })
  }

  return result(state, 'pending', { reason: '未列入能力表的行动，按待核处理' })
}

export const marriageCapability = (state, withStatus, form) => lawAction(state, 'marriage', { with: withStatus, form })
export const examCapability = state => lawAction(state, 'exam')
export const passCapability = state => lawAction(state, 'pass')
export const marketCapability = state => lawAction(state, 'market')
export const officePromotionCapability = (state, target, year) => lawAction(state, 'office-promotion', { target, year })
export const offenseCapability = (state, severity = 'light') => lawAction(state, 'offense', { severity })
