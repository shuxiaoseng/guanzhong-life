import { educationPolicyAt, canEnterMingExam, donationOpen } from '../../education-policy.js'
import { rollsEvent } from '../../event-chances.js'
import { choice, scene } from './choices.js'
import { calendarDay } from '../../life-date.js'

export function schoolEntryScene(age, status) {
  const { enrollment } = status.rules.educationPolicies
  const options = [
    choice('prepare', '先读书、挣钱，再候入学机会', '家里留下眼下的用度，你继续补经义和作文的功底。', { learning: 4 }),
  ]
  if (status.stats.learning >= enrollment.minimumLearning && status.stats.means >= enrollment.cost) {
    options.unshift(choice('enter', '备齐县府试所需文书，赴试求入学', '你带着文书和盘缠出门，先走县府试、院试的求学路径。', { means: -enrollment.cost }))
  }
  return scene(`school-entry-${age}`, '先取得生员资格', '先生说，乡试之前要有相应入学资格。县府试、院试和入学考核还要一步步走，家里得先筹文书、纸墨和路费。', options, {
    chanceKey: 'mingSchoolEntry',
    episodeKind: 'ming-school', source: status.rules.educationPolicies.ming[0].source,
    history: '明代读书人通常通过地方考核进入府州县学成为生员，之后还须按规定取得乡试资格。这里将前置考核合并为一段求学剧情。',
  })
}

export function policyExamScene(dynasty, age, year, status) {
  const policy = educationPolicyAt(dynasty, year, status.rules)
  if (!policy) return null
  const configuration = status.rules.educationPolicies
  const options = [
    choice('prepare', '先留在家里读书、攒盘缠', '你把这次出门的安排缓下，先给家里留足吃用。', { learning: 5 }),
    choice('work', '先靠识字挣钱', '你接了些代写家书和文契的活。', { means: 6, ties: 3 }, { role: '代书' }),
  ]
  const eligible = dynasty === 'tang' || canEnterMingExam(status)
  if (eligible && status.stats.learning >= configuration.minimumLearning) {
    if (status.stats.means >= policy.examCost) {
      options.unshift(choice('attempt', dynasty === 'tang' ? '备文书与盘缠，走进士科' : '核验资格，自备盘缠赴乡试',
        '你留下报名文书，算过食宿和归程，带着盘缠出发。', { means: -policy.examCost }, { exam: dynasty }))
      if (dynasty === 'tang') options.splice(1, 0, choice('attempt-mingjing', '依经学所长，走明经科',
        '你带上经义习作，准备帖经、问义和策问。', { means: -policy.examCost }, { exam: 'tang-mingjing' }))
    }
    if (status.stats.ties >= configuration.loanMinimumTies) {
      options.push(choice('borrow', '向亲友借盘缠，记下借款再赴考', '亲友垫下出门的钱，你把这份借款记在家账上。', { ties: -3 },
        { exam: dynasty, education: { examLoan: true } }))
    }
  }
  const detail = dynasty === 'tang'
    ? '由州县举送的乡贡和学馆生徒参加贡举。你可以按所学选择进士、明经的道路，出门前还要备好文书与盘缠。'
    : eligible ? '已有入学或监生身份，还要按本地规定核验应试资格。纸墨、食宿和往返的开支，都得先算在家账里。'
      : '你还没有生员或监生资格，这回先补前置考核、继续读书。家里已经有的积蓄也得留待后用。'
  return scene(`exam-${age}`, dynasty === 'tang' ? '州县举送与贡举科目' : '核乡试资格与盘缠',
    detail + ` 眼下这趟路的预算是家计 ${policy.examCost}，后面还要安排借宿。`, options, {
      source: policy.source, history: dynasty === 'tang'
        ? '唐代常贡有进士、明经等科，州县乡贡和学馆生徒均可进入选试。及第以后，授官还涉及另外的选官程序。'
        : '明代科举和学校、监生资格相联系。应试路费、食宿属于家庭开支，考试取中另有制度与名额。',
      educationPolicy: policy,
    })
}

export function donationScene(dynasty, age, status, seed, date) {
  const config = status.rules.educationPolicies?.donation
  if (dynasty !== 'ming' || !config || !donationOpen(date, status.rules) || status.military
    || age < config.fromAge || age > config.throughAge || status.completed.has('ming-donation')
    || status.education?.jiansheng || status.education?.juren || status.role === '举人'
    || status.stats.learning < config.minimumLearning
    || status.stats.means < config.cost + config.reserve
    || !rollsEvent(seed, age, 'ming-donation', config.percent)) return null
  const window = config.windows.find(window => date.year >= window.fromYear && date.year <= window.throughYear
    && date.month >= window.fromMonth && date.month <= window.throughMonth)
  return scene('ming-donation', '纳资入监的事例还开着', '有人说可以照纳资事例取得监生身份。家里得核验当前章程、收据和经手衙门，交出去的钱也会挤掉原来的营生本钱。', [
    choice('verify', '先到有司核例，再决定是否出资', '你带上身籍文书去查，先问清这项事例的有效期限。', {}),
    choice('decline', '把本钱留下，继续原来的营生', '家里收起文书，读书和做活仍照眼下的安排继续。', { ties: 1 }),
  ], {
    episodeKind: 'ming-donation', source: config.source,
    scheduleFrom: calendarDay(date.year, window.fromMonth),
    scheduleThrough: calendarDay(date.year, window.throughMonth + 1) - 1,
    history: '明代有纳粟、输资入监及相关候选事例，曾多次开停。《明会要》记崇祯五年十二月诏停近年新开各例。本轮收录停例前的部分窗口。',
  })
}
