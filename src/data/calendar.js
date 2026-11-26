import { householdRows } from './households.js'
import { additionalHouseholds } from './origin-households.js'
import { getPeriod } from './eras.js'
import { historicalWarDates } from './war-periods.js'
import { historicalDisasters } from './historical-disasters.js'
import { calendarDay } from '../life-date.js'
import { tangHistory } from './history/tang.js'
import { mingHistory } from './history/ming.js'
import { sources } from './sources.js'

const reading = (title, id) => ({ title, url: `https://zhonghua.5000yan.com/${id}.html` })
export { getPeriod } from './eras.js'

export function calendarTitle(dynasty, title, year, period) {
  if (period?.year === year) return period.regime ?? title
  if (dynasty === 'tang') {
    if (year === 690 || year === 705) return '唐与武周'
    if (year > 690 && year < 705) return '武周'
    if (year === 907) return '唐末五代'
    if (year > 907 && year < 960) return '五代十国'
    if (year >= 960) return '宋初'
  }
  if (dynasty === 'ming' && year >= 1644) return year < 1663 ? '明清易代' : '清初'
  return title
}

export const originGroups = {
  any: '全随机',
  rural: '农林渔牧',
  trade: '商铺行旅',
  craft: '作坊手艺',
  learning: '读书与公门',
  military: '军伍边地',
  service: '医药游艺与杂业',
}

const groupsByDynasty = {
  tang: ['rural', 'trade', 'craft', 'service', 'learning', 'military'],
  ming: ['rural', 'trade', 'craft', 'learning', 'military', 'service'],
}

const tags = {
  T07: 'mountain', T08: 'mountain', T35: 'mountain', M07: 'mountain', M10: 'mountain',
  T09: 'water', T10: 'water', T20: 'water', T29: 'water', M08: 'water', M09: 'water',
  M14: 'water', M15: 'water', M16: 'water', M17: 'water', M45: 'water', M49: 'water',
  T51: 'soldier', T52: 'soldier', T53: 'soldier', T54: 'soldier', T56: 'soldier', T57: 'soldier',
  M41: 'soldier', M42: 'soldier', M43: 'soldier', M46: 'soldier', M48: 'soldier', M49: 'soldier',
}

function regionFor(id, name, home) {
  if (/河西|陇右|边镇|边地/.test(name)) return id[0] === 'T' ? '河西' : '北方'
  if (/广州|岭南|闽地|月港|沿海|海边|海患/.test(name)) return '东南'
  if (/江南|江淮|徽州|扬州|松江|太湖/.test(name)) return '江南'
  if (/关中|西市|长安/.test(name) || id === 'T41') return '关中'
  if (/北京|京师/.test(name)) return '北方'
  return home
}

function available(id, year) {
  switch (id) {
    case 'T28': case 'T52': case 'T54': return year >= 736
    case 'T50': return year >= 780
    case 'T51': return year < 750
    case 'T57': case 'T58': case 'T60': return year >= 756
    case 'M14': return year >= 1522 && year <= 1566
    case 'M15': return year >= 1567
    case 'M21': case 'M22': return year >= 1403
    case 'M30': return year >= 1403 && year <= 1421
    case 'M50': return year >= 1567
    default: return true
  }
}

const statsByGroup = {
  rural: { means: 38, health: 76, learning: 21, ties: 52 },
  trade: { means: 58, health: 66, learning: 39, ties: 60 },
  craft: { means: 45, health: 70, learning: 36, ties: 55 },
  learning: { means: 44, health: 65, learning: 55, ties: 49 },
  military: { means: 38, health: 72, learning: 33, ties: 56 },
  service: { means: 33, health: 68, learning: 35, ties: 59 },
}

const originalMeans = {
  T03: 21, T41: 65, T53: 59, T58: 21, T60: 21,
  M02: 21, M03: 21, M04: 59, M12: 79, M36: 65, M43: 59, M59: 16,
}

const wealthTier = means => means >= 65 ? '宽裕' : means >= 40 ? '小康' : means >= 22 ? '清寒' : '困顿'

