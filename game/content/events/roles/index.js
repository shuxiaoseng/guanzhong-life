import { farmerEvents } from './farmer.js'
import { potterEvents } from './potter.js'
import { wealthyEvents } from './wealthy.js'
import { gentryEvents } from './gentry.js'
import { clerkEvents } from './clerk.js'
import { merchantEvents } from './merchant.js'
import { aristocratEvents } from './aristocrat.js'
import { monkEvents } from './monk.js'

import { farmHouseholdEvents } from './farm-household.js'
import { farmExternalEvents } from './farm-external.js'
import { farmOrdinaryEvents } from './farm-ordinary.js'
import { farmStudyEvents } from './farm-study.js'
import { teacherEvents } from './teacher.js'
import { soldierEvents } from './soldier.js'

export const roleEvents = [...farmerEvents, ...farmHouseholdEvents, ...farmExternalEvents, ...farmOrdinaryEvents, ...farmStudyEvents, ...teacherEvents, ...potterEvents, ...wealthyEvents, ...gentryEvents, ...clerkEvents, ...merchantEvents, ...aristocratEvents, ...monkEvents, ...soldierEvents]
