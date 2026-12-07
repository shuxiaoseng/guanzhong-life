// 转职身份：应募入伍、随军收复京师后留在军镇的军士。
export const soldier = {
  id: 'soldier', startable: false, label: '军士', tags: ['military', 'service'],
  hardshipRisk: 1.3,
  dailyEvents: [
    'soldier-drill', 'soldier-pay-delay', 'soldier-comrade-letter', 'soldier-old-wound', 'soldier-retire', 'soldier-retired-home',
  ],
  objects: [],
}
