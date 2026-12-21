import { wealthy } from '../roles/wealthy.js'

export const wealthyTrack = {
  id: 'wealthy',
  profile: wealthy,
  beats: [
    'story-wealthy-birth', 'story-wealthy-child', 'story-wealthy-teen', 'story-wealthy-steward-test',
    'story-wealthy-adult', 'story-wealthy-marriage-deal', 'story-wealthy-canal-lawsuit',
    'story-wealthy-crisis', 'story-wealthy-steward-farewell', 'story-wealthy-split',
    'story-wealthy-heir-test', 'story-wealthy-old',
  ],
  nodes: [
    'wealthy-household-split',
    'wealthy-funeral-plot',
    'wealthy-arc-caravan-1',
    'wealthy-arc-tenant-1',
    'wealthy-arc-levy-1',
  ],
  daily: [
    'wealthy-rent-collect', 'wealthy-shop-ledger', 'wealthy-charity-porridge',
    'wealthy-steward-audit', 'wealthy-clan-banquet', 'wealthy-official-tax-levy',
    'wealthy-child-abacus', 'wealthy-youth-duty', 'wealthy-canal-turn',
    'wealthy-mill-dispute', 'wealthy-land-deed', 'wealthy-harvest-hands',
    'wealthy-betrothal',
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [
    'wealthy-arc-caravan-2',
    'wealthy-arc-caravan-3',
    'wealthy-arc-tenant-2',
    'wealthy-arc-tenant-3',
    'wealthy-arc-levy-2',
    'wealthy-arc-levy-3',
  ],
}
