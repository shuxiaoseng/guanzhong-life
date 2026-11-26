import { choice, scene } from './choices.js'
import { finish } from './episodes/finish.js'
import { familyBusinessKeeper, unpaidYouthBill } from './origin-decisions.js'
import { presentForLocalWork } from './origin-work.js'
import { oldRentDue } from './adult-debts.js'

const pressureId = 'adult-housing-pressure'
const rent = 12
const renewal = 8
const currentKin = person => person?.known && person.status === 'alive' && !person.away
const homeKin = (status, key) => status.origin?.people[key]

function kinAtHome(family, status) {
  if (!presentForLocalWork(status, family.place)) return undefined
  const preferred = status.completed.get('origin-livelihood')?.caregiver
  return [preferred, ...status.origin.care, 'father', 'mother']
    .find(key => key && key !== 'neighbor' && currentKin(homeKin(status, key)))
}

function familyCounter(family, status) {
  if (status.completed.get('origin-livelihood')?.option !== 'take-family-business'
    || !presentForLocalWork(status, family.place)) return null
  return familyBusinessKeeper(family, status)
}

function housingChoice(id, title, text, kind, status, relative) {
  return choice(id, title, text, {}, {
    episode: { kind: 'household', text, data: { housingPlan: { kind, relative, place: status.place } } },
  })
}

export function adultHousehold(family, status) {
  const options = []
  const local = presentForLocalWork(status, status.place)
  const relative = kinAtHome(family, status)
  if (local && status.stats.means >= rent) {
    if (!status.partner) options.push(housingChoice('marry', '同伴侣另安一处住屋', '两边商量着成家，先去问清住处的价钱。', 'partner', status))
    options.push(housingChoice('leave', '在本地租间屋，另开一灶', '你去看了一处住屋，约好过几日再去同房主算清租钱。', 'rent', status))
  }
  if (relative) options.push(housingChoice('share', `跟${homeKin(status, relative).label}留在一处合灶`,
    '你先同家里商量住在一处。平日的吃用和杂务也得重新分一分。', 'shared', status, relative))
  const keeper = familyCounter(family, status)
  if (keeper && !status.familyCounterDamage && status.stats.means >= 6) {
    const keeperKey = Object.keys(status.origin.people).find(key => homeKin(status, key) === keeper)
    options.push(housingChoice('stay-by-shop', '先在家铺旁落脚，照应柜台',
      '你同家人去看铺旁能腾出来的一间屋，算一算住在这里要分担多少用度。', 'shop', status, keeperKey))
  }
  options.push(housingChoice('temporary', '先问一处能借住的地方，留点钱过日子',
    '你托人问能暂住的地方，打算等手边宽一点再作长久安排。', 'temporary', status))
  const debt = unpaidYouthBill(status)
  return scene('household', '另立门户', `家用和住处要重新作个安排。${debt ? `少年时那笔${debt}点家计的旧账还在，手里的钱也得留着应付。` : '亲邻问你接下来打算在哪里住、怎么分担日用。'}`, options)
}

