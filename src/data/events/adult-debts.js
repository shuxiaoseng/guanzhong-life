import { choice, scene } from './choices.js'
import { unpaidYouthBill } from './origin-decisions.js'
import { presentForLocalWork } from './origin-work.js'

export function oldRentDue(completed) {
  return completed.get('adult-housing-pressure')?.option === 'defer-rent'
    && !['clear-rent', 'send-old-rent'].includes(completed.get('family-path')?.option)
    && !completed.has('adult-old-rent-paid')
}

export function outstandingDebts(status) {
  const { completed } = status
  if (!completed) return []
  const debts = []
  const youth = unpaidYouthBill(status)
  if (youth) {
    const source = completed.get('origin-livelihood') ?? completed.get('origin-youth-obligation')
    debts.push({ id: 'youth', label: '少年旧账', source, amount: youth, settled: 'adult-youth-bill-paid' })
  }
  const housing = completed.get('adult-housing-pressure')
  if (oldRentDue(completed)) {
    debts.push({ id: 'rent', label: '旧租', source: housing, amount: 8, settled: 'adult-old-rent-paid' })
  }
  if (housing?.option === 'commit-stock' && !['clear-stock', 'send-stock-money'].includes(completed.get('family-path')?.option)
    && !completed.has('adult-stock-paid')) {
    debts.push({ id: 'stock', label: '赊下的货款', source: housing, amount: 11, settled: 'adult-stock-paid' })
  }
  const ledger = completed.get('adult-ledger-shortage')
  const firstCollection = completed.get('adult-ledger-debt')
  if (ledger?.option === 'cover' && !completed.has('adult-ledger-tail-settled')) {
    debts.push({ id: 'ledger', label: firstCollection?.option === 'collect' ? '账房垫款的尾款' : '账房垫款',
      source: ledger, amount: firstCollection?.option === 'collect' ? 4 : 8, receivable: true,
      availableFrom: (firstCollection ?? ledger).day + 90, settled: 'adult-ledger-tail-settled' })
  }
  const credit = completed.get('shop-credit')
  const creditDue = completed.get('shop-credit-due')
  if (status.rules?.ordinaryOpportunities && credit?.option === 'lend' && !completed.has('shop-credit-settled')) {
    debts.push({ id: 'shop-credit', label: creditDue?.option === 'collect' ? '铺里赊货的尾款' : '铺里赊出的货款',
      source: credit, amount: creditDue?.option === 'collect' ? 7 : 14, receivable: true,
      availableFrom: creditDue ? creditDue.day + 365 : credit.day + 365, settled: 'shop-credit-settled' })
  }
  return debts
}

const eventId = id => `adult-old-debt-${id}`

export function adultDebtAt(date, status) {
  if (date.age < 35 || !status.rules.adultDebtSettlement || !presentForLocalWork(status, status.place)) return null
  const dateOfLastDiscussion = status.completed.get('adult-old-debt-discussed')?.day
  if (dateOfLastDiscussion != null && date.day - dateOfLastDiscussion < 30) return null

  const debt = outstandingDebts(status).find(item => {
    const last = status.completed.get(eventId(item.id))
    return (!last || (last.age < date.age && date.day - last.day >= 180))
      && date.day >= (item.availableFrom ?? item.source.day)
  })
  if (!debt) return null

  const { id, label, amount, source, settled, receivable } = debt
  const local = presentForLocalWork(status, source.place)
  const discussion = 'adult-old-debt-discussed'
  const options = []
  if (receivable) {
    options.push(choice(local ? 'collect' : 'send-collection',
      local ? '带着字据，当面收回余款' : '托认路的行人代为收账',
      local ? '当年经手的人照字据把剩下的钱还来。你划掉账上未结的那一笔。'
        : '捎信人带回余款和对过数的字据。账里垫出去的钱至此收齐。',
      { means: amount }, { completes: [settled, discussion] }))
  } else if (status.stats.means >= amount) {
    options.push(choice(local ? 'pay' : 'send-payment',
      local ? '带上钱，当面清账' : '托认路的行人把钱捎回去',
      local ? '对方照旧字据点清了钱。你们在原来的账上记下结清。'
        : '捎信人带回对方签押的收据。原处那笔欠款已经划清。',
      { means: -amount }, { completes: [settled, discussion] }))
  }
  options.push(choice('postpone', '眼下先搁一搁，过些日子再问',
    '你把旧字据收好。这回没有动账，原来剩多少，账上仍是多少。', {}, { completes: [discussion] }))

  const dilemma = local
    ? `翻看旧字据时，你又看见留在${source.place}的${label}。`
    : `有行人正往${source.place}去。你想起那边还有一笔${label}没有了结。`
  const shortfall = !receivable && status.stats.means < amount ? '眼下手头还凑不齐这笔钱。' : ''
  return scene(eventId(id), `${label}还没了结`, dilemma + shortfall, options, { scheduleDay: date.absoluteDay })
}
