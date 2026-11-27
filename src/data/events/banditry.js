import { randomFor, rollsEvent } from '../../event-chances.js'
import { choice, risk, scene } from './choices.js'

const travelRole = (status, family) => status.rules.banditry.travellingRoles.includes(status.role)
  || (!status.role && family.group === 'trade')
const ruralContext = (status, family) => family.group === 'rural'
  || ['农人', '樵夫', '牧人'].includes(status.role)
const townContext = (status, family) => ['trade', 'service', 'craft'].includes(family.group)
  || ['店主', '雇工', '账房', '匠人', '行商', '船工', '书坊伙计', '代书'].includes(status.role)

export function banditryPercent(family, age, status, war) {
  const config = status.rules.banditry
  if (!config || status.military || age < config.fromAge || age > config.throughAge) return 0
  const previous = status.completed.get('last-conflict') ?? status.completed.get('road-bandits')
  if (previous && age - previous.age < config.minimumAgeGap) return 0
  const travelling = travelRole(status, family)
  const base = config.percent[travelling ? 'traveller' : 'settled']
  const region = config.regions[status.place] ?? 1
  const disruption = war ? config.wartimeMultiplier[war.local ? 'local' : 'indirect'] : 1
  const famine = status.environments?.some(event => event.kind === 'famine') ? config.famineMultiplier : 1
  return Math.min(config.maximumPercent, base * region * disruption * famine)
}

// 真实战事波及本地时，先按战事给一类“战时麻烦”；其余仍按身份/地方抽。
const WAR_KINDS = {
  'an-shi': ['stragglers', 'war-foragers', 'war-refugees', 'war-pressgang'],
  'huang-chao': ['war-refugees', 'war-foragers', 'war-pressgang'],
  'tibetan-changan': ['war-foragers', 'stragglers'],
  jingyuan: ['war-foragers', 'stragglers'],
  jingnan: ['war-foragers', 'war-pressgang', 'stragglers'],
  tumu: ['stragglers', 'war-foragers'],
  'coastal-raids': ['war-coastal-raiders', 'war-refugees'],
  'ming-qing': ['war-foragers', 'stragglers', 'war-refugees'],
}

export function banditryKind(family, status, war, seed, age) {
  const warKinds = war?.local && age >= 16 ? WAR_KINDS[war.id] : null
  if (warKinds && randomFor(seed, `war-conflict:${war.id}:${age}`) < 0.72) {
    return warKinds[Math.floor(randomFor(seed, `war-kind:${war.id}:${age}`) * warKinds.length)]
  }
  if (travelRole(status, family)) return 'road-bandits'
  const kinds = []
  if (war?.local && age >= 16) kinds.push('stragglers')
  if (ruralContext(status, family)) kinds.push('grain-levy', 'night-theft')
  else if (townContext(status, family)) kinds.push('market-toughs', 'night-theft')
  else kinds.push('night-theft')
  return kinds[Math.floor(randomFor(seed, `conflict-kind:${age}`) * kinds.length)]
}

const conflict = { completes: ['last-conflict'] }

// 武力越高，冲突里受伤/死亡越轻；不改变选项本身，只改界面显示的死亡/伤病概率。
function mitigate(riskValue, status) {
  const config = status.rules.banditry?.forceMitigation
  if (!config) return riskValue
  const force = Math.max(0, (status.stats.force ?? config.baseline) - config.baseline)
  return {
    ...riskValue,
    death: Math.max(config.minimumDeath, riskValue.death - force * config.deathPerPoint),
    lasting: Math.max(config.minimumLasting, riskValue.lasting - force * config.lastingPerPoint),
  }
}