function extraFamilies(dynasty, start, origin) {
  const regime = start.regime ?? (dynasty === 'tang' ? '唐' : '明')
  return additionalHouseholds.flatMap(household => {
    const { id, name, group, region, home, rank, means, father, mother, tag, years, regimes, eras, weight } = household
    if (id[0].toLowerCase() !== dynasty[0] || (origin !== 'any' && origin !== group)) return []
    if (weight !== undefined && (!Number.isFinite(weight) || weight <= 0)) return []
    if (years && (start.year < years[0] || start.year > years[1])) return []
    if (regimes && !regimes.includes(regime)) return []
    if (eras && !eras.includes(start.eraId)) return []
    const initial = { ...statsByGroup[group ?? 'learning'], means }
    return [{ id, name, group, place: region, home, rank, tag, weight, initial, tier: wealthTier(means),
      father: father?.known === false ? '不详' : father?.job ?? '不详',
      mother: mother?.known === false ? '不详' : mother?.job ?? '不详',
      story: ['靠早年学来的本事安顿下来', '另找地方重新开始'], originDetails: household }]
  })
}

export function familiesFor(dynasty, periodId, origin = 'any') {
  const start = getPeriod(dynasty, periodId)
  if (!start) return []
  const current = householdRows.flatMap(([id, name, father, mother, first, second]) => {
    if (id[0].toLowerCase() !== dynasty[0] || !available(id, start.year)) return []
    const group = groupsByDynasty[dynasty][Math.floor((Number(id.slice(1)) - 1) / 10)]
    if (origin !== 'any' && origin !== group) return []
    const place = regionFor(id, name, start.home)
    const tag = tags[id]
    const militaryOrigin = tag === 'soldier' || id === 'M45'
    const initial = { ...statsByGroup[group], means: originalMeans[id] ?? statsByGroup[group].means }
    const tier = initial.means >= 65 ? '宽裕' : initial.means >= 40 ? '小康' : '清寒'
    return [{ id, name, father, mother, story: [first, second], group, place, tag, militaryOrigin, initial, tier }]
  })
  return [...current, ...extraFamilies(dynasty, start, origin)]
}

const event = (id, year, title, history, source, story, options = {}) =>
  ({ id, year, title, history, source, story, ...options })

