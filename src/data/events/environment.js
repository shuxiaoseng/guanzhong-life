import { choice, scene } from './choices.js'
import { randomFor } from '../../event-chances.js'
import { homeRelatives } from '../../origins.js'
import { housingWithCurrentFamily } from './adult-housing.js'
import { tangFloodWorkFact } from '../../tang-origin-life.js'

const percent = value => Math.min(100, Math.max(0, Math.round(value * 10) / 10))
function earthquakeRelatives(state, housing) {
  const atHome = state.origin ? homeRelatives(state.origin)
    : (state.parents ?? []).map(name => ({ name, loseParent: name, completes: [`bereavement-${name}`] }))
  const relatives = !housing ? atHome : housing.kind === 'shared' ? atHome.filter(relative =>
    !housing.relative || relative.name === state.origin?.people[housing.relative]?.label) : []
  return [...relatives, ...(state.partner ? [{ name: '伴侣', partner: false }] : []),
    ...(state.child ? [{ name: '孩子', child: false }] : [])]
}

export function environmentScene(environment, family, age, status) {
  const { kind, id, severe, afterDrought } = environment
  const loss = status.rules.environment.losses[kind]
  const severity = severe ? 1 : 0
  const homeImpact = severe && status.housing?.place === status.place ? { displaceHousing: true } : {}
  const cost = ratio => -Math.round(status.stats.means * Math.min(1, ratio))
  const young = age < 12
  const titleFor = title => young ? `家人决定${title}` : title
  const fields = { environment, episodeKind: kind,
    scheduleDay: environment.from, scheduleThrough: environment.through,
    ...(environment.source ? { history: environment.history, source: environment.source } : {}),
  }

  if (kind === 'drought') {
    const farming = status.role === '农人' || (!status.role && family.group === 'rural')
    const damage = cost((farming ? loss.harvestLoss : loss.marketLoss)[severity])
    const harvest = severe ? '田里大片庄稼枯了，重灾处可能颗粒无收。' : '好些庄稼长得稀，收成怕要少许多。'
    const shortage = '往来粮车变少，买同样的吃用要重新盘算。'
    const settlementText = farming
      ? severe ? '家里最重的几块地颗粒无收，垫下的种粮也没能补回来。' : '打下来的粮比往年少了一截，原先垫下的用度也得从积蓄里补。'
      : '先前定好的粮货没有到齐，家里为吃用多垫了一份钱。'
    return scene(id, farming ? '旱情伤了庄稼' : '旱情拖住了粮货',
      `久不见雨。${farming ? harvest : shortage}`, [
        choice('save', titleFor('留住种粮和口粮'), '家里先把能留的粮安排妥当。', { means: damage, health: -2 }, { settlementText }),
        choice('seek', titleFor('同街坊一起找水找粮'), '几个相熟的人家开始共担用度。', { means: damage, ties: 5, health: -4 }, { settlementText }),
      ], fields)
  }

  if (kind === 'famine') {
    const war = status.rules.wartime && status.war
    const wartimeMarkup = war ? loss.warPriceMultiplier?.[war.local ? 'local' : 'indirect'] ?? 1 : 1
    const markup = (loss.grainPriceMultiplier?.[severity] ?? 1) * wartimeMarkup
    const canBuy = status.stats.means >= Math.ceil(loss.minimumBuyMeans * markup)
    return scene(id, '连日买不到足够的粮',
      `${afterDrought ? '旱情过去了，留下的粮仍撑不上几日。' : '集上的粮货已经断了好几回。'}${markup > 1 ? '粮价也跟着涨了。' : ''}${wartimeMarkup > 1
        ? '战事耽搁了来往的粮货，粮比平时更难买。' : ''}${canBuy
        ? '买粮要花掉家里一笔钱，不买就得省着吃。' : '手头的钱不够买粮，家里只得想办法向相熟的人借。'}`, [
        canBuy ? choice('buy', titleFor('从积蓄里拿钱买粮'), '买到的粮有限，你们先保住了这几日的吃用。', {
          means: cost(loss.buyLoss[severity] * markup), health: -2,
        }) : choice('borrow', titleFor('托相熟的人家借些口粮'), '借来的粮够吃几顿，家里将来得还这份人情。', { ties: -5, health: -3 }),
        choice('ration', titleFor('把现存的粮分着吃'), '积蓄暂且留下了，但家里人这几日越来越没力气。', {
          health: -loss.rationHealthLoss[severity], ties: 2,
        }),
      ], fields)
  }

  if (kind === 'flood') {
    const floodImpact = { ...homeImpact, completes: tangFloodWorkFact(family, status) }
    return scene(id, '洪水漫进家里',
      severe ? '水漫过门槛，柜中的东西被冲散了。若先护着人撤走，家什可能所剩无几。'
        : '积水已经进了屋，有些家什还能抢出来，家里得先决定让谁往高处走。', [
        choice('evacuate', titleFor('先带家人撤到高处'), severe ? '家人到了高处。等回头看时，能留下的家什已很少。'
          : '人都到了高处，但原屋里的一些东西没能带出来。', { means: cost(loss.wealthLoss[severity]), health: -2 }, floodImpact),
        choice('salvage', titleFor('等水势缓一点，再搬出要紧的家什'), '你们保下一些家什，几个人却在泥水里耗了不少力气。', {
          means: cost(loss.salvageLoss[severity]), health: -loss.exposureHealthLoss[severity],
        }, floodImpact),
      ], fields)
  }

  const familyRisk = loss.familyLossPercent[severity]
  const healthLoss = loss.healthLoss[severity]
  const means = cost(loss.wealthLoss[severity])
  const housing = housingWithCurrentFamily(status)
  const relatives = earthquakeRelatives(status, housing)
  const hasFamily = relatives.length > 0
  return scene(id, hasFamily ? '地动后还没见齐家人' : '地动后暂且无处安身',
    hasFamily ? '屋瓦忽然响起来，门窗震得合不上。邻里陆续来到空地，家中仍有人还没碰面。'
      : '屋瓦忽然响起来，门窗震得合不上。邻里陆续来到空地，大家都要再找个住处。', [
      choice('gather', titleFor('到空处集合，托邻里一同找人'), '你们先往空处集合，彼此通报看见过谁。', {
        means, health: -Math.ceil(healthLoss / 2),
      }, { ...homeImpact, ...(hasFamily ? { familyRiskPercent: percent(familyRisk * loss.shelterRiskMultiplier) } : {}) }),
      choice('search', titleFor('同熟悉旧屋的人去打听'), '邻人陪你走了几处，先把已经见到的人点清。', {
        means, health: -healthLoss,
      }, { ...homeImpact, ...(hasFamily ? { familyRiskPercent: percent(familyRisk) } : {}) }),
    ], housing ? { ...fields, relativesAtRisk: relatives } : fields)
}

export function earthquakeOutcome(option, state, event, seed) {
  const family = event.relativesAtRisk ?? earthquakeRelatives(state)
  if (!family.length) return option
  if (!(randomFor(seed, `family-loss:${event.id}`) * 100 < option.familyRiskPercent)) {
    return { ...option, outcome: `${option.outcome}家人后来陆续找到了，都活了下来。` }
  }
  const { name, ...facts } = family[Math.floor(randomFor(seed, `family-member:${event.id}`) * family.length)]
  return { ...option, ...facts, lostRelative: name, outcome: `${option.outcome}后来人终于找齐了，${name}却没能活下来。`,
    episodeStart: { ...option.episodeStart, node: 'farewell' } }
}
