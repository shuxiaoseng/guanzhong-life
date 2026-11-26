import { choice } from '../choices.js'
import { donationOpen } from '../../../education-policy.js'
import { randomFor } from '../../../event-chances.js'

export const educationEpisodes = {
  'candidate-post': {
    title: '核验候补缺额', first: 'appointment',
    start: { accept: { immediate: true, keep: ['education'] } },
    nodes: {
      appointment: {
        day: 7, title: '文书核过，准备接任',
        dilemma: '经手处核过了名籍、收据和缺额文书。接任以后，家里原先的营生要另作安排。',
        between: ['你带着文书往来核验，家人也在商量谁接手原来的活。'],
        options: [
          choice('take-post', '按核准的缺额接任低阶文职', '你依照核准文书接任了一处低阶文职，须按当地规制办事。', { learning: 2, ties: 2 }, {
            role: '低阶文官', episodeNext: null,
          }),
          choice('withdraw', '撤回申请，先回家料理营生', '你说明情况，带文书回乡，暂且仍做原来的活。', {}, { episodeNext: null }),
        ],
      },
    },
  },
  'ming-school': {
    title: '地方考核与入学', first: 'tests',
    start: { enter: { immediate: true } },
    nodes: {
      tests: {
        day: 5, title: '院试与入学考核',
        dilemma: '几轮地方考核的文书核过了，先生让你等候是否准予入学的消息。',
        between: ['你把经义和作文重新温过，等候经手人核对身籍与考卷。'],
        options: [
          choice('hear', '听入学考核的结果', '你被收入学校生员名籍，还须继续读书、接受考核。', {}, {
            education: { shengyuan: true },
            success: { key: 'ming-school-entry', failure: {
              outcome: '这一回没有取得入学资格。家里记下开支，你还得继续读书，再候下一次机会。',
              education: { shengyuan: false },
            } },
            episodeNext: null,
          }),
        ],
      },
    },
  },
  'ming-donation': {
    title: '核例、纳资与登记', first: 'payment',
    start: { verify: { immediate: true } },
    nodes: {
      payment: { day: 3, between: ['你拿着身籍文书往来核问，先查纳资事例和收据应由哪处衙门出具。'] },
      register: {
        day: 10, title: '收据与监生名籍核过了',
        dilemma: '经手人核收后，仍要把名籍和凭据留妥。往后继续求学，或依例候选，是不同的安排。',
        options: [
          choice('study', '保留监生身份，继续求学', '你收好收据与名籍，仍得靠读书和往后的考核争取出路。', { learning: 3 }, {
            education: { jiansheng: true }, episodeNext: null,
          }),
          choice('candidate', '依例登记候选，等日后缺额', '你取得监生身份，并留下候选登记。什么时候有缺额，还要等以后通知。', {}, {
            education: { jiansheng: true, candidate: true }, episodeNext: null,
          }),
        ],
      },
    },
  },
}