function roadScene(family, age, status, war) {
  const traveller = travelRole(status, family)
  const context = war?.local ? '战事使沿路的巡查松了，几户人家都劝你别独行。'
    : status.environments?.some(event => event.kind === 'famine') ? '缺粮以后，路上讨食和拦人的人渐渐多了。' : ''
  const resistance = mitigate(risk(status.rules, 'banditFight', '遭劫抵抗时身亡', '同行把你带到村里，你带着伤住下，许久才恢复。'), status)
  return scene('road-bandits', traveller ? '赶路时有人拦下了行囊' : '归家路上遇见拦路人',
    context + '前头几个人拿着棍棒堵住小路，指着随身的钱袋。附近有条岔路，但绕过去会耽误归程。', [
      choice('pay', '交出一些钱物，先求平安', '你留下了一些钱物，退到有人家的地方，先托人给家里报信。', { means: -Math.min(12, Math.max(2, Math.ceil(status.stats.means * 0.2))) }, conflict),
      choice('escape', '看准空隙，绕岔路离开', '你沿岔路退开，等到前方有同行的人才继续走。', { health: -2 }, {
        ...conflict,
        success: { key: 'bandit-escape', failure: {
          outcome: '岔路被人追上，你丢下了部分钱物，带着擦伤退到附近村子。', effects: { means: -9, health: -6 },
        } },
      }),
      choice('fight', '护住钱物，冒险抵抗', '你和同行的人护住行囊，等拦路人散去才收拾东西离开。', { health: -4 }, { ...conflict, risk: resistance }),
    ], { episodeKind: 'banditry', ...(war?.local ? { war } : {}) })
}

function nightTheftScene(status) {
  const loss = Math.min(10, Math.max(2, Math.ceil(status.stats.means * 0.15)))
  const options = [
    choice('shout', '喊醒邻人，点灯把人惊走', '几户人家点起灯，贼从后墙翻出去。你清点了一遍，只少了些零碎。', { means: -1, ties: 4 }, conflict),
    choice('chase', '追出去，把东西夺回来', '你追到巷口，和对方扭打了一阵。东西抢回一半，身上也带了伤。', { health: -3 }, {
      ...conflict,
      risk: mitigate(risk(status.rules, 'nightTheft', '夜盗中身亡', '你追到巷口，被对方打伤，邻人赶来才把人惊走。'), status),
    }),
    choice('let-go', '先护住家人，丢些东西', '你守住里屋，等外头没动静才出去。丢的钱物要些日子才补得回来。', { means: -loss }, conflict),
  ]
  if ((status.stats.force ?? 0) >= 55) {
    options.push(choice('guard', '提棍守在门后，等他翻进来', '你守在门后，等那人的脚落地才动手。邻人听见动静也点了灯。', { health: -1 }, {
      ...conflict,
      success: { key: 'night-guard', failure: {
        outcome: '那人比你想的壮实，挨了一棍仍挣脱了，你也被他推倒。', effects: { health: -5, means: -3 },
      } },
    }))
  }
  return scene('night-theft', '夜里有贼翻进了院子',
    '睡到半夜，院墙那边有响动。家里的钱物和刚收的粮都放在外间，邻家隔着一道墙。', options)
}

