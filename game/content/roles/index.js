import { farmer } from './farmer.js'
import { potter } from './potter.js'
import { teacher } from './teacher.js'
import { official } from './official.js'

// startable 只决定开局能不能选；teacher/official 是考中、入官后的转职身份。
export const roleProfiles = { farmer, potter, teacher, official }
export const roleProfile = id => roleProfiles[id] ?? null