export const historyByDynasty = {
  tang: [
    ...tangHistory,
    event('famine-628', 628, '关内旱饥', '贞观二年关内旱饥，朝廷处置饥民困境，史书亦记畿内见蝗。',
      sources.tj192, reading('5000言 · 贞观之治', 845),
      { replacedByDisasterCalendar: true, regions: ['关中'], local: '雨水迟迟不来，家中口粮得重新分。', away: '旅人从关中带来饥荒的消息，一些人往外寻找生计。' }),
    event('tang-755', 755, '安禄山在范阳起兵', '天宝十四载，安禄山在范阳起兵。朝廷随后在京师招募士卒。',
      sources.tj217, reading('5000言 · 安禄山叛乱', 852),
      { regions: ['关中', '河西'], recruit: true, local: '北方来的客人少了。京师传出募兵的消息，铺户和亲友都在盘算接下来的用度。', away: '北来的货和信迟迟不到，平日熟悉的买家有些没了音信。' }),
    event('tang-756', 756, '长安失守', '756 年潼关与长安相继失守，唐肃宗在灵武即位。',
      sources.tj218, reading('5000言 · 安禄山叛乱', 852),
      { regions: ['关中'], danger: true, beforeBirthFor: 'zhide', local: '街坊纷纷打听亲眷的下落。出门干活的许多人还没回来，城内外的消息一天比一天少。', away: '老乡带来长安失守的消息。此前从关中寄来的信，这年断了。' }),
    event('tang-757', 757, '长安收复', '至德二载，唐军收复长安。',
      sources.tj219, reading('5000言 · 安禄山叛乱', 852),
      { regions: ['关中'], local: '一些从城外回来的邻人开始寻找旧宅，有人回来，更多的音信还要等。', away: '旅人在店里说唐军进了长安，好几个人打算托客商捎信回去。' }),
    event('tang-780', 780, '两税法推行', '建中元年，唐德宗采纳杨炎的两税法，按现居地登记，夏秋两次征收。',
      sources.tj226, null,
      { local: '家里收到登记和征收办法变动的消息。租种、买卖和寄居的账目都要重新理顺。' }),
  ],
  ming: [
    ...mingHistory,
    event('ming-schools', 1369, '府州县设学', '洪武二年，明廷命郡县设学延师。',
      sources.ms69, null,
      { local: '县里传出兴学的消息，亲邻开始盘算哪家能让孩子多读几年书。' }),
    event('ming-register', 1381, '编造赋役黄册', '洪武十四年，诏令府、州、县编造赋役黄册。',
      sources.mhd21, null,
      { local: '村里的长辈开始核对户口和田契。家里把几张旧纸摊开，一个名字一个名字地查。' }),
    event('ming-1421', 1421, '永乐迁都', '永乐十九年（1421 年），明廷以北京为京师。',
      sources.ms7, reading('5000言 · 明成祖朱棣迁都北京', 904),
      { regions: ['北方', '江南'], local: '工匠有人去北边谋生，南来的船也愈发忙碌。家里得重新安排谁留下、谁跟亲友跑远路。', away: '北方来的客商说迁都了，亲友托他捎了封平安信。' }),
    event('ming-1449', 1449, '土木之变', '正统十四年，明英宗在土木堡被俘，京师随后面临危机。',
      sources.ms10, reading('5000言 · 土木之变', 906),
      { regions: ['北方'], danger: true, local: '京郊传来出征官军落败的消息。军眷到处打听亲人，往年的粮车也没按期回来。', away: '来往两京的商旅晚了许多日，听说北边的亲友正在等消息。' }),
    event('ming-1555', 1555, '倭患波及苏州属县', '嘉靖三十四年，倭患波及苏州属县。',
      sources.ms18, reading('5000言 · 戚继光抗倭', 913),
      { regions: ['江南'], danger: true, local: '平时进城的几户人家搬来暂住。船货要改期，原本谈好的生意得重算。', away: '沿路有人寻亲，有些江南下来的货在半路停了。' }),
    event('ming-1567', 1567, '福建月港开放海贸', '隆庆元年，福建获准开放指定海外贸易渠道。',
      sources.dxyk7, null,
      { regions: ['东南'], local: '沿海的熟客说月港渐忙，托家里准备干粮和布货，问要不要一同合本。', away: '客商带来福建口岸的消息，顺便问众人有没有可以寄卖的布货。' }),
    event('ming-1644', 1644, '北京失守', '崇祯十七年，李自成攻入北京。',
      sources.ms24, reading('5000言 · 崇祯帝煤山自缢', 921),
      { regions: ['北方'], danger: true, local: '熟悉的门面纷纷关了，几家邻居准备离城投亲。雇主、旧账和家里人口的消息都悬着。', away: '城里渐有北方来的亲眷，一封外地来信问店里还有没有落脚的地方。' }),
    event('ming-1645', 1645, '南京失守', '弘光元年，清军进入南京，弘光政权覆亡。',
      sources.qsg4, null,
      { regions: ['江南'], danger: true, beforeBirthFor: 'longwu', local: '刚从北边迁来的人又听说南京失守。城里旧差可能做不成了，亲友相约清点借粮和存货。', away: '熟人从南边来，说原先留在南京的钱粮和货物，得多托几个人去问。' }),
  ],
}

export function historySoFar(dynasty, state) {
  const useDisasterCalendar = state.rules?.environment?.useHistoricalCalendar
  const recordedDay = event => event.from ?? historicalWarDates[event.id]?.from ?? calendarDay(event.year)
  const entries = historyByDynasty[dynasty]
    .filter(event => !event.replacedByDisasterCalendar || !useDisasterCalendar)
  return [...entries, ...(useDisasterCalendar ? historicalDisasters[dynasty] ?? [] : [])]
    .filter(event => event.year <= state.year && recordedDay(event) <= state.absoluteDay)
    .sort((a, b) => a.year - b.year || recordedDay(a) - recordedDay(b))
}
