import { phases, places, resources, scenes, world } from './story.js'

export { phases, places, resources, world }

const start = () => ({
  step: 0,
  food: 5,
  seed: 3,
  money: 4,
  debt: 0,
  place: 'home',
  field: '在手',
  work: '未成丁',
  skill: '尚未习艺',
  register: '原村父家民户',
  tax: '',
  spouse: false,
  child: false,
  kinContact: true,
  marketContact: false,
  reputation: 30,
  neighborFavor: 0,
  neighborLoan: 0,
  neighborShortchanged: false,
  keptGrain: false,
  soldGrain: false,
  zhouFavor: 0,
  zhouDebt: 0,
  plow: '自家旧犁',
  childCare: '',
  heir: false,
  journal: [],
})

export function currentScene(life) {
  const raw = scenes[life.step]
  if (!raw) return null
  return {
    ...raw,
    title: typeof raw.title === 'function' ? raw.title(life) : raw.title,
    text: typeof raw.text === 'function' ? raw.text(life) : raw.text,
    choices: raw.choices(life),
  }
}

export function choose(life, eventId, choiceId) {
  const current = currentScene(life)
  if (!current || current.id !== eventId) return null
  const choice = current.choices.find(candidate => candidate.id === choiceId)
  if (!choice || choice.reason) return null

  let step = life.step + 1
  const next = { ...life, ...choice.set }
  while ((['child', 'zhou-help'].includes(scenes[step]?.id) && !next.spouse)
    || (scenes[step]?.id === 'neighbor-ill' && !next.neighborShortchanged)
    || (scenes[step]?.id === 'rumor' && !next.keptGrain && !next.soldGrain)) step += 1
  next.step = step

  const deltas = {}
  for (const [key, difference] of Object.entries(choice.change)) {
    next[key] = Math.max(0, life[key] + difference)
    deltas[key] = next[key] - life[key]
  }
  if (next.child && !life.child) {
    next.childRegister = { status: '良人', register: life.register }
  }
  next.journal = [...life.journal, {
    event: eventId, choice: choiceId, year: current.year, title: current.title, decision: choice.title,
    result: choice.outcome, location: places[life.place], deltas, history: current.history,
  }]
  return next
}

export function replay(decisions = []) {
  let life = start()
  if (!Array.isArray(decisions)) return life
  for (const entry of decisions) {
    const next = choose(life, entry?.event, entry?.choice)
    if (!next) break
    life = next
  }
  return life
}

export function ending(life) {
  if (currentScene(life)) return null
  const farming = life.work === '自耕' || life.work === '佃作'
  return {
    title: farming ? '把日子种了回来' : '在工钱里安下一家',
    text: farming
      ? '走过乱年，你还是靠田地把日子过了下去。后来的人接过你的家计，也接过你留种、还粮和照应亲人的办法。'
      : '家里的旧田渐渐离你远了。你凭学来的本事和做活的门路安顿了这一家，后来的人也记住你曾在哪儿受到照应。',
    facts: [
      ['晚年住处', places[life.place]],
      ['留下的营生', life.work],
      ['交给后辈的事', life.legacy],
      ['仍欠的粮', life.debt ? life.debt + ' 份' : '已无欠粮'],
      ['邻里往来', life.neighborFavor > 0 ? '有借有还' : '各过各的'],
      ['亲族往来', life.zhouFavor > 0 ? '周家肯搭手' : '少有来往'],
      ['农具', life.plow],
      ['孩子', life.child ? (life.heir ? '接了田界与旧账' : '已能自立') : '无'],
      ['名声', life.reputation],
    ],
  }
}