export function educationEpisodeScene(episode, date, status, seed) {
  if (episode.kind === 'ming-donation' && episode.node === 'payment') {
    const config = status.rules.educationPolicies?.donation
    const available = config && donationOpen(date, status.rules)
    const options = [choice('leave', '留下本钱，结束这次申请', '你把文书带回家，没有交出这笔本钱。', {}, { episodeNext: null })]
    if (available && status.stats.means >= config.cost) options.unshift(choice('pay', '按核实的事例纳资，留下正式收据',
      '你向核实过的有司交纳本钱，留下收据，等候名籍登记。', { means: -config.cost }, {
        education: { donationPaid: true }, episodeNext: 'register',
      }))
    return { title: available ? '核过章程，再决定是否纳资' : '这项纳资事例已经停了',
      dilemma: available ? `这次所需本钱折为家计 ${config.cost}。交纳以后，家里原来的周转也要重新盘算。`
        : '经手人说明新开事例已停。你把原来的文书收回，家里的本钱还在手里。', options }
  }
  const policy = episode.educationPolicy
  if (episode.kind !== 'exam' || !policy) return null
  if (episode.node === 'inn') {
    const options = [choice('save', '与同乡挤住，省下食宿钱', '你们挤着歇了一晚，省下了钱，次日却更疲惫。', { health: -4 }, { episodeNext: 'access' })]
    if (status.stats.means >= policy.lodgingCost) options.unshift(choice('lodge', '付食宿钱，留出温书的工夫',
      '客舍收了食宿钱，你终于有一晚能安静整理卷子。', { means: -policy.lodgingCost, health: 2 }, { episodeNext: 'access' }))
    return { title: '到了考地，先安排食宿', dilemma: `这几日食宿预算折为家计 ${policy.lodgingCost}。离入场还有几日，家里留下的钱得省着花。`, options }
  }
  if (episode.node === 'access' && episode.exam === 'ming-huishi') {
    return { title: '抵京以后核过会试文书', dilemma: '同乡已问清试期。你还可以利用入场前的工夫温一遍旧卷。', options: [
      choice('verify', '核过文书，按原来的打算入场', '经手处收好名籍，你把入场那日的安排记清。', { learning: 2 }, { episodeNext: 'sitting' }),
    ] }
  }
  if (episode.node === 'access' && episode.exam !== 'ming') {
    const options = [
      choice('self', '按程序投牒，自己温习', '你照规矩递交文书，剩下的工夫继续温习所学。', { learning: 2 }, { episodeNext: 'sitting' }),
    ]
    if (status.stats.means >= policy.introductionCost) options.push(choice('recommend', '整理行卷，求师友评阅引荐',
      '你付了誊卷和往来的开销，带着习作去请教。师友指出了几处毛病，科场里还要自己作答。', {
        means: -policy.introductionCost, learning: 3, ties: 2,
      }, { episodeNext: 'sitting' }))
    return { title: '投牒以后，是否投行卷', dilemma: '有同乡愿替你问师友能否评阅文章。投行卷、求声誉涉及纸墨与往来，取中以后还要另候选官。', options }
  }
  if (episode.node === 'access') {
    const demand = randomFor(seed, `exam-solicitation:${episode.key}`) * 100 < policy.solicitationPercent
    const options = [choice('refuse', demand ? '拒绝掮客，按规矩核验文书' : '核验文书，照原定日子入场',
      '你把凭据交给正式经手处，余下时间留给温书和休息。', { learning: 1 }, { episodeNext: 'sitting' })]
    if (demand && status.stats.means >= policy.solicitationCost) options.push(choice('pay-broker', '冒险付给掮客一笔钱',
      '对方收钱后只给了含糊的承诺。纸上作答、名额和取中仍要看科场结果，这笔钱也可能白花。', {
        means: -policy.solicitationCost, ties: -2,
      }, { episodeNext: 'sitting' }))
    return { title: demand ? '掮客声称能替你打点' : '考前再核身籍与文书',
      dilemma: demand ? '客舍里有人声称认得经手人，想额外收钱。他说的门路真假难辨，你可以拒绝，也可以冒险。'
        : '经手处正在核验考生文书。同乡约好同行，免得临到入场才发现少了材料。', options }
  }
  if (episode.node === 'sitting') {
    const ming = episode.exam === 'ming' || episode.exam === 'ming-huishi'
    return { title: episode.exam === 'ming-huishi' ? '在京入场会试' : episode.exam === 'ming' ? '乡试入场作文'
        : episode.exam === 'tang-mingjing' ? '明经试帖经、问义与策问' : '进士科试经策文章',
      dilemma: ming ? '你依场规作答，先前的准备和赶路留下的疲惫都到了卷面上。'
        : '选定的科目已经报上。明经与进士的考法各有侧重，你得用自己平日所学作答。',
      options: [
        choice('steady', '按熟悉的章法稳稳作答', '你先把有把握的部分答清，再回头检查。', { learning: 2 }, { episodeNext: 'results' }),
        choice('rewrite', '多花工夫推敲难处', '你反复推敲，收卷前才写定最后一段。', { learning: 3, health: -3 }, { episodeNext: 'results' }),
      ] }
  }
  if (episode.node === 'passed' && episode.exam === 'ming-huishi') {
    return { title: '会试中式，接着赴殿试', dilemma: '会试榜上有你的名字。入廷对策以后，才会知道这一科的进士名次。', options: [
      choice('palace', '依期进场，在殿试中写下对策', '殿试唱名，你的名字列入了进士榜。往后的任职还要另等消息。', { learning: 5, ties: 6 }, {
        education: { mingJinshi: true }, completes: ['degree-ming-jinshi'], episodeNext: null,
      }),
    ] }
  }
  if (episode.node === 'passed' && episode.exam !== 'ming') {
    return { title: '及第以后，还须另候选官',
      dilemma: '贺信到了，家里也开始问往后怎样授官。贡举及第之后，还有吏部选官和等待缺额的路。',
      options: [
        choice('return', '先回家报喜，再核选官手续', '你带着及第的消息回乡，授官的事还要依例办理。', { ties: 4 }, { episodeNext: null }),
        choice('visit', '向熟悉规制的人问清候选办法', '你把后续所需文书和选官程序记下，暂且仍靠已有营生支应。', { learning: 3, means: -2 }, { episodeNext: null }),
      ] }
  }
  return null
}
