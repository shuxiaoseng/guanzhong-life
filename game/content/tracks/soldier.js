import { soldier } from '../roles/soldier.js'

export const soldierTrack = {
  id: 'soldier',
  profile: soldier,
  beats: [],
  nodes: [
    'soldier-retire',
    'soldier-retired-land',
  ],
  daily: [
    'soldier-drill', 'soldier-pay-delay', 'soldier-comrade-letter', 'soldier-old-wound',
    'soldier-retired-home', 'soldier-fan-turn', 'soldier-colony', 'soldier-beacon',
    'soldier-brawl', 'soldier-letter-home', 'soldier-merit', 'soldier-officer-corvee',
  ],
  interrupts: [],
  scheduledOnly: [],
}
