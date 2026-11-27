import { choice, scene } from './choices.js'
import { presentForLocalWork } from './origin-work.js'
import { rollsEvent } from '../../event-chances.js'
import { conductMatterId } from '../../disposition.js'

const fair = { promise: 1, profit: -1, kin: -1 }
const taking = { promise: -1, profit: 1 }
const trades = ['农人', '雇工', '乡里雇工', '匠人', '店主', '行商', '账房', '船工', '代书']
const wageCrews = [
  [18, '工头陈叔', '帮工赵成'], [25, '管账的蒋娘子', '帮工许良'], [33, '工头蒋平', '帮工胡七'],
  [41, '掌柜沈敬', '帮工周五'], [49, '工头秦伯', '帮工钱福'], [57, '管账的陶娘子', '帮工何川'],
]

function reliefScene(status) {
  const id = 'relief-load'
  const contact = '管赈粮的周伯'
  const victim = '沈家'
  const matter = { id, contact, victim, item: '受托送出的赈粮', amount: 8 }
  const deliver = choice('deliver', '按数送到沈家', '沈家收全了这一份。周伯对过交接，记下谁肯照约送来。你家今晚的口粮还得另想办法。', { ties: 3 },
    { conduct: { evidence: fair, matter: { ...matter, state: 'trusted' } } })
  const options = [deliver]
  options.push(status.stats.ties >= 35 || status.disposition.active.promise
    ? choice('ask', '说明家中缺粮，问周伯能不能另借一份', '周伯从自己的份里分出一些，另记了归期。沈家照数领到了原来那份。', { means: 6 },
      { conduct: { matter: { ...matter, victim: contact, item: '另借的口粮', amount: 6, state: 'loan' } } })
    : choice('ask', '说明家中缺粮，问周伯能不能另借一份', '周伯说自己也只够吃，手头分不出来。送粮的约还在，你仍得拿主意。', {},
      { completes: ['relief-loan-refused'] }))
  options.push(choice('keep', '留一部分给自家，把剩下的送过去', '自家今晚有了吃的。沈家领到的比答应的少，周伯只看见了你记下的交接。', { means: 8 },
    { detail: '自家眼下有粮，等粮的沈家会少领。', conduct: { evidence: { ...taking, kin: 1 }, matter: { ...matter, state: 'unreported' } } }))
  return options
}

function wagesScene(status, index) {
  const [, contact, victim] = wageCrews[index]
  const id = `wage-share-${index}`
  const matter = { id, contact, victim, item: '代发的工钱', amount: 7 }
  const options = [
    choice('settle', '照约把工钱交到本人手里', `${victim}拿到了原来说好的工钱，${contact}记下这一回的交接。你手头的周转仍得另想办法。`, { ties: 3 },
      { conduct: { evidence: fair, matter: { ...matter, state: 'trusted' } } }),
    choice('hold', '留下这笔钱，先保住自己接下的买卖', `你手里的买卖先能周转几天。${victim}等到收工还没拿到说好的工钱，只能空手回家。`, { means: 7 },
      { detail: '家计暂时宽裕，帮工会少拿工钱。', conduct: { evidence: taking, matter: { ...matter, state: 'unreported' } } }),
  ]
  if (status.parents.length || status.partner || status.child) options.push(choice('favor', '先顾自家欠下的用度，答应过几日再发',
    `亲人手头的难处暂时过去了。${victim}只好另借几天饭钱。你仍欠下这一份工钱。`, { means: 4, ties: 2 },
    { detail: '先顾家中的用度，原本应领钱的人得继续等。', conduct: { evidence: { promise: -1, kin: 1 }, matter: { ...matter, state: 'unreported' } } }))
  if (status.disposition.active.profit) options.push(choice('short-pay', '只交一部分，当场留下差额', `${victim}急着拿钱回家，先收下这一部分。剩下的仍归你保管，对方说往后会再来问。`, { means: 5 },
    { detail: '两人当面知道少了多少，未交付的工钱仍得解释。', conduct: { evidence: taking, matter: { ...matter, amount: 5, state: 'known' } } }))
  if (status.disposition.active.kin && (status.parents.length || status.partner || status.child)) {
    options.push(choice('split-work', '工钱照发，回家与亲人分一分开销', `${victim}领到了全数，你回家同亲人商量，先分担这两日的家用。`, { ties: 4 },
      { conduct: { evidence: fair, matter: { ...matter, state: 'trusted' } } }))
  }
  if (status.disposition.active.promise && Object.values(status.disposition.matters)
    .some(item => item.state === 'trusted' && item.place === status.place)) {
    options.unshift(choice('guarantee', '按数交付，再请工头准你先做活后结账',
    `${victim}拿到应得的工钱。${contact}向本地用过你的人问明了情况，肯先给你一趟可结钱的活。`, { means: 4, ties: 2 },
    { conduct: { evidence: fair, matter: { ...matter, state: 'trusted' } } }))
  }
  return scene(id, '这笔工钱由你交出去', `${contact}把${victim}的那一份交给你。你家也有一笔急用，柜上只剩够结这一家的现钱。`, options)
}

