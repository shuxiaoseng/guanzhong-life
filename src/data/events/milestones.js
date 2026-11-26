import { choice, risk, scene } from './choices.js'
import { educationPolicyAt, canEnterMingExam } from '../../education-policy.js'
import { policyExamScene, schoolEntryScene } from './education.js'
import { familyElders } from '../../origins.js'
import { learnedLessons, learnedLivelihoods } from '../../apprenticeships.js'
import { adultHousehold, adultHousingChoices, adultHousingLabel } from './adult-housing.js'

const shopOption = () => choice('open-shop', '开间小铺', '你凑出一些本钱，支起柜台。熟悉的街坊成了头几位客人。', { means: -18, ties: 7, intellect: 5 }, { role: '店主' })

const learnedPaths = {
  rural: ['经营田地', '农人'],
  trade: ['替客商跑货', '行商'],
  craft: ['入作坊学手艺', '匠人'],
  learning: ['在书坊帮忙', '书坊伙计'],
  military: ['做军需文书', '军需书手'],
  service: ['替熟客做活', '雇工'],
}

function examYear(dynasty, age, year, rules) {
  if (dynasty === 'ming') {
    const schedule = rules.educationPolicies?.mingExam
    if (schedule) return (year - 4) % 3 === 0 && age >= schedule.fromAge && age <= schedule.throughAge
    return (year - 4) % 3 === 0 && ((age >= 21 && age <= 23) || (age >= 29 && age <= 31))
  }
  return [22, 26, 30, 34].includes(age)
}

