import { choice, scene } from './choices.js'
import { sources } from '../sources.js'

const daysSince = (date, fact) => Number.isInteger(fact?.day) ? date.day - fact.day : 0

// 明代：府学教授从九品，州学学正、县学教谕未入流；知县正七品、县丞正八品、主簿正九品。
// 唐代：上县尉从九品上、主簿正九品下、丞从八品上、令从六品上；幕职掌书记多迁判官、侍御史。
export const careerLadders = {
  ming: {
    教谕: { rank: '未入流', next: [
      { role: '学正', title: '升州学学正', text: '学政把你的考课列在上等，州学正有缺，让你去试一试。' },
      { role: '知县', title: '改授知县', text: '几位旧识联名荐举。吏部把你从教职改到县里，问你是否愿意去。', requires: { ties: 55 } },
    ] },
    学正: { rank: '未入流', next: [
      { role: '教授', title: '升府学教授', text: '府学教授有缺。你这些年的学册和考课都还拿得出手。' },
    ] },
    教授: { rank: '从九品', next: [] },
    低阶文官: { rank: '未入流', next: [
      { role: '主簿', title: '补县主簿', text: '县里主簿出缺，上官把你的名字报了上去。' },
    ] },
    主簿: { rank: '正九品', next: [
      { role: '县丞', title: '升县丞', text: '主簿任上未出差错，县丞一职空了出来。' },
    ] },
    县丞: { rank: '正八品', next: [
      { role: '知县', title: '升知县', text: '县丞一任考满无过，吏部把你列进知县的候选。' },
    ] },
    知县: { rank: '正七品', next: [] },
  },
  tang: {
    低阶文官: { rank: '未入流', next: [
      { role: '县尉', title: '补县尉', text: '吏部按选格把你补到一处上县的县尉。' },
    ] },
    县尉: { rank: '从九品上', next: [
      { role: '主簿', title: '升主簿', text: '县尉任满，主簿有缺，上官愿意替你说话。' },
    ] },
    主簿: { rank: '正九品下', next: [
      { role: '县丞', title: '升县丞', text: '主簿任上核过几桩旧账，县丞的缺落到你头上。' },
    ] },
    县丞: { rank: '从八品上', next: [
      { role: '县令', title: '升县令', text: '县丞考满，吏部把你列入县令的选格。' },
    ] },
    县令: { rank: '从六品上', next: [] },
    幕府书手: { rank: '幕职', next: [
      { role: '掌书记', title: '升掌书记', text: '节度使幕中掌书记有缺，同僚把你的名字报了上去。' },
    ] },
    掌书记: { rank: '幕职', next: [
      { role: '判官', title: '改判官', text: '掌书记任上几篇表奏写得稳，幕中让你改任判官。' },
    ] },
    判官: { rank: '幕职', next: [
      { role: '侍御史', title: '荐授侍御史', text: '幕主以宪衔荐你入朝，吏部授侍御史。', requires: { ties: 55 } },
    ] },
    侍御史: { rank: '从六品', next: [] },
  },
}

const officialRoles = new Set(Object.values(careerLadders).flatMap(ladder => Object.keys(ladder)))
export const isOfficialCareer = role => officialRoles.has(role)
const reviewKey = role => `career-review-${role}`
const promotionKey = role => `career-promotion-${role}`
const reviewDays = 365
const promotionDays = 180
const extensionDays = 730

function currentCareerFact(status, key) {
  const fact = status.completed?.get(key)
  if (fact?.role !== undefined && fact.role !== status.role) return undefined
  return fact && fact.day >= (status.roleSince?.day ?? -Infinity) ? fact : undefined
}

export const careerRetirement = status => currentCareerFact(status, 'career-retired')
export const careerExtension = status => currentCareerFact(status, 'career-continued')
export const careerRoleLabel = status => careerRetirement(status) && isOfficialCareer(status.role) ? `曾任${status.role}` : status.role

const historyFor = dynasty => dynasty === 'ming'
  ? '明代府学教授从九品，州学学正、县学教谕未入流；教官可升学正、教授，也有教谕以荐举改知县者（如海瑞由南平教谕升淳安知县）；县丞一考无过可升知县。'
  : '唐代上县尉从九品上、主簿正九品下、县丞从八品上、县令从六品上；幕府掌书记多以判官、侍御史等迁转。'

