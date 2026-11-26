import { apprenticeships } from './data/origin-apprenticeships.js'
import { calendarDay } from './life-date.js'
import { choice, scene } from './data/events/choices.js'
import { ferryLedgerRecallAt, ferryLedgerTrial } from './data/events/ferry-ledger.js'
import { originWorkRecallAt } from './data/events/origin-work.js'

const knowledgeRoles = new Set(['读书人', '代书', '书坊伙计', '塾师', '店主', '行商', '账房', '医者', '通译', '乐工', '举人', '贡举及第者', '明经及第者'])
const practiceStat = lesson => knowledgeRoles.has(lesson.role) ? { intellect: 2 } : { force: 2 }

const ordinaryWork = choice('work', '先做短工，再打听别的营生',
  '你跟熟人做了些平时缺人手的活，手边渐渐能留下一点工钱。', { means: 8, ties: 3 }, { role: '雇工' })

export function learnedLessons(status) {
  return ['origin-youth', 'origin-childhood'].flatMap(id => {
    const lesson = status.completed?.get(id)?.lesson
    return lesson && apprenticeships[lesson.skill] ? [lesson] : []
  })
}

export function learnedUse(status, use) {
  return learnedLessons(status).some(lesson => apprenticeships[lesson.skill].use === use)
}

export function ferryContactAt(status) {
  return !status.war?.local && !status.environments?.some(disaster => disaster.kind === 'flood' && disaster.severe)
    && !status.completed?.has('origin-ferry-help') && learnedLessons(status)
    .some(lesson => lesson.skill === 'ferry' && lesson.place === status.place)
}

export function learnedLivelihoods(status) {
  const options = []
  for (const { skill, place, mentor } of learnedLessons(status)) {
    const lesson = apprenticeships[skill]
    if (skill === 'ferry' && place !== status.place) continue
    if (options.some(option => option.id === skill)) continue
    const contact = status.origin?.people[mentor]
    const familiar = place === status.place && (mentor === 'neighbor'
      || (contact?.known && contact.status === 'alive' && !contact.away))
    const title = familiar ? lesson.work : `凭学过的${lesson.label}另找一份活`
    options.push(choice(skill, title,
      `你先从做得了的活开始，后来渐渐能靠做${lesson.role}挣钱。`, { means: 8, learning: 5 }, { role: lesson.role }))
  }
  return options
}

const situations = {
  harvest: {
    title: '湿过的一袋种粮', detail: '一袋种粮进了水。邻人原打算全倒掉，拿家用的钱另买。',
    act: '把受潮的和还能用的分开', outcome: '能用的种粮另留了一袋。邻人省下一笔种钱，匀了一些种给你。',
    effects: { means: 5, ties: 2 },
  },
  craft: {
    title: '等着修好的旧物', detail: '街坊用惯的器具坏了。整件另买要等集日，他想先问还能不能修。',
    act: '先辨清损坏的地方，再照旧法修补', outcome: '旧物赶在下一次要用前修整妥当。街坊留下工钱，也问你下次肯不肯接类似的活。',
    effects: { means: 7, health: -2 },
  },
  animals: {
    title: '车队临行前换马', detail: '车队只剩两匹可换的马。车主想在出发前找个识马的人帮忙过目。',
    act: '替车主查清草料和马的状况', outcome: '车主改用了状态较稳的马，留给你一份过目钱，答应有空车时也能捎一程行李。',
    effects: { learning: 3, means: 5 },
  },
  journey: {
    title: '两户人家在问路', detail: '两户人家想在天黑之前把包裹带到歇脚处，手中写的路名却对不上。',
    act: '把路名和下一处歇脚的时辰问清', outcome: '大家避开一段走不通的路。有人替你带了随身家什，你也赶在夜里以前办完了事。',
    effects: { health: 4, ties: 3 },
  },
  market: {
    title: '集上有两份不一样的货单', detail: '一位熟人从集市回来说，按送来的单子付钱，有一批货要多算一遍。',
    act: '同他按货签点明实物', outcome: '多写的一份被划去。熟人只付实际收到的货，顺便把答应替你留的东西交来。',
    effects: { means: 6, learning: 2 },
  },
  ferry: {
    title: '有人急着过旧渡', detail: '下一班渡船要等很久。同行的人有封信今天要送到对岸，正为没法成行着急。',
    act: '问小时候认识的船家是否有顺路船', outcome: '熟船家卸完货正要返航，捎你们一道过河。那封信在天黑前送到了对岸。',
    effects: { health: 5, ties: 4 },
  },
  ledger: {
    title: '旧账里多出一笔钱', detail: '有人拿着两张字据来问你。柜上的账把已经付过的那一笔也算进了欠款。',
    act: '按旧账的记法逐笔核对凭据', outcome: '对方重新对过实收，划掉重记的欠款。两边各留一份改过的账，这一笔不用再付。',
    effects: { means: 6, learning: 3 },
  },
  records: {
    title: '一封收信人看不懂的信', detail: '街坊拿来一封旧信，只认出一处地名。他想弄清是谁捎来的，该往哪里回话。',
    act: '照旧例核落款，再把信读给他听', outcome: '你顺着落款找齐了托信人和地址。街坊当天就托熟人回话，也请你把地址抄了一份留存。',
    effects: { ties: 6, learning: 3 },
  },
  care: {
    title: '邻家需要人接手照料', detail: '邻居要外出请医，屋里还有老人等人送饭。来替班的人没弄清东西都收在哪儿。',
    act: '把用物、饭食和要交代的事写清', outcome: '照护的人接上了手。邻人请到医者回来时，老人已经吃过饭，也找得到要用的东西。',
    effects: { ties: 7, health: -1 },
  },
  performance: {
    title: '台上缺了一段过场', detail: '班里临时换了人，原先的人都没来得及把这段过场交代完。',
    act: '替熟班把记得的过场接起来', outcome: '那段过场接了上去。台前没误时辰，班主后来请你再带后生顺一遍。',
    effects: { ties: 5, means: 4 },
  },
}