function repairChoice(id, matter, status, dueLoan = false) {
  const local = presentForLocalWork(status, matter.place)
  const title = local ? '当面补足那一份' : '托行人把应补的送回去'
  return choice('repair', title, `${matter.victim}收到了补足的那一份。旧约可以结了，往后的交情还要一点点重来。`,
    { means: -matter.amount }, { conduct: { matter: { id, state: 'repaired' }, ...(dueLoan ? { incident: id, evidence: fair } : {}) } })
}

export function deferredConductDebts(status) {
  return Object.entries(status.disposition?.matters ?? {}).flatMap(([id, matter]) => {
    if (matter.state !== 'known' || status.completed.get(conductMatterId(id))?.option !== 'defer') return []
    const canPay = !status.military && !status.episodes?.length && status.stats.means >= matter.amount
    return [{ ...matter, id, canPay, local: presentForLocalWork(status, matter.place) }]
  })
}

export function conductRepayment(status, id) {
  const debt = deferredConductDebts(status).find(item => item.id === id && item.canPay)
  return debt ? scene(`conduct-repay-${id}`, `补足${debt.item}`, '', [repairChoice(id, debt, status)]) : null
}

function matterAt(date, status) {
  for (const [id, matter] of Object.entries(status.disposition.matters)) {
    const original = (id === 'relief-load' && status.completed.get('relief-load-answer')) || status.completed.get(id)
    if (!original) continue
    const atHome = presentForLocalWork(status, matter.place)
    const { contact, item, victim, amount } = matter
    const followup = conductMatterId(id)
    const last = status.completed.get(followup)
    const elapsed = date.day - (last ?? original).day
    if (matter.state === 'trusted' && !last && atHome && elapsed >= 120) {
      return scene(followup, '旧相识又来托一趟活', `${contact}还记得上次及时交接的事，愿意再问你能不能搭手。`, [
        choice('accept', '接下差事，照老规矩结算', '新差事办妥后，工钱也当面结清。', { means: 5 }),
        choice('decline', '谢过他，先忙自己的事', '他另找了人，下回遇见仍会来招呼你。'),
      ])
    }
    const firstInquiry = matter.state === 'unreported' && !last && elapsed >= 30
    const dueLoan = matter.state === 'loan' && (!last ? elapsed >= 90 : date.day - last.day >= 180)
    const retry = matter.state === 'known' && elapsed >= 90
      && (!last || (last.age !== date.age && matter.deferredWithoutFunds && status.stats.means >= amount))
    if (!firstInquiry && !dueLoan && !retry) continue
    const options = []
    if (status.stats.means >= amount) options.push(repairChoice(id, matter, status, dueLoan))
    options.push(choice('defer', '眼下先缓一缓', `${contact}记下这件事仍未结清，另外找人办下一趟差事。`, {},
      { conduct: { matter: { id, state: 'known' } } }))
    const reason = firstInquiry ? `${contact}对过凭据，又听${victim}说了实际收到的数，这才知道少的是哪一份。`
      : `${item}还没有结清。`
    return scene(followup, `${item}还有下文`, (atHome ? '' : `有行人从${matter.place}捎来话。`) + reason, options)
  }
  return null
}

