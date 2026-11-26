import { choice } from './choices.js'
import { crisisEpisodes } from './episodes/crises.js'
import { disasterEpisodes } from './episodes/environment.js'
import { familyEpisodes } from './episodes/family.js'
import { livelihoodEpisodes } from './episodes/livelihood.js'
import { historyEpisodes } from './episodes/history.js'
import { educationEpisodes } from './episodes/education.js'
import { ferryLedgerTrialEpisode } from './ferry-ledger.js'
import { originWorkTrial } from './origin-work.js'

// day 从起始日计，起始当天为第 0 天。选项的 episodeNext 指向下一个节点。
export const episodes = {
  ...crisisEpisodes,
  ...disasterEpisodes,
  ...familyEpisodes,
  ...livelihoodEpisodes,
  ...historyEpisodes,
  ...educationEpisodes,
  ferryLedgerTrial: ferryLedgerTrialEpisode,
  originWorkTrial,
  illness: {
    legacyId: true,
    title: '病中五日',
    first: 'rest',
    start: {
      physician: '亲友筹措了诊费。家里腾出床榻，让你先安静休息。',
      home: '家人把手头要紧的事挪到一边，轮流守在榻前。',
    },
    progress: {
      physicianBonus: 12, dailyGain: 5, variation: 20, healthWeight: 0.5,
      thresholds: [36, 53],
      notes: [
        ['昨夜睡得断断续续，今日仍难起身。', '到午后热又上来，家人仍在床边守着。'],
        ['人还乏，今日能喝几口热汤。', '午后醒来时比昨日清醒些，身上的热仍未尽退。'],
        ['今日能坐起一会儿，家人替你端来热粥。', '你睡得比昨日安稳，醒来时想打开门透透气。'],
      ],
    },
    nodes: {
      rest: {
        day: 2, title: '病到第三日',
        dilemma: '家中有几件活耽搁了。即便今天醒了，也得想想要不要起来帮忙。',
        childDilemma: '家里积下了几件急活。大人商量是轮流守着你，还是腾出人手先保住家里的生计。',
        options: [
          choice('rest', '把杂事交给家人，继续静养', '家中重新分派了杂事。你把床边的水喝完，又睡了一阵。', { health: 7 }, { episodeNext: 'verdict' }),
          choice('work', '起来料理力所能及的事', '你把几件小事交代清楚，午后却比昨日更乏。', { means: 4, health: -7 }, { episodeNext: 'verdict' }),
        ],
        childOptions: [
          choice('rest', '家人轮流守着你', '你再醒来时，床边换了一个熟悉的人，屋里仍有人照看。', { health: 7 }, { episodeNext: 'verdict' }),
          choice('work', '家人先分出人手做活', '屋里清静了不少，直到入夜才又有人回来照顾你。', { means: 4, health: -7 }, { episodeNext: 'verdict' }),
        ],
      },
      verdict: {
        day: 4, title: '第五日看病势', dilemma: '家人在床前等你醒来，这几天的病终于到了转折处。',
        settle: 'illness',
      },
      convalesce: {
        day: 11, title: '病后还得慢慢来',
        dilemma: '病势已经过去，走远一点仍气力不济。家人问你要不要把重活暂且交出去。',
        childDilemma: '病势已经过去，你仍比平时容易累。家里商量还要怎么照料你。',
        options: [
          choice('light', '先接轻省的活', '工钱少了些，能慢慢把气力养回来。', { means: -4, health: 8 }, { episodeNext: null }),
          choice('help', '向邻里借几日人手', '邻里有了回音，近来不用一个人撑着。', { ties: -3, health: 5 }, { episodeNext: null }),
        ],
        childOptions: [
          choice('light', '家人少接几日活，多留些工夫照看', '家里少了几天进项，你却渐渐恢复了精神。', { means: -4, health: 8 }, { episodeNext: null }),
          choice('help', '请相熟的人家轮流帮忙照看', '邻里帮着分担了几日，院里慢慢又听得到你的声音。', { ties: -3, health: 5 }, { episodeNext: null }),
        ],
      },
    },
  },
  exam: {
    legacyId: true,
    title: '赴考这一路',
    first: 'inn',
    start: {
      attempt: '你带上行囊和练习过的卷子，赶往应试的地方。',
      'attempt-mingjing': '你带着经义习作和文书，准备走明经科的贡举之路。',
      borrow: '亲友垫下出门的钱，你带着借款账和卷子上路。',
    },
    notes: [
      ['你检查了随身纸笔，在灯下重看自己最容易写错的地方。'],
      ['同行的人说起家乡。天色暗下去，你们各自收起书卷。', '今日走得久，鞋里进了沙。到住处后你先把衣物晾开。'],
      ['到了落脚处，邻房的考生也还没歇。'],
      ['你把装笔的布包重新系好，问清了明日要走的路。'],
      ['入场之前，你把没说完的话写进一封家书。'],
      ['这一日你仍在卷子上斟酌，外头的脚步声渐渐少了。', '笔停下来时天色已暗，你又从头看了一遍。'],
      ['出场后你吃了几口热食，遇见了先前同住的考生。'],
      ['有人已经收拾行李，你打算等放榜再走。', '等消息的这日格外长，你给家里写了一封报平安的信。'],
    ],
    nodes: {
      access: { day: 3, between: ['你整理好文书，向同乡和经手处核问入场前还缺什么。'] },
      inn: {
        day: 2, title: '赴考途中借宿', dilemma: '离入场还有一点工夫。你可以再温书，也可以睡足，免得赶路累过了头。',
        options: [
          choice('study', '借一盏灯再温一遍', '你弄明白了前些日子一直拿不准的一处。', { learning: 6, health: -4 }, { episodeNext: 'sitting' }),
          choice('sleep', '早些歇下，养足精神', '第二日起来头脑清醒了些。', { health: 6 }, { episodeNext: 'sitting' }),
        ],
      },
      sitting: {
        day: 4, title: '入场落笔', dilemma: '拿到题目后，有一处看着很熟，另一处却要慎重拿主意。',
        options: [
          choice('steady', '先按熟悉的法子写清楚', '你写得不快，收笔时仍有工夫看前后有没有漏处。', { learning: 3 }, { episodeNext: 'results' }),
          choice('rewrite', '换个思路重新起笔', '你把前一张纸推到一旁，费更多工夫写完。', { learning: 7, health: -5 }, { episodeNext: 'results' }),
        ],
      },
      results: {
        day: 8, title: '放榜这一日', dilemma: '放榜的消息到了。你随人群过去，一行一行地找。',
        settle: 'exam',
      },
      passed: {
        day: 11, title: '家书和贺帖到了', dilemma: '亲友来贺。有人盼你还乡，也有人愿意引见此地的师友。',
        options: [
          choice('return', '先归家报喜', '你把消息亲口告诉了照料你长大的人。', { ties: 10 }, { episodeNext: null }),
          choice('visit', '留下拜会几位师友', '你把往后要问的事记在一张纸上。', { learning: 6, means: -3 }, { episodeNext: null }),
        ],
      },
      failed: {
        day: 11, title: '落榜后收拾行囊', dilemma: '这次无名。旅舍的掌柜来问你几时动身，书箱还敞在一旁。',
        options: [
          choice('retry', '抄下难题，回去再读', '你在这一回的卷子旁记下下次要改的地方。', { learning: 7 }, { episodeNext: null }),
          choice('copy', '开始接代写文书的活', '一位同行替你问到些抄写的活。', { means: 8, ties: 4 }, { role: '代书', episodeNext: null }),
        ],
      },
    },
  },
  relocation: {
    legacyId: true,
    title: '乱后迁居',
    first: 'crossroads',
    start: { move: '你们收起能随身带走的东西，托人给异地的熟人捎了口信。' },
    notes: [
      ['出发前你又回屋走了一圈，把带不走的木凳留在灶边。'],
      ['路上遇见几户同样出城的人。歇脚时，你们凑在一处问前路。'],
      ['你们在岔口听说异地的情形。几家人准备分开走。'],
      ['到了落脚处，院里的人腾出些地方，让你们先把行李放下。'],
    ],
    nodes: {
      crossroads: {
        day: 2, title: '出城后往哪儿走', dilemma: '同行的人打算往集镇走，原先打过招呼的旧识在另一边。两头都可以先借住。',
        options: [
          choice('kin', '照原约投奔旧识', '熟人回了口信，答应给家人腾几日住处。', { ties: 5 }, { episodeNext: 'borrow' }),
          choice('market', '随同行到集镇找落脚处', '有同行答应帮你打听客舍和短工。', { health: -4 }, { episodeNext: 'work' }),
        ],
      },
      borrow: {
        day: 4, title: '旧识借出一间屋', dilemma: '熟人家里的地方也不宽绰。你得想想打算住多久，手上的钱粮怎么留。',
        options: [
          choice('help', '留下帮着做活，分担饭钱', '你们暂在这里安顿下来，白天轮流出去问营生。', { ties: 7 }, { episodeArrival: true, episodeNext: null }),
          choice('rent', '拿出一些钱另租住处', '租到的那间屋要修，你们先把随身的几件物什摆好。', { means: -7 }, { episodeArrival: true, episodeNext: null }),
        ],
      },
      work: {
        day: 4, title: '到了陌生的集镇', dilemma: '店里正缺帮手。有人说先住下找活，也有人愿意替你们问问附近的空屋。',
        options: [
          choice('hire', '先做几日短工', '你找到了新地方的第一份工，家人也有了暂住的地方。', { means: 5, health: -3 }, { role: '雇工', episodeArrival: true, episodeNext: null }),
          choice('settle', '先安顿家人，再打听营生', '一家人搬进能避风的住处，来往的邻居逐渐认得你们。', { ties: 5 }, { episodeArrival: true, episodeNext: null }),
        ],
      },
    },
  },
}

const episodeByEvent = new Map(Object.entries(episodes).flatMap(([kind, definition]) =>
  (definition.events ?? []).map(event => [event, kind]),
))

export function episodeKindsFor(event) {
  if (event.episodeKind) return [event.episodeKind]
  if (event.id === 'illness') return ['illness']
  if (event.options.some(option => option.exam)) return ['exam']
  if (event.majorCrisis) return ['war', 'enlistment', 'relocation', 'disruption']
  const kind = episodeByEvent.get(event.id)
  return kind ? [kind] : []
}
