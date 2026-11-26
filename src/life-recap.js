import { outstandingDebts } from './data/events/adult-debts.js'

export function lifeRecap(state) {
  const entries = (state.journal ?? []).filter(entry => !entry.option.death).reverse()
  const idOf = entry => entry.event.id.split('@')[0]
  const moments = []
  const included = new Set()
  const add = (label, match) => {
    if (moments.length >= 3) return
    const entry = entries.find(item => !included.has(item) && match(item))
    if (!entry) return
    included.add(entry)
    const detail = [entry.option.outcome, ...(entry.dispositionChanges ?? [])].filter(Boolean).join(' ')
    moments.push({ label, title: entry.event.title, age: entry.event.age, detail })
  }

  const debts = outstandingDebts(state)
  const cases = Object.values(state.disposition?.matters ?? {})
    .filter(matter => ['unreported', 'known', 'loan'].includes(matter.state))
  if (cases.length) moments.push({ label: '仍牵涉的人', detail: cases.map(matter => `${matter.victim}的${matter.item}尚未结清`).join('，') + '。' })
  add('家变之后', entry => idOf(entry).startsWith('family-levy-'))
  if (debts.length) {
    const debtsAtEnd = debts.map(debt => `${debt.source.place}的${debt.label}${debt.receivable ? '还没收回' : '尚未还清'}`)
    if (moments.length < 3) moments.push({ label: '未了的账', detail: `${debtsAtEnd.join('，')}。` })
  }
  add('了结的旧事', entry => {
    const id = idOf(entry)
    const option = entry.option.id
    return (id.startsWith('adult-old-debt-') && option !== 'postpone')
      || (id === 'family-path' && ['clear-youth-bill', 'clear-rent', 'send-old-rent', 'clear-stock', 'send-stock-money'].includes(option))
      || (id === 'origin-youth-amends' && option === 'repay')
      || (id === 'origin-youth-obligation' && option === 'repay')
  })
  add('迁居', ({ event, option }) => option.place && option.place !== event.place)
  add('出身往事', ({ event }) => Boolean(event.originMemory))
  add('传下的手艺', entry => idOf(entry) === 'legacy' && entry.option.id === 'teach')
  add('家中牵挂', entry => ['child-path', 'elders', 'origin-youth-kin-news'].includes(idOf(entry))
    || entry.option.lostRelative || entry.option.loseParent || entry.option.child === true || entry.option.partner === true)
  add('一份营生', ({ option }) => Boolean(option.role))
  add('学过的手艺', ({ option }) => Boolean(option.originLesson))
  add('待人处事', entry => Boolean(entry.option.conduct?.matter))
  add('性情的变化', entry => entry.dispositionChanges?.length)
  if (!moments.length) add('手记里的一页', ({ event }) => !event.dailyChoice)
  // 先放没有年龄的总结，再按年龄从早到晚排；高光按人生顺序读起来才像回顾。
  const undated = moments.filter(moment => !Number.isInteger(moment.age))
  const dated = moments.filter(moment => Number.isInteger(moment.age)).sort((first, second) => first.age - second.age)
  return [...undated, ...dated]
}
