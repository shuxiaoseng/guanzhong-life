import { accidentType } from '../../event-chances.js'
import { ferryContactAt } from '../../apprenticeships.js'
import { choice, risk, scene } from './choices.js'

function oldAgeScene() {
  return scene('old-age', '这一年，腿脚慢了', '入冬后你常在榻上歇着。亲友轮流来家里坐，晚上有人替你留一盏灯。', [
    choice('farewell', '与家人道别', '家人围在身旁，你在这一年走完了人生。', {}, { fatal: '年老离世' }),
  ])
}

function bereavementScene(parent) {
  return scene(`bereavement-${parent}`, `${parent}去世`, `老屋传来消息，${parent}走了。旧宅里的东西和此后的家计，亲族要当面商量。`, [
    choice('return', '回去和亲族一同料理', '你放下眼下的营生回了趟家。离开时带走一件还能用的旧物。', { means: -10, ties: 11 }, { loseParent: parent }),
    choice('send', '托人送信和一点钱粮', '你请邻人捎去钱粮，迟些时候才与亲人见面。', { means: -5, ties: -4 }, { loseParent: parent }),
  ])
}

function illnessScene(age, status) {
  const { rules } = status
  const options = [
    choice('physician', age < 12 ? '家人筹钱请医' : '请医并停工休养', '烧退后你慢慢恢复，几个月才接回原先的活计。', { means: -15, health: 7 }, {
      risk: risk(rules, 'illnessWithPhysician', '病重离世', '病势缓下来了，体力却比从前差，这一季许多事只能请别人帮忙。'),
    }),
    choice('home', '留在家里休养', '过了一阵你能吃下饭，也终于能走到门外晒太阳。', { health: -5, ties: 4 }, {
      risk: risk(rules, 'illnessAtHome', '病重离世', '家人帮你熬过了最难的几天，但这场病留下了长久的虚弱。'),
    }),
  ]
  if (status.stats.means < 15) {
    options[0] = { ...options[0], title: '向亲友求助请医', effects: { means: -7, health: 6, ties: -5 } }
  }
  return scene('illness', '一场大病', '这次病得比往常重，几天都起不来。家里要拿出吃用的钱，请人照看，或先在家养病。', options)
}

function fieldScene(rules) {
  return scene('front', '随军在外', '一次随军差事把你带到了交战的地方。家人只知道你迟迟没有回信。', [
    choice('duty', '随队履行原来的差事', '同伍带着你回来。托人寄出去的信，隔月才到家。', { means: 9, ties: 6, health: -4 }, {
      risk: risk(rules, 'militaryDuty', '战场阵亡', '你负了伤，回乡后很久才重新找到活计。'),
    }),
    choice('assist', '留下协助伤病人员', '你和同伍守了许久，后来结伴回了趟乡。', { ties: 12, health: -5 }, {
      risk: risk(rules, 'militaryAssist', '战事中身亡', '你撑过了这次差事，却受了伤。此后更依赖家里的照应。'),
    }),
  ])
}

function accidentScene(family, age, status) {
  const { rules } = status
  const outcomeKey = rules.milestones ? `${accidentType(family)}Accident` : 'accidentWithExposure'
  const mountain = family.tag === 'mountain'
  const water = family.tag === 'water'
  const cause = mountain ? '山中遭虎袭身亡' : water ? '落水身亡' : '出行意外身亡'
  const title = mountain ? '山路上的虎迹' : water ? '水势突然上涨' : '雨后出远门'
  const detail = mountain ? '山货值钱。有人说这几天见过虎迹，同行的人愿意等天亮再走。'
    : water ? '水涨得比预想中快。等水退会误一趟活，照走也许能及时赶回来。'
      : '一场雨过后，原先走的那条路湿滑。等上半天会错过约定，你只能现场拿主意。'
  const options = [
    choice('wait', '等人结伴或推迟出门', '你误了一点工钱，等到路好走才动身。', { means: -5, ties: 5 }),
    choice('go', '照原计划出门', '这一趟到底平安回来了，回家的人看见你才松口气。', { means: 9 }, {
      risk: risk(rules, outcomeKey, cause, '你在途中受了伤。熟人把你带回家，往后的重活要少做一些。'),
    }),
  ]
  if ((status.stats.intellect ?? 0) >= 55) {
    options.push(choice('read-road', '先看路势，改走旧道', '你看了坡上的水痕和车辙，绕了一段旧路。多走些路，却避开了湿滑的那一段。', { means: -2, ties: 2 }))
  }
  if (water && age >= 16 && ferryContactAt(status)) {
    options.push(choice('ferryman', '向旧识船家求助，改从熟渡走',
      '你找到小时候认识的船家。水势缓下来后，他从上游的熟渡带你过去，你赶上了改约的时辰。', { ties: 4 },
      { completes: ['origin-ferry-help'] }))
  }
  return scene('accident', title, detail, options)
}

function sideJobScene(status = {}) {
  if ((status.authority ?? 0) >= 2) {
    return scene('ordinary', '上官交来一件急差', '衙里转来一件急差，要你在几日内核清一桩旧账。办得妥当是分内事，办得不好却要自己担着。', [
      choice('draft', '先拟一份清楚的呈文', '你把旧账按年份理清，附上几处可疑的数目。上官看过，暂时没有再催。', { learning: 4, health: -2, ties: 2 }),
      choice('delegate', '交给熟手书吏先核，自己把关', '书吏把账目核过一遍，你只挑了最要紧的两处追问。', { means: 3, ties: 3, health: -1 }),
    ])
  }
  return scene('ordinary', '熟人捎来一件差事', '从家里认得的一位熟人捎来口信。活不大，要在自家事情之外腾出几天。', [
    choice('accept', '接下这份活', '你攒下一点工钱，回家的路上顺带买了日用。', { means: 10, health: -5, ties: 5 }),
    choice('rest', '回绝邀约，先照料家里', '你守着灶台与家里人说了会儿话，把要办的事先收拾好。', { health: 6, ties: 2 }),
  ])
}

export function annualScene(id, family, age, status) {
  switch (id) {
    case 'old-age': return oldAgeScene()
    case 'illness': return illnessScene(age, status)
    case 'front': return fieldScene(status.rules)
    case 'accident': return accidentScene(family, age, status)
    case 'ordinary': return sideJobScene(status)
    default: return bereavementScene(id.slice('bereavement-'.length))
  }
}

