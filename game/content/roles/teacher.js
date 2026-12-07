// 转职身份：考中后以教书、文书为生。暂不单独排职业事件，仍走共通事件。
export const teacher = {
  id: 'teacher', label: '塾师', tags: ['learning', 'service'],
  costScale: 1.5,
  hardshipRisk: 1.05,
  dailyEvents: ['teacher-tuition', 'teacher-county-school', 'teacher-student-exam', 'teacher-old-books'],
  objects: ['home'],
}
