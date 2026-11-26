import { choice, scene } from './choices.js'
import { presentForLocalWork } from './origin-work.js'

const familyShops = {
  T11: 'mother', T13: 'mother', T14: 'father', T63: 'mother',
  M13: 'father', M18: 'father', M19: 'father', M60: 'mother', M62: 'mother',
}
const familyCredit = new Set(['T63', 'M12', 'M62'])
const familyStudy = { T41: 'mother', T42: 'mother', T43: 'mother', M35: 'father', M36: 'mother' }
const officialIntroductions = { T41: 'father', T42: 'father', T43: 'father', M36: 'father' }
const obligationDays = { 'take-wage-advance': 60, 'live-on-family-credit': 90, 'ask-for-introduction': 45 }

const present = person => person?.known && person.status === 'alive' && !person.away
const obligation = 'origin-youth-obligation'
const amends = 'origin-youth-amends'

export function familyBusinessKeeper(family, status) {
  const person = status.origin?.people[familyShops[family.id]]
  return present(person) ? person : null
}

export function unpaidYouthBill(status) {
  if (status.completed.get(obligation)?.option !== 'defer' || status.completed.get(amends)?.option === 'repay'
    || status.completed.has('adult-youth-bill-paid')) return 0
  return status.completed.get('origin-livelihood')?.option === 'live-on-family-credit' ? 14 : 12
}

export function youthDecisionOptions(family, status) {
  const { people, care } = status.origin
  const atHome = presentForLocalWork(status, family.place)
  const options = []
  const pendingFamilyBill = status.completed.get('origin-youth')?.option === 'spend'
  const keeper = familyBusinessKeeper(family, status)
  if (atHome && present(keeper) && status.stats.means >= 22 && !pendingFamilyBill) {
    options.push(choice('take-family-business', `接过${keeper.label}交来的账和柜台`,
      `${keeper.label}把来往账目和手边现货当面交给你。以后的进货、赊账和用度，要由你一笔笔拿主意。`,
      { means: 3, learning: 5 }, { role: '店主' }))
  }
  const creditKeeper = keeper ?? people.mother
  if (atHome && familyCredit.has(family.id) && present(creditKeeper) && status.stats.means >= 35 && !pendingFamilyBill) {
    options.push(choice('live-on-family-credit', '借家里的名头赊宴席，请新朋友一道去',
      '你这回不用先付钱，席上结识了几位愿再来往的人。店家留下了账，约定一季内来收。', { ties: 10 },
      { detail: '眼下不用付账。三个月后要腾出家计清账。' }))
  }
  const teacher = people[familyStudy[family.id]]
  if (atHome && present(teacher) && status.stats.means >= 7) {
    options.push(choice('study-with-family', `请${teacher.label}留出家中的书和纸墨，继续用功`,
      `${teacher.label}替你挪开几样家务。你借到书，也留出固定时辰读写。`, { means: -7, learning: 14 }, { role: '读书人' }))
  }
  const sponsor = people[officialIntroductions[family.id]]
  if (atHome && present(sponsor)) {
    options.push(choice('ask-for-introduction', `请${sponsor.label}托旧识，先接一份写私账的差事`,
      '旧识把你引给一位缺人誊账的商家，先有了工钱。他请你记着，过些日子他也有几册私账要人帮着抄。',
      { means: 9, ties: 4 }, { role: '代书', detail: '眼下能挣到工钱。引荐的人有几册私账，随后会请你帮忙。' }))
  }
  const caregiver = care.find(key => !['father', 'mother', 'neighbor'].includes(key) && present(people[key]))
  if (atHome && caregiver) {
    const name = people[caregiver].label
    options.push(choice('stay-with-caregiver', `留在${name}身边，先分担家里眼下的事`,
      `你推掉了要常在外头的安排。${name}把家务和用度同你商量，知道这段日子有谁一起照应。`,
      { means: -4, ties: 8 }, { originCaregiver: caregiver }))
  }
  const lead = family.origin.lead
  const relative = lead && people[lead.parent]
  if (atHome && status.stats.means >= 4 && status.completed.get('origin-childhood')?.option === 'outside'
    && relative && relative.status !== 'dead' && (!relative.known || relative.status === 'missing')) {
    options.push(choice('follow-family-lead', '省下几日工钱，托人沿旧信的线索再问一次',
      '你照当年记下的地址托人捎话。对方约好打听一个来回，把能核对的几件事带回来。', { means: -4 }))
  }
  if (presentForLocalWork(status, status.place)) {
    options.push(choice('take-wage-advance', '先领一笔工钱，答应两个月后替人送货',
      '钱先交到你手里，家里这几日的吃用有了着落。交货的日子写进了一张字据。', { means: 12 },
      { role: '雇工', detail: '到期要腾出几日送货，或者退回这笔钱。' }))
  }
  return options
}

