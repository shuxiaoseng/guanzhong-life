import assert from 'node:assert/strict'
import test from 'node:test'
import { authorityOf, isOfficialRole } from '../src/authority.js'
import { matches } from '../src/story-events.js'
import { annualScene } from '../src/data/events/annual.js'

test('a county magistrate is an official, not a common labourer', () => {
  assert.equal(authorityOf('知县'), 3)
  assert.equal(authorityOf('县令'), 3)
  assert.equal(authorityOf('主簿'), 2)
  assert.equal(authorityOf('教谕'), 1)
  assert.equal(authorityOf('雇工'), 0)
  assert.equal(isOfficialRole('知县'), true)
  assert.equal(isOfficialRole('雇工'), false)
})

test('authority conditions can keep commoner scenes away from officials', () => {
  const context = { status: { authority: 3 } }
  assert.equal(matches({ minAuthority: 2 }, context), true)
  assert.equal(matches({ maxAuthority: 1 }, context), false)
  assert.equal(matches({ minAuthority: 4 }, context), false)
})

test('an official ordinary errand is paperwork, not dock labour', () => {
  const event = annualScene('ordinary', { group: 'trade' }, 40, { authority: 3 })
  assert.equal(event.id, 'ordinary')
  assert.match(event.title, /上官|急差/)
  assert.ok(event.options.every(option => !/码头|搬|卸货|苦力/.test(option.title)))
})
