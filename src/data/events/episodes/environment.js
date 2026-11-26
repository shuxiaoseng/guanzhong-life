import { choice } from '../choices.js'
import { finish } from './finish.js'

export const disasterEpisodes = {
  drought: {
    title: '旱情之后', first: 'harvest',
    start: {
      save: { text: '你们清点了要留的粮，看着地里能不能熬过这一阵。' },
      seek: { text: '街坊互报哪处还有水，家里也把能换的几件东西列了出来。', effects: { ties: 1 } },
    },
    nodes: {
      harvest: {
        day: 1, atDisasterEnd: true, title: '旱情到了算损失的时候',
        dilemma: '这阵旱情拖去不少用度。眼下先补哪一头，家里还要再商量。',
        between: ['水比往日难取，邻里每隔几日便重新分配挑水的事。', '粮到了集上也有人先来等。家里把能省的一点一点省下。'],
        options: [
          finish('reserve', '先留够家里的用度', '家里把少掉的粮货和开销算清了，能匀作下季用度的先留着。', { health: 3 }),
          finish('shared', '和街坊分担接下来的用度', '几家说好了各出哪一份，也把这阵的损失各自算清。', { ties: 5 }),
        ],
      },
    },
  },
  famine: {
    title: '粮紧的这几日', first: 'rations',
    start: {
      buy: { text: '买到的粮有限，你们先保住了这几日的吃用。', immediate: true },
      borrow: { immediate: true },
      ration: { text: '积蓄暂且留下了，但家里人这几日越来越没力气。', immediate: true },
    },
    nodes: {
      rations: {
        day: 7, migration: 'rations', title: '几家人来商量余粮',
        dilemma: '邻里打听到一点新粮的消息。家里现在能腾出来的钱粮依旧不多。',
        between: ['家里每日都要重算下一顿能用多少粮。能缓的活先缓下来。', '出去问粮的人迟迟回来，几家合在一处商量。'],
        options: [
          finish('pool', '和邻里合着想办法', '几家分了手头现有的东西，至少把最近几日撑过去了。', { ties: 6, health: 3 }),
          finish('take-work', '接下能换口粮的差事', '新接的活费些力气，换回来的口粮能添进家里。', { means: 4, health: -3 }),
        ],
      },
      crossing: {
        day: 10, since: 'departureDay', migration: 'crossing',
        between: ['几家人同行，途中把能吃的东西放在一处，再按人分开。', '路还长。歇脚时有人去前头打听，哪处村口还能借宿。'],
      },
      arrival: {
        day: 24, since: 'departureDay', migration: 'arrival',
        between: ['同路的人渐渐有了各自的去处。家里把最后几件家什重新捆好。'],
      },
      kin: {
        day: 9, since: 'rerouteDay', migration: 'kin',
        between: ['你们沿改过的路去找亲友。天黑前，又托认识地名的人指了一程。'],
      },
      work: {
        day: 12, since: 'rerouteDay', migration: 'work',
        between: ['路边的客舍只剩零散几处。家里先问哪儿能借宿，再打听附近缺不缺人手。'],
      },
    },
  },
  earthquake: {
    title: '地动之后', first: 'repair',
    start: {
      gather: { text: '你们先往空处集合，彼此通报看见过谁。', immediate: true },
      search: { text: '邻人陪你走了几处，先把已经见到的人点清。', immediate: true },
    },
    nodes: {
      farewell: {
        day: 3, title: '亲友来帮着料理后事',
        dilemma: '剩下的家人还得安顿，亲友把眼下能接手的事分了分。',
        between: ['天色晚了仍有亲友来问消息，留下来的人把几件要紧的东西收在一处。'],
        options: [
          choice('send-off', '和亲友一起料理后事', '亲友搭把手，陪你把该办的事办妥。', { means: -4, ties: 5 }, { episodeNext: 'repair' }),
          choice('support', '托亲友帮忙，自己先安顿家人', '熟人接过了一些杂事，你也安顿了身边的人。', { means: -2, health: 3 }, { episodeNext: 'repair' }),
        ],
      },
      repair: {
        day: 9, title: '地动后重新找地方过日子',
        dilemma: '几户人家暂且合住。往后是先修旧屋还是先找份差事，家里还在盘算。',
        between: ['一件件能用的家什从坏屋里清了出来。还有几样得去附近慢慢凑。'],
        options: [
          { ...finish('rebuild', '和街坊合力修住处', '旧屋能先腾出一处能住人的地方，街坊也陆续安顿下来。', { means: -4, ties: 7 }), housingRecovery: 'restore' },
          finish('work', '先接几日活，照应暂住的开销', '邻人介绍到一点短工，家里先把住处和饭钱撑稳。', { means: 5, health: -3 }),
        ],
      },
    },
  },
}
