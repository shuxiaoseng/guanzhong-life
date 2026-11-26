// 家计消耗和概率为游戏数值。制度窗口与史料分别配置。
import { sources } from './sources.js'
export const educationPolicies = {
  tang: [{
    id: 'tang-gongju', fromYear: 618, throughYear: 907,
    label: '唐代贡举', examCost: 10, lodgingCost: 3, introductionCost: 4, solicitationPercent: 0,
    source: sources.xts44,
  }],
  ming: [{
    id: 'ming-school-exam', fromYear: 1368, throughYear: 1619,
    label: '明代学校与科举', examCost: 10, lodgingCost: 3, solicitationPercent: 3, solicitationCost: 5,
    source: sources.ms70,
  }, {
    id: 'late-ming-exam', fromYear: 1620, throughYear: 1644,
    label: '明末应试', examCost: 16, lodgingCost: 5, solicitationPercent: 18, solicitationCost: 8,
    source: sources.ms70,
  }],
  minimumLearning: 55,
  loanMinimumTies: 40,
  enrollment: { fromAge: 18, throughAge: 65, excludedAges: [26, 29, 34, 47, 62], minimumLearning: 32, cost: 6 },
  mingExam: { fromAge: 21, throughAge: 65 },
  donation: {
    // 本轮收录崇祯五年停止新例之前的窗口。月份为游戏排期。
    windows: [{ fromYear: 1632, throughYear: 1632, fromMonth: 1, throughMonth: 11 }],
    percent: 8, fromAge: 18, throughAge: 65, minimumLearning: 35, cost: 35, reserve: 6,
    source: sources.mhy25,
  },
}
