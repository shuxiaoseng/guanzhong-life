import { learnedUse } from '../../apprenticeships.js'
import { educationPolicyAt } from '../../education-policy.js'
import { choice, scene } from './choices.js'
import { familyBusinessKeeper } from './origin-decisions.js'
import { presentForLocalWork } from './origin-work.js'

import { sources } from '../sources.js'
import { careerExtension, careerProgressionAt, careerRetirement, isOfficialCareer } from './career-progression.js'

const mingSelection = sources.ms70
const tangSelection = sources.xts45
const mingMilitary = sources.ms90

const daysSince = (date, fact) => Number.isInteger(fact?.day) ? date.day - fact.day : 0
const appointment = { role: '低阶文官', completes: ['career-appointment'] }

function mingScholar(family, date, status, when) {
  const { completed, education = {}, stats } = status
  const working = !careerRetirement(status)
  const policy = educationPolicyAt('ming', date.year, status.rules)
  if (!policy || !education.juren) return []
  const visitors = completed.get('ming-juren-visitors')
  const direction = completed.get('ming-juren-direction')
  if (working && !visitors && daysSince(date, completed.get('degree-juren')) >= 16 && !status.episodes?.some(item => item.kind === 'exam')) {
    const atHome = presentForLocalWork(status, family.place)
    const father = status.origin?.people.father
    const officialKin = atHome && family.id === 'M36' && father?.known && father.status === 'alive'
    const options = []
    if (officialKin) options.push(choice('introduction', '请父亲引见旧识，把托来的求情信先退回',
      '旧识认得你父亲，给你捎来同乡赴京的消息。那封求情信你当面退了回去。', { ties: 6 }, { completes: ['juren-exam-contact'] }))
    if (atHome && stats.means < 40 && stats.ties >= 26) options.push(choice('sponsor', '收下同乡垫的盘缠，答应秋后帮他核一笔旧契',
      '同乡把银钱和约好的事情一起记下。秋后再见时，他会带那份旧契来。', { means: 12, ties: 4 }, { completes: ['juren-exam-contact'] }))
    if (atHome && date.year >= 1506 && stats.means >= 40 && stats.ties >= 52) options.push(choice('accept-land', '收下送来的田契，答应照应那一户',
      '对方先送来一季租粮。邻田的人说这块地还有旧界约，秋后会拿来同你分说。', { means: 10 }))
    options.push(choice('greet', '受贺回礼，只谈自己眼下办得了的事', '乡里知道你回来了。来谈束脩和同赴会试的人各自留下了话。', { ties: 4 }))
    return [scene('ming-juren-visitors', '乡试中式以后，来访的人多了', officialKin
      ? '父亲的旧识托人送来赴京消息。另有人夹了一封求情信，盼你借家中的门路递上去。'
      : '有人来贺，有人想请你教书。也有人带了一桩家事来，想借你的新名声找个能说话的人。', options, when)]
  }

  if (working && visitors && !direction && daysSince(date, visitors) >= 30) {
    return [scene('ming-juren-direction', '中举之后，家中要作长久打算', '要赴京得准备盘缠，要等职缺也要先懂章程。近来已有几户人家问你愿不愿留乡教书。', [
      choice('conference', '留出盘缠，准备下科赴京会试', '你把日用和盘缠分开，开始打听这一科的会试。', { learning: 5 }),
      choice('school-post', '打听教职和候选的条件，先留乡过日子', '你问清会试不第后怎样入监候选，回家先把眼前的活安排妥。', { learning: 3, ties: 2 }),
      choice('teach', '应下本地的坐馆约，靠束脩过日子', '你把上课的日子写下来，先收下这一季的学生。', { means: 7, ties: 6 }, { role: '塾师' }),
    ], { ...when, source: mingSelection, history: '明代举人可赴会试。会试不第而入监候选者，也有授教职等途径。' })]
  }

  const events = []
  if (working && education.mingJinshi && daysSince(date, completed.get('degree-ming-jinshi')) >= 180 && !completed.has('ming-jinshi-office')) {
    events.push(scene('ming-jinshi-office', '进士榜后，有一处缺额可问', '经手处给你捎来选授的消息。若要接任文职，家里原先的营生要先安排妥。', [
      choice('take', '验过文书，接任这处文职', '经手处核清名籍和缺额，你接到任职的凭据。', { ties: 5 }, appointment),
      choice('decline', '向经手处陈明家中难处，暂且留下', '你回了话，把眼下的家事和生计先接下来。', { ties: -2 }),
    ], { ...when, source: mingSelection, history: '明代进士按科第和当时的选授安排取得职位，具体缺额及家事为游戏推演。' }))
  }
  if (visitors && !completed.has('ming-juren-obligation') && daysSince(date, visitors) >= 180
    && presentForLocalWork(status, visitors.place)) {
    if (visitors.option === 'sponsor') events.push(scene('ming-juren-obligation', '垫过盘缠的人带来了旧契',
      '他记得你答应帮他看契约。眼下还要温书、接活，这一趟得从中腾出时间。', [
        choice('review', '按约核对旧契，只说纸上对得上的事', '你把有凭据和无凭据的两处当面分清。他也把当初那笔约勾去。', { means: -3, ties: 6 }),
        choice('refuse', '说明腾不出工夫，请他另找人', '这次他找了别人，也收回原先答应替你引见同乡的话。', { ties: -6 }),
      ], when))
    if (visitors.option === 'accept-land') events.push(scene('ming-juren-obligation', '两家拿着不同的田契上门',
      '邻田的人拿来了旧界约，说送契的人把两块地写成了一块。双方都要你作个交代。', [
        choice('return-deed', '把田契退回，托经手人核清地界', '你退还契据，把已经收过的租粮逐项交代清楚。', { means: -8, ties: 4 }),
        choice('answer', '带着契据去说明缘由，等查过再处置', '你暂收不成这块地的租，又误了几日原先的活。', { means: -4, ties: -5 }),
      ], when))
  }

  if (working && direction && !education.mingJinshi && !education.huishi && !status.episodes?.some(item => item.kind === 'exam')
    && date.month === 2 && date.dayOfMonth <= 8 && (date.year - 5) % 3 === 0 && (date.age ?? 0) <= 60
    && !completed.has(`ming-huishi-${date.year}`)) {
    const contact = completed.get('juren-exam-contact')
    const help = contact && presentForLocalWork(status, contact.place) && completed.get('ming-juren-obligation')?.option !== 'refuse'
    const travelCost = direction.option === 'conference' ? 2 : 4
    const cost = policy.examCost + (help ? 0 : travelCost)
    const options = [choice('wait', '这一科先留下，把手边的事做完', '你给同行的人回了信，暂时按原来的日子过。', { means: 3 })]
    if (stats.means >= cost) options.unshift(choice('attempt', '备足盘缠，随同乡赴京会试',
      '你收齐赴考的凭据，从家用里单独拨出这趟盘缠。', { means: -cost }, { exam: 'ming-huishi' }))
    events.push(scene(`ming-huishi-${date.year}`, '又到会试之年', `同乡来问信。赴京这趟要预留家计 ${cost}，一路的食宿还得量力安排。`, options,
      { ...when, episodeKind: 'exam', educationPolicy: policy, source: mingSelection, history: '明代常例为乡试翌年的二月举行会试，随后殿试。' }))
  }

  const failed = completed.get('degree-huishi-failed')
  const schoolWait = direction?.option === 'school-post' ? 365 : 730
  if (working && failed && !completed.has('ming-juren-school-post') && !education.mingJinshi
    && !education.huishi && daysSince(date, failed) >= schoolWait && stats.learning >= 58) {
    events.push(scene('ming-juren-school-post', '会试不第，也可以问教职', '这回有教职缺额。愿意走这条路，还要依例入监候选，到经手处验过文书。', [
      choice('take', '验过文书，接任一处地方教职', '你接过学册，先同这里的学生和教官认过了人。', { ties: 5 }, { ...appointment, role: '教谕' }),
      choice('decline', '暂缓赴任，继续照应家中', '你向经手处说明眼下的家事，仍按原先的营生过日子。'),
    ], { ...when, source: mingSelection, history: '明代会试不第的举人，入监获选后有获授教职等职位的途径。' }))
  }
  if (working && direction?.option === 'teach' && status.role === '塾师' && presentForLocalWork(status, direction.place)
    && daysSince(date, direction) >= 365 && !completed.has('ming-juren-pupil')) {
    events.push(scene('ming-juren-pupil', '坐馆的旧学生要出门求学', '他这一年跟着你读书，如今想去外地问师。主家也来请你续下一季，家里得靠这份束脩。', [
      choice('recommend', '替学生写封介绍信，再谈来年的课', '他把信收进行囊。后来托人回信时，也替你问到了一处讲书的机会。', { means: -3, ties: 8 }),
      choice('renew', '把下一季的课和束脩先定下来', '你把上课的日子重新写妥。这一季的进项终于有了准数。', { means: 8, ties: 2 }),
    ], when))
  }
  return events
}