function familyCaseAt(dynasty, family, date, status, seed) {
  const { completed, disposition, origin } = status
  const loss = completed.get('family-levy-loss')
  const after = (fact, days) => fact && date.day - fact.day >= days
  if (!loss) {
    const father = origin?.people.father
    if (dynasty !== 'ming' || !['rural', 'service'].includes(family.group) || family.place !== '关中'
      || status.place !== family.place || date.age < 16 || date.year < 1628 || date.year > 1644
      || !status.parents.includes('父亲') || (father && (!father.known || father.away))
      || !status.environments?.some(item => item.kind === 'famine')
      || !rollsEvent(seed, date.age, 'family-levy-loss', family.id === 'M76' ? status.rules.personality.yanRoadCasePercent : status.rules.personality.familyCasePercent)) return null
    const lossFacts = { loseParent: '父亲', completes: ['bereavement-父亲'] }
    const options = [
      choice('evidence', '请亲眼见过的驿夫把经过讲清', '许驿夫说，父亲被催征的人拘走，病重送回后便去世了。他愿意就自己见过的事作证。你耽误了这几日的活。', { means: -3 }, { ...lossFacts, role: status.role ?? '雇工' }),
      choice('stay', '先料理家事，仍在乡里做活', '父亲下葬了。旧征怎么来的，家里只听到催征的人留下的说法。你得先顾一家开销。', { health: -3 }, { ...lossFacts, role: status.role ?? '雇工' }),
      choice('leave', '收拾东西，去内陆找一处落脚', '你带着家人离开关中，暂时靠短工过日子。父亲被带走的原委还有人没有说清。', { means: -3 },
        { ...lossFacts, role: '雇工', place: '内陆', adultHousing: { kind: 'temporary' }, conduct: { standing: { displaced: true } } }),
    ]
    return scene('family-levy-loss', '催征的人送回了父亲', '父亲被带走时还能说话，回家后却没熬过那一夜。家里办完丧事，往后是留下问明经过，还是先找生计？', options)
  }
  if (loss.option === 'evidence' && after(loss, 15) && presentForLocalWork(status, loss.place) && !completed.has('family-levy-appeal')) {
    return scene('family-levy-appeal', '许驿夫带来了口信', '他肯把亲眼看见的事说给能递文书的人。文书递进去，能否查明还要等待。', [
      choice('submit', '请他陪你把经过递上去', '文书收进了县里。许驿夫的证言入了册，追征经手人的说法仍待核对。', { means: -2, ties: 3 }),
      choice('pause', '收好他的证言，先顾家计', '你留下了证言，先把家里的活做起来。'),
    ])
  }
  const appeal = completed.get('family-levy-appeal')
  if (appeal?.option === 'submit' && after(appeal, 60)
    && presentForLocalWork(status, appeal.place) && !completed.has('family-levy-appeal-result')) {
    return scene('family-levy-appeal-result', '县里核回了父亲的旧征', '许驿夫的证言与收来的账对得上。案上认下了父亲被拘和送回的经过，旧征里也划去一项重记的数目。', [
      choice('read', '收下写明经过的文书', '你把纸带回家，给家里人说清父亲这些日子究竟遇到了什么。', { ties: 2 }),
    ])
  }
  if (loss.option === 'leave' && after(loss, 12) && !completed.has('family-levy-question')) {
    return scene('family-levy-question', '新地方有人来查问', '清查的人听错了消息，把同路的几个外乡人一起列进待问的名册。', [
      choice('witness', '请新雇主证明这几日你在做工', '雇主认得你，也说得出交活的日子。经手人把你的名字从待问名册划去。', { ties: 2 },
        { conduct: { standing: { authority: 'cleared' } } }),
      choice('wait', '先回去做工，等他们复核', '问话暂且放下，你仍列在待问的名册里。眼下只得继续找活。', {},
        { conduct: { standing: { authority: 'suspected' } } }),
    ])
  }
  const standing = disposition.standing
  const joined = completed.get('family-levy-group')
  if (!joined && loss.option === 'leave' && after(completed.get('family-levy-question'), 12)) {
    return scene('family-levy-group', '有人愿收留同路的外乡人', '一支聚在外地的人愿意匀出吃住。你问清他们也会夺别人的粮，眼下仍可以靠短工过日子。', [
      choice('decline', '谢过他们，仍去找活', '你没接这份收留，仍在外乡接短工。', { means: 3 }),
      choice('shelter', '只借住几夜，做些杂活抵饭钱', '他们让你借宿，你做了几天杂活。你与他们谈定只借住这几夜。', { means: 4 },
        { conduct: { standing: { group: 'sheltered' } } }),
      choice('join', '答应留下，跟着这伙人过日子', '队伍给了你容身处。你如今跟着他们过日子，下一次他们召人时仍要自己拿主意。', { means: 8 },
        { role: '入伙者', conduct: { standing: { group: 'joined' } } }),
    ])
  }
  if (standing.group === 'sheltered' && after(joined, 10)) {
    return scene('family-levy-shelter-end', '约好的借住日子到了', '队伍要换地方，你的杂活也已做完。你仍可回去接短工。', [
      choice('work', '结清这几日的活，回去找工', '你按约离开了借住的地方，之后靠短工过日子。', { means: 2 },
        { conduct: { standing: { group: 'left' } } }),
    ])
  }
  if (standing.group === 'joined' && after(joined, 20) && !completed.has('family-levy-harm')) {
    return scene('family-levy-harm', '队伍催你表明去留', '他们要夺粮，等粮的人家自己也挨饿。你已受过这支队伍的接济，还能拒绝或者离开。', [
      choice('refuse', '拒绝参与，暂且留下', '你没有参与。先前愿分你口粮的人开始同你拉开距离。', { ties: -4 }),
      choice('take-part', '明知对方也缺粮，仍随队参与', '车夫方成没能把粮送到原处，有人在事后认出了你。你家眼下有了口粮，方成手里的损失还没有着落。', { means: 9 },
        { conduct: { evidence: taking, matter: { id: 'family-levy-harm', contact: '车夫方成', victim: '车夫方成', item: '方成损失的粮', amount: 9, state: 'known' },
          standing: { authority: 'pursued' } } }),
      choice('exit', '离开队伍，另寻短工', '你离开了队伍，先在外乡靠短工糊口。', { means: 2 },
        { role: '雇工', conduct: { standing: { group: 'left' } } }),
    ])
  }
  const lastExit = completed.get('family-levy-exit')
  if (standing.group === 'joined' && (lastExit ? lastExit.age !== date.age && after(lastExit, 365)
    : after(completed.get('family-levy-harm'), 60))) {
    return scene('family-levy-exit', '外乡还有一处落脚的门路', '你打听到一份眼下接得住的短工，要么留下，要么离开队伍自谋生计。', [
      choice('work', '退出，在这里重新接短工', '你回到靠短工糊口的日子。先前牵涉的人和事仍按各自的经过处理。', { means: 4 },
        { role: '雇工', conduct: { standing: { group: 'left' } } }),
      choice('return', `退出，回${loss.place}靠旧本事找活`, '你回到原籍，先去问还认得你的人有没有活做。留下的旧事也可能有人问起。', { means: -3 },
        { role: '雇工', place: loss.place, adultHousing: { kind: 'temporary' }, conduct: { standing: { group: 'left' } } }),
      choice('remain', '继续留在队伍里', '你暂且仍和这伙人过日子。'),
    ])
  }
  return null
}


