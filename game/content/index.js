import { events as baseEvents } from './events/index.js'
import { storyEvents } from './story/index.js'
import { roleProfiles, roleProfile } from './roles/index.js'
import { publicRegistry } from './public/index.js'
import { roleTracks, roleTrack } from './tracks/index.js'

const events = [...baseEvents, ...storyEvents]
export { events, storyEvents, roleProfiles, roleProfile, publicRegistry, roleTracks, roleTrack }
export const eventsById = new Map(events.map(event => [event.id, event]))
export const getEvent = id => eventsById.get(id) ?? null