function tangScholar(date, status, when) {
  const { completed, education = {}, stats } = status
  const first = completed.get('tang-career-selection')
  if (!education.tangDegree || !educationPolicyAt('tang', date.year, status.rules)) return null
  if (!first && daysSince(date, completed.get('degree-tang')) >= 30 && !status.episodes?.some(item => item.kind === 'exam')) {
    const options = [choice('teach', '先在当地授徒，攒下候选的用度', '你收下几名学生，眼下的日用有了来处。', { means: 6, ties: 5 }, { role: '塾师' })]
    if (stats.means >= 8) options.unshift(choice('register', '留下盘缠，依程准备吏部铨选', '你把资历和应备文书理齐，等选期到了再去。', { means: -8, learning: 4 }))
    const peers = completed.get('episode-exam-passed')
    if (date.year >= 756 && !status.war?.local && stats.ties >= 54 && peers?.option === 'visit' && peers.place === status.place) {
      options.push(choice('secretary', '先接师友引来的幕中书札差事', '你把试判的书收起来，先替引荐你的幕中人写信和核往来账。',
        { means: 6, ties: 3 }, { role: '幕府书手' }))
    }
    return scene('tang-career-selection', '及第之后，要靠什么等到选期', '及第的消息已经传开，往后的差事还要依程候选。家里也等你说眼下怎么过。', options,
      { ...when, source: tangSelection, history: '唐代文职铨选由吏部掌理，须核选格、文书并按当时规制铨试。' })
  }
  if (first && !completed.has('tang-career-review') && daysSince(date, first) >= 365) {
    const options = [choice('continue', '先保家用，来日再候选', '你把文书带回，往后仍得靠现有营生支应。', { learning: 3 })]
    if (first.option === 'secretary' && status.role === '幕府书手' && presentForLocalWork(status, first.place)) {
      options.unshift(choice('stay-secretary', '留下经手往来文书，再做一任幕职', '上回你经手的几笔文书已交清。这里又有差事愿意交给你。', { means: 8, learning: 4 }))
    }
    if (stats.learning >= 62 && (first.option === 'register' || stats.means >= 8)) options.unshift(choice('take',
      '按期赴选，接下核定的小职', '文书与试判核过，吏部按缺注拟。你照告身所载日期去报到。',
      { means: first.option === 'register' ? 0 : -8, ties: 4 }, appointment))
    return scene('tang-career-review', '选期到了，看看这回能不能接任', '近来有一处小职出缺。能不能前往，要看手头的用度和先前攒下的本事。', options,
      { ...when, source: tangSelection, history: '唐代吏部铨试、注拟与最终授官是相接的程序，本段将候选过程合并成一次个人遭遇。' })
  }
  return null
}