const milestones = [
  {
    when: ({ age, status }) => status.hardship?.firstAge === age && (status.hardship?.factor ?? 1) >= 1.8,
    build: ({ status }) => {
      const infantRisk = (kind, cause, injured) => ({
        ...risk(status.rules, kind, cause, injured),
        childhoodFactor: 0,
      })
      const war = status.hardship.labels.includes('战乱')
      return scene('hardship-infant', war ? '逃难路上的孩子' : '荒年里的孩子',
        war ? '路上走得多，孩子吃不下东西，夜里又发起热来。前头还有一段路，后头也不安稳。'
          : '家里能匀出的粮越来越少，孩子没有奶水，夜里哭一阵歇一阵。亲邻也各有各的难处。', [
          choice('care', '家里匀出粮，请人照看', '家里先顾孩子，大人多喝几顿稀的。孩子慢慢能咽下东西。', { means: -8, health: 2 }, {
            risk: infantRisk('infantHardshipCare', '幼年夭折', '孩子熬过了这一阵，只是比从前瘦弱。'),
          }),
          choice('kin', '送到亲戚家，托人照看', '亲戚收下孩子，答应先帮着养一阵。家里人隔些日子去探望。', { means: -3, ties: 3 }, {
            risk: infantRisk('infantHardshipKin', '幼年夭折', '孩子在亲戚家病了一场，后来还是被接了回去。'),
          }),
          choice('endure', '先顾大人，孩子硬撑', '大人先保住力气出门找活，孩子由邻家轮流看一眼。', { health: -4 }, {
            risk: infantRisk('infantHardshipEndure', '幼年夭折', '孩子撑过了最难的一段，只是此后一直比同龄人弱。'),
          }),
        ])
    },
  },
  {
    age: 8,
    when: ({ status }) => !status.origin,
    build: ({ family }) => {
      return scene('childhood', '第一次跟着家里做事',
        `家里记着父亲的经历（${family.father}），也靠母亲的营生（${family.mother}）撑起用度。这年家中腾不出多少人手，你开始在一旁看，也开始学着搭手。`, [
          choice('learn', '花时间跟家人学本事', '家人让你慢慢来。半年后，他们手边的活，有一小部分能托给你了。', { means: -8, learning: 17, intellect: 4 }),
          choice('help', '先帮家里撑过眼下', '你跑了几趟腿，邻居和亲友也开始认识你。', { means: 8, health: -4, ties: 9, force: 3 }),
        ])
    },
  },
  {
    age: 16,
    when: ({ status }) => !status.military && !status.origin,
    build: ({ family, status }) => {
      const [title, role] = learnedPaths[family.group]
      const options = [
        choice('take-work', title, `从此你能靠做${role}挣一些家用。`, { means: 12, health: -6, learning: 8, force: 5 }, { role }),
        choice('school', '跟识字的亲邻读书', '亲友凑了一点纸墨，家里少了一份现成收入。你开始学写字、读文书。', { means: -13, learning: 23, intellect: 8 }, { role: '读书人' }),
      ]
      if (family.group === 'trade' && status.stats.means >= 18) options.push(shopOption())
      if (family.militaryOrigin) options.push(choice('join', '随亲族入伍', '你离开家，在军中做差。家里依然盼着你年年有信。', { means: 11, health: -5, force: 10 }, { military: true, role: '军士' }))
      return scene('livelihood', '第一次选自己的营生', '到了能独自谋生的年纪。家里能教给你的本事有限，认识的人却也许能帮你走另一条路。', options)
    },
  },
  {
    when: ({ dynasty, age, year, status }) => dynasty === 'ming' && status.role === '读书人'
      && educationPolicyAt(dynasty, year, status.rules)
      && age >= status.rules.educationPolicies.enrollment.fromAge
      && age <= status.rules.educationPolicies.enrollment.throughAge
      && !status.rules.educationPolicies.enrollment.excludedAges.includes(age) && !canEnterMingExam(status),
    build: ({ age, status }) => schoolEntryScene(age, status),
  },
  {
    when: ({ dynasty, age, year, status }) => (status.role === '读书人'
      || (dynasty === 'ming' && (status.education?.shengyuan || status.education?.jiansheng))
      || (dynasty === 'tang' && (status.stats?.learning ?? 0) >= 75))
      && status.role !== '举人' && !status.education?.juren && examYear(dynasty, age, year, status.rules),
    build: ({ dynasty, age, year, status }) => {
      const policyScene = policyExamScene(dynasty, age, year, status)
      const prefix = dynasty === 'tang' ? 'tang' : 'ming'
      const attempt = age < 28 ? 'FirstExam' : 'SecondExam'
      if (policyScene) return { ...policyScene, chanceKey: prefix + attempt }
      const title = dynasty === 'tang' ? '州县举送' : '乡试将近'
      const options = [choice('work', '先靠识字挣钱', '你搁下这回考试，仍有人找你代写家书和文契。', { means: 13, ties: 7 }, { role: '代书' })]
      if (status.stats.learning >= 55) {
        options.unshift(choice('attempt', '备盘缠赴考', '你收起行囊，带着练了几年的卷子上路。', { means: -12 }, { exam: dynasty }))
      } else {
        options.unshift(choice('prepare', '再读几年', '先生题了几页书给你。你把这次的盘缠省下来，留待下一回。', { learning: 12 }))
      }
      return scene(`exam-${age}`, title, '先生问你愿不愿意继续走应试的路。家计、识字的功底和当年的资格，都决定哪一步能走得动。', options, { chanceKey: prefix + attempt })
    },
  },
  {
    age: 26,
    build: ({ family, status }) => {
      if (status.origin) return adultHousehold(family, status)
      return scene('household', '另立门户', '亲友说有一处住屋可以租，也有人劝你们再住在一起，彼此出了难处好照应。', [
        choice('marry', '成家另住，一起打理日子', '两家亲友帮着腾出一间屋。你和伴侣开始合计吃用和营生。', { means: -12, ties: 11 }, { partner: true }),
        choice('leave', '独自租屋，自理家计', '你有了自己的门与灶，头几年积蓄花去不少。', { means: -12, learning: 9 }),
        choice('share', '与亲人同住，合用一灶', '添置物件容易些，家里的事也要一起商量。', { means: 10, ties: 9 }),
      ])
    },
  },
  {
    age: 29,
    when: ({ status }) => status.partner,
    build: () => {
      return scene('child', '家中添了孩子', '屋里又添一份吃用，人手却还是原来那么多。忙时可以请亲族帮忙，也可以自己丢下一段营生。', [
        choice('care', '自己多照料孩子', '你少接了些活，早晚能看着孩子长大。', { means: -11, ties: 9 }, { child: true }),
        choice('kin', '请亲族暂时搭把手', '家里能继续出工，孩子也渐渐熟悉了两处亲人的家。', { means: 5, ties: 3 }, { child: true }),
      ])
    },
  },

  {
    age: 32,
    when: ({ status }) => !status.partner,
    build: () => scene('later-household', '亲友又提起成家的事',
      '上一回没有把成家的事定下来。这回亲友说，可以简办，先把日子过起来，住处以后再换。', [
        choice('marry-late', '简办成家，先把日子过起来', '两家凑了几样家什，你和伴侣把吃用和营生合到一处。', { means: -6, ties: 8 }, { partner: true }),
        choice('wait', '先把眼下的营生安顿好', '你把这一年的活和账先理清，成家的事往后放一放。', { means: 4, learning: 3 }),
      ])
  },
  {
    age: 38,
    when: ({ status }) => !status.partner,
    build: () => scene('later-household', '成家的事，再问一回',
      '同龄人的孩子已经能帮着跑腿。亲友问你还想不想成家，也把简办的办法说明白了。', [
        choice('marry-late', '简办成家，先把日子过起来', '两家凑了几样家什，你和伴侣把吃用和营生合到一处。', { means: -6, ties: 8 }, { partner: true }),
        choice('wait', '一个人也把日子过下去', '你把住处和用度重新算了一遍，亲友不再多劝。', { means: 4, learning: 3 }),
      ])
  },
  {
    age: 36,
    when: ({ status }) => status.partner && !status.child,
    build: () => scene('later-child', '家中添了孩子',
      '屋里又添一份吃用，人手却还是原来那么多。忙时可以请亲族帮忙，也可以自己丢下一段营生。', [
        choice('care', '自己多照料孩子', '你少接了些活，早晚能看着孩子长大。', { means: -11, ties: 9 }, { child: true }),
        choice('kin', '请亲族暂时搭把手', '家里能继续出工，孩子也渐渐熟悉了两处亲人的家。', { means: 5, ties: 3 }, { child: true }),
      ])
  },
  {
    age: 42,
    when: ({ status }) => status.partner && !status.child,
    build: () => scene('later-child', '家里又添了一口人',
      '这些年家里一直只有你们两口。如今添了孩子，吃用和照看的事都要重新分。', [
        choice('care', '自己多照料孩子', '你少接了些活，早晚能看着孩子长大。', { means: -11, ties: 9 }, { child: true }),
        choice('kin', '请亲族暂时搭把手', '家里能继续出工，孩子也渐渐熟悉了两处亲人的家。', { means: 5, ties: 3 }, { child: true }),
      ])
  },
  {
    age: 34,
    build: ({ family, status }) => {
      if (status.housing || family.origin?.apprenticeships || learnedLessons(status).length) {
        const options = status.military ? [] : learnedLivelihoods(status)
        const housing = adultHousingChoices(family, status)
        options.unshift(...housing)
        options.push(choice('second', '把眼下的营生接着做下去', '你重新盘算这一年的花用，向几位相熟的人问清接下来的活计。', { means: 5, ties: 7, intellect: 1 }))
        if (!status.military && status.role !== '店主' && status.stats.means >= 26) options.push(shopOption())
        if (status.military) options.push(choice('retire', '请求退伍，回乡另谋营生', '你经准许离开军伍，回乡先找了份短工。',
          { learning: 6, ties: 7 }, { military: false, role: '乡里雇工' }))
        const arrangement = adultHousingLabel(status)
        return scene('family-path', status.housing ? '还留在这里过日子吗' : '这几年要靠什么谋生',
          `${arrangement ? `眼下${arrangement}。` : ''}手头的活可以继续。住处和家用也能重新作个安排。`, options)
      }
      const options = [
        choice('first', '试一试照家里的路走', `接下来几年，你逐渐${family.story[0]}。原先家里教过的东西，有些这时才用得上。`, { means: 8, learning: 11, intellect: 2 }),
        choice('second', '为另一种生活作准备', `后来的日子里，你${family.story[1]}。你照着自己的日子，把路一步步走下去。`, { means: -8, ties: 14, intellect: 2 }),
      ]
      if (!status.military && status.role !== '店主' && status.stats.means >= 26) options.push(shopOption())
      if (status.military) {
        options.push(choice('retire', '请求归家照料亲人', '你回家谋一份活计，平日靠旧识接差，军旅生涯到此为止。', { learning: 6, ties: 7 }, { military: false, role: '乡里雇工' }))
      }
      return scene('family-path', '家里的老营生', `人过三十，${family.name}留下的旧人情和本事仍用得上。接下来的几年要怎么过？`, options)
    },
  },
  {
    age: 47,
    when: ({ status }) => status.child,
    build: () => {
      return scene('child-path', '孩子想走自己的路', '孩子想去别处拜师。答应的话家里会少一个帮手，但他已经问好了师傅。', [
        choice('support', '从积蓄里给一份盘缠', '你们系好行囊。头几个月每隔些日子，就有人带回一封信。', { means: -10, ties: 13 }),
        choice('stay', '留在家里另找本地的活', '家里的营生暂且撑住了。吃饭时偶尔还会提起原先想去的地方。', { means: 9, ties: -5 }),
      ])
    },
  },
  {
    age: 47,
    when: ({ status }) => status.origin ? familyElders(status.origin).length > 0 : !status.child && status.parents.length > 0,
    build: ({ status }) => {
      const elders = status.origin ? familyElders(status.origin).join('、') : ''
      const dilemma = elders ? `${elders}年纪渐长，近来有些活要人分担。相熟的人捎来话，问你能不能腾出工夫商量照护的事。`
        : '住在旧宅的年长亲人渐渐做不了重活。旧屋修不修，家里的活该怎么分，亲族请你回来商议。'
      return scene('elders', '旧宅有人来信', dilemma, [
        choice('return', '分担照护与修屋的用度', '老宅里住的人省了些力气，从前做过的事也有了人听。', { means: -13, ties: 15 }),
        choice('send', '寄些钱，托亲戚帮忙', '亲戚收下钱，隔一阵会托人告诉你老宅的近况。', { means: -5, ties: 3 }),
      ])
    },
  },
  {
    age: 60,
    when: ({ status }) => status.military,
    build: () => scene('military-retire', '军中准你退伍',
      '营里核了名册，说你这把年纪可以交还号衣。家里也捎信来问，往后是回乡，还是再留几年。', [
        choice('retire', '交还号衣，回乡找一份活计', '你把军中的物件交清，回到乡里。旧同伍说往后有短工可来叫你。', { health: 4, ties: 5 }, { military: false, role: '乡里雇工', completes: ['career-retired'] }),
        choice('stay', '再留几年，等这一任满', '你仍留在营里，替同伍管些杂事。', { means: 4, health: -3 }, { completes: ['military-continued'] }),
      ])
  },
  {
    age: 62,
    build: () => {
      return scene('legacy', '把老本事留给谁', '一个后生跑来请你教手上的活。周围的人也劝你收一收重活，留点气力过冬。', [
        choice('teach', '慢慢带一个徒弟', '后来有人专程来找你的徒弟，说从前你也替他家做过事。', { means: -8, ties: 16, learning: 6 }),
        choice('rest', '卸下重活，留些余粮养老', '你把用手的活做慢了些，留着白天早早晒太阳。', { health: 14, means: 6 }),
      ])
    },
  },
]

export function milestonesAt(dynasty, family, age, year, status) {
  const context = { dynasty, family, age, year, status }
  const available = milestones.filter(item => (item.age == null || item.age === age) && (!item.when || item.when(context)))
  const stages = status.rules.educationPolicies ? available : available.slice(0, 1)
  return stages.map(stage => stage.build(context))
}

export function milestone(dynasty, family, age, year, status) {
  return milestonesAt(dynasty, family, age, year, status)[0] ?? null
}
