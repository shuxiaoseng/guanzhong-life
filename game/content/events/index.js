import { commonEvents } from './common.js'
import { crimeEvents } from './crime.js'
import { stigmaEvents } from './stigma.js'
import { pathEvents } from './paths.js'
import { marketEvents } from './market.js'
import { studyEvents } from './study.js'
import { wrongfulEvents } from './wrongful.js'
import { officialEvents } from './official.js'
import { elderEvents } from './elder.js'
import { roleEvents } from './roles/index.js'

import { stageEvents } from './stages/index.js'

export const events = [...commonEvents, ...pathEvents, ...crimeEvents, ...stigmaEvents, ...wrongfulEvents, ...officialEvents, ...marketEvents, ...studyEvents, ...elderEvents, ...roleEvents, ...stageEvents]
