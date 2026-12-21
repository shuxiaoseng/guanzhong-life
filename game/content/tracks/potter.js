import { potter } from '../roles/potter.js'

export const potterTrack = {
  id: 'potter',
  profile: potter,
  beats: [
    'story-potter-birth', 'story-potter-child', 'story-potter-teen', 'story-potter-adult',
    'story-potter-crisis', 'story-potter-grade', 'story-potter-old',
    'story-war-service', 'story-war-recapture', 'story-war-aftermath',
    'story-adult-start', 'story-adult-year', 'story-adult-crossroads', 'story-adult-end',
  ],
  nodes: [
    'potter-elder-legacy',
  ],
  daily: [
    'potter-youth-clay', 'potter-wedge', 'potter-form', 'potter-clay', 'potter-fuel',
    'potter-kiln-repair', 'potter-kiln-build', 'potter-firing', 'potter-shoddy-order',
    'potter-regular-buyer', 'potter-apprentice', 'potter-retired-visit',
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783', 'story-locust-784', 'story-drought-790', 'story-flood-792',
    'story-corvee-teen', 'story-family-marriage', 'story-family-child',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [
    'potter-order',
    'potter-buyer-complaint',
  ],
}
