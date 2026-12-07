import test from 'node:test'
import assert from 'node:assert/strict'
import { events } from '../game/content/index.js'
import {
  objectLabels, objectConditionLabels, skillLabels, locationLabels,
  registrationLabels, custodyLabels, lineLabels, personRoleLabels,
  obligationKindLabels, healthConditionLabels,
} from '../game/labels.js'

test('content object, condition, skill and location IDs all have labels', () => {
  const objects = new Set()
  const conditions = new Set()
  const skills = new Set()
  const locations = new Set()
  const obligations = new Set()
  const conditions2 = new Set()
  for (const event of events) {
    for (const location of [event.location ?? []].flat()) locations.add(location)
    for (const option of event.options ?? []) {
      if (typeof option.effects === 'function') continue
      for (const effect of option.effects ?? []) {
        if (effect.type === 'object') {
          objects.add(effect.id)
          if (effect.value?.condition) conditions.add(effect.value.condition)
        }
        if (effect.type === 'skill') skills.add(effect.id)
        if (effect.type === 'obligation' && effect.kind) obligations.add(effect.kind)
        if (effect.condition) conditions2.add(effect.condition)
      }
    }
  }
  assert.deepEqual([...objects].filter(id => !objectLabels[id]), [])
  assert.deepEqual([...conditions].filter(id => !objectConditionLabels[id]), [])
  assert.deepEqual([...skills].filter(id => !skillLabels[id]), [])
  assert.deepEqual([...locations].filter(id => !locationLabels[id]), [])
  assert.deepEqual([...obligations].filter(id => !obligationKindLabels[id]), [])
  assert.deepEqual([...conditions2].filter(id => !healthConditionLabels[id]), [])
})

test('core label tables cover the states used by the UI and ending', () => {
  for (const key of ['registered', 'pending', 'disputed']) assert.ok(registrationLabels[key])
  for (const key of ['free', 'prison', 'escape', 'bandit']) assert.ok(custodyLabels[key])
  for (const key of ['water', 'ox', 'grain', 'study']) assert.ok(lineLabels[key])
  for (const key of ['farmer', 'potter', 'teacher', 'neighbor', 'tax-clerk']) assert.ok(personRoleLabels[key])
  for (const key of ['ox-loan', 'ox-share', 'seed-loan', 'ox-labor', 'promise']) assert.ok(obligationKindLabels[key])
  for (const key of ['year-hardship', 'starvation', 'illness']) assert.ok(healthConditionLabels[key])
  for (const key of ['document', 'store']) assert.ok(objectLabels[key])
})
