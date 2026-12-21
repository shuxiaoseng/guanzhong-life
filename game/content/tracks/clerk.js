import { clerk } from '../roles/clerk.js'

export const clerkTrack = {
  id: 'clerk',
  profile: clerk,
  beats: [
    'story-clerk-birth', 'story-clerk-child', 'story-clerk-teen', 'story-clerk-adult',
    'story-clerk-humiliation', 'story-clerk-crisis', 'story-clerk-old',
  ],
  nodes: [
    'clerk-shengong-limit-697',
    'clerk-dali-ban-779',
    'clerk-small-selection',
  ],
  daily: [
    'clerk-child-brush',
    'clerk-shoushi-audit',
    'clerk-pass-issuance',
    'clerk-granary-check',
    'clerk-lawsuit-draft',
    'clerk-corvee-roster',
    'clerk-market-scale',
    'clerk-two-tax-ledger',
    'clerk-salt-smuggle-case',
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [],
}
