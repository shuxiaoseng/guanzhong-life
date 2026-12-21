import { gentry } from '../roles/gentry.js'
import { officialDailyEvents, officialNodeEvents } from './official.js'

export const gentryTrack = {
  id: 'gentry',
  profile: gentry,
  beats: [
    'story-gentry-birth', 'story-gentry-child', 'story-gentry-teen', 'story-gentry-xingjuan-night',
    'story-gentry-adult', 'story-gentry-first-case', 'story-gentry-eval-storm',
    'story-gentry-crisis', 'story-gentry-exile-post', 'story-gentry-mourning',
    'story-gentry-recall-court', 'story-gentry-old',
  ],
  nodes: [
    'gentry-elder-gaoshen',
    'gentry-arc-exam-1',
    'gentry-arc-granary-1',
    'gentry-arc-clan-1',
    // 门荫入仕后保留 gentry 身份但在任（officeStatus: 'serving'）时可触发的官署节点
    ...officialNodeEvents,
  ],
  daily: [
    'gentry-literary-gathering', 'gentry-court-memorial', 'gentry-selection-review',
    'gentry-patron-visit', 'gentry-estate-stipend', 'gentry-faction-rumor',
    'gentry-child-primer', 'gentry-youth-guest', 'gentry-xingjuan',
    'gentry-family-shrine', 'gentry-yin-privilege', 'gentry-family-school',
    'gentry-betrothal', 'gentry-clan-mourning',
    // 门荫入仕在任时按 requires: { officeStatus: 'serving' } 生效的官署日常
    ...officialDailyEvents,
  ],
  interrupts: [
    'story-war-755', 'story-fall-756', 'story-recovery-757', 'story-tibetan-763',
    'story-tax-780', 'story-jingyuan-783',
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [
    'gentry-arc-exam-2',
    'gentry-arc-exam-3',
    'gentry-arc-granary-2',
    'gentry-arc-granary-3',
    'gentry-arc-clan-2',
    'gentry-arc-clan-3',
  ],
}
