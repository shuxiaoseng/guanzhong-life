import { publicEvents } from './tang.js'

export { publicEvents }
export const publicEventById = new Map(publicEvents.map(event => [event.id, event]))
export const getPublicEvent = id => publicEventById.get(id) ?? null
