import test from 'node:test'
import assert from 'node:assert/strict'
import { events, eventsById, roleProfiles } from '../game/content/index.js'
import { publicEvents } from '../game/content/world/index.js'
import { validateEvent } from '../game/events.js'

test('content folders expose one registry with unique event ids', () => {
  assert.ok(events.length > 0)
  assert.equal(eventsById.size, events.length)
  assert.deepEqual(events.map(event => event.id), [...new Set(events.map(event => event.id))])
  assert.deepEqual(events.flatMap(validateEvent), [])
})

test('every role only points at existing common or role events', () => {
  for (const [id, profile] of Object.entries(roleProfiles)) {
    assert.equal(profile.id, id)
    for (const eventId of profile.dailyEvents) assert.ok(eventsById.has(eventId), `${id} -> ${eventId}`)
    for (const objectId of profile.objects) assert.ok(objectId)
  }
})

test('common and role events stay in their own registries', () => {
  const common = events.filter(event => !event.roles || event.roles.length === 0)
  const role = events.filter(event => event.roles?.length)
  assert.ok(common.some(event => event.id === 'common-rain'))
  assert.ok(role.some(event => event.id === 'farmer-irrigation'))
  assert.ok(role.some(event => event.id === 'potter-firing'))
  assert.ok(!role.some(event => event.id === 'common-rain'))
})


test('every content object declares its historical layer', () => {
  assert.ok(events.every(event => ['historical', 'inference', 'fiction'].includes(event.basis)), 'events need basis')
  assert.ok(publicEvents.every(event => ['historical', 'inference', 'fiction'].includes(event.basis)), 'public events need basis')
  assert.ok(publicEvents.every(event => event.source?.title && event.source?.quote), 'public events need a source')
})

test('every role-specific event is registered to its role', () => {
  for (const event of events) {
    if (!event.roles?.length || event.common === false) continue
    for (const roleId of event.roles) {
      const profile = roleProfiles[roleId]
      assert.ok(profile, `missing profile ${roleId}`)
      assert.ok(profile.dailyEvents.includes(event.id), `${roleId} missing ${event.id}`)
    }
  }
})

test('every hidden-only event is reachable through a schedule', () => {
  const scheduled = new Set()
  for (const event of events) {
    for (const option of event.options) {
      if (typeof option.effects === 'function') continue
      for (const effect of option.effects ?? []) {
        if (effect.type === 'schedule') scheduled.add(effect.eventId)
      }
    }
  }
  const unreachable = events
    .filter(event => event.common === false && !scheduled.has(event.id))
    .map(event => event.id)
  assert.deepEqual(unreachable, [], 'common:false events must be scheduled by some option')
})

test('every scheduled target exists', () => {
  const byId = new Map(events.map(event => [event.id, event]))
  for (const event of events) {
    for (const option of event.options) {
      if (typeof option.effects === 'function') continue
      for (const effect of option.effects ?? []) {
        if (effect.type !== 'schedule') continue
        assert.ok(byId.has(effect.eventId), `${event.id}/${option.id} schedules missing ${effect.eventId}`)
      }
    }
  }
})
