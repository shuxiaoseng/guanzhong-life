import { farmer } from './farmer.js'
import { potter } from './potter.js'
import { wealthy } from './wealthy.js'
import { gentry } from './gentry.js'
import { clerk } from './clerk.js'
import { merchant } from './merchant.js'
import { aristocrat } from './aristocrat.js'
import { monk } from './monk.js'
import { teacher } from './teacher.js'
import { official } from './official.js'
import { soldier } from './soldier.js'

// startable 只决定开局能不能选；teacher/official/soldier 是考中、入官或入伍后的转职身份。
export const roleProfiles = { farmer, potter, wealthy, gentry, clerk, merchant, aristocrat, monk, teacher, official, soldier }
export const roleProfile = id => roleProfiles[id] ?? null
