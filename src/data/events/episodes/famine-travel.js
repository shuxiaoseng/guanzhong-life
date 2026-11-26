import { environmentsAt } from '../../environment.js'
import { warAt } from '../../war-periods.js'
import { choice } from '../choices.js'

function reachableDestination(dynasty, date, destinations, rules) {
  return destinations?.find(place => !warAt(dynasty, date, place)?.local
    && !environmentsAt(dynasty, date, place, rules).some(disaster => disaster.severe))
}

function departure(status, young) {
  const configuration = status.rules.environment?.migration
  const route = configuration?.routes?.[status.place]
  if (!route || status.military || status.episodes?.some(episode => episode.travel)
    || status.stats.means > configuration.maximumMeans) return null
  return {
    title: '家里断了粮，只得出门',
    dilemma: `本地的粮买不起，能借到的也见了底。听说${route.destination}还有粮和活计，你们准备先往${route.via}走。`,
    options: [
      choice('depart', young ? '家里带着你动身逃荒' : '收拾轻省的东西，带家人动身',
        `你们把舍不得的家什留在了原处，先往${route.via}走。`, { means: -2, health: -4 }, {
          episodeNext: 'crossing', episodeTravel: { ...route, minimumKinTies: configuration.minimumKinTies },
        }),
    ],
  }
}

function routeBlocked(travel, place, war, date, status, dynasty, young) {
  const { environment } = status.rules
  const kin = reachableDestination(dynasty, date, travel.kin, environment)
  const preferredWork = reachableDestination(dynasty, date, travel.work?.filter(place => place !== kin), environment)
    ?? reachableDestination(dynasty, date, travel.work, environment)
  const work = preferredWork ?? travel.work?.[0] ?? travel.destination
  const options = []
  if (kin && status.stats.ties >= travel.minimumKinTies) {
    options.push(choice('seek-kin', young ? `家里决定去${kin}投亲` : `托人捎信，改去${kin}投亲`,
      `同行的人帮忙捎话，你们改往${kin}投奔亲友。`, { ties: -3, health: -3 }, {
        place, episodeNext: 'kin', episodeTravel: { destination: kin },
      }))
  }
  options.push(choice('detour', young ? `家里带着你改去${work}找活` : `改去${work}，沿路问有没有活做`,
    `你们放下了原来的去处，重新问清往${work}的路。`, { health: -6 }, {
      place, episodeNext: 'work', episodeTravel: { destination: work },
    }))
  return {
    title: '逃荒途中撞上战乱',
    dilemma: `到了${place}才知道，${war.title}已波及这里，原先要走的路过不去。${preferredWork
      ? '同行的人说别处还有暂住和找活的机会。' : '眼下只能另择一处问路，能否安顿还要到了再看。'}`,
    place, war, options,
  }
}

export function famineTravelScene(stage, episode, date, status, dynasty) {
  const young = date.age < 12
  if (stage === 'rations') return departure(status, young)

  const { travel } = episode
  const place = stage === 'crossing' ? travel.via : travel.destination
  const war = warAt(dynasty, date, place)
  if ((stage === 'crossing' || stage === 'arrival') && war?.local) {
    return routeBlocked(travel, place, war, date, status, dynasty, young)
  }
  if (stage === 'crossing') {
    return {
      title: '到了途中约好的歇脚处',
      dilemma: `你们走到${place}。这一路还能通行，有人说${travel.destination}的集上尚有小活可找。`,
      place,
      options: [
        choice('continue', young ? '家里带着你继续赶路' : '歇一脚，照原路继续走',
          `你们留了半日力气，再往${travel.destination}去。`, { health: -2 }, { place, episodeNext: 'arrival' }),
      ],
    }
  }

  const byKin = stage === 'kin'
  const situation = war?.local ? `${war.title}也波及了${place}，眼下只能先作短暂安排。` : ''
  return {
    title: byKin ? `到了${place}的亲友家` : `到${place}重新找营生`,
    dilemma: situation + (byKin
      ? '亲友答应挤出个住处，家里先商量怎么分担饭钱和杂务。'
      : '新地方的掌柜肯给几日短工。安顿下来后，能接到什么长活还得再问。'),
    place, ...(war?.local ? { war } : {}),
    options: byKin ? [
      choice('stay-with-kin', young ? '家里先在亲友家安顿' : '先投亲暂住，帮着分担用度',
        `你们在${place}有了能落脚的住处。亲友匀出一点粮，也约好了接下来各做哪些事。`,
        { health: 5, ties: 3 }, { place, episodeNext: null }),
    ] : [
      choice('take-work', young ? '家人在新地方接下短工' : '从短工做起，在新地方安身',
        `家里在${place}安顿下来，近日的活先靠给人帮工接着做。`,
        { means: 6, health: 2 }, { place, ...(!young ? { role: '雇工' } : {}), episodeNext: null }),
    ],
  }
}