function grainLevyScene(status) {
  const loss = Math.min(18, Math.max(4, Math.ceil(status.stats.means * 0.2)))
  const options = [
    choice('pay', '交出一部分粮，先打发走', '你家量出一部分粮装上车。人走后，村里重新核了各家的余粮。', { means: -loss, ties: 2 }, conflict),
    choice('hide', '把粮藏起来，推说没有', '你把要紧的粮挪到后屋。他们翻了几处，没找到多少，骂了几句才走。', {}, {
      ...conflict,
      success: { key: 'grain-hide', failure: {
        outcome: '他们看出后屋的痕迹，把藏起来的粮翻出一半，还砸坏了几件家什。', effects: { means: -14, health: -3 },
      } },
    }),
    choice('elders', '请里正和长辈出面', '里正把各家的难处说了一遍。来的人收了很少一点，留话说下回还来。', { means: -3, ties: 5 }, conflict),
    choice('resist', '护住粮袋，不肯交', '你挡在仓门前，村里几个后生也围过来。对方骂了一阵，终究没有动手。', { health: -2 }, {
      ...conflict,
      risk: mitigate(risk(status.rules, 'grainLevy', '护粮时身亡', '你被打伤，粮也被抢走一部分，村里人把你抬回去。'), status),
    }),
  ]
  if ((status.stats.intellect ?? 0) >= 55) {
    options.push(choice('scatter', '把粮分几处藏，留一处给他们翻', '你让各家把粮分开藏，仓里只留一小堆。他们翻到那堆，装了车便走了。', { ties: 1 }, {
      ...conflict,
      success: { key: 'grain-scatter', failure: {
        outcome: '他们问出了另外两处，把粮翻走大半，还把仓门砸坏了。', effects: { means: -16, health: -2 },
      } },
    }))
  }
  if ((status.stats.force ?? 0) >= 55) {
    options.push(choice('guard', '带后生守仓，不让他们进门', '你带几个后生把仓门顶住。对方试了试，见占不到便宜，骂着走了。', { ties: 4 }, {
      ...conflict,
      success: { key: 'grain-guard', failure: {
        outcome: '他们撞开仓门，你和后生都受了伤，粮也被搬走一部分。', effects: { health: -5, means: -12 },
      } },
    }))
  }
  return scene('grain-levy', '持械的人来村里要粮',
    '几辆空车停在村口，来的人说要借粮，留下话：不给就自己进仓搬。里正和几家长辈都在场。', options)
}

function marketToughsScene(status) {
  const fee = Math.min(8, Math.max(2, Math.ceil(status.stats.means * 0.08)))
  const options = [
    choice('pay', '先给钱，保住摊位', '你数出钱递过去，他们记下摊位才走。旁边的摊主叹了口气。', { means: -fee }, conflict),
    choice('elders', '找行会和里正评理', '行会的人出面问了话，那几个人说改日再来，摊位暂时安稳。', { means: -1, ties: 4 }, conflict),
    choice('refuse', '当众拒绝', '你把钱袋收起来，周围的人也让开。对方推了摊位一把，撂下话走了。', { health: -2, ties: 3 }, {
      ...conflict,
      risk: mitigate(risk(status.rules, 'marketToughs', '争执中身亡', '你被推倒，磕在摊角上，躺了些日子才起身。'), status),
    }),
  ]
  if ((status.stats.intellect ?? 0) >= 55) {
    options.push(choice('expose', '当众问清他们凭什么收钱，拉去见里正', '你把话一条条问清，围观的人也不散了。他们见势不对，说改日再来。', { ties: 3 }, {
      ...conflict,
      success: { key: 'market-expose', failure: {
        outcome: '他们咬定是替人办事，围观的摊主不敢作证，你反被推搡了一阵。', effects: { health: -3, ties: -2 },
      } },
    }))
  }
  if ((status.stats.force ?? 0) >= 55) {
    options.push(choice('force-out', '把领头的扭去见里正', '你抓住领头的胳膊，让旁边的人去叫里正。剩下几个没敢动手。', { ties: 3 }, {
      ...conflict,
      success: { key: 'market-force', failure: {
        outcome: '对方几个人一起上手，你挨了几下，还是让他们跑了。', effects: { health: -4, ties: -1 },
      } },
    }))
  }
  return scene('market-toughs', '摊前来了收“地皮钱”的人',
    '几个人在摊前站住，说这条街的摊位都要交一份钱，不交就天天来搅生意。旁边的摊主都低着头。', options)
}

