import { commonEvents } from './common.js'
import { crimeEvents } from './crime.js'
import { stigmaEvents } from './stigma.js'
import { roleEvents } from './roles/index.js'

import { stageEvents } from './stages/index.js'

export const events = [...commonEvents, ...crimeEvents, ...stigmaEvents, ...roleEvents, ...stageEvents]
