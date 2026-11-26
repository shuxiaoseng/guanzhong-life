import { calendarDay } from '../life-date.js'
import { sources } from './sources.js'

const day = (year, month = 1, date = 1) => calendarDay(year, month, date)
const theatre = (regions, from, through) => ({ regions, from, through })

// through 包含当天。粗粒度的地区阶段是推演范围，史料出处放在各战争条目。
export const warPeriods = [
  {
    id: 'an-shi', dynasty: 'tang', title: '安史之乱', time: '755 年 12 月—763 年 2 月',
    from: day(755, 12, 16), through: day(763, 2, 17),
    theatres: [
      theatre(['北方', '洛阳']),
      theatre(['关中'], day(756, 7), day(757, 10, 31)),
      theatre(['河西'], day(756), day(757, 10, 31)),
    ],
    sources: [
      sources.tj217,
      sources.tj222,
    ],
  },
  {
    id: 'tibetan-changan', dynasty: 'tang', title: '吐蕃攻入长安', time: '763 年秋冬 · 地区阶段按月推演',
    from: day(763, 10), through: day(763, 12, 31),
    theatres: [theatre(['关中', '河西'])],
    sources: [sources.tj223],
  },
  {
    id: 'jingyuan', dynasty: 'tang', title: '泾原兵变与长安战事', time: '783 年冬—784 年夏 · 地区阶段按月推演',
    from: day(783, 11), through: day(784, 7, 31),
    theatres: [theatre(['关中'])],
    sources: [
      sources.tj228,
      sources.tj231,
    ],
  },
  {
    id: 'huang-chao', dynasty: 'tang', title: '王仙芝、黄巢起事', time: '875—884 年',
    from: day(875), through: day(884, 12, 31),
    theatres: [
      theatre(['北方']),
      theatre(['洛阳'], day(876)),
      theatre(['江南'], day(878), day(880, 12, 31)),
      theatre(['东南', '岭南'], day(878), day(879, 12, 31)),
      theatre(['关中'], day(881), day(883, 12, 31)),
    ],
    sources: [
      sources.tj252,
      sources.jts200x,
    ],
  },
  {
    id: 'jingnan', dynasty: 'ming', title: '靖难之役', time: '1399—1402 年',
    from: day(1399, 7), through: day(1402, 7, 31),
    theatres: [theatre(['北方']), theatre(['江南'], day(1402))],
    sources: [{ title: '故宫博物院 · 靖难之役', url: 'https://www.dpm.org.cn/lemmas/243017.html' }],
  },
  {
    id: 'tumu', dynasty: 'ming', title: '土木之变与京师保卫战', time: '1449 年秋',
    from: day(1449, 8), through: day(1449, 11, 30),
    theatres: [theatre(['北方'])],
    sources: [
      { title: '故宫博物院 · 土木之变', url: 'https://www.dpm.org.cn/lemmas/243962.html' },
      sources.ms11,
    ],
  },
  {
    id: 'coastal-raids', dynasty: 'ming', title: '嘉靖沿海倭患', time: '游戏收录 1555—1565 年',
    from: day(1555), through: day(1565, 12, 31),
    theatres: [theatre(['江南'], day(1555), day(1562, 12, 31)), theatre(['东南'])],
    sources: [
      { title: '故宫博物院 · 戚继光', url: 'https://www.dpm.org.cn/court/figure/104028.html' },
      sources.ms211,
    ],
  },
  {
    id: 'ming-qing', dynasty: 'ming', title: '明清易代战事', time: '1644—1662 年 · 南明主要战事',
    from: day(1644, 4), through: day(1662, 12, 31),
    theatres: [
      theatre(['北方'], day(1644, 4), day(1645, 12, 31)),
      theatre(['江南'], day(1645), day(1646, 12, 31)),
      theatre(['东南', '岭南'], day(1645)),
      theatre(['内陆', '西南'], day(1646)),
    ],
    sources: [
      sources.ms24,
      { title: '中国国家博物馆 · 俘获永历帝宣捷诏谕', url: 'https://www.chnmuseum.cn/zp/zpml/gjwxbt/202008/t20200824_247135.shtml' },
    ],
  },
]

export const historicalWarDates = {
  'tang-755': { from: day(755, 12, 16) },
  'tang-756': { from: day(756, 7, 20) },
  'tang-757': { from: day(757, 10, 31) },
  'ming-1449': { from: day(1449, 9), through: day(1449, 11, 30) },
  'ming-1644': { from: day(1644, 4, 25) },
  'ming-1645': { from: day(1645, 6) },
}

export function warAt(dynasty, date, place) {
  const when = date.absoluteDay
  let reported = null
  for (const war of warPeriods) {
    if (war.dynasty !== dynasty || when < war.from || when > war.through) continue
    const local = war.theatres.find(region => region.regions.includes(place)
      && when >= (region.from ?? war.from) && when <= (region.through ?? war.through))
    if (local) return { ...war, local: { from: local.from ?? war.from, through: local.through ?? war.through } }
    reported ??= war
  }
  return reported
}

export function warsSoFar(dynasty, date) {
  return warPeriods.filter(war => war.dynasty === dynasty && war.from <= date.absoluteDay)
}
