import { choice, scene } from './choices.js'
import { randomFor } from '../../event-chances.js'
import { wartimeRulesFor, warImpactPercent } from '../../war-exposure.js'

const merchantRoles = new Set(['店主', '行商', '船工'])
const scribeRoles = new Set(['读书人', '书坊伙计', '代书', '塾师', '举人', '贡举及第者', '明经及第者', '军需书手'])

export function globalWarImpact(war, status, family, age, seed) {
  const id = `wartime-impact-${war.id}`
  if (status.completed.has(id)) return null
  const config = wartimeRulesFor(war, status.rules.wartime)
  if (!(randomFor(seed, id) * 100 < warImpactPercent(war, status, family))) return null
  const from = war.local?.from ?? war.from
  const through = war.local?.through ?? war.through
  const duration = through - from + 1
  const delay = war.local ? config.localDelayDays : config.indirectDelayDays
  const span = Math.max(1, Math.min(duration, delay ?? 1))
  const scheduleDay = from + Math.floor(randomFor(seed, `${id}:arrival`) * span)

  const young = age < 12
  const trade = merchantRoles.has(status.role) || (!status.role && family.group === 'trade')
  const writing = scribeRoles.has(status.role) || (!status.role && family.group === 'learning')
  const title = trade ? '战事扰了来往的买卖' : writing ? '战事打乱了书信往来' : '战事牵动了家里的吃用'
  const context = war.local ? `${war.title}波及附近。` : `${war.title}打乱了外地的交通和供给。`
  const detail = trade
    ? '早先订好的一批货迟迟不到，送货人托人来说，原先的日子已经赶不上了。'
    : writing ? '过路人比往常少，几家托你们留意的信一直没送到。'
      : '邻里说往来的粮车少了，买同样的粮食要多花一点，家里商量怎么过接下来的日子。'
  const local = Boolean(war.local)
  const firstCost = local ? -8 : -5
  const secondCost = local ? -9 : -6
  const healthCost = local ? -2 : -1
  const first = trade ? '把几笔急单重新排一遍' : writing ? '先把未到的信一封封记清' : '把余粮和用度重新分一分'
  const second = trade ? '同熟客和别家铺子商量周转' : writing ? '请街坊互相捎信' : '同相熟的人家互通余粮'
  return scene(id, title, context + detail, [
    choice(young ? 'stay-home' : 'hold', young ? `家里想先${first}` : first,
      '家里把要紧的事先处理了一遍，能缓一缓的先缓下。', { means: firstCost, learning: 3, health: healthCost }),
    choice(young ? 'seek-kin' : 'aid', young ? `家里打算${second}` : second,
      '几户人家说定谁能帮上忙，先过眼下几日。', { means: secondCost, ties: 5, health: healthCost }),
  ], { majorCrisis: true, war, scheduleDay, scheduleThrough: through })
}

export function wartimeScene(id, war, age) {
  if (id === 'wartime-recruit') {
    return scene(id, '本地张榜募人', `${war.title}仍未结束。附近传来募人的消息，街坊开始盘算家里的活该托给谁。`, [
      choice('enlist', '报上名字，回家交代营生', '你的名字先被记了下来。', { means: 8 }, { military: true, role: '军士' }),
      choice('hold', '留下照应家里', '你回来清点余粮，和街坊约好互相通报消息。', { health: 2, ties: 3 }),
    ], { majorCrisis: true, war })
  }
  const young = age < 12
  const local = Boolean(war.local)
  return scene(id, '往来的粮货迟了', `${war.title}波及附近。常走的路有几处过不去，粮货迟迟不到，邻里商量怎么支应。`, [
    choice(young ? 'stay-home' : 'hold', young ? '家里先分一分现有吃用' : '把手头的钱粮先理一遍', '家里重新排了近几天的吃用。', { means: local ? -7 : -4, learning: 2, health: local ? -2 : 0 }),
    choice(young ? 'seek-kin' : 'aid', young ? '家里托邻人一起打听' : '和邻里约好互相照应', '几户人家接上了消息，也约好互相帮忙。', { means: local ? -9 : -6, ties: 6, health: local ? -2 : 0 }),
  ], { majorCrisis: true, war })
}