export function adultHousingStep(episode, status) {
  const plan = episode.housingPlan
  if (!plan) return undefined
  const name = homeKin(status, plan.relative)?.label
  const canStay = plan.kind === 'temporary' || (presentForLocalWork(status, plan.place)
    && (!plan.relative || currentKin(homeKin(status, plan.relative))))
  const cost = plan.kind === 'shop' ? 6 : ['rent', 'partner'].includes(plan.kind) ? rent : 0
  const ready = canStay && status.stats.means >= cost
  const partnerPlan = plan.kind === 'partner'
  const temporary = partnerPlan
    ? { ...finish('temporary', '先暂住，成家的事照旧',
      '住处先这样安顿，成家的事已经说定；日后再换地方，也不改这一层。'),
      adultHousing: { kind: 'temporary' }, partner: true }
    : { ...finish('temporary', '改作暂住，等站稳再安家',
      '你先把眼前住处安顿下来，留着手头的钱去找营生。'), adultHousing: { kind: 'temporary' } }
  if (!ready) return {
    title: '原先商量的住处要改一改', dilemma: '眼下的地点、家用或能同住的人变了，你得先找个能落脚的地方。', options: [temporary],
  }
  if (episode.node === 'prepare') {
    const options = [choice('borrow', '先问清住处和该分担的日用', '住处和往后的用度都问得更清楚了。', { ties: 3 }, { episodeNext: 'settle' })]
    if (status.stats.means >= cost + 3) options.push(choice('buy', '先置办几样正缺的家什', '住处有了能用的家什，余下那些慢慢补齐。', { means: -3, learning: 2 }, { episodeNext: 'settle' }))
    return { title: '核清住处的用度', dilemma: '先把能借用的和要花钱买的分开，留够接下来的吃用。', options }
  }
  const moves = {
    rent: ['交租，在本地住下', '你交清头一期租钱，在这条街另开了一灶。', { means: -cost, learning: 6 }],
    partner: ['把新家安顿好', '你和伴侣搬进了说好的住屋，把日后的吃用列进一处。', { means: -cost, ties: 8 }],
    shared: [`同${name}合灶，分好家用`, '家里把买粮、家务和办活的时辰分清，往后遇事好商量。', { means: 5, ties: 7 }],
    shop: ['把家安在柜台附近，按约分担用度', '你住在柜台近处，照料家事也能留出时间盘货。', { means: -cost, ties: 5 }],
    temporary: ['先安顿下来，照约分担日用', '这阵子有地方歇脚。你答应有了进项便再商量住处。', { ties: 2 }],
  }
  const [title, result, effects] = moves[plan.kind]
  const options = [{ ...finish('settle-home', title, result, effects), adultHousing: { kind: plan.kind, relative: plan.relative },
    ...(plan.kind === 'partner' ? { partner: true } : {}) }]
  if (plan.kind !== 'temporary') options.push(temporary)
  return { title: '把住处定下来', dilemma: '该分担的用度已经说清。今天就可以定下来，也可以先作短住安排。', options }
}

export function housingAfter(status, option, event) {
  if (!status.origin) return status.housing
  const place = option.place ?? status.place
  const mark = (kind, extra = {}) => ({ kind, place, day: event.day, ...extra })
  if (option.adultHousing) return mark(option.adultHousing.kind, { relative: option.adultHousing.relative })
  if (status.housing && place !== status.place) return mark('temporary')
  if (option.displaceHousing && status.housing && !status.housing.damaged) {
    return mark('temporary', { damaged: { ...status.housing, incident: event.id } })
  }
  const damaged = status.housing?.damaged
  if (damaged && damaged.incident === event.episodeKey && option.housingRecovery) {
    return option.housingRecovery === 'rent' ? mark('rent') : mark(damaged.kind, { relative: damaged.relative })
  }
  // Earlier saves recorded the concluded arrangement but did not name co-residents.
  if (!status.housing && option.episodeFinish && event.episodeKey?.startsWith('household@')) {
    const initial = status.completed.get('household')?.option
    const kind = { leave: 'rent', marry: 'partner', share: 'shared' }[initial]
    if (kind) return mark(kind)
  }
  if (!status.housing && event.id.startsWith('household@') && !option.episodeStart && !event.authored) {
    const kind = { leave: 'rent', marry: 'partner', share: 'shared' }[option.id]
    if (kind) return mark(kind)
  }
  return status.housing
}

export function housingWithCurrentFamily(status) {
  const house = status.housing
  if (house?.relative && !currentKin(homeKin(status, house.relative))) {
    return { kind: 'temporary', place: house.place, day: house.day }
  }
  return house
}

export function adultHousingLabel(status) {
  const house = housingWithCurrentFamily(status)
  const kind = house?.kind
  const labels = { rent: '本地租住', partner: status.partner ? '与伴侣另住' : '另住', shared: '与亲人合灶', shop: '住在家铺旁', temporary: '暂住' }
  return [kind === 'shared' && house.relative ? `与${homeKin(status, house.relative).label}合灶` : labels[kind],
    unpaidYouthBill(status) ? '少年欠账未清' : null,
    oldRentDue(status.completed) ? '旧租未清' : null].filter(Boolean).join(' · ')
}

