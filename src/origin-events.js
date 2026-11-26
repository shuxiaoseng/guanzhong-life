import { calendarDay } from './life-date.js'
import { apprenticeshipScene, learnedLessons } from './apprenticeships.js'
import { choice, scene } from './data/events/choices.js'
import { originWorkRecallAt, withOriginWorkTrials } from './data/events/origin-work.js'
import { youthDecisionOptions } from './data/events/origin-decisions.js'

const livelihoods = {
  rural: ['学着留种和整地', '你认清了下季该留的种子，家人让你在田里再试一回。', '去给熟识的农户帮一季忙', '农人', '用家里教的办法辨种，帮邻人挑出还能下地的一袋'],
  trade: ['跟家人点货、记下数目', '你把认得的货和拿不准的货分好，熟客记住了你。', '请熟客介绍一趟进货差事', '行商', '找早先点货时认识的旧客帮忙核一笔收货账'],
  craft: ['用边角料跟家人试做一件小物', '做歪的那一处，家里人又留下给你练了一回。', '托家人介绍一间能学手艺的作坊', '匠人', '用家里教会你的手势修一件旧器具'],
  learning: ['听家里人讲一页旧书', '你记住了第一处自己能解释的字句，后来又翻看过。', '去请熟识的先生继续教读', '读书人', '找当年指点过你的先生或同窗核一份旧文书'],
  military: ['帮家里核清一件行装的去处', '你把收材料的人和送行装的人记清。熟人夸你肯跑两趟把话问明白。', '问家里旧识哪里缺整理文书的人', '军需书手', '托早年送过行装的人查当年转交的去处'],
  service: ['帮家里理一回出门做活的东西', '你跟着看完一回活，熟客又请你认了几件要用的东西。', '向从前认得的熟客问一份差事', '雇工', '请当年请家里做过活的人介绍一份零工'],
}

const neighborPath = {
  child: '拿一张旧纸去请邻人教认字',
  result: '邻人教你读了半张旧信。你答应得空替他捎话，再带新遇到的字来问。',
  youth: '请识字的邻人教写短笺',
  role: '代书',
  recall: '给早年教过你的邻人读一封难辨的家书',
}

function householdStory(family, origin) {
  const interruptedCare = family.origin.care.some(key => origin.people[key]?.status === 'dead')
  if (family.origin.narrative && !interruptedCare) return family.origin.narrative
  const [child, result, youth, role, recall] = livelihoods[family.group] ?? livelihoods.service
  const descriptions = origin.care.map(key => origin.people[key])
    .filter(person => person?.known && person.status === 'alive' && !person.away)
    .map(person => `${person.label}平日${person.job}。`)
  return {
    dilemma: `${descriptions.join('')}家里眼下有一桩活想让你搭手。邻人也肯留出一会儿，教你认家书里的几个字。`,
    paths: [{ child, result, youth, role, recall }, neighborPath],
  }
}

const stageChoice = ['household', 'outside']
const childhoodEffects = [{ learning: 6, ties: 3, intellect: 2 }, { learning: 8, means: -2, force: 2 }]

function learningFrom(path, status, home) {
  const lesson = path.lesson
  if (!lesson) return {}
  const person = status.origin.people[lesson.mentor]
  if (lesson.label && status.place !== home) return {}
  if (!lesson.label && (!person?.known || person.status !== 'alive' || (person.away && status.place !== home))) return {}
  return { originLesson: { ...lesson, label: lesson.label ?? person.label } }
}

export function originSceneAt(family, age, year, status) {
  const event = familyOriginScene(family, age, year, status)
  if (age !== 16 || !event) return event
  const work = withOriginWorkTrials(event)
  const opportunities = youthDecisionOptions(family, status)
  return { ...work, title: '接下来的几年怎么过',
    dilemma: '你已能为自己作些安排。看一看手边有哪些路，哪一桩现在就要答应，哪一桩可以再等等。',
    options: [...opportunities, ...work.options] }
}

