import { commonEvents } from './common.js'
import { crimeEvents } from './crime.js'
import { roleEvents } from './roles/index.js'

import { stageEvents } from './stages/index.js'

export const events = [...commonEvents, ...crimeEvents, ...roleEvents, ...stageEvents]
