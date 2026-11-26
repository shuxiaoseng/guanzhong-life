import assert from 'node:assert/strict'
import test from 'node:test'
import { roleEvents } from '../src/data/events/index.js'
import { lifeChances } from '../src/data/life-config.js'
import { dailyLife } from '../src/daily-life.js'

const ids = ['teacher-month-exam', 'school-repair', 'professor-lecture', 'registrar-register', 'assistant-grain',
  'magistrate-lawsuit', 'magistrate-tax', 'county-patrol', 'tang-magistrate-farm', 'secretary-memorial',
  'judge-case', 'censor-impeach', 'low-official-desk',
  'teacher-student-petition', 'school-land-rent', 'school-library', 'office-request', 'registrar-migrants',
  'assistant-bandits', 'magistrate-disaster', 'county-escort', 'tang-county-tax', 'secretary-guest',
  'judge-grain', 'censor-tour', 'office-appeal']

test('career roles have one daily story each', () => {
  for (const id of ids) {
    const event = roleEvents.find(item => item.id === id)
    assert(event, id)
    assert.equal(lifeChances.roleEvents[id], ['magistrate-lawsuit', 'magistrate-disaster'].includes(id) ? 12 : 10)
    assert(event.options.length >= 2)
    assert(event.when?.roles?.length)
    assert(event.source)
  }
  assert(roleEvents.find(item => item.id === 'teacher-month-exam').when.roles.includes('教谕'))
  assert(roleEvents.find(item => item.id === 'magistrate-lawsuit').when.roles.includes('知县'))
  assert(roleEvents.find(item => item.id === 'county-patrol').when.roles.includes('县尉'))
  assert(roleEvents.find(item => item.id === 'secretary-memorial').when.roles.includes('掌书记'))
  assert(roleEvents.find(item => item.id === 'magistrate-disaster').when.roles.includes('知县'))
  assert(roleEvents.find(item => item.id === 'censor-tour').when.roles.includes('侍御史'))
})

test('official roles still get an official daily pool', () => {
  for (const role of ['低阶文官', '主簿', '县丞', '知县', '县令', '县尉', '幕府书手', '掌书记', '判官', '侍御史']) {
    assert(dailyLife(11, 45, { role, military: false, child: false }).length > 0)
  }
})

test('thin roles have their own daily pools now', () => {
  for (const role of ['医者', '乐工', '艺人', '通译', '账房', '军需书手', '入伙者', '雇工', '乡里雇工', '船工', '樵夫']) {
    assert(dailyLife(11, 45, { role, military: false, child: false }).length > 0, role)
  }
})
