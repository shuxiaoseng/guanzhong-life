import { events } from './events/index.js'
import { roleProfiles, roleProfile } from './roles/index.js'

export { events, roleProfiles, roleProfile }
export const eventsById = new Map(events.map(event => [event.id, event]))
export const getEvent = id => eventsById.get(id) ?? null
