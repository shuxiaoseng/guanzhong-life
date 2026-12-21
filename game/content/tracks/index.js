import { farmerTrack } from './farmer.js'
import { potterTrack } from './potter.js'
import { wealthyTrack } from './wealthy.js'
import { gentryTrack } from './gentry.js'
import { clerkTrack } from './clerk.js'
import { merchantTrack } from './merchant.js'
import { aristocratTrack } from './aristocrat.js'
import { monkTrack } from './monk.js'
import { officialTrack } from './official.js'
import { teacherTrack } from './teacher.js'
import { soldierTrack } from './soldier.js'

export const roleTracks = {
  farmer: farmerTrack,
  potter: potterTrack,
  wealthy: wealthyTrack,
  gentry: gentryTrack,
  clerk: clerkTrack,
  merchant: merchantTrack,
  aristocrat: aristocratTrack,
  monk: monkTrack,
  official: officialTrack,
  teacher: teacherTrack,
  soldier: soldierTrack,
}

export const roleTrack = id => roleTracks[id] ?? null
