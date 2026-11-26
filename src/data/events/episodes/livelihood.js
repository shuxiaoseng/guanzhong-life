import { choice } from '../choices.js'
import { finish } from './finish.js'

export const livelihoodEpisodes = {
  livelihood: {
    events: ['livelihood', 'family-path'], title: '新营生的头几天', first: 'trial',
    start: {
      'take-work': { text: '家里替你打听到了地方。第一趟你先认清了要带的家什和开工的时辰。', effects: { learning: 1 } },
      school: { text: '亲友备了点纸墨。你把从前读得最不顺的几处圈了出来，打算带去问先生。', node: 'lessons', effects: { learning: 1 } },
      'open-shop': { text: '你看中一处门面，先问清了租钱和集日，记下开张前要办的事。', node: 'suppliers', effects: { learning: 1 } },
      join: { text: '亲族带你去问入伍的事。这几天还得让家人知道去哪儿找你。', effects: { learning: 1 } },
      retire: { text: '你托人递了归家的话，把眼下的差事逐件交代给同伍。', effects: { ties: 1 } },
      first: { text: '你回去看家里的旧活计，先挑一件还能做的试试。', effects: { learning: 1 } },
      second: { text: '你同几位旧识说明换营生的打算，有人答应帮你去问。', effects: { ties: 1 } },
    },
    nodes: {
      trial: {
        day: 3, title: '新营生先试几日',
        dilemma: '手头还没做熟，有相识的人愿意带你一阵，你也可以照自己的办法先试。',
        between: ['你早些收拾好要用的东西，路上又把昨日说过的话想了一遍。'],
        options: [
          choice('ask', '请相熟的人多带一回', '对方说了几样在这里要留心的事。', { ties: 4, learning: 3 }, { episodeNext: 'settle' }),
          choice('try', '自己先把该做的事做一遍', '做出一点眉目后，你把不熟的地方记了下来。', { learning: 4, health: -2 }, { episodeNext: 'settle' }),
        ],
      },
      settle: {
        day: 8, title: '眼前的营生定了下来',
        dilemma: '试过这几日，各方都知道你能做什么了。家里等你回去，把接下来的安排说清。',
        between: ['你已渐渐知道每天什么时候动身。收拾好手里的事，还得回家商量往后的用度。', '有人问你以后可还会来，你说等这几日的安排一定便回话。'],
        options: [finish('agree', '把接下来的安排定下', '家里听到了准话，也能按你接下来的营生日程重新分工。')],
      },
      lessons: {
        day: 3, title: '先生翻看你带来的旧纸',
        dilemma: '有两页写得颇认真，另几页却看得出赶了工夫。先生让你决定接下来从哪一处补起。',
        between: ['你把过去写得最顺的几页和最犯难的几页都收好，打算一并带去。'],
        options: [
          choice('ask', '从没读通的地方学起', '先生看了你圈出来的几处，留下几行等你明日再读。', { learning: 4 }, { episodeNext: 'study' }),
          choice('copy', '重抄一遍，拿回来请他看', '你理顺了几行旧字，也知道该怎样把读书的时间留下来。', { intellect: 3 }, { episodeNext: 'study' }),
        ],
      },
      study: {
        day: 8, title: '家中给你留出了读书时辰',
        dilemma: '先生定了每回来的日子。家里少了一份现成进项，也知道你一天还能帮上多少忙。',
        between: ['你天亮前在家帮一阵，等忙过了才带上书卷出门。'],
        options: [finish('agree', '照定下的时辰继续读书', '你开始做读书人。案头留下了先生要你下回带去的功课。')],
      },
      suppliers: {
        day: 3, title: '房租和第一批货都要钱',
        dilemma: '货主能赊一部分给你。若只用手头的钱，也能摆开柜台，只是开门时货少些。',
        between: ['你量了量铺门，柜台进去之后，还得给客人留出转身的地方。'],
        options: [
          choice('credit', '先赊进几样好卖的货', '货主交了货，约好隔几天来核第一笔账。', { means: 3 }, { episodeNext: 'creditDay' }),
          choice('small', '把本钱留一些，先做小买卖', '熟人按几件几件地送来，你把柜台收拾得紧凑些。', { learning: 4 }, { episodeNext: 'opening' }),
        ],
      },
      creditDay: {
        day: 8, title: '开门那日，货主也来了',
        dilemma: '第一笔货款眼看就要到期。客人零零落落进门，你还没来得及清账。',
        between: ['你反复看了几次账簿，先将卖得动的货摆到近处。'],
        options: [
          finish('pay', '先凑一笔货款，约好下次交货', '你开了铺，也把货主最关心的账当面说清。', { means: -4, ties: 6 }),
          finish('amend', '请他少留几件货，分次归账', '货主答应慢些要钱，先收回几件还没拆开的货。', { learning: 4 }),
        ],
      },
      opening: {
        day: 8, title: '铺子第一次开门',
        dilemma: '门前有人停下来看。今天货不算多，你想先知道附近的人常买些什么。',
        between: ['两位相熟的客人问起开门日子，你把剩下的木屑扫出门外。'],
        options: [finish('welcome', '迎进第一位客人', '你开始经营这间铺子，把客人问过的几样货都留在心里。', { ties: 5 })],
      },
    },
  },
  enlistment: {
    title: '从应募到入伍', first: 'prepare',
    start: { enlist: { text: '你把名字报了上去，和一同应募的人约好互相捎话。', effects: { ties: 1 } } },
    nodes: {
      prepare: {
        day: 2, title: '等待点名的几日',
        dilemma: '家里还有些活没人接手。邻人愿意捎信，也有人能帮着把手头的活做完。',
        between: ['外头又传了一次点名的消息。家中把你要带的衣物收在一处。'],
        options: [
          choice('letter', '把家里的联络托给邻人', '邻人答应有消息便来问家里。', { ties: 5 }, { episodeNext: 'roll' }),
          choice('work', '先请熟人接下眼前的活', '家里知道哪几样事有人接着做，吃用先有了着落。', { means: 3 }, { episodeNext: 'roll' }),
        ],
      },
      roll: {
        day: 5, title: '终于轮到你点名',
        dilemma: '家里和外头的事都交代好了。你提着行李到约好的地方等候。',
        between: ['家里又看了一次行李，怕要带的东西还差一件。'],
        options: [finish('answer', '应名入伍', '你的名字记入队中，头一份差事也有了着落。')],
      },
    },
  },
}
