import { aristocrat } from '../roles/aristocrat.js'

export const aristocratTrack = {
  id: 'aristocrat',
  profile: aristocrat,
  beats: [
    'story-aristocrat-birth', 'story-aristocrat-child', 'story-aristocrat-teen', 'story-aristocrat-marriage',
    'story-aristocrat-court', 'story-aristocrat-decline', 'story-aristocrat-old',
  ],
  nodes: [
    'aristocrat-shizuzhi-638',
    'aristocrat-ban-marriage-659',
    'aristocrat-emperor-marriage',
    'aristocrat-elder-genealogy',
  ],
  daily: [
    'aristocrat-peimencai-offer',
    'aristocrat-corvee-shock',
    'aristocrat-genealogy-repair',
    'aristocrat-xingjuan-pride',
    'aristocrat-ritual-funeral',
    'aristocrat-sell-heirloom',
    'aristocrat-clan-school',
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [],
}
