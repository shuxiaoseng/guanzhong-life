import { choice } from '../choices.js'

export const historyEpisodes = {
  'history-study': {
    title: '借阅与传抄', first: 'questions',
    start: {
      study: { immediate: true, node: 'questions' },
      copy: { immediate: true, node: 'copying' },
    },
    nodes: {
      questions: {
        day: 3, title: '读过几日，再去请教',
        dilemma: '最初记下的几处疑问还在。熟人有一晚空闲，你得先把要问的话理清。',
        between: ['你把看不明白的字句记在纸边，等熟悉这件事的人再解释。'],
        options: [
          choice('ask', '带着疑问去请教', '你们把几处含混的地方问清，回来又订正了旧笔记。', { learning: 3, ties: 2 }, { episodeNext: 'keeping' }),
          choice('compare', '先借另一份材料互相对照', '几处抄错先被找了出来，余下的问题留待下次再问。', { learning: 3 }, { episodeNext: 'keeping' }),
        ],
      },
      copying: {
        day: 4, title: '抄写还差最后几页',
        dilemma: '借来的材料要还了。你得决定留下最常用的几页，还是再请人帮着抄完。',
        between: ['白天忙完家里的活，入夜才又能腾出一点工夫来抄写。'],
        options: [
          choice('useful', '先抄眼下用得上的几页', '你们留下的页数不多，常要查的几处却都在。', { learning: 2 }, { episodeNext: 'keeping' }),
          choice('help', '请熟人分抄，彼此留一份', '几个人分开抄完，交换时又核对了一遍。', { means: -1, ties: 3 }, { episodeNext: 'keeping' }),
        ],
      },
      keeping: {
        day: 9, title: '把新学的东西留在家里',
        dilemma: '材料该归还了。留下的纸页还要收好，日后才找得到。',
        options: [
          choice('keep', '整理笔记，留给以后查用', '纸页收进匣中，家里有了可以接着学的东西。', { learning: 2 }, { episodeNext: null }),
          choice('teach', '把弄懂的一小段讲给家人', '你们一起重读了一遍，家人记住了其中几处。', { ties: 3, learning: 1 }, { episodeNext: null }),
        ],
      },
    },
  },
  'history-work': {
    title: '新消息传到家里', first: 'checking',
    start: {
      check: { immediate: true, node: 'checking' },
      share: { immediate: true, node: 'neighbors' },
    },
    nodes: {
      checking: {
        day: 3, title: '旧账和原定的活还要再核',
        dilemma: '消息已有了些眉目，家里先前答应的事却还在。该缓的缓，该交代的也要交代清楚。',
        between: ['家人重新排过这几日的用度，把要问的事一项项记在纸边。'],
        options: [
          choice('steady', '按核实的消息，先办眼前一项', '你们先办成了能够确认的一件事，余下的留着等回音。', { learning: 2, means: 1 }, { episodeNext: null }),
          choice('wait', '把凭据收好，再等一轮回信', '家里先省着用，几张原始凭据也都留了下来。', { ties: 2, health: 2 }, { episodeNext: null }),
        ],
      },
      neighbors: {
        day: 5, title: '约好的亲邻带回消息',
        dilemma: '几户各自问到了一点情况，还得把相互矛盾的地方再核一遍。',
        between: ['有人先去问规矩，有人留在近处接应，几家约着等下一批回来的熟人。'],
        options: [
          choice('together', '把各家的消息核对后再办', '几家找到了能确认的说法，商量好接下来各自办什么。', { ties: 3, learning: 2 }, { episodeNext: null }),
          choice('home', '先落实自家已经说定的事', '你把自家的安排交代清楚，也留下了再联系的办法。', { means: 2, ties: 1 }, { episodeNext: null }),
        ],
      },
    },
  },
}