function warForagersScene(status, war) {
  const loss = Math.min(16, Math.max(4, Math.ceil(status.stats.means * 0.18)))
  const options = [
    choice('pay', '先交出一部分粮，把人打发走', '你家量出粮装上车。人走后，村里重新核了各家的余粮。', { means: -loss, ties: 2 }, conflict),
    choice('hide', '把粮藏进地窖，推说没有', '你把要紧的粮挪进地窖，村里人互相遮掩。他们翻了几处，骂着走了。', {}, {
      ...conflict,
      success: { key: 'war-hide', failure: {
        outcome: '他们看出地窖的痕迹，把藏起来的粮翻出一半，还砸坏了几件家什。', effects: { means: -14, health: -3 },
      } },
    }),
    choice('resist', '护住粮袋，不肯交', '你挡在仓门前，村里几个后生也围过来。对方骂了一阵，终究没有动手。', { health: -3 }, {
      ...conflict,
      risk: mitigate(risk(status.rules, 'warForagers', '乱兵搜粮时身亡', '你被打伤，粮也被抢走一部分，村里人把你抬回去。'), status),
    }),
  ]
  if ((status.stats.force ?? 0) >= 55) {
    options.push(choice('stand', '带村里后生守在仓门前', '你让各家把粮袋挪到一处，自己带人守在门口。对方看了看，没再往里闯。', { ties: 4 }, {
      ...conflict,
      success: { key: 'war-stand', failure: {
        outcome: '对方仗着人多往里冲，你拦在前头被打伤，粮还是被抢走一些。', effects: { health: -5, means: -10 },
      } },
    }))
  }
  return scene('war-foragers', '一队乱兵进村翻粮',
    `${war?.title ?? '战事'}波及附近，一队人进了村，挨家翻粮，说前头还等着吃饭。`, options, war ? { war } : {})
}

function warRefugeesScene(status, war) {
  return scene('war-refugees', '逃难的人挤在村口',
    `${war?.title ?? '战事'}一起，村口来了不少逃难的人，有老人也有孩子，问能不能换一口吃的。`, [
      choice('share', '分出一些粮，能帮多少帮多少', '你分出些粮和旧衣。他们临走时把带来的消息说了一遍，村里人记下了。', { means: -5, ties: 6 }, conflict),
      choice('trade', '用粮换他们带来的盐和布', '你换了几样家里正缺的东西。他们临走时问清了前头的路。', { means: 2, ties: 2 }, conflict),
      choice('close', '先关上门，等他们走', '你把门掩上，等到外头安静才出去。村里有人说你心硬，也有人说先顾自家。', { ties: -3 }, conflict),
    ], war ? { war } : {})
}

function warPressgangScene(status, war) {
  const fee = Math.min(10, Math.max(2, Math.ceil(status.stats.means * 0.1)))
  const options = [
    choice('hide', '躲进亲戚家，等这阵过去', '你在亲戚家躲了几天，外头的名册换了一回。', {}, {
      ...conflict,
      success: { key: 'war-hide', failure: {
        outcome: '他们还是找到了你，把你记进名册，带去了营里。', effects: { health: -4 }, military: true, role: '军士',
      } },
    }),
    choice('pay', '凑钱买脱，先保住家里', '你凑了些钱递过去，名册上把你的名字划了。', { means: -fee, ties: -2 }, conflict),
    choice('go', '跟他们走，至少家里少一张嘴', '你被记进名册，回家交代了营生，随队走了。', { means: 6 }, { ...conflict, military: true, role: '军士' }),
  ]
  if ((status.stats.force ?? 0) >= 55) {
    options.push(choice('vault', '翻过后墙，从巷子另一头绕出去', '你趁守巷口的人转身，翻墙进了邻家后院，等到天黑才回家。', { health: -1 }, {
      ...conflict,
      success: { key: 'pressgang-vault', failure: {
        outcome: '墙头湿滑，你摔了下来，被守巷口的人看见，还是记进了名册。', effects: { health: -5 }, military: true, role: '军士',
      } },
    }))
  }
  return scene('war-pressgang', '街上在拉夫',
    `${war?.title ?? '战事'}吃紧，街上有人拿着名册拉夫，见着青壮就记名字。巷口还有人守着。`, options, war ? { war } : {})
}

