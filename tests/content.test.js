import test from 'node:test'
import assert from 'node:assert/strict'
import { events, eventsById, roleProfiles, storyEvents } from '../game/content/index.js'
import { roleEvents } from '../game/content/events/roles/index.js'
import { validateEvent } from '../game/events.js'

// 内容注册总检：身份、故事线与专属日常必须指向同一张事件表，不能只写文件不挂入口。
test('the content registries expose valid, uniquely identified events', () => {
  assert.ok(events.length > 0)
  assert.equal(eventsById.size, events.length)
  assert.deepEqual(events.map(event => event.id), [...new Set(events.map(event => event.id))])
  assert.deepEqual(events.flatMap(validateEvent), [])
})

test('every profile start scene is a registered story event for that role', () => {
  for (const [id, profile] of Object.entries(roleProfiles)) {
    assert.equal(profile.id, id)
    for (const key of ['storyStart', 'adultStoryStart']) {
      const sceneId = profile[key]
      if (!sceneId) continue
      const scene = eventsById.get(sceneId)
      assert.ok(scene, `${id}.${key} -> ${sceneId} missing`)
      assert.equal(scene.story, true, `${id}.${key} should point at a story scene`)
      assert.ok(scene.roles.includes(id), `${id}.${key} scene should be open to ${id}`)
      assert.ok(storyEvents.includes(scene), `${id}.${key} scene should be in storyEvents`)
    }
  }
})

test('every role daily event exists and every role-specific event is registered to its role', () => {
  for (const [id, profile] of Object.entries(roleProfiles)) {
    for (const eventId of profile.dailyEvents) {
      assert.ok(eventsById.has(eventId), `${id} -> ${eventId} missing`)
    }
    for (const objectId of profile.objects) assert.ok(objectId)
  }
  for (const event of events) {
    if (!event.roles?.length || event.common === false) continue
    for (const roleId of event.roles) {
      const profile = roleProfiles[roleId]
      assert.ok(profile, `missing profile ${roleId}`)
      assert.ok(profile.dailyEvents.includes(event.id), `${roleId} missing ${event.id}`)
    }
  }
})

test('the wealthy role, story and daily events are wired into all three registries', () => {
  const profile = roleProfiles.wealthy
  assert.ok(profile, 'wealthy profile missing')
  assert.ok(eventsById.has(profile.storyStart), 'wealthy storyStart missing')
  assert.ok(eventsById.has(profile.adultStoryStart), 'wealthy adultStoryStart missing')
  assert.ok(storyEvents.some(event => event.id === profile.storyStart), 'wealthy birth scene missing')
  for (const eventId of [
    'wealthy-rent-collect', 'wealthy-shop-ledger', 'wealthy-charity-porridge',
    'wealthy-steward-audit', 'wealthy-clan-banquet', 'wealthy-official-tax-levy',
  ]) {
    assert.ok(roleEvents.some(event => event.id === eventId), `${eventId} missing from roleEvents`)
    assert.ok(profile.dailyEvents.includes(eventId), `${eventId} missing from profile.dailyEvents`)
  }
})
