import { eraStarts, lunarNewYears, lunarFirstYear } from './data/era-dates.js'
import { eraName } from './data/eras.js'

// 公元日为 1970-01-01 起算的绝对日；与 life-date.js 的 calendarDay 同一坐标系。
export function lunarYearAt(day) {
  let low = 0
  let high = lunarNewYears.length - 1
  let index = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (lunarNewYears[middle] <= day) {
      index = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  return lunarFirstYear + index
}

export function eraBoundary(dynasty, day) {
  const list = eraStarts[dynasty]
  if (!list?.length || !Number.isFinite(day)) return null
  if (day < list[0].startDay) return 'before'
  if (day > list[list.length - 1].endDay) return 'after'
  return null
}

// 按改元月份与农历年定位年号；改元月内的具体日期仍以史籍所载改元日为准。
export function eraAt(dynasty, day) {
  const list = eraStarts[dynasty]
  if (!list?.length || !Number.isFinite(day)) return null
  let low = 0
  let high = list.length - 1
  let index = -1
  while (low <= high) {
    const middle = (low + high) >> 1
    if (list[middle].startDay <= day) {
      index = middle
      low = middle + 1
    } else {
      high = middle - 1
    }
  }
  if (index < 0) return null
  const era = list[index]
  if (day > era.endDay) return null
  const lunarYear = lunarYearAt(day)
  const ordinal = lunarYear - era.startYear + 1
  return { ...era, ordinal, name: eraName(era.id, era.label, ordinal, lunarYear) }
}
