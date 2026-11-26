import { calligraphy } from './calligraphy.js'
import { martial } from './martial.js'
import { commerce } from './commerce.js'
import { familyEvents } from './family.js'
import { learning } from './learning.js'
import { neighborhood } from './neighborhood.js'
import { thinRoles } from './thin-roles.js'
import { officialRoles } from './official-roles.js'
import { familyLines } from './family-lines.js'
import { travel } from './travel.js'
import { work } from './work.js'

export const eventModules = [
  { id: 'calligraphy', title: '书法', events: calligraphy },
  { id: 'martial', title: '习武', events: martial },
  { id: 'family', title: '家庭和童年', events: familyEvents },
  { id: 'commerce', title: '商铺和行商', events: commerce },
  { id: 'work', title: '农事、手艺和雇工', events: work },
  { id: 'learning', title: '读书、公门、医药和游艺', events: learning },
  { id: 'travel', title: '船工、樵夫和军伍', events: travel },
  { id: 'neighborhood', title: '邻里和迁居', events: neighborhood },
  { id: 'thin', title: '边缘营生', events: thinRoles },
  { id: 'official', title: '迁线角色日常', events: officialRoles },
  { id: 'family-lines', title: '家庭专属线', events: familyLines },
]

export const roleEvents = eventModules.flatMap(module => module.events)