function ledgerCareer(family, date, status, when) {
  const { completed } = status
  const working = !careerRetirement(status)
  const first = completed.get('adult-ledger-client')
  const moved = first && first.place !== status.place
  const id = moved ? 'adult-ledger-new-town' : 'adult-ledger-client'
  const qualification = status.role === '账房' || (date.age >= 34 && learnedUse(status, 'ledger'))
    || (moved && ['outside', 'family'].includes(first.option))
  if (working && qualification && !completed.has(id)) {
    const options = [
      choice('outside', '凭自己的记账本事，接一户新主顾的活',
        '你把收支逐项对清。主顾说以后若有账目要查，会认得这回经手的人。', { means: 7, learning: 3 }, { role: '账房' }),
      choice('decline', '手头仍有营生，先不接这册账', '你谢过来问的人，各自把原先的事做下去。'),
    ]
    if (presentForLocalWork(status, family.place) && familyBusinessKeeper(family, status) && !status.familyCounterDamage) options.unshift(choice('family',
      '接下家铺的账，把亲族和柜台的出入分开', '家中把账册当面交来。账里既有铺面的收支，也有亲族的借款。', { means: 5, ties: 4 }, { role: '账房' }))
    return scene(id, moved ? '在新住处，凭什么接到账房活' : '有人肯把一整册账交给你',
      moved ? '原来的铺和主顾留在旧地方。这里有人缺个肯把进出都问清楚的人。' : '接下以后，眼前能有进项，也得对自己经过手的数字负责。', options, when)
  }
  const job = completed.get(id)
  if (working && status.role === '账房' && ['outside', 'family'].includes(job?.option) && !completed.has('adult-ledger-shortage') && daysSince(date, job) >= 210) {
    const options = [choice('reconcile', '请经手的人到场，把差额写进交接',
      '这几日别的活耽搁了，但你和主顾各留了一份对过的账。', { means: -3, learning: 5, ties: 4 })]
    if (status.stats.means >= 8) options.push(choice('cover', '先垫出这笔钱，好把账册交掉',
      '你保住了这份活，那人答应晚些还钱。你另留一张写清日期的字据。', { means: -8, ties: 4 }))
    return scene('adult-ledger-shortage', '已交回的账又被送了来', '主顾翻到一笔对不上的钱。经手的人说可以先略过去，等下一次收钱再算。', options, when)
  }
  const shortage = completed.get('adult-ledger-shortage')
  if (shortage?.option === 'cover' && presentForLocalWork(status, shortage.place) && daysSince(date, shortage) >= 90
    && !completed.has('adult-ledger-debt') && !completed.has('adult-ledger-tail-settled')) {
    return scene('adult-ledger-debt', '垫出去的钱到期了', '当时经手的人来找你。他带了字据和一半银钱，余下的要再等。', [
      choice('collect', '收回能还的那一半，把余账分清', '你手里有了些周转钱，也给他留了一份账。', { means: 4, ties: 2 }),
      choice('extend', '再缓一季，先请他把账向主顾说清', '主顾知道是谁经手。他收好自己的账，往后仍肯把差事交给你。', { ties: 7 }),
    ], when)
  }
  return null
}

