const millisecondsPerDay = 86_400_000
export const calendarDay = (year, month = 1, day = 1) => Date.UTC(year, month - 1, day) / millisecondsPerDay
const yearStart = year => calendarDay(year)

export const daysInYear = year => yearStart(year + 1) - yearStart(year)

export function withBirthday(period, day) {
  if (!period || !Number.isInteger(day) || day <= 0 || day >= daysInYear(period.year)) return period
  const { month, dayOfMonth } = lifeDate(period, day)
  return { ...period, birthday: { month, dayOfMonth } }
}

function anniversary(year, birthday, yearLength = daysInYear(year)) {
  const { month, dayOfMonth } = birthday
  const day = month === 2 && dayOfMonth === 29 && yearLength === 365 ? 28 : dayOfMonth
  return calendarDay(year, month, day)
}

export function firstDayOfAge(period, age) {
  const year = period.year + age
  const start = period.birthday ? anniversary(year, period.birthday) : yearStart(year)
  return start - yearStart(period.year)
}

export function lifeDate(period, day) {
  const absoluteDay = yearStart(period.year) + day
  const date = new Date(absoluteDay * millisecondsPerDay)
  const year = date.getUTCFullYear()
  const yearLength = daysInYear(year)
  const beforeBirthday = period.birthday && absoluteDay < anniversary(year, period.birthday, yearLength)
  return {
    day, absoluteDay, year, age: year - period.year - (beforeBirthday ? 1 : 0),
    month: date.getUTCMonth() + 1, dayOfMonth: date.getUTCDate(), withinYear: absoluteDay - yearStart(year), yearLength,
  }
}

export const civilDateLabel = ({ year, month, dayOfMonth }) => month ? `${year} 年 ${month} 月 ${dayOfMonth} 日` : `${year} 年`
export const playbackSpeeds = [1, 5, 10]
export const dayInterval = speed => 1000 / speed
export const skipLabel = days => days === 1 ? '次日有抉择，已暂停' : `已快进 ${days} 天，到达下一处抉择`