function entryFact(status, role) {
  return status.roleSince
    ?? status.completed.get(`career-promoted-${role}`)
    ?? status.completed.get('career-appointment')
    ?? status.completed.get('career-first-duty')
    ?? status.completed.get('tang-career-review')
    ?? status.completed.get('tang-career-selection')
}

export function careerProgressionAt(dynasty, family, date, status, when = {}) {
  if (!status.rules?.adultCareers || status.military || !status.role || date.age < 18 || careerRetirement(status)) return []
  const { role, completed } = status
  const ladder = careerLadders[dynasty]?.[role]
  const events = []
  const source = dynasty === 'ming' ? sources.ms75 : sources.tld30
  const history = historyFor(dynasty)

  const entry = entryFact(status, role)
  const review = completed.get(reviewKey(role))
  const reviewedThisTerm = entry && review && review.day >= entry.day
  if (ladder && entry && daysSince(date, entry) >= reviewDays && !reviewedThisTerm) {
    const options = [
      choice('merit', '把经手的文册逐项核清', '你把旧册、凭据和经手人的名字逐一对着。上官在考语里记了一笔。', { learning: 5, health: -4, ties: 4 }, {
        completes: ['career-merit'],
      }),
      choice('pass', '先按旧例交差', '你照着旧例把册子交上去，省下几天工夫，也没有多说什么。', { means: 3, health: 2 }),
    ]
    if (role === '教谕') {
      options.push(choice('recommend', '请旧识写一封荐举的信', '旧识把信写得实在，也提醒你：改任知县不是只靠一封书信。', { means: -4, ties: 5 }, {
        completes: ['career-merit', 'career-recommended'],
      }))
    }
    events.push(scene(reviewKey(role), '考课与考满', '任上第一次考课到了。旧册里有两处名字对不上，上官问你打算怎么交。', options,
      { ...when, source, history }))
  }

  const promotion = completed.get(promotionKey(role))
  // Older saves can contain a review from the day of promotion. Keep its result and honor the minimum term.
  if (ladder && reviewedThisTerm && review.option !== 'pass'
    && date.day >= Math.max(review.day, entry.day + reviewDays) + promotionDays && (!promotion || promotion.day < entry.day)) {
    const nexts = (ladder.next ?? []).filter(next => {
      if (!next.requires) return true
      return Object.entries(next.requires).every(([key, value]) => (status.stats?.[key] ?? 0) >= value)
    })
    if (nexts.length) {
      const options = nexts.map(next => choice(`promote-${next.role}`, next.title, next.text,
        next.role === '知县' || next.role === '县令' ? { means: 10, ties: 4 } : { learning: 3, ties: 3 },
        { role: next.role }))
      options.push(choice('stay', '留任原职，先把手里的事做完', '你把升迁的文书收好，仍按原来的差事过日子。', { health: 3, ties: 2 }))
      events.push(scene(promotionKey(role), '考满以后，往哪一处去', '任上的考课已经下来。上面的缺和原来的差事都还等着你回话。', options,
        { ...when, source, history }))
    }
  }

  const extension = careerExtension(status)
  if (date.age >= 65 && (!extension || daysSince(date, extension) >= extensionDays)) {
    const official = isOfficialCareer(role)
    const title = extension ? '说好的续任期限到了' : official ? '年近七十，是否乞致仕' : '年近七十，还接不接活'
    const dilemma = extension ? '先前说好的两年到了。手头的事已有了交代，你可以就此交接，也可以再做两年。'
      : official ? `你在${role}任上已经有些年头。按例可以上表乞致仕，也可以再留一任。`
        : `你做${role}已经有些年头。手脚不如从前，家里也劝你少接些重活。`
    events.push(scene(extension ? 'career-retire-follow-up' : 'career-retire', title, dilemma, [
      choice('retire', official ? '上表乞致仕，回乡养老' : '收手养老，把活交给后生',
        official ? '你把官凭和经手的文册交清，回到乡里。此后只在旧友来时谈几句任上的事。'
          : '你把常用的家什收好，往后只接些看得过来的零活。', { health: 6, ties: 4 }, {
          completes: ['career-retired'],
        }),
      choice('continue', official ? '再留一任，把手头的事做完' : '再做两年，等手头这摊活收尾',
        official ? '上官同意你续任两年，到期再商量交接。你也知道精力不如从前。'
          : '你答应再做两年，把眼下这一摊做完。', { means: 6, health: -5 }, {
          completes: ['career-continued'],
        }),
    ], { ...when, source, history: `${history} 明、唐官员多以七十致仕为常；普通营生则多以“收手”收束。` }))
  }
  return events
}
