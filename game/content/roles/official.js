// 转职身份：入官后的低阶文官。任上事件（official-*）按 office 状态触发，不挂在职业上。
export const official = {
  id: 'official', label: '低阶文官', tags: ['learning', 'official'],
  costScale: 2,
  hardshipRisk: 1.08,
  lifestyleDrain: { light: 0, heavy: 0.5 },
  dailyEvents: [],
  identityPool: [
    'official-duties', 'official-salary', 'official-transfer',
    'official-famine-collection', 'official-favor-case',
    'official-granary', 'official-register', 'official-pass',
    'official-case', 'official-corvee',
  ],
  objects: ['home'],
}