function warCoastalRaidersScene(status, war) {
  return scene('war-coastal-raiders', '海上来的人上了岸',
    `${war?.title ?? '沿海战事'}未平，海上来的人上了岸，沿街抢东西，远处已经起了烟。`, [
      choice('flee', '带着家人往内陆撤', '你带上能拿的东西，随人群往内陆走了一段，等消息稳了才回来。', { means: -6, health: -2, ties: 3 }, conflict),
      choice('hide', '把门堵上，躲进里屋', '你们把门堵住，等到外头没了动静才出来。', {}, {
        ...conflict,
        success: { key: 'war-raider-hide', failure: {
          outcome: '他们撞开门，抢走了值钱的东西，还打伤了家里的人。', effects: { means: -12, health: -6 },
        } },
      }),
      choice('resist', '和乡邻一起把他们赶下岸', '你和乡邻拿了棍棒守在巷口。对方退回了船上，也有人受了伤。', { health: -4, ties: 6 }, {
        ...conflict,
        risk: mitigate(risk(status.rules, 'warRaiders', '倭寇劫掠中身亡', '你被砍伤，乡邻把你抬回去，养了很久。'), status),
      }),
    ], war ? { war } : {})
}

function stragglersScene(status) {
  const food = Math.min(10, Math.max(3, Math.ceil(status.stats.means * 0.12)))
  const options = [
    choice('feed', '给些粮，让他们快走', '你家拿出些干粮。他们吃完，问清往大路的方向，起身走了。', { means: -food, ties: 2 }, conflict),
    choice('hide', '把粮藏起来，等他们走', '你把剩下的粮挪进地窖，村里人轮流在村口看着。天黑前他们离开了。', {}, {
      ...conflict,
      success: { key: 'straggler-hide', failure: {
        outcome: '他们摸进院子，把能带的干粮都拿走了，还打翻了灶上的锅。', effects: { means: -12, health: -4 },
      } },
    }),
    choice('report', '报给保长和巡检', '保长带人过来问话。散兵散了，村里的粮也没有再少。', { ties: 4, health: -2 }, {
      ...conflict,
      risk: mitigate(risk(status.rules, 'stragglers', '乱兵中身亡', '你去报信的半路遇上另一股散兵，挨了打，回来躺了很久。'), status),
    }),
  ]
  if ((status.stats.intellect ?? 0) >= 55) {
    options.push(choice('talk', '先问清他们是哪一营的，再用话把他们引到保长那边', '你问清他们的来路，说保长那里能登记名册、换口粮。几个人半信半疑地去了。', { ties: 2 }, {
      ...conflict,
      success: { key: 'straggler-talk', failure: {
        outcome: '他们听出你在拖延，反倒闯进院子拿走了干粮。', effects: { means: -10, health: -3 },
      } },
    }))
  }
  return scene('stragglers', '几个溃兵在村口要吃的',
    '战事刚过，几个散兵在村口坐下，说只要一口吃的。保长不在，村里人都不敢先开口。', options)
}

export function banditryScene(family, age, status, war, seed) {
  if (!rollsEvent(seed, age, 'road-bandits', banditryPercent(family, age, status, war))) return null
  const kind = banditryKind(family, status, war, seed, age)
  if ((status.authority ?? 0) >= 2 && ['night-theft', 'grain-levy', 'market-toughs', 'road-bandits'].includes(kind)) return null
  if (kind === 'night-theft') return nightTheftScene(status)
  if (kind === 'grain-levy') return grainLevyScene(status)
  if (kind === 'market-toughs') return marketToughsScene(status)
  if (kind === 'stragglers') return stragglersScene(status)
  if (kind === 'war-foragers') return warForagersScene(status, war)
  if (kind === 'war-refugees') return warRefugeesScene(status, war)
  if (kind === 'war-pressgang') return warPressgangScene(status, war)
  if (kind === 'war-coastal-raiders') return warCoastalRaidersScene(status, war)
  return roadScene(family, age, status, war)
}
