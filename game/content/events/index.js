import { commonEvents } from './common.js'
import { crimeEvents } from './crime.js'
import { stigmaEvents } from './stigma.js'
import { pathEvents } from './paths.js'
import { marketEvents } from './market.js'
import { studyEvents } from './study.js'
import { wrongfulEvents } from './wrongful.js'
import { officialEvents } from './official.js'
import { elderEvents } from './elder.js'
import { eraLifeEvents } from './era-life.js'
import { eraCrisisEvents } from './era-crises.js'
import { festivalEvents } from './festivals.js'
import { hardshipDrafts } from './hardships.js'
import { sideSceneDrafts } from './side-scenes.js'
import { roleEvents } from './roles/index.js'

import { stageEvents } from './stages/index.js'

export const events = [...commonEvents, ...pathEvents, ...crimeEvents, ...stigmaEvents, ...wrongfulEvents, ...officialEvents, ...marketEvents, ...studyEvents, ...elderEvents, ...eraLifeEvents, ...eraCrisisEvents, ...festivalEvents, ...hardshipDrafts, ...sideSceneDrafts, ...roleEvents, ...stageEvents]
