import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { events, eventsById, publicRegistry, roleProfiles, roleTracks, storyEvents } from '../game/content/index.js'
import { createGame, eligibleEvents, pickEvent } from '../game/engine.js'
import { setAge } from '../game/model.js'

const ROLE_PREFIXES = ['farmer-', 'potter-', 'wealthy-', 'gentry-', 'clerk-', 'merchant-', 'aristocrat-', 'monk-', 'official-', 'teacher-', 'soldier-']

test('all IDs in publicRegistry and roleTracks point to real events', () => {
  for (const [bucket, list] of [
    ['crises', publicRegistry.crises],
    ['lifeNodes', publicRegistry.lifeNodes],
    ['festivals', publicRegistry.festivals],
    ['shared', publicRegistry.shared],
    ['scheduledOnly', publicRegistry.scheduledOnly],
  ]) {
    assert.equal(list.length, new Set(list).size, `publicRegistry.${bucket} has duplicate IDs`)
    for (const id of list) {
      const event = eventsById.get(id)
      assert.ok(event, `publicRegistry.${bucket} references missing event ${id}`)
      assert.notEqual(event.story, true, `publicRegistry.${bucket} should not include story event ${id}`)
      assert.ok(!event.roles?.length, `publicRegistry.${bucket} should not include role-scoped event ${id}`)
      assert.ok(!ROLE_PREFIXES.some(prefix => id.startsWith(prefix)), `publicRegistry.${bucket} should not include role event ${id}`)
    }
  }

  assert.deepEqual(Object.keys(roleTracks).sort(), Object.keys(roleProfiles).sort())
  for (const [roleId, track] of Object.entries(roleTracks)) {
    assert.equal(track.id, roleId)
    assert.equal(track.profile, roleProfiles[roleId])
    for (const [slot, list] of [
      ['beats', track.beats],
      ['nodes', track.nodes],
      ['daily', track.daily],
      ['interrupts', track.interrupts],
      ['scheduledOnly', track.scheduledOnly],
    ]) {
      assert.equal(list.length, new Set(list).size, `roleTracks.${roleId}.${slot} has duplicate IDs`)
      for (const id of list) {
        const event = eventsById.get(id)
        assert.ok(event, `roleTracks.${roleId}.${slot} references missing event ${id}`)
        if (slot === 'beats' || slot === 'interrupts') {
          assert.equal(event.story, true, `roleTracks.${roleId}.${slot} expects story event: ${id}`)
        } else {
          assert.notEqual(event.story, true, `roleTracks.${roleId}.${slot} expects non-story event: ${id}`)
        }
      }
    }
  }
})

test('every non-story event is explicitly accounted for in publicRegistry or at least one roleTrack (zero orphans)', () => {
  const trackNonStoryIds = new Set()
  for (const track of Object.values(roleTracks)) {
    for (const id of [...track.nodes, ...track.daily, ...track.scheduledOnly]) {
      trackNonStoryIds.add(id)
    }
  }

  const orphans = []
  const overlaps = []
  for (const event of events) {
    if (event.story) continue
    const inPublic = publicRegistry.isPublicEvent(event.id)
    const inTrack = trackNonStoryIds.has(event.id)
    if (!inPublic && !inTrack) orphans.push(event.id)
    if (inPublic && inTrack) overlaps.push(event.id)
  }

  assert.deepEqual(orphans, [], `Unregistered orphan non-story events: ${orphans.join(', ')}`)
  assert.deepEqual(overlaps, [], `Events registered in both publicRegistry and roleTracks: ${overlaps.join(', ')}`)
})

test('every story event is explicitly registered in at least one roleTrack beat or interrupt', () => {
  const trackStoryIds = new Set()
  for (const track of Object.values(roleTracks)) {
    for (const id of [...track.beats, ...track.interrupts]) {
      trackStoryIds.add(id)
    }
  }

  const orphanStories = storyEvents
    .map(event => event.id)
    .filter(id => !trackStoryIds.has(id))
  assert.deepEqual(orphanStories, [], `Unregistered orphan story events: ${orphanStories.join(', ')}`)
})

