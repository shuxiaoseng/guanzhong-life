import { choice } from '../choices.js'
import { finish } from './finish.js'

export const crisisEpisodes = {
  banditry: {
    title: '遇劫之后', first: 'shelter',
    start: {
      pay: { immediate: true, node: 'returning' },
      escape: { immediate: true, node: 'returning' },
      fight: { text: '你护着行囊，同路的人也围了过来。混乱中有人倒下，天黑以后才有人接应。' },
    },
    nodes: {
      shelter: {
        day: 2, title: '遇劫后在村里落脚',
        dilemma: '村里让出一处能歇脚的地方。你们要先清点钱物，再托人给家里捎信。',
        between: ['这一路耽误了行程，你把记得的地名和同行人的去向告诉村里的长者。'],
        options: [
          finish('account', '清点行囊，托人报平安', '同行的人各自清点钱物，村里帮忙把口信送了出去。', {}, { safe: 'returning', lasting: 'recover' }),
        ],
      },
      returning: {
        day: 5, title: '商量下一程怎么走',
        dilemma: '这次吃过亏，后面的路要重新安排。有人愿结伴同行，也有人打算先回家。',
        options: [
          choice('together', '等齐同行的人再动身', '几个人约好一路照应，走到有市集的地方才分开。', { ties: 5 }, { episodeNext: null }),
          choice('home', '先回家，把手头的事缓一缓', '你托熟人说明迟到的缘故，回家休整了几日。', { health: 4 }, { episodeNext: null }),
        ],
      },
      recover: {
        day: 10, title: '遇劫留下的伤还要养',
        dilemma: '伤口渐渐收了，眼下还走不了长路。亲友问你要不要少接几日活。',
        between: ['你借住养伤，能走动时才在村边问一问回乡的路。'],
        options: [
          choice('rest', '暂缓出门，先把伤养好', '这几日的进项少了，伤口总算稳定下来。', { means: -3, health: 7 }, { episodeNext: null }),
          choice('help', '托亲友接手急活', '亲友替你料理了几件急事，你能安下心来养伤。', { ties: -3, health: 5 }, { episodeNext: null }),
        ],
      },
    },
  },
  war: {
    events: ['front'],
    title: '随军日记', first: 'letters',
    start: {
      duty: { text: '你领了差事，随同伍接着赶路。家里的消息暂时送不到这里。' },
      assist: { text: '你留下搭手照应伤病人员，跟同伍弄清了哪些人眼下最需要帮忙。', effects: { ties: 1 } },
      serve: { text: '你留在队伍里，暂且找不到能经过家乡的人。' },
      care: { text: '你去照应同伍，替几个人先托熟人带了平安信。', effects: { ties: 1 } },
    },
    nodes: {
      letters: {
        day: 3, title: '同伍有人能托信',
        dilemma: '有认识的人要往回走。你可以托他带信，也可以匀一点干粮给眼下缺食的同伍。',
        between: ['天黑后你才有空坐下，同伍说家乡那条路还没有人回来。', '你听人念了半封家书，也想起自己出门前的话。'],
        options: [
          choice('write', '写一封平安信', '信和行囊一道被带走。你还不知道什么时候能听到回音。', { ties: 5 }, { episodeNext: 'returning' }),
          choice('share', '把口粮匀一点给同伍', '同伍接过那一份，过了一阵来问你有没有需要搭手的地方。', { means: -2, ties: 4 }, { episodeNext: 'returning' }),
        ],
      },
      returning: {
        day: 8, title: '等到了归队的消息',
        dilemma: '外头的消息终于传到。你与同伍挨个清点，准备离开眼下的住处。',
        between: ['你挨过又一夜，早上有人捎来一点家里的消息。', '每日都有些差事要做。歇下时最想知道的仍是谁能平安走回来。'],
        options: [
          finish('account', '与同伍一道清点', '你平安等到了归队的消息，终于能给家里报个准信。', {}, { safe: 'home', lasting: 'wounded' }),
        ],
      },
      home: {
        day: 12, title: '家信终于送到',
        dilemma: '家里听说你回来了。还有同伍的家人至今没有得到口信。',
        between: ['归途中你问了几个村口，才知道谁还在等消息。'],
        options: [
          choice('tell', '替同伍再送一封信', '一户人家终于知道该到哪里打听。', { ties: 6 }, { episodeNext: null }),
          choice('rest', '先回家见亲人', '家人听到门响，才知道你到家了。', { health: 5 }, { episodeNext: null }),
        ],
      },
      wounded: {
        day: 18, title: '伤势拖住了归程',
        dilemma: '伤口开始好转，长路仍不好走。同伍问你要留在这里养伤，还是托人送回旧宅。',
        between: ['这几日的体力起伏不定，你把能做的事分成几次。', '有人替你捎来一件换洗衣物，你又请他问后面的路。'],
        options: [
          choice('stay', '先借住养伤', '你推迟了归程，身上的伤总算见轻。', { health: 8, means: -4 }, { episodeNext: null }),
          choice('home', '托相识的人送回家', '家人接过行囊，轮流照应你。', { health: 4, ties: 5 }, { episodeNext: null }),
        ],
      },
    },
  },
  accident: {
    events: ['accident', 'boat-cargo-storm', 'wood-icy-path'],
    title: '途中遇险', first: 'road',
    start: {
      wait: { text: '你先停下来，把改期的消息托人带出去。同行的人也有空坐下歇一歇。', effects: { health: 1 } },
      go: { text: '你照原定的时辰上路。直到天色转暗，前面仍有一段路没走完。' },
      continue: { text: '你同熟人分开，继续往原定的地方去。' },
    },
    nodes: {
      road: {
        day: 2, title: '再问前路',
        dilemma: '同行人有些疲惫，路程也耽搁了。眼下还能托人问一问家里是否等急了。',
        between: ['你找地方歇了歇，等外出探路的人带话回来。', '该到的人还没到。留在近处的人重新算了算归期。'],
        options: [
          choice('send', '托人捎个口信', '有人答应经过时把消息说一声。', { ties: 4 }, { episodeNext: 'arrival' }),
          choice('rest', '整理行囊，先多歇一会儿', '你省下点气力，把要带回的东西重新扎好。', { health: 4 }, { episodeNext: 'arrival' }),
        ],
      },
      arrival: {
        day: 3, title: '这趟路有了下落',
        dilemma: '家人等了几天。天光一点点暗下来，终于有人带回消息。',
        options: [
          finish('hear', '听这一趟的消息', '这一趟总算平安收场。你进了门，家人才把留着的饭端上来。', {}, { lasting: 'recover' }),
        ],
      },
      recover: {
        day: 9, title: '这桩伤还没养好',
        dilemma: '出门前应下的事还在，体力却没回来。熟人问能否代你做几天。',
        between: ['你醒来时仍觉得伤处发紧。离原定开工的日子又近了一天。', '亲友替你搬开了要用的器具，劝你再歇些时日。'],
        options: [
          choice('delegate', '托熟人先代几日', '手头少了一份进项，伤势渐渐稳下来。', { health: 7, means: -5 }, { episodeNext: null }),
          choice('light', '只挑轻省的事做', '这几日只做一半的活，手头的开销勉强能支应。', { means: 3, health: 3 }, { episodeNext: null }),
        ],
      },
    },
  },
  fire: {
    events: ['shop-fire'], title: '铺火之后', first: 'inventory',
    start: {
      leave: { text: '你先走出巷子。天黑前，谁也还说不清铺里留下了多少东西。', immediate: true },
      return: { text: '你抢下账本便退出来。伙计和附近铺主各自在巷口等火势过去。', immediate: true },
    },
    nodes: {
      inventory: {
        day: 3, title: '火后清点货和账',
        dilemma: '伙计认得一部分存货，旧客也记得几笔欠款。靠着眼下的本钱，原来的铺面未必能马上开。',
        between: ['天亮后还有人来打听铺里的情形。你先把认得的物件一件件记下。', '原先订过货的人来问何时能交，你只好重新约个日子。'],
        options: [
          choice('repair', '和街坊清点，修整柜台', '几位旧客答应帮着把账认一认。', { ties: 5 }, { episodeNext: 'repair' }),
          choice('stall', '先收拢能卖的货，去集上摆摊', '你把还拿得出手的货挑了出来，托人问集日。', { means: 3 }, { episodeNext: 'stall' }),
        ],
      },
      repair: {
        day: 10, title: '街坊来帮着修门面',
        dilemma: '柜台立起来了。开门前还得选先赊进一批新货，还是慢慢恢复。',
        between: ['几件坏掉的家伙什先搬了出去，街坊说改日能借来几样。'],
        options: [
          choice('borrow', '凑少量本钱，分批进货', '你把新货搁到柜上，旧客循着门面又来了。', { means: -6, ties: 7 }, { episodeNext: null, completes: ['shop-reopen'] }),
          choice('slow', '先卖手头能周转的东西', '铺门重开后，你决定把小本生意一件件做起来。', { learning: 4 }, { episodeNext: null, completes: ['shop-reopen'] }),
        ],
      },
      stall: {
        day: 8, title: '恢复营生的第一个集日',
        dilemma: '收拾出来的货已经装好。这头一回若能卖出去，眼下吃用便有着落。',
        between: ['暂时没铺可开，你把货摊开查了几遍，能卖的重新包好。'],
        options: [
          choice('sell', '从摊上重新做起', '你卖出了几件旧货，决定先沿着集日继续行商。', { means: 5, health: 3 }, { role: '行商', episodeNext: null, completes: ['shop-reopen'] }),
        ],
      },
    },
  },
  flood: {
    events: ['neighbor-flood'], title: '水退之前', first: 'shelter',
    start: {
      'move-goods': { text: '你跟着家人把能带的东西搬到高处，等亲友来接。' },
      'leave-goods': { text: '家人先全到了干处，留在原屋的东西只能等水退再看。' },
      evacuate: { immediate: true },
      salvage: { immediate: true },
    },
    nodes: {
      shelter: {
        day: 2, title: '暂住处只能挤几天',
        dilemma: '亲友让出了屋角。水还没有退，灶上的用度也得几家一起盘算。',
        between: ['大家睡在一处，夜里仍有人起身去看水线。'],
        options: [
          choice('share', '与暂住的邻里合灶', '几家匀了余粮，你也把能腾的手腾了出来。', { ties: 5, means: -2 }, { episodeNext: 'returning' }),
          choice('borrow', '另借干屋，先照顾自家', '亲友帮你问到一间空屋，你把湿衣一件件晾起。', { health: 4, means: -3 }, { episodeNext: 'returning' }),
        ],
      },
      returning: {
        day: 8, title: '水退后回到旧屋',
        dilemma: '门里积了淤泥，有些家什还认得出来。邻舍问要不要搭手一道收拾。',
        between: ['水落得很慢。从高处望去，寻常走的路仍看不见。', '有人从旧屋附近回来，说得等低处的泥干一点再走。'],
        options: [
          { ...finish('repair', '同街坊一道清理旧屋', '几家人轮流上手，你把能用的旧物收起来晾干。', { health: -3, ties: 6 }), housingRecovery: 'restore' },
          { ...finish('rent', '先租一间干屋住下来', '你把能取用的东西搬到新住处，旧屋等有余力再处理。', { means: -5, health: 4 }), housingRecovery: 'rent' },
        ],
      },
    },
  },
  disruption: {
    title: '变故后的日子', first: 'news',
    start: {
      hold: { text: '你让家里先把余粮和用度盘一遍，顺道托邻人留意后续的消息。', effects: { learning: 1 } },
      aid: { text: '几户人家约好相互照应。眼下还有一些亲友没有回信。', effects: { ties: 1 } },
      'stay-home': { text: '家里先留下必须的吃用。大人在门边等下一批回来的人。' },
      'seek-kin': { text: '家人托邻里传话，约好几处可以再碰面的地方。' },
    },
    nodes: {
      news: {
        day: 3, title: '变故后终于有人带信',
        dilemma: '消息东一处西一处。有人要接回未归的家人，也有人问能不能合着撑过这几日。',
        between: ['常往来的几户还没露面。当天又有一家来问剩下多少粮。', '一封信转了两三手才送到，熟人轮流听完里边的话。'],
        options: [
          choice('kin', '先把亲友的消息问齐', '几处亲友知道了该到哪里互相找人。', { ties: 5 }, { episodeNext: 'settle' }),
          choice('stores', '重新分配钱粮', '你们把近几日的用度分开记，先给人留下下一顿饭。', { means: 3 }, { episodeNext: 'settle' }),
        ],
      },
      settle: {
        day: 9, title: '日子渐渐能接回去',
        dilemma: '能互相捎话的路多了，平日做的事也能一件件接回来。',
        between: ['有些旧去处仍然关着，家里把能办的事先挪到近处。'],
        options: [
          finish('resume', '重新打理眼前的营生', '家中照能办的事重新分工，熟人也逐渐见得着了。', { learning: 3 }),
        ],
      },
    },
  },
}
