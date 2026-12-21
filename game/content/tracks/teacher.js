import { teacher } from '../roles/teacher.js'

export const teacherTrack = {
  id: 'teacher',
  profile: teacher,
  beats: [],
  nodes: [
    'teacher-successor',
  ],
  daily: [
    'teacher-tuition', 'teacher-county-school', 'teacher-student-exam', 'teacher-old-books',
    'teacher-roof-leak', 'teacher-truant', 'teacher-classics', 'teacher-copy-work',
    'teacher-county-inspection', 'teacher-sick-child', 'teacher-poor-girl', 'teacher-exam-return',
  ],
  interrupts: [
    'story-famine-682', 'story-boom-725', 'story-yuanhe-816', 'story-huichang-845', 'story-huangchao-880',
  ],
  scheduledOnly: [],
}
