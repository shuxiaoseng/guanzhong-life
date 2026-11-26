import { choice, scene } from './data/events/choices.js'
import { tangOriginStories } from './data/events/tang-origin-stories.js'
import { presentForLocalWork } from './data/events/origin-work.js'

const stages = [
  { id: 'childhood', ages: [6, 7], effects: [{ learning: 1 }, { ties: 1 }] },
  { id: 'youth', ages: [19, 28], effects: [{ learning: 2, ties: 2 }, { means: 2 }] },
  { id: 'middle', ages: [35, 52], effects: [{ means: 3, ties: 2 }, { ties: 1 }] },
  { id: 'later', ages: [58, 90], effects: [{ ties: 2 }, { health: 2 }] },
]

export function tangOriginStoryAt(dynasty, family, date, status) {
  if (dynasty !== 'tang' || !status.rules.tangOriginStories || !status.origin || status.episodes?.length || status.war?.local
    || status.environments?.some(item => item.severe)) return null
  const story = tangOriginStories[family.id]
  if (!story) return null

  const stageIndex = stages.findIndex(({ ages }) => date.age >= ages[0] && date.age <= ages[1])
  const stage = stages[stageIndex]
  if (!stage) return null
  const prefix = `tang-origin-${family.id.toLowerCase()}`
  const id = `${prefix}-${stage.id}`
  if (status.completed.has(id)) return null

  const priorStage = stages[stageIndex - 1]
  const prior = priorStage && status.completed.get(`${prefix}-${priorStage.id}`)
  const childhood = status.completed.get(`${prefix}-childhood`)
  const youth = status.completed.get(`${prefix}-youth`)
  const home = presentForLocalWork(status, family.place)
  const mentor = story.childhoodMentor && status.origin.people[story.childhoodMentor]
  if (stage.id === 'childhood' && story.childhoodMentor && (!mentor?.known || mentor.status !== 'alive' || mentor.away)) return null
  if (stage.id === 'childhood' && !home) return null
  if (stage.id === 'youth' && !prior && !status.completed.has('origin-childhood')) return null
  if (stage.id === 'middle' && prior?.option !== 'take-part') return null
  if (stage.id === 'later' && !youth) return null

  const [title, setup, action, result, alternative, alternateResult] = story[stage.id]
  if (!home && ['youth', 'middle'].includes(stage.id)) {
    return scene(id, story.name, `从${family.place}来的行人愿替你捎个口信。想到从前在家做过的事，你想问问那边还有什么消息。`, [
      choice('write-home', '把旧事的来处写清，托人问个回音', story.away, { ties: 1 }),
      choice('leave-it', '把记得的写下来，先顾眼下的生活', '你把记得的来历留在手里，这一回没有托人上门。'),
    ], { originMemory: story.name })
  }
  let dilemma = setup
  if (stage.id === 'youth' && childhood) {
    dilemma = `${childhood.option === 'take-part' ? story.childhood[3] : story.childhood[5]} ${setup}`
  }

  // Only a person who did the work can pass on the details as their own.
  const canTeach = stage.id !== 'later' || (prior?.option === 'take-part' && home)
  const options = canTeach ? [choice('take-part', action, result, stage.effects[0])] : []
  if (stage.id === 'later' && !canTeach) {
    const recollection = {
      'take-part': story.youth[3],
      'write-home': story.away,
      'leave-it': '你把记得的来历讲给家人听。后来住到哪里、离家后靠什么过日子，也一并留下了。',
    }
    return scene(id, story.name, home
      ? '你后来没接下这件事。家人问起，你还记得第一次碰上它时的情形。'
      : `你早已在${status.place}落脚，家里有人问起从前在${family.place}那件事。`, [
      choice('leave-it', '把自己记得的那一段讲清',
        recollection[youth.option], stage.effects[1]),
    ], { originMemory: story.name })
  }
  options.push(choice('leave-it', alternative, alternateResult, stage.effects[1]))
  return scene(id, title, dilemma, options, { originMemory: story.name })
}

const floodWork = {
  ferry: {
    roles: ['船工'],
    title: '旧渡要等船重新靠岸',
    dilemma: '水已退下一些，你接过活的那处渡口暂时不能用。船家在问还有谁愿意帮着清点靠岸的用物。',
    work: '同船家等水稳了，再去清理靠岸处',
    outcome: '船家重认了能停船的地方。你把自己负责的用物点清，回头还能接一班渡。',
    leave: '把原先经手的用物交还，先去找短工',
    leaveOutcome: '你与船家交清了手头的活，停渡期间改做短工。',
  },
  performance: {
    roles: ['艺人'],
    title: '原来约好的场地还用不了',
    dilemma: '你交过活的班子捎话来，原来的场地尚不能开，剩下的东西也只够排一段短场。',
    work: '先问齐同伴，借一处干场地补演',
    outcome: '到场的人把能做的一段排了出来，原主家同意照这场来结。',
    leave: '与同伴说清这场取消，自己先找别的活',
    leaveOutcome: '同伴照实通知主家。你把自己经手的行头交还，先靠短工过日子。',
  },
}

export function tangFloodWorkFact(family, status) {
  if (!status.rules.tangOriginStories || !tangOriginStories[family.id]) return []
  const trial = status.completed.get('origin-work-completed')
  if (!trial || trial.place !== status.place || !floodWork[trial.work]?.roles.includes(status.role)) return []
  const changed = status.completed.get('last-move')
  if (changed && changed.day > trial.day) return []
  return [`tang-flood-work-${trial.work}`]
}

export function tangFloodWorkAt(family, date, status) {
  if (!status.rules.tangOriginStories || !tangOriginStories[family.id] || status.episodes?.length || status.war?.local
    || status.environments?.some(item => item.kind === 'flood')) return null
  for (const [work, profile] of Object.entries(floodWork)) {
    const fact = status.completed.get(`tang-flood-work-${work}`)
    const id = `tang-flood-follow-up-${work}`
    if (!fact || date.day - fact.day < 8 || !presentForLocalWork(status, fact.place)) continue
    if (!profile.roles.includes(status.role) || (status.completed.get(id)?.day ?? -1) >= fact.day) continue
    return scene(id, profile.title, profile.dilemma, [
      choice('help', profile.work, profile.outcome, { health: -2, ties: 3 }),
      choice('leave', profile.leave, profile.leaveOutcome, { health: 1 }, { role: '雇工' }),
    ], { originMemory: profile.title, scheduleDay: date.absoluteDay })
  }
  return null
}