export function adultHousingPressureAt(family, date, status) {
  if (date.age < 27 || date.age > 33 || status.completed.has(pressureId)) return null
  const house = housingWithCurrentFamily(status)
  if (!house || date.day - house.day < (house.kind === 'temporary' ? 90 : 300) || !presentForLocalWork(status, house.place)) return null
  const when = { scheduleDay: date.absoluteDay }
  const affordable = status.stats.means >= renewal
  if (house.kind === 'rent') {
    const options = []
    if (affordable) options.push(choice('renew', '先把这一季的租钱交清', '房主留了这间屋，你先保住常用的住处。', { means: -renewal, ties: 3 }))
    options.push(choice('defer-rent', '先把钱留作家用，和房主约定日后补租', '这间屋还能住，租账仍记在房主手上。', { ties: -3 }),
      choice('leave-room', '退掉租屋，先找一处暂住', '你交还钥匙，在别处借到个能歇脚的地方。', { means: 3 }, { adultHousing: { kind: 'temporary' } }))
    return scene(pressureId, '房主来问还续不续租', '这一期的租约快满了。搬走要另找地方，续下去也要分出钱。', options, when)
  }
  if (house.kind === 'shared') {
    const name = homeKin(status, house.relative)?.label ?? '同住的亲人'
    const options = [choice('care', `推掉几日外活，留下照应${name}`, '你留出时辰，也说好了以后每逢忙日由谁顾家。', { means: -4, ties: 8 }),
      choice('renegotiate', '把能分担的家务说清，再接外面的活', '你仍住在原处，说清只能分担哪几件。手边的长活也接了下来。', { means: 7, ties: -2 })]
    return scene(pressureId, '家务与外头的活撞在一起', `${name}眼下需要搭手。外面也有人问你肯不肯接一段长活。`, options, when)
  }
  if (house.kind === 'shop' && familyCounter(family, status) && !status.familyCounterDamage) {
    return scene(pressureId, '一笔铺货等你拿主意', '熟客肯订一批货，得先应下下一季的进价。家里还指望这笔钱撑日用。', [
      choice('reserve', '先留足家用，只接手头做得过来的货', '柜台还开着，手里也留下了能再用的钱。', { means: 5, ties: 3 }),
      choice('commit-stock', '答应先拿货，留出下一季还款的时辰', '你接下大单，眼下多了一笔进项。供货人也记下了约定的货款。', { means: 12, ties: 4 }),
    ], when)
  }
  if (house.kind === 'partner' && status.partner) {
    return scene(pressureId, '两个人的用度要重算', '家里近日少了一份进项。再多接一笔活，平日在家能留的时间就少了。', [
      choice('reserve', '同伴侣留出急用的钱，少接几日活', '你们把钱粮先留好，也把家中的差事接住了。', { means: -4, ties: 7 }),
      choice('renegotiate', '先接一段长活，再商量谁顾家', '这一季的工钱够松一松手，但两个人得重新分担平日的活。', { means: 9, health: -3 }),
    ], when)
  }
  const options = [status.military
    ? choice('find-work', '先随军借住，省下近日的用度', '你把行李寄放在军中安排的住处，省下了一笔吃用钱。', { means: 6, ties: 2 })
    : choice('find-work', '先找一段短工，留够近日的用度', '你找了能按日结钱的活。眼下的吃用和落脚钱有了着落。', { means: 6, ties: 2 }, { role: '雇工' })]
  if (affordable) options.unshift(choice('rent', '付一笔租钱，在附近安顿下来', '这间屋总算能长期租住，你把要紧的东西搬齐。', { means: -renewal, ties: 4 }, { adultHousing: { kind: 'rent' } }))
  return scene(pressureId, house.kind === 'temporary' ? '借住的地方要重新商量' : '往后的住处要重新商量',
    '眼下有地方落脚，往后住在哪儿、靠什么出日用，还是得拿个主意。', options, when)
}

