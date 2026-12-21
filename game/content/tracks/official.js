import { official } from '../roles/official.js'

export const officialNodeEvents = [
  'official-mourning',
  'official-retire',
]

export const officialDailyEvents = [
  'official-duties',
  'official-salary',
  'official-transfer',
  'official-famine-collection',
  'official-favor-case',
  'official-granary',
  'official-register',
  'official-pass',
  'official-case',
  'official-corvee',
]

export const officialTrack = {
  id: 'official',
  profile: official,
  beats: [],
  nodes: [...officialNodeEvents],
  daily: [...officialDailyEvents],
  interrupts: [],
  scheduledOnly: [
    'official-evaluation',
    'official-return',
  ],
}
