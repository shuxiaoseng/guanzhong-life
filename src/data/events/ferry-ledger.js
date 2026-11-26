import { choice, scene } from './choices.js'
import { finish } from './episodes/finish.js'
import { presentForLocalWork } from './origin-work.js'

const completedTrial = 'ferry-ledger-trial-completed'
const returningJob = 'ferry-ledger-return'
const firstReturnDay = 7
const lastReturnDay = 21

export function ferryLedgerTrial(family, status) {
  if (family.id !== 'T10' || !presentForLocalWork(status, family.place)) return null
  return choice('ferryLedger', '空出几日，试着替渡口茶棚核一批账',
    '你把手头的短工让给了别人，答应这几日在渡口核账。', { means: 8, learning: 5 }, { role: '账房' })
}

const leaveTrial = choice('quit', '把账还回去，先做短工',
  '你把已经拣出的几张凭据交还船家。邻里还有一份零活，你先去挣眼前的工钱。',
  { means: 4, ties: 1 }, { role: '雇工', episodeNext: null })

export const ferryLedgerTrialEpisode = {
  title: '在渡口试着核一批账',
  first: 'review',
  start: {
    ferryLedger: {
      text: '你推开了手头一份短工。给茶棚送货的船家姓沈，他把货单留给你，要你这几日同柜上的账对一遍。',
    },
  },
  local: {
    available: presentForLocalWork,
    interrupted: {
      title: '渡口的账只好交回去',
      dilemma: '你已经离开渡口，眼下赶不回去同船家当面核账。这一笔活得请他另托别人。',
      options: [choice('leave-town', '托人把账退回，另找营生',
        '你捎话把这批账交还船家，打算先在落脚处问问短工。', {}, { role: '雇工', episodeNext: null })],
    },
  },
  nodes: {
    review: {
      day: 2, title: '茶钱混进了渡账',
      dilemma: '有一份赊账在茶棚和船家的簿上各写了一回。再找两处凭据，至少还得搭进去一日的工夫。',
      between: ['你照着母亲教过的分法，把渡钱、茶钱和未收的钱分别抄在三处。'],
      options: [
        choice('check', '少做一日短工，去找两边的凭据',
          '你来回跑了两处，发现两张字据记的是同一笔。还得请沈船家同茶棚的人一道确认。',
          { means: -2 }, { episodeNext: 'settle' }),
        leaveTrial,
      ],
    },
    settle: {
      day: 4, title: '把清过的账当面交回',
      dilemma: '两边都认出了原先的记号。沈船家愿付这批账的工钱，茶棚也问你往后愿不愿接账房的活。',
      between: ['你把重记的那一笔另作记号，又把能对上的货单排好，等两边来人。'],
      options: [
        { ...finish('submit', '交清渡账，接下账房的活',
          '重记的账勾掉了。沈船家结了约好的工钱，茶棚往后也将账交给你管。'), completes: [completedTrial] },
      ],
    },
  },
}

export function ferryLedgerReturnAt(date, status) {
  const job = status.completed.get(completedTrial)
  if (!job || status.completed.has(returningJob) || !presentForLocalWork(status, job.place)) return null
  const elapsed = date.day - job.day
  if (elapsed < firstReturnDay || elapsed > lastReturnDay) return null
  return scene(returningJob, '沈船家又捎来一笔账',
    '上回那笔账交清以后，沈船家记得你分得清货钱和渡钱。这回他又跑了一趟货，请你照前约核完这张单。', [
      choice('accept', '接下这笔活，当面把货钱对清',
        '你核清货单，当面收下这回的工钱。', { means: 7, ties: 3 }),
      choice('decline', '婉拒这回，留工夫做自己的事',
        '沈船家把货单收回，答应另外找人核对。你照常去办自己约好的活。'),
    ], { scheduleDay: date.absoluteDay })
}

export function ferryLedgerRecallAt(status, when) {
  if (!status.completed.has(completedTrial)) return null
  return scene('origin-recall', '各摊合送的一批货，账对不上',
    '集上的新主顾拿来几份合送的货单。有人把垫过的钱当成了欠账，有的已交货却找不到收据。你想起十六岁试核渡账时，是怎样找齐两边凭据的。', [
      choice('reconcile-tried-ledger', '分别请货主和收货人认凭据，再合在一处结账',
        '你把垫过的钱和未收的货款分别核清。两边都认账，新主顾当面付了这笔核账的工钱。', { means: 8, ties: 4 }),
      choice('elsewhere', '把认得的几笔指出来，余下的交给主顾',
        '你指出几处能确认的数。主顾收好单据，打算另外去寻几位经手人。', { means: 2 }),
    ], when)
}