test('engine does not implicitly include unregistered events via common !== false when using explicit registries', () => {
  const unregistered = {
    id: 'synthetic-unregistered-event',
    title: '未注册的合成事件',
    text: '这条事件没有在 publicRegistry 或任何 roleTrack 中显式注册。',
    priority: 50,
    weight: 100,
    stages: ['young', 'middle'],
    options: [{ id: 'ok', title: '确认', outcome: '无事。', effects: [] }],
  }
  const library = {
    events: [...events, unregistered],
    roleProfiles,
    publicRegistry,
    roleTracks,
    getEvent: id => (id === unregistered.id ? unregistered : eventsById.get(id) ?? null),
  }

  for (const roleId of Object.keys(roleProfiles)) {
    const state = setAge(createGame({ seed: 42, year: 760, roleId }), 28)
    const pool = eligibleEvents(state, { library }).map(item => item.event.id)
    assert.ok(!pool.includes(unregistered.id), `unregistered event leaked into ${roleId} pool`)
  }

  // Scheduled-only events never enter the random pool unless explicitly due in state.scheduled.
  const state = setAge(createGame({ seed: 42, year: 760, roleId: 'farmer' }), 28)
  const randomPool = new Set(eligibleEvents(state).map(item => item.event.id))
  for (const id of publicRegistry.scheduledOnly) {
    assert.ok(!randomPool.has(id), `scheduledOnly event ${id} leaked into random pool`)
  }
})

test('engine.js contains no hardcoded NODE_EVENT_IDS or SEASONAL_SHARED_IDS sets and drives tiers from registries', () => {
  const engineSrc = readFileSync(new URL('../game/engine.js', import.meta.url), 'utf8')
  assert.ok(!engineSrc.includes('NODE_EVENT_IDS'), 'NODE_EVENT_IDS should be removed from game/engine.js')
  assert.ok(!engineSrc.includes('SEASONAL_SHARED_IDS'), 'SEASONAL_SHARED_IDS should be removed from game/engine.js')

  // Verify registry-driven node tier still beats role daily events in pickEvent.
  const nodeEvt = {
    id: 'test-registry-node',
    title: '注册表节点',
    text: '由注册表标为节点。',
    priority: 30,
    weight: 1,
    options: [{ id: 'ok', title: '应下', outcome: '完成。', effects: [] }],
  }
  const dailyEvt = {
    id: 'test-registry-daily',
    title: '注册表日常',
    text: '由注册表标为日常。',
    priority: 50,
    weight: 50,
    options: [{ id: 'ok', title: '应下', outcome: '完成。', effects: [] }],
  }
  const miniLibrary = {
    events: [nodeEvt, dailyEvt],
    getEvent: id => [nodeEvt, dailyEvt].find(e => e.id === id) ?? null,
    roleProfiles: { farmer: { id: 'farmer', identityPool: ['test-registry-daily'] } },
    publicRegistry: {
      randomIds: new Set(['test-registry-node']),
      nodeIds: new Set(['test-registry-node']),
      festivalIds: new Set(),
    },
    roleTracks: {
      farmer: { id: 'farmer', nodes: [], daily: ['test-registry-daily'] },
    },
  }
  const s = setAge(createGame({ seed: 9, year: 760, roleId: 'farmer' }), 28)
  assert.equal(pickEvent(s, { library: miniLibrary }).id, 'test-registry-node')
})

test('role switch immediately freezes old track and prevents cross-track daily/node draws', () => {
  for (const originRole of ['wealthy', 'gentry', 'clerk', 'merchant', 'aristocrat', 'monk']) {
    for (const targetRole of ['teacher', 'official', 'soldier']) {
      for (const season of ['spring', 'summer', 'autumn', 'winter']) {
        const state = setAge(createGame({ seed: 77, year: 780, roleId: originRole }), 38)
        state.character.role = targetRole
        if (targetRole === 'official') {
          state.character.office = { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, merit: 0, evaluations: 1 }
        }
        state.world.season = season
        state.clock.season = season
        const pool = eligibleEvents(state).map(item => item.event.id)
        const leaked = pool.filter(id => id.startsWith(`${originRole}-`))
        assert.deepEqual(leaked, [], `${originRole}->${targetRole} (${season}) leaked old track events`)
        const picked = pickEvent(state)
        assert.ok(!picked?.id?.startsWith(`${originRole}-`), `${originRole}->${targetRole} picked old track event ${picked?.id}`)
      }
    }
  }
})