export function apprenticeshipScene(family, age, year, status) {
  const when = { scheduleDay: calendarDay(year, 2, 1) }
  const learned = learnedLessons(status)
  if (age === 8 || age === 12) {
    const opportunities = Object.entries(family.origin.apprenticeships ?? {}).flatMap(([mentor, skill]) => {
      const person = status.origin.people[mentor]
      const lesson = apprenticeships[skill]
      if (!lesson || !person?.known || person.status !== 'alive' || person.away || !status.origin.care.includes(mentor)) return []
      const practiced = learned.some(entry => entry.mentor === mentor && entry.skill === skill)
      const outcome = skill === 'ferry' ? `${person.label}在岸边教你系缆，也把在这一带靠岸的几位船家介绍给你。`
        : `${person.label}给你留出一小段活，让你亲手试了一遍。此后再碰到${lesson.label}里的相似事情，你认得出该从哪儿着手。`
      const path = choice(mentor, `${practiced ? '接着跟' : '跟'}${person.label}学${lesson.task}`,
        outcome,
        { learning: practiced ? 7 : 6, ties: 3, ...practiceStat(lesson) }, { originLesson: { skill, mentor, label: person.label } })
      return [{ person, path }]
    })
    const options = opportunities.map(({ path }) => path)
    options.push(choice('outside', '请识字的邻人教你读一张旧信',
      '邻人教你认了落款和几个常用的字。你答应得空替人捎话，下次还可以拿新碰到的字来问。',
      { learning: 7, means: -2 }, { originLesson: { skill: 'letters', mentor: 'neighbor', label: '邻人' } }))
    if (!opportunities.length) options.push(choice('help-home', '先照应住处眼下的家事',
      '你替照料你的人收拾了一会儿住处，又跟相熟的邻人捎了话。', { health: 2, ties: 3 }))
    const people = opportunities.map(({ person }) => `${person.label}平日${person.job}。`).join('')
    const id = age === 8 ? 'origin-childhood' : 'origin-youth'
    const title = age === 8 ? '家里第一次问你的主意' : '这几年学哪一门'
    const dilemma = people ? `${people}家里肯腾出工夫教你，邻里也愿意带你认几个字。`
      : '原来照料你的人眼下腾不开身。你可以先帮忙收拾住处，也可以去邻里问几个字。'
    return scene(id, title, dilemma, options, when)
  }

  if (age === 16) {
    if (status.military) return null
    const options = learnedLivelihoods(status).map(option => ({ ...option, trialSkill: option.id }))
    const ledgerIndex = options.findIndex(option => option.id === 'ferryLedger')
    const trial = ledgerIndex >= 0 && ferryLedgerTrial(family, status)
    if (trial) options[ledgerIndex] = trial
    options.push(ordinaryWork)
    if (status.stats.means >= 13 && !options.some(option => option.role === '读书人')) options.push(choice('school',
      '留出纸墨钱，继续读书', '你腾出做工的时间，有了继续进学的机会。', { means: -13, learning: 12 }, { role: '读书人' }))
    if (family.militaryOrigin) options.push(choice('join', '去问招募的人还缺不缺人手', '你应募进了军伍，回家时答应往后捎信。',
      { means: 8, health: -4 }, { military: true, role: '军士' }))
    return scene('origin-livelihood', '第一份由自己选的营生', '这些年学过的东西足够你打听一份活。你也可以去做别的，再慢慢另择营生。', options,
      trial ? { ...when, episodeKind: 'ferryLedgerTrial' } : when)
  }

  if (age !== 24) return null
  const recall = ferryLedgerRecallAt(status, when) ?? originWorkRecallAt(status, when)
  if (recall) return recall
  const lesson = learned.find(entry => entry.skill !== 'ferry' || ferryContactAt(status))
  if (!lesson) return null
  const subject = apprenticeships[lesson.skill]
  const encounter = situations[subject.use]
  return scene('origin-recall', encounter.title, `${encounter.detail}你想起小时候跟${lesson.label}学过${subject.label}。`, [
    choice(lesson.skill, encounter.act, encounter.outcome, encounter.effects,
      lesson.skill === 'ferry' ? { completes: ['origin-ferry-help'] } : {}),
    choice('elsewhere', '把事交给对方，再去办自己的活', '你把已知情况说清楚，依旧赶得上自己约好的差事。', { means: 2 }),
  ], when)
}
