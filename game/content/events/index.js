import { commonEvents } from './common.js'
import { crimeEvents } from './crime.js'
import { stigmaEvents } from './stigma.js'
import { pathEvents } from './paths.js'
import { studyEvents } from './study.js'
import { wrongfulEvents } from './wrongful.js'
import { roleEvents } from './roles/index.js'

import { stageEvents } from './stages/index.js'

export const events = [...commonEvents, ...pathEvents, ...crimeEvents, ...stigmaEvents, ...wrongfulEvents, ...studyEvents, ...roleEvents, ...stageEvents]