export const mingServiceHousehold = family => ['M41', 'M42', 'M45', 'M49'].includes(family.id)

export function adultCareerLabels(family, status) {
  const visitors = status.completed?.get('ming-juren-visitors')
  const obligation = visitors && !status.completed.has('ming-juren-obligation') && { sponsor: '尚欠同乡一件托付', 'accept-land': '收下田契，地界待核' }[visitors.option]
  const retired = careerRetirement(status) ? (isOfficialCareer(status.role) ? '已致仕' : '已收手')
    : careerExtension(status) ? '再留一任' : null
  return [status.rules?.adultCareers && mingServiceHousehold(family) && (status.military ? '军户 · 本人在营' : '军户 · 本人未在营'), obligation, retired].filter(Boolean)
}

function mingService(family, date, status, when) {
  if (date.age < 24 || date.age > 52 || date.year > 1644 || !mingServiceHousehold(family)
    || !presentForLocalWork(status, family.place) || status.military) return null
  const reviewed = status.completed.get('ming-household-service')
  const father = status.origin?.people.father
  const servingRelative = father ? father.known && father.status === 'alive' : status.parents?.includes('父亲')
  if (reviewed && (!['contribute', 'verify'].includes(reviewed.option) || servingRelative
    || daysSince(date, reviewed) < 45 || status.completed.has('ming-household-replacement'))) return null
  const options = servingRelative ? [
    choice('contribute', '留在乡里做活，先分担一笔行装用度', '家里把要付的那一笔说明白。你照旧从本地的营生出钱。', { means: -5, ties: 5 }),
    choice('verify', '把本家的名册核清，再照原来的安排做活', '经手处把仍在应役的人写明了。你回去把家里的活接着做。', { learning: 3 }),
  ] : [
    choice('report', '核明本户缺额，依牒到卫所报到', '经手处核验后将你收入名册。往后要按该卫的安排当差。', { means: -4, ties: 5 }, { role: '军士', military: true }),
    choice('petition', '带凭据复核该由谁补役，先留乡办事', '你把家中现有的人手和旧名籍交去核对。等待回话时，你继续靠手边的活过日子。', { ties: -2 }),
  ]
  return scene(reviewed ? 'ming-household-replacement' : 'ming-household-service', '本户的军籍要核一回', servingRelative
    ? '卫所送来查核的消息。本户原来应役的人还在，乡里的营生和军中的用度仍得一同盘算。'
    : '本户原先应役的人已经不能照旧当差。经手处要核清家里应当由谁补役。', options,
    { ...when, source: mingMilitary, history: '明代卫所军有世籍，本户承担的军役和具体在营当差的人可分别记录。' })
}

