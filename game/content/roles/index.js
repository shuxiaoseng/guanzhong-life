import { farmer } from './farmer.js'
import { potter } from './potter.js'

export const roleProfiles = { farmer, potter }
export const roleProfile = id => roleProfiles[id] ?? null
