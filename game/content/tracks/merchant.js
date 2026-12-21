import { merchant } from '../roles/merchant.js'

export const merchantTrack = {
  id: 'merchant',
  profile: merchant,
  beats: [
    'story-merchant-birth', 'story-merchant-child', 'story-merchant-teen', 'story-merchant-adult',
    'story-merchant-ceiling', 'story-merchant-crisis', 'story-merchant-old',
  ],
  nodes: [
    'merchant-salt-monopoly',
    'merchant-jianjia-783',
    'merchant-feiqian-811',
    'merchant-elder-ledger',
  ],
  daily: [
    'merchant-drum-market',
    'merchant-livestock-voucher',
    'merchant-pass-checkpoint',
    'merchant-guifang-deposit',
    'merchant-price-collusion',
    'merchant-sumptuary-ban',
    'merchant-hu-partner',
    'merchant-forced-purchase',
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [],
}