function publicDuty(date, status, when) {
  const appointed = status.completed.get('career-appointment') ?? status.completed.get('episode-candidate-post-appointment')
  if (!['低阶文官', '教谕'].includes(status.role) || !appointed || daysSince(date, appointed) < 45
    || status.completed.has('career-first-duty')) return null
  return scene('career-first-duty', status.role === '教谕' ? '学册里有两处说不清' : '到任后接过的第一本旧册',
    '上一任留下的名字和送来的新凭据对不上。熟人来请你通融，核实清楚又得耽搁别的差事。', [
      choice('verify', '请经手人到场，把两份凭据重核一遍', '你留了一份对过的记录。日后再核这件事，两边都找得到凭据。', { health: -4, learning: 6, ties: 4 }),
      choice('carry', '照旧册先办，另记一张纸等交代', '眼下的差事先结了。旧册里那处对不上的名字，后来交接时还会被问起。', { means: 5, ties: -3 }),
    ], when)
}

function longWork(date, status, when) {
  if (!['雇工', '乡里雇工'].includes(status.role) || status.completed.has('adult-long-work')) return null
  const trial = status.completed.get('daylabor-referral')
  if (trial?.option !== 'take' || daysSince(date, trial) < 120 || !presentForLocalWork(status, trial.place)) return null
  return scene('adult-long-work', '那户雇主来谈下一季的工', '这一季的工钱已经结清。雇主愿再留你一季，但农忙时不能随时回家。', [
    choice('renew', '续下一季，把工钱和回家的日子先说清', '双方说定哪日结钱，也留出两日让你回家照应。', { means: 8, health: -3 }),
    choice('leave', '结清这一季，往后只接能腾出手的散工', '你把手头的活交了，仍能凭这一季的工钱和旧同伴的介绍另找差事。', { ties: 5, health: 4 }),
  ], when)
}

export function adultCareerEventsAt(dynasty, family, date, status) {
  if (date.age < 18 || status.military || !status.rules.adultCareers || !presentForLocalWork(status, status.place)) return []
  const when = { scheduleDay: date.absoluteDay }
  const working = !careerRetirement(status)
  const scholar = dynasty === 'ming' ? mingScholar(family, date, status, when) : [working && tangScholar(date, status, when)]
  const service = dynasty === 'ming' && mingService(family, date, status, when)
  return [...scholar, service, working && publicDuty(date, status, when), working && longWork(date, status, when),
    date.age >= 24 && ledgerCareer(family, date, status, when),
    ...careerProgressionAt(dynasty, family, date, status, when)].filter(Boolean)
}