function traitAt(date, status) {
  if (date.age < 50 || status.episodes?.length) return null
  const { completed, disposition } = status
  if (disposition.active.promise && !completed.has('trait-promise')) {
    return scene('trait-promise', '旧识请你在借约上作保', '旧识要借一笔钱，请你作保。你知道他一向守约，也知道自己一旦签下，就要替他还这笔账。', [
      choice('vouch', '签下名字，替他作保', '你签了名。旧识把借约收好，往后几年都记着这件事。', { means: -3, ties: 5 }),
      choice('decline', '不签，只替他想别的办法', '你没有落笔，只替他问了另一处借钱的门路。', { ties: 1, learning: 2 }),
    ])
  }
  if (disposition.active.profit && !completed.has('trait-profit')) {
    return scene('trait-profit', '有人托你转卖一批急货', '货来得急，价钱也低。托你的人不肯说来路，只说转手就能挣一笔。', [
      choice('take', '压低价钱收下，转手卖出', '你挣了一笔，托你的人也记住了你的手快。', { means: 8, ties: -3 }),
      choice('decline', '不问来路，不接这批货', '你把货推了。托你的人没有再解释。', { ties: 1, health: 1 }),
    ])
  }
  if (disposition.active.kin && !completed.has('trait-kin') && (status.parents.length || status.partner || status.child)) {
    return scene('trait-kin', '亲族来借一笔钱', '亲族来借钱，说只周转一季。你知道他从前也帮过家里，但这一笔拿出去，自家就要紧一阵。', [
      choice('help', '先借给他，把话说清', '钱借了出去，亲族答应秋后还。', { means: -5, ties: 5 }),
      choice('refuse', '不借，只替他问别的门路', '你拒绝了，亲族没有再坐。', { ties: -2, learning: 2 }),
    ])
  }
  return null
}

export function conductAt(dynasty, family, date, status, seed) {
  if (!status.rules.personality || !status.disposition || date.age < 16 || status.military || status.episodes?.length) return null
  const { completed } = status
  const familyCase = familyCaseAt(dynasty, family, date, status, seed)
  if (familyCase) return familyCase
  const matter = matterAt(date, status)
  if (matter) return matter
  const trait = traitAt(date, status)
  if (trait) return trait
  if (completed.has('relief-loan-refused') && !completed.has('relief-load-answer')
    && presentForLocalWork(status, completed.get('relief-load').place)) {
    return scene('relief-load-answer', '粮还在你手里', '周伯借不出来。沈家还等着原来约好的那袋粮。', reliefScene(status).filter(option => option.id !== 'ask')
      .map(option => ({ ...option, conduct: { ...option.conduct, incident: 'relief-load' } })))
  }
  if (!completed.has('relief-load') && status.stats.means <= 48 && status.environments?.some(item => item.kind === 'famine')) {
    return scene('relief-load', '受托分送一袋赈粮', '你家今晚也缺粮。周伯托你把一袋赈粮送去沈家，那里同样正等这份救急。', reliefScene(status))
  }
  if (!trades.includes(status.role)) return null
  const slot = wageCrews.findIndex(([age], index) => date.age >= age && date.age < age + 6
    && !completed.has(`wage-share-${index}`))
  if (slot >= 0 && date.dayOfMonth === 10 && date.month === 4) return wagesScene(status, slot)
  return null
}
