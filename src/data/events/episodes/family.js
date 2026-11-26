import { choice } from '../choices.js'
import { finish } from './finish.js'
import { adultHousingStep } from '../adult-housing.js'

export const familyEpisodes = {
  funeral: {
    events: ['bereavement-父亲', 'bereavement-母亲'],
    title: '给亲人送别', first: 'journey',
    start: {
      return: { text: '你先托人看几日手边的活，准备赶回老屋。', keep: ['loseParent'] },
      send: { text: '你把一封信和一点钱粮交给熟人，托他先代你送回去。', node: 'message', keep: ['loseParent'] },
    },
    nodes: {
      journey: {
        day: 3, title: '赶回旧宅',
        dilemma: '家人都聚在老屋。殓葬的事还要帮手，原先照料亲人的人这几天也没怎么歇。',
        between: ['路上偶有熟人问起老屋，你只来得及把消息简短地说一遍。'],
        options: [
          choice('duties', '与亲族分一分眼下的事', '你接过了半日杂务，好让亲人先歇一歇。', { ties: 5 }, { episodeNext: 'estate' }),
          choice('visit', '陪守在旧宅的人说会儿话', '亲人翻出过去用的一件旧物，慢慢说起它的来历。', { ties: 7 }, { episodeNext: 'estate' }),
        ],
      },
      message: {
        day: 4, title: '捎去的信有了回话',
        dilemma: '钱粮送到了。亲族想等你回来再理旧屋，也有人说可以先把紧要的账清出来。',
        between: ['手边的事照常得做。你每过一会儿便想去问捎信的人回没回来。'],
        options: [
          choice('wait', '留住亲人的几件旧物', '亲族替你把常用的东西收在一处，说等得空同看。', { ties: 4 }, { episodeNext: 'estate' }),
          choice('ledger', '请亲族先清点旧屋开销', '亲族记了明细，送来一份给你照着核对。', { learning: 4 }, { episodeNext: 'estate' }),
        ],
      },
      estate: {
        day: 9, title: '送别后商量旧宅',
        dilemma: '亲友陆续各自回家。旧屋如何留、东西由谁收着，还要说清。',
        between: ['往后留在旧屋的人少了，亲族每日照旧往这里走一趟。', '亲人把箱里的小物摊开，有几件还记得从哪儿来的。'],
        options: [
          finish('keep', '与家人分担旧宅的用度', '旧屋暂且留下，亲友约好得闲便回来看看。', { means: -4, ties: 7 }),
          finish('share', '分好旧物，留下亲族的联络办法', '你把一件旧物收进带来的包里，往后仍和亲族通信。', { learning: 4 }),
        ],
      },
    },
  },
  household: {
    events: ['household'],
    title: '另立门户', first: 'prepare',
    variant: (episode, _date, status) => adultHousingStep(episode, status),
    start: {
      marry: { text: '两家答应先备置住处。还有一批东西没搬妥，亲友约了日子来搭手。', effects: { ties: 1 } },
      leave: { text: '你相中一处住屋，先问清了水井在哪里，过两日还要去看看门窗。', effects: { learning: 1 } },
      share: { text: '大家先说好合灶。原先各家做的活，还得找个大家能接受的分法。', effects: { ties: 1 } },
    },
    nodes: {
      prepare: {
        day: 3, title: '住处快准备好了',
        dilemma: '眼前几件用具办齐了。手头的钱还要留下吃用，亲友愿借来几样旧的。',
        between: ['你把眼下用得上的物件记在一张纸上，能从旧屋拿来的就先留下。'],
        options: [
          choice('borrow', '向亲友借几件旧物', '东西虽然旧，洗净后还能接着用。', { ties: 4 }, { episodeNext: 'settle' }),
          choice('buy', '凑钱添置紧要的几样', '该备的东西慢慢齐了，往后要重新算饭钱。', { means: -3, learning: 3 }, { episodeNext: 'settle' }),
        ],
      },
      settle: {
        day: 8, title: '往后的家用怎么分',
        dilemma: '灶火点了起来。大家坐下吃第一顿饭，也得说定往后的钱粮和杂务。',
        between: ['这几日总在收拾东西。夜里坐下来，才发现还有几件小事没商量。'],
        options: [
          finish('pool', '先把吃用和急事留成一份', '手头终于有了一笔清楚的家用，遇事能先从这里支。', { ties: 5 }),
          finish('budget', '留下余钱，平时各自按需支取', '这个月的吃用够了，后面的事按眼下的法子慢慢做。', { means: 3 }),
        ],
      },
    },
  },
  baby: {
    events: ['child'],
    title: '家中添丁后的第一旬', first: 'night',
    start: {
      care: { text: '屋里添了孩子。你推掉眼前的一件活，跟家人学着照料。', keep: ['child'], effects: { learning: 1 } },
      kin: { text: '屋里添了孩子。亲族答应轮流搭手，好让家中先顾眼前的事。', keep: ['child'], effects: { ties: 1 } },
    },
    nodes: {
      night: {
        day: 3, title: '夜里又醒了好几回',
        dilemma: '大人这几日都没睡足。亲友能替上一晚，你也可以把白天的营生再缓一缓。',
        between: ['家里比平日安静。才歇下没多久，又有人起身添一盏灯。', '有人来送吃用，进门也放轻了声。'],
        options: [
          choice('kin', '请亲友替一晚', '轮到你歇下时，已经好几日没有睡得这么安稳。', { health: 5, ties: -2 }, { episodeNext: 'rhythm' }),
          choice('quiet', '把差事再向后推几日', '家里多腾出一双手，今日的活稍晚些也交得了。', { means: -4, ties: 4 }, { episodeNext: 'rhythm' }),
        ],
      },
      rhythm: {
        day: 9, title: '家里渐渐有了新作息',
        dilemma: '添丁之前的活计也要接回来。哪几件能托亲友、哪几件要自己留着，今天可以说清。',
        between: ['白天挤出一阵空闲，家人把接下来的活重新排了一回。'],
        options: [
          finish('balance', '把照料和营生重新分好', '几个人各有了能帮上的时辰，手头营生也慢慢接了回来。', { ties: 5 }),
          finish('slow', '只接能顾得上的活', '少挣的一点钱从余粮里补，家里总算没再忙成一团。', { means: -3, health: 5 }),
        ],
      },
    },
  },
  farewell: {
    events: ['old-age'], title: '临终前的几日', first: 'visitors',
    start: { farewell: { text: '家人扶你坐稳，托人去问住得远一些的亲友何时能来。' } },
    nodes: {
      visitors: {
        day: 2, title: '亲友到床前坐了会儿',
        dilemma: '亲友来了几位。你还有些力气，可以留下两句话，也可以请他们陪你一起坐坐。',
        between: ['家人趁你醒着来问想听谁的消息，入夜仍有人守在灯下。', '你睡了一阵，醒来时屋里有人轻声说着从前的事。'],
        options: [
          choice('words', '托家人把想说的几句话记下', '亲友一边听，一边把要紧的几句记了下来。', { ties: 5 }, { episodeNext: 'last' }),
          choice('sit', '让亲友坐在近处陪一陪', '有人坐到傍晚才走，临走时给你留了一盏灯。', {}, { episodeNext: 'last' }),
        ],
      },
      last: {
        day: 4, title: '家人守过最后一夜',
        dilemma: '屋里仍有熟悉的人。有人握着你的手，轻声告诉你亲友已经到了。',
        between: ['你醒着的时候渐少。家人轮着到榻边坐下，直到天暗。'],
        options: [finish('say-goodbye', '和家人道别', '亲友守在身边，你在这一日走完了人生。')],
      },
    },
  },
}
