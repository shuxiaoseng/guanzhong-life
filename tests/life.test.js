import test from 'node:test'
import assert from 'node:assert/strict'
import { choose, currentScene, ending, replay } from '../game/life.js'

function walk(sequence) {
  let life = replay()
  const visits = {}
  while (currentScene(life)) {
    const scene = currentScene(life)
    visits[scene.id] = scene
    const id = sequence[scene.id] ?? scene.choices.find(choice => !choice.reason).id
    const next = choose(life, scene.id, id)
    assert.ok(next, scene.id + '/' + id)
    assert.ok(['food', 'seed', 'money', 'debt'].every(key => next[key] >= 0))
    life = next
  }
  return { life, visits }
}

test('a farm family can marry, register a child, leave seed, pay debts and finish at home', () => {
  const { life } = walk({ learn: 'seed', work: 'farm', household: 'marry', reserve: 'save', fall: 'stay', rebuild: 'sow' })
  assert.equal(life.work, '自耕')
  assert.equal(life.place, 'home')
  assert.equal(life.debt, 0)
  assert.deepEqual(life.childRegister, { status: '良人', register: '原村父家民户' })
  assert.equal(ending(life).title, '把日子种了回来')
  assert.deepEqual(replay(life.journal.map(({ event, choice }) => ({ event, choice }))), life)
})

test('postponing marriage skips child registration, and resettling yields a different ending', () => {
  const { life, visits } = walk({
    learn: 'silk', work: 'earn', household: 'wait', reserve: 'sell', fall: 'leave',
    recovery: 'wage', rebuild: 'stay', tax: 'record', old: 'teach',
  })
  assert.equal(visits.child, undefined)
  assert.equal(life.childRegister, undefined)
  assert.equal(life.place, 'town')
  assert.equal(life.work, '缫丝')
  assert.equal(life.register, '原村父家民户')
  assert.equal(life.tax, '已按现居登记')
  assert.equal(ending(life).title, '在工钱里安下一家')
})

test('the shared fall of Chang’an yields distinct local scenes and hides unavailable options', () => {
  const home = walk({ learn: 'seed', work: 'farm', reserve: 'save' }).visits
  const city = walk({ learn: 'silk', work: 'earn', reserve: 'deliver' }).visits
  assert.equal(city.fall.history, home.fall.history)
  assert.equal(home.fall.title, '去长安的路断了')
  assert.equal(city.fall.title, '城里骤然乱了')
  assert.ok(home.reserve.choices.find(choice => choice.id === 'deliver').reason)
  assert.ok(city.fall.choices.some(choice => choice.id === 'shelter'))
  assert.equal(choose(replay(), 'reserve', 'sell'), null)
})

test('every reachable decision state has an available next choice until an ending', () => {
  const visited = new Set()
  let endings = 0
  function check(life) {
    const { journal, ...state } = life
    const key = JSON.stringify(state)
    if (visited.has(key) || visited.size > 5000) return
    visited.add(key)
    const scene = currentScene(life)
    if (!scene) {
      assert.ok(ending(life))
      endings++
      return
    }

    const available = scene.choices.filter(choice => !choice.reason)
    assert.ok(available.length, scene.id)
    for (const option of available) check(choose({ ...state, journal: [] }, scene.id, option.id))
  }
  check(replay())
  assert.ok(endings > 1)
})

test('the farmer can lend seed, borrow from the Zhou family and hand the holding to the child', () => {
  const { life, visits } = walk({
    learn: 'seed', work: 'farm', household: 'marry', neighbor: 'lend', 'zhou-help': 'borrow-seed',
    reserve: 'save', fall: 'stay', recovery: 'neighbor-return', rebuild: 'sow', debt: 'zhou-pay', old: 'heir',
  })
  assert.ok(visits.neighbor && visits['zhou-help'] && visits.recovery && visits.old)
  assert.equal(life.neighborLoan, 0)
  assert.equal(life.neighborFavor, 1)
  assert.equal(life.zhouDebt, 0)
  assert.equal(life.zhouFavor, 1)
  assert.equal(life.heir, true)
  assert.equal(life.childRegister.status, '良人')
  assert.equal(life.childCare, '周家搭手')
  assert.ok(ending(life).facts.some(([label, value]) => label === '孩子' && value === '接了田界与旧账'))
})

test('the farmer can borrow a plough from a known neighbour and still finish the holding', () => {
  const { life } = walk({
    learn: 'silk', work: 'earn', household: 'wait', reserve: 'sell', fall: 'leave',
    recovery: 'borrow-plow', rebuild: 'rent', tax: 'record', old: 'teach',
  })
  assert.equal(life.plow, '借来的犁')
  assert.equal(life.work, '佃作')
  assert.equal(life.place, 'kin')
  assert.ok(ending(life).facts.some(([label, value]) => label === '农具' && value === '借来的犁'))
})

test('the farmer can shortchange a neighbour and keep found grain, then face both follow-ups', () => {
  const { life, visits } = walk({
    learn: 'seed', work: 'farm', household: 'marry', neighbor: 'short',
    'neighbor-ill': 'confess', 'found': 'keep', rumor: 'admit',
    reserve: 'save', fall: 'stay', rebuild: 'sow',
  })
  assert.equal(visits.neighbor, visits.neighbor)
  assert.ok(visits['neighbor-ill'] && visits.found && visits.rumor)
  assert.equal(life.neighborShortchanged, true)
  assert.equal(life.keptGrain, true)
  assert.equal(life.soldGrain, false)
  assert.equal(life.reputation, 29)
  assert.equal(life.neighborFavor, -1)
  assert.ok(life.journal.some(entry => entry.event === 'neighbor-ill'))
  assert.ok(life.journal.some(entry => entry.event === 'rumor'))
})
