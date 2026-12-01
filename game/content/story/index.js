import { sharedStory } from './shared.js'
import { waterStory } from './water.js'
import { oxStory } from './ox.js'
import { grainStory } from './grain.js'
import { studyStory } from './study.js'
import { interruptStory } from './interrupts.js'
import { familyStory } from './interrupts.js'

export { sharedStory, waterStory, oxStory, grainStory, studyStory, interruptStory, familyStory }
export const storyEvents = [...sharedStory, ...waterStory, ...oxStory, ...grainStory, ...studyStory, ...interruptStory, ...familyStory]
export const storyStart = 'story-farmer-birth'
