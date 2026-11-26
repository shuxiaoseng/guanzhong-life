export function educationPolicyAt(dynasty, year, rules) {
  return rules.educationPolicies?.[dynasty]?.find(policy => year >= policy.fromYear && year <= policy.throughYear)
}

export function canEnterMingExam(status) {
  return status.education?.shengyuan || status.education?.jiansheng || status.education?.juren || status.role === '举人'
}

export function donationOpen(date, rules) {
  return rules.educationPolicies?.donation?.windows.some(window =>
    date.year >= window.fromYear && date.year <= window.throughYear
    && date.month >= window.fromMonth && date.month <= window.throughMonth)
}

export function educationLabels(education = {}) {
  return [
    !education.juren && education.shengyuan && '生员',
    !education.juren && education.jiansheng && '监生',
    education.juren && !education.huishi && !education.mingJinshi && '举人',
    education.huishi && !education.mingJinshi && '会试中式',
    education.mingJinshi && '进士',
    education.tangDegree === 'jinshi' && '进士及第',
    education.tangDegree === 'mingjing' && '明经及第',
    education.candidate && '已登记候选',
    education.examLoan && '赴考借款待还',
  ].filter(Boolean)
}