function familyOriginScene(family, age, year, status) {
  if (!status.origin || ![8, 12, 16, 24].includes(age)) return null
  if (family.origin.apprenticeships) return apprenticeshipScene(family, age, year, status)
  const authoredPaths = family.origin.narrative?.paths
  if (authoredPaths?.some(path => path.lesson) && family.origin.care.some(key => status.origin.people[key]?.status === 'dead')) {
    const apprenticeships = Object.fromEntries(authoredPaths.flatMap(({ lesson }) =>
      lesson && !lesson.label ? [[lesson.mentor, lesson.skill]] : []))
    return apprenticeshipScene({ ...family, origin: { ...family.origin, apprenticeships } }, age, year, status)
  }
  const { paths, dilemma } = householdStory(family, status.origin)
  const when = { scheduleDay: calendarDay(year, 2, 1) }
  if (age === 8) {
    return scene('origin-childhood', '家里第一次问你的主意', dilemma, paths.map((path, index) =>
      choice(stageChoice[index], path.child, path.result, path.effects ?? childhoodEffects[index], learningFrom(path, status, family.place))), when)
  }

  const previous = status.completed.get('origin-youth') ?? status.completed.get('origin-childhood')
  const index = ['outside', 'trace', 'spend'].includes(previous?.option) ? 1 : 0
  const path = paths[index]
  const other = paths[1 - index]
  const wentOut = paths[1].spending && status.completed.get('origin-childhood')?.option === 'outside'
  const spentAgain = status.completed.get('origin-youth')?.option === 'spend'
  if (age === 12) {
    const options = [
      choice(stageChoice[index], path.youth, '你沿着小时候认得的人和做过的事学下去。有人肯替你留出一段上手机会。', { learning: 7, ties: 4 }, learningFrom(path, status, family.place)),
      choice(stageChoice[1 - index], other.child, other.result, { learning: 5, ties: 3 }, learningFrom(other, status, family.place)),
    ]
    if (wentOut) {
      options.push(choice('spend', '再跟亲友出门，仍请家里垫账', '你认得的人又多了几位。来结钱的伙计把这次开销和旧账抄在同一张纸上。', { means: -9, ties: 5 }))
      options[1] = choice('household', '回铺里帮着理货，挣回先前垫的钱', '你拿几次帮工所得还清了原来的花费，家里肯重新让你跟着学。', { learning: 5, means: 3 },
        learningFrom(paths[0], status, family.place))
      return scene('origin-youth', '家里拿来了旧账', '亲友又来约你。家里把先前垫过的钱摆到桌面，也愿意让你帮工挣回那一笔。', options, when)
    }
    const lead = family.origin.lead
    const person = lead && status.origin.people[lead.parent]
    if (index === 1 && person && person.status !== 'dead' && (!person.known || person.status === 'missing')) {
      options.unshift(choice('trace', '请照料你的人陪你去核对消息', lead.outcome, { ties: 6 }, {
        originChange: { [lead.parent]: { known: true, status: 'alive', away: true } },
      }))
      return scene('origin-youth', lead.title, lead.dilemma, options, when)
    }
    return scene('origin-youth', '小时候的事有了下文', `${path.result}这几年你还记得那一回，眼下也可以转去试试另一样事。`, options, when)
  }

  if (age === 16) {
    if (status.military) return null
    if (path.lesson && status.place !== family.place) return apprenticeshipScene(family, age, year, status)
    const options = [
      choice(stageChoice[index], path.youth, `你把先前学过的东西用在日常，渐渐能靠做${path.role}谋生。`, { means: 9, learning: 6 },
        { role: path.role, trialSkill: path.lesson?.skill }),
      choice('work', '先做短工，再打听别的营生', '你跟熟人做了些平时缺人手的活，手边渐渐能留下一点工钱。', { means: 8, ties: 3 }, { role: '雇工' }),
    ]
    if (spentAgain) {
      options.shift()
      if (status.stats.means >= 8) options.unshift(choice('clear-old-account', '先同亲友清过旧账，再去问客商缺不缺人',
        '你清了先前欠下的钱，靠亲友介绍接到一段往来跑货的差事。自己有了进项，铺账仍由家人经手。', { means: -8, learning: 6 }, { role: '行商' }))
    }
    if (path.role !== '读书人' && status.stats.means >= 13) {
      options.push(choice('school', '留出纸墨钱，继续读书', '你腾出日常做工的时间，有了机会继续进学。', { means: -13, learning: 12 }, { role: '读书人' }))
    }
    if (family.militaryOrigin) {
      options.push(choice('join', '向亲族打听入伍的门路', '你经亲族介绍进了军伍，回家时答应往后捎信。', { means: 8, health: -4 }, { military: true, role: '军士' }))
    }
    return scene('origin-livelihood', '第一份由自己选的营生', '从前认识的人给了你一个门路。你可以接下来，也可以先做别的事，再慢慢另谋去处。', options, when)
  }

  const earlier = status.completed.get('origin-youth') ?? status.completed.get('origin-childhood')
  if (spentAgain && status.completed.get('origin-livelihood')?.option !== 'clear-old-account') {
    const options = [
      choice('wait', '先向亲友说明情况，攒够再还', '你和亲友另外说好还钱的日子。眼前这趟跑货暂交旁人接手，你照旧做手头的活。', { ties: 2 }),
    ]
    if (status.stats.means >= 8) options.unshift(choice('repay', '先和亲友清掉欠账，再请他们引荐客商',
      '账上的欠款勾掉了。亲友领你去见正在找人跑货的客商，你可以往后自己再来商量。', { means: -8, ties: 7 }))
    return scene('origin-recall', '亲友带来了还未清的旧账', '从前两次垫下的花费还在账上。亲友认识一家缺跑货人手的商户，问你打算先怎么把账理清。', options, when)
  }
  const recall = originWorkRecallAt(status, when)
  if (recall) return recall
  if (!earlier) return null
  if (learnedLessons(status).length) return apprenticeshipScene(family, age, year, status)
  return scene('origin-recall', '旧日的一条门路', '最近有桩事要多跑几趟。你想起小时候认识的人和在家学过的活，或许能沿着以前的门路去办。', [
    choice(stageChoice[index], path.recall, '小时候那次记下的人与事，这一回又派上了用场。你把事情办妥，也将它的来由写进手记。', { means: 4, ties: 7 }),
    choice('elsewhere', '留着这份人情，自己另找办法', '你另问了两处，虽然多花工夫，原来的人情也还留着。', { learning: 5, health: -2 }),
  ], when)
}
