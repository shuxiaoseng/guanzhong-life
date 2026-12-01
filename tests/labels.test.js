import test from 'node:test'
import assert from 'node:assert/strict'
import { events } from '../game/content/index.js'
import {
  objectLabels, objectConditionLabels, skillLabels, locationLabels,
  registrationLabels, custodyLabels, lineLabels, personRoleLabels,
} from '../game/labels.js'

test('content object, condition, skill and location IDs all have labels', () => {
  const objects = new Set()
  const conditions = new Set()
  const skills = new Set()
  const locations = new Set()
  for (const event of events) {
    for (const location of [event.location ?? []].flat()) locations.add(location)
    for (const option of event.options ?? []) {
      for (const effect of option.effects ?? []) {
        if (effect.type === 'object') {
          objects.add(effect.id)
          if (effect.value?.condition) conditions.add(effect.value.condition)
        }
        if (effect.type === 'skill') skills.add(effect.id)
      }
    }
  }
  assert.deepEqual([...objects].filter(id => !objectLabels[id]), [])
  assert.deepEqual([...conditions].filter(id => !objectConditionLabels[id]), [])
  assert.deepEqual([...skills].filter(id => !skillLabels[id]), [])
  assert.deepEqual([...locations].filter(id => !locationLabels[id]), [])
})

test('core label tables cover the states used by the UI and ending', () => {
  for (const key of ['registered', 'pending', 'disputed']) assert.ok(registrationLabels[key])
  for (const key of ['free', 'prison', 'escape', 'bandit']) assert.ok(custodyLabels[key])
  for (const key of ['water', 'ox', 'grain', 'study']) assert.ok(lineLabels[key])
  for (const key of ['farmer', 'potter', 'teacher', 'neighbor', 'tax-clerk']) assert.ok(personRoleLabels[key])
})
