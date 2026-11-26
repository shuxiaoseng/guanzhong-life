import { calendarDay } from '../../life-date.js'


const rolesByTheme = {
  study: ['读书人', '书坊伙计', '代书', '塾师', '举人', '贡举及第者', '明经及第者'],
  medicine: ['医者'],
  waterworks: ['农人', '匠人', '读书人'],
  craft: ['匠人', '店主', '行商', '船工'],
  trade: ['店主', '行商', '船工'],
  travel: ['行商', '船工', '樵夫'],
}

// Months specify a gameplay window within the historical year.
export function historicalRecord({ page, months = [1, 12], source, ...record }) {
  const reading = { title: '《中华上下五千年》·' + record.title, url: `https://zhonghua.5000yan.com/${page}.html` }
  const roles = rolesByTheme[record.theme]
  return {
    ...record,
    ...(record.when && roles ? { when: { anyOf: [record.when, { roles }] } } : {}),
    from: calendarDay(record.year, months[0]),
    through: calendarDay(record.year, months[1] + 1) - 1,
    source: source ?? reading,
    ...(source ? { story: reading } : {}),
    away: record.away ?? '过路人带来这件事的消息，家里从中打听与自家营生有关的变化。',
  }
}
