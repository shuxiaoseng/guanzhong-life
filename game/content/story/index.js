import { sharedStory } from './shared.js'
import { waterStory } from './water.js'
import { oxStory } from './ox.js'
import { grainStory } from './grain.js'
import { studyStory } from './study.js'

export { sharedStory, waterStory, oxStory, grainStory, studyStory }
export const storyEvents = [...sharedStory, ...waterStory, ...oxStory, ...grainStory, ...studyStory]
export const storyStart = 'story-farmer-birth'