export function adultHousingChoices(family, status) {
  const house = housingWithCurrentFamily(status)
  if (!house) return []
  const prior = status.completed.get(pressureId)
  const local = presentForLocalWork(status, house.place)
  const sameAgreement = prior && prior.place === house.place && prior.day >= house.day
  const options = []
  const means = status.stats.means

  if (house.kind === 'rent' && local && means >= renewal && sameAgreement) {
    options.push(prior.option === 'defer-rent'
      ? choice('clear-rent', '先补齐旧租，再同房主议定留下', '旧租结清，房主才和你重新定下往后的日子。', { means: -renewal, ties: 4 })
      : choice('stay-in-rental', '续下原处，沿用熟悉的市集和营生', '你与房主续了约，近日的活照原来的安排接着做。', { means: -renewal, ties: 5 }))
  }
  if (prior?.option === 'defer-rent' && !(house.kind === 'rent' && local && sameAgreement) && means >= renewal) {
    options.push(choice('send-old-rent', '托人把旧租钱送回去', '原先的房主收到旧租，也把当时的字据划清。', { means: -renewal, ties: 4 }))
  }
  if (house.kind === 'shared' && local) {
    options.push(choice('stay-with-kin', '留在一处，照原来的安排分担家用', '你们把家事和营生的时辰重新对过一遍，知道接下来怎样搭手。', { means: 4, ties: 6 }))
    if (sameAgreement && prior.option === 'care' && means >= 8) {
      options.push(status.military
        ? choice('arrange-care', '拿一笔钱托亲邻代为照应，自己回营当差', '接手的人当面认下要做的事。你往后可以放心在营中当差。', { means: -8, ties: 3 })
        : choice('arrange-care', '拿一笔钱托亲邻代为照应，自己另接活', '接手的人当面认下要做的事。你腾出时辰，从本地的短工重新接起。', { means: -8, ties: 3 }, { role: '雇工' }))
    }
  }
  if (house.kind === 'partner' && local && status.partner) {
    options.push(sameAgreement && prior.option === 'renegotiate'
      ? choice('share-duties', '继续留在本地，和伴侣轮着顾家', '家里的差事轮流接手，两边都留得出时辰做活。', { means: 6, ties: 4 })
      : choice('keep-partner-home', '和伴侣留在原处，维持现在的家用安排', '住处和营生都已有了章程，你们继续把日用钱留足。', { means: 3, ties: 7 }))
  }
  if (house.kind === 'temporary' && local) {
    if (means >= renewal) options.push(choice('settle-local', '在本地找到住屋，付租安顿下来', '你从暂住的地方搬出，在这附近另开一灶。', { means: -renewal, ties: 4 }, { adultHousing: { kind: 'rent' } }))
    options.push(choice('stay-temporary', '先留在附近借住，把租屋的钱攒下来', '你同肯借住的人说好再住一阵，省下一笔日用。', { means: 5, ties: 3 }))
  }
  const keeper = familyCounter(family, status)
  if (keeper && status.familyCounterDamage && !status.military && means >= 12 && prior?.option !== 'commit-stock') {
    options.push(choice('repair-family-counter', '先凑钱修好家铺，再回来管柜', '家人和你凑好钱，把原来的柜台修起来。',
      { means: -12, ties: 4 }, { role: '店主', restoresFamilyCounter: true }))
  }
  if (keeper && !status.familyCounterDamage && house.kind !== 'temporary' && !status.military) {
    if (prior?.option === 'commit-stock' && means >= 11) options.push(choice('clear-stock', '先归还早年垫的货款，再继续管柜', '供货人点清了货款，你们往后的买卖重新议定。', { means: -11, ties: 5 }, { role: '店主' }))
    else if (prior?.option !== 'commit-stock') options.push(choice('keep-family-counter', '和家人谈定，接着照看家铺', '你们把各自要顾的货和柜面分说清楚，照这份安排接着做。', { means: 5, ties: 4 }, { role: '店主' }))
  } else if (prior?.option === 'commit-stock' && means >= 11) {
    options.push(choice('send-stock-money', '把早年赊的货款付清', '供货人收了账，也把当年写的那份字据划掉。', { means: -11, ties: 4 }))
  }
  const youngDebt = unpaidYouthBill(status)
  if (youngDebt && means >= youngDebt) options.push(choice('clear-youth-bill', '清掉少年时留下的旧账', '钱送到了经手的人那里，旧字据当面或由捎信人取回。',
    { means: -youngDebt, ties: 5 }, { completes: ['adult-youth-bill-paid'] }))
  if (!status.military && ['关中', '洛阳', '河西', '北方'].includes(status.place) && means >= 9) {
    const leavingCare = house.kind === 'shared' && sameAgreement && prior.option === 'care'
    options.push(choice('move-for-work', leavingCare ? '先交代谁接手照料，再去江南找活' : '拿出盘缠，去江南重新找活',
      '你把原先的安排交代清楚。到江南先借住，随后打听眼下有哪些差事。', { means: -9, ties: leavingCare ? -5 : 0 },
      { place: '江南', role: '雇工', adultHousing: { kind: 'temporary' } }))
  }
  return options
}
