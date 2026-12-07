import { sharedStory } from './shared.js'
import { waterStory } from './water.js'
import { oxStory } from './ox.js'
import { grainStory } from './grain.js'
import { studyStory } from './study.js'
import { interruptStory, familyStory } from './interrupts.js'
import { adultStory } from './adult.js'
import { potterStory } from './potter.js'
import { wealthyStory } from './wealthy.js'
import { gentryStory } from './gentry.js'

export { sharedStory, waterStory, oxStory, grainStory, studyStory, interruptStory, familyStory, adultStory, potterStory, wealthyStory, gentryStory }
export const storyEvents = [
  ...sharedStory, ...waterStory, ...oxStory, ...grainStory, ...studyStory,
  ...interruptStory, ...familyStory, ...adultStory, ...potterStory, ...wealthyStory, ...gentryStory,
]
export const storyStart = 'story-farmer-birth'
