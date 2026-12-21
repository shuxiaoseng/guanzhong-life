import { monk } from '../roles/monk.js'

export const monkTrack = {
  id: 'monk',
  profile: monk,
  beats: [
    'story-monk-birth', 'story-monk-child', 'story-monk-teen', 'story-monk-adult',
    'story-monk-trial', 'story-monk-storm', 'story-monk-old',
  ],
  nodes: [
    'monk-ordination-check',
    'monk-sell-cert-756',
    'monk-imperial-debate',
    'monk-elder-disciple',
  ],
  daily: [
    'monk-temple-estate',
    'monk-sutra-copy',
    'monk-charity-clinic',
    'monk-ku-shi-labor',
    'monk-private-contract',
    'monk-travel-pass',
    'monk-lay-patron-funeral',
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [],
}
