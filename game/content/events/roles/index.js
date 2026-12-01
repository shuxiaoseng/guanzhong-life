import { farmerEvents } from './farmer.js'
import { potterEvents } from './potter.js'

import { farmHouseholdEvents } from './farm-household.js'
import { farmExternalEvents } from './farm-external.js'
import { farmOrdinaryEvents } from './farm-ordinary.js'
import { farmStudyEvents } from './farm-study.js'

export const roleEvents = [...farmerEvents, ...farmHouseholdEvents, ...farmExternalEvents, ...farmOrdinaryEvents, ...farmStudyEvents, ...potterEvents]
