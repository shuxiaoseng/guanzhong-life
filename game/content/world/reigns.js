// 唐代年号纪年：618（武德元年）至 907（天祐四年）。
// 一年多次改元时取当年末个主用年号（如 684 取光宅、689 取载初、712 取先天）。
// 天宝三载至至德二载（744—757）依唐制以“载”纪年，其余年份用“年”。
const REIGN_PERIODS = [
  { start: 618, title: '武德' },
  { start: 627, title: '贞观' },
  { start: 650, title: '永徽' },
  { start: 656, title: '显庆' },
  { start: 661, title: '龙朔' },
  { start: 664, title: '麟德' },
  { start: 666, title: '乾封' },
  { start: 668, title: '总章' },
  { start: 670, title: '咸亨' },
  { start: 674, title: '上元' },
  { start: 676, title: '仪凤' },
  { start: 679, title: '调露' },
  { start: 680, title: '永隆' },
  { start: 681, title: '开耀' },
  { start: 682, title: '永淳' },
  { start: 683, title: '弘道' },
  { start: 684, title: '光宅' },
  { start: 685, title: '垂拱' },
  { start: 689, title: '载初' },
  { start: 690, title: '天授' },
  { start: 692, title: '长寿' },
  { start: 694, title: '延载' },
  { start: 695, title: '天册万岁' },
  { start: 696, title: '万岁通天' },
  { start: 697, title: '神功' },
  { start: 698, title: '圣历' },
  { start: 700, title: '久视' },
  { start: 701, title: '长安' },
  { start: 705, title: '神龙' },
  { start: 707, title: '景龙' },
  { start: 710, title: '景云' },
  { start: 712, title: '先天' },
  { start: 713, title: '开元' },
  { start: 742, title: '天宝' },
  { start: 756, title: '至德' },
  { start: 758, title: '乾元' },
  { start: 760, title: '上元' },
  { start: 762, title: '宝应' },
  { start: 763, title: '广德' },
  { start: 765, title: '永泰' },
  { start: 766, title: '大历' },
  { start: 780, title: '建中' },
  { start: 784, title: '兴元' },
  { start: 785, title: '贞元' },
  { start: 805, title: '永贞' },
  { start: 806, title: '元和' },
  { start: 821, title: '长庆' },
  { start: 825, title: '宝历' },
  { start: 827, title: '大和' },
  { start: 836, title: '开成' },
  { start: 841, title: '会昌' },
  { start: 847, title: '大中' },
  { start: 860, title: '咸通' },
  { start: 874, title: '乾符' },
  { start: 880, title: '广明' },
  { start: 881, title: '中和' },
  { start: 885, title: '光启' },
  { start: 888, title: '文德' },
  { start: 889, title: '龙纪' },
  { start: 890, title: '大顺' },
  { start: 892, title: '景福' },
  { start: 894, title: '乾宁' },
  { start: 898, title: '光化' },
  { start: 901, title: '天复' },
  { start: 904, title: '天祐' },
]

export const TANG_START_YEAR = 618
export const TANG_END_YEAR = 907

const ERA_PERIODS = [
  {
    id: 'early-tang', label: '初唐', from: 618, to: 711,
    summary: '武德开国，历贞观之治、高宗与武周改制，直到景云年间。',
  },
  {
    id: 'high-tang', label: '盛唐', from: 712, to: 754,
    summary: '先天至天宝，开元盛世由极盛转入天宝末年的边镇隐忧。',
  },
  {
    id: 'mid-tang', label: '中唐安史与两税', from: 755, to: 804,
    summary: '安史兵燹、吐蕃入京、泾原兵变与两税法相继，藩镇与财政重塑天下。',
  },
  {
    id: 'yuanhe-huichang', label: '元和至会昌', from: 805, to: 846,
    summary: '元和削藩、长庆以后党争与河朔再叛，至会昌禁佛、大中暂安。',
  },
  {
    id: 'late-tang', label: '晚唐', from: 847, to: 907,
    summary: '大中余晖之后，咸通重敛、黄巢入长安，终至天祐四年唐亡。',
  },
]

const CN_DIGITS = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九']

function chineseNumber(value) {
  const number = Math.max(0, Math.floor(Number(value) || 0))
  if (number < 10) return CN_DIGITS[number]
  if (number === 10) return '十'
  if (number < 20) return '十' + CN_DIGITS[number - 10]
  if (number < 100) {
    const tens = Math.floor(number / 10)
    const ones = number % 10
    return CN_DIGITS[tens] + '十' + (ones ? CN_DIGITS[ones] : '')
  }
  return String(number)
}

function periodForYear(year) {
  if (!Number.isInteger(year) || year < TANG_START_YEAR || year > TANG_END_YEAR) return null
  let period = REIGN_PERIODS[0]
  for (const item of REIGN_PERIODS) {
    if (item.start > year) break
    period = item
  }
  return period
}

// 744（天宝三载）至 757（至德二载）用“载”，其余用“年”。
function usesZai(year) {
  return year >= 744 && year <= 757
}

export function reignTitleForYear(year) {
  const period = periodForYear(year)
  if (!period) return '公元 ' + year + ' 年'
  const ordinal = year - period.start + 1
  const unit = usesZai(year) ? '载' : '年'
  if (ordinal === 1) return period.title + (unit === '载' ? '元载' : '元年')
  return period.title + chineseNumber(ordinal) + unit
}

export function formatTangYear(year) {
  const period = periodForYear(year)
  if (!period) return '公元 ' + year + ' 年'
  return reignTitleForYear(year) + '（' + year + '）'
}

export function eraPeriodForYear(year) {
  if (!Number.isInteger(year) || year < TANG_START_YEAR) {
    return { id: 'pre-tang', label: '唐前', summary: '大唐尚未开国。' }
  }
  if (year > TANG_END_YEAR) {
    return { id: 'post-tang', label: '唐后', summary: '大唐已经亡故。' }
  }
  const period = ERA_PERIODS.find(item => year >= item.from && year <= item.to) ?? ERA_PERIODS.at(-1)
  return { id: period.id, label: period.label, summary: period.summary }
}