function settleObligation(type, status, past) {
  const local = presentForLocalWork(status, past.place)
  const options = []
  if (type === 'ask-for-introduction') {
    if (local && !status.military) options.push(choice('honor', '腾出两天，帮他把私账抄完',
      '你推掉这两天另有进项的活，把册子抄清。来介绍的人也愿意日后再替你说一句话。', { means: -4, ties: 5 }))
    options.push(choice('decline', '说明眼下腾不开身，不接这批账',
      '他另找了人。此后缺抄写人手时，他先去问别家。', { ties: -6 }))
    return ['当初引荐你的人来问私账', '当时那份差事已经挣过工钱。旧识问你这两天能不能把之前托你的册子抄完。', options]
  }

  const bill = type === 'live-on-family-credit'
  const amount = bill ? 14 : 12
  if (!bill && local && !status.military && status.stats.health >= 25) {
    options.push(choice('honor', '按字据去送货，推掉这几日的别处差事',
      '货按约送到了，先前预支的那笔划清。只是你少做了几日别处的活。', { means: -3, health: -8, ties: 4 }))
  }
  if (status.stats.means >= amount) options.push(choice('repay', bill ? '从手头的钱里清掉席账' : '把领过的工钱还回去，请对方另寻人',
    '双方对清了数目，在原字据上记作结清。', { means: -amount }))
  options.push(choice('defer', '眼下先保住家用，立字据缓一缓',
    '对方留下还没清的字据。这笔欠款仍在，往后再来借钱或赊东西，他得先问这件事。', { ties: -7 }))
  return bill
    ? ['前一席的账送了来', '店家按约来收钱。席上认得的人照常来往，账上的钱也得拿出办法。', options]
    : ['预支工钱的字据到了期限', '按字据该交货了。先拿到的那笔钱已经带回家，你要决定怎样把这件事结掉。', options]
}

export function youthDecisionFollowUpAt(family, date, status) {
  const past = status.completed.get('origin-livelihood')
  if (!past) return null
  const when = { scheduleDay: date.absoluteDay }
  const elapsed = date.day - past.day
  const resolved = status.completed.get(obligation)
  const delay = obligationDays[past.option]
  if (delay && elapsed >= delay && !resolved) {
    const [title, dilemma, options] = settleObligation(past.option, status, past)
    return scene(obligation, title, dilemma, options, when)
  }
  if (date.age === 24 && resolved?.option === 'defer' && !status.completed.has(amends)) {
    const amount = past.option === 'live-on-family-credit' ? 14 : 12
    const options = [choice('pass', '这桩事先搁下，另找不用垫钱的活', '你收起旧字据。欠下的那一笔还在，眼前只能另问。')]
    if (status.stats.means >= amount) options.unshift(choice('repay', '把当年的旧账清掉，再问下次能不能合作',
      '你照字据把欠钱还齐，旧账从簿上勾去。对方肯重新同你谈下一笔活。', { means: -amount, ties: 5 }))
    return scene(amends, '当年的欠账还没划去', '你想再找一份垫钱或赊用的门路，有人提起你少年时写下的旧字据。', options, when)
  }
  if (date.age === 24 && past.option === 'ask-for-introduction' && resolved?.option === 'honor'
    && !status.completed.has(amends) && presentForLocalWork(status, past.place)) {
    return scene(amends, '抄过私账的旧识又来问你', '上回你腾出两天替他抄了私账，他还记得你如何核对旧稿。如今有几户人家想请人誊一批契纸。', [
      choice('take-copies', '接下一批契纸，各家按份结钱', '你把契纸分开收好，逐份誊清，也按各家订下的份数收了工钱。', { means: 8, ties: 4 }),
      choice('pass', '谢过他的引荐，先做手上的事', '他把人家的事托给别人。过后你们见面，仍说得上几句话。'),
    ], when)
  }
  const news = 'origin-youth-kin-news'
  if (past.option === 'follow-family-lead' && elapsed >= 35 && !status.completed.has(news)) {
    const lead = family.origin.lead
    const relative = lead && status.origin?.people[lead.parent]
    const response = relative && relative.status !== 'dead' && (!relative.known || relative.status === 'missing')
    return scene(news, '托出去的口信有了回音', response ? '旧信上的称呼和来人说的几桩往事对得上。你可以托人带回一封信。'
      : '来人把打听到的情形和那封旧信一起交还。你已经知道的消息也一并记了下来。', [
      choice('listen', response ? '核对往事，留下可以通信的地址' : '把来去的经过记进手记',
        response ? '你们约好从此往这个地址捎信。各有各的住处，遇事可以问一声。' : '跑过的几处和听过的消息都有了记录。',
        { ties: 3 }, response ? { originChange: { [lead.parent]: { known: true, status: 'alive', away: true } } } : {}),
    ], when)
  }
  if (date.age === 24 && past.option === 'stay-with-caregiver' && !status.completed.has(amends)) {
    const elder = status.origin?.people[past.caregiver]
    if (!present(elder) || !presentForLocalWork(status, past.place)) return null
    return scene(amends, `${elder.label}问你还愿不愿一道过日子`, '以前你留下来分担过家事。眼下屋里人手又少了，正好把彼此往后的安排说清。', [
      choice('share', '把用度和照应的日子重新分清', '你们各自留了一份钱和工夫，有事先托人说一声。', { means: -4, ties: 7 }),
      choice('separate', '各住各的，约好哪几日回来看看', '你照原来的营生去忙。两边都知道真有事情该往哪儿找人。', { ties: 3 }),
    ], when)
  }
  return null
}
