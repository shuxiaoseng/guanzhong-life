import { roleProfile } from './content/index.js'

const seasonLabels = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' }
const conditionLabels = {
  'in-hand': '在手', standing: '完好', new: '新置', bought: '新买', ploughed: '已耕',
  watered: '有水', drained: '已排水', repaired: '已修', drought: '受旱', flooded: '受淹',
  firing: '烧过', covered: '已遮盖',
}
const objectLabels = { field: '田', kiln: '窑', ox: '牛' }
const registrationLabels = { registered: '已登记', pending: '待附户', disputed: '有争' }

// 终局只读已经落下的状态：不再新增事件，也不改写前面的选择。
export function lifeEnding(state) {
  if (!state?.character || state.character.alive !== false) return null
  const death = state.character.death ?? {
    reason: 'age', year: state.clock.year, age: state.character.age,
    place: state.world.place, season: state.clock.season,
  }
  const profile = roleProfile(state.character.role)
  const partner = state.household.partnerId
    ? state.people[state.household.partnerId]?.name ?? '已成家'
    : '未成家'
  const children = state.household.children?.length ?? 0
  const belongings = Object.values(state.objects)
    .filter(object => object.id !== 'home')
    .map(object => `${objectLabels[object.id] ?? object.id}（${conditionLabels[object.condition] ?? object.condition ?? '旧物'}）`)
  const openObligations = Object.values(state.obligations)
    .filter(item => item.status !== 'settled' && item.status !== 'closed')
    .map(item => item.note || item.kind)
  const publicEvents = (state.world.public ?? []).map(item => item.title)
  const choices = state.journal.filter(entry => entry.eventId !== 'life-end').length
  const age = death.age ?? state.character.age
  const office = state.character.office ?? { status: 'none' }
  const officeFacts = office.status === 'none' ? [] : [['官职', (office.title ?? '在任') + (office.rank ? ` · ${office.rank}` : '')]]

  return {
    title: death.reason === 'age' ? '寿终' : '伤病没有再起来',
    text: death.reason === 'age'
      ? `你活到 ${age} 岁，在${death.place ?? state.world.place}合上了眼。田、欠约、熟人和没说完的话，都留给后来的人。`
      : `伤病拖了这些日子，到 ${age} 岁这年终究没有再来。家里把该交代的事一件件交代完，日子还要往下过。`,
    facts: [
      ['享年', `${age} 岁`],
      ['卒年', `公元 ${death.year ?? state.clock.year} 年 · ${seasonLabels[death.season] ?? '冬'}`],
      ['卒地', death.place ?? state.world.place],
      ['营生', profile?.label ?? state.character.role],
      ['身份', `${state.household.legalStatus} · ${registrationLabels[state.household.registration.status] ?? state.household.registration.status}`],
      ...officeFacts,
      ['名声', state.character.reputation],
      ['伴侣', partner],
      ['子女', children ? `${children} 个` : '无'],
      ['家业', belongings.length ? belongings.join('、') : '无'],
      ['未了欠约', openObligations.length ? openObligations.join('、') : '无'],
      ['亲历大事', publicEvents.length ? publicEvents.join('、') : '无'],
      ['手记', `${choices} 次抉择`],
    ],
  }
}
