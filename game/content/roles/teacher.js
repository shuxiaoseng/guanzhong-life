// 转职身份：考中后以教书、文书为生；日常事件围绕学屋、束脩与县学课试。
export const teacher = {
  id: 'teacher', label: '塾师', tags: ['learning', 'service'],
  costScale: 1.5,
  hardshipRisk: 1.05,
  dailyEvents: [
    'teacher-tuition', 'teacher-county-school', 'teacher-student-exam', 'teacher-old-books',
    'teacher-roof-leak', 'teacher-truant', 'teacher-classics', 'teacher-copy-work',
    'teacher-county-inspection', 'teacher-sick-child', 'teacher-poor-girl',
    'teacher-successor', 'teacher-exam-return',
    'story-huangchao-880', 'story-huichang-845', 'story-yuanhe-816', 'story-boom-725', 'story-famine-682',
  ],
  identityPool: [
    'teacher-tuition', 'teacher-county-school', 'teacher-student-exam', 'teacher-old-books',
    'teacher-roof-leak', 'teacher-truant', 'teacher-classics', 'teacher-copy-work',
    'teacher-county-inspection', 'teacher-sick-child', 'teacher-poor-girl',
    'teacher-exam-return',
  ],
  objects: ['home'],
}
