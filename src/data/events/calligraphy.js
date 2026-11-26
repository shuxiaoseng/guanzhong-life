import { choice, scene } from './choices.js'

export const calligraphy = [
  scene('brush-discovery', '看见长辈用毛笔写字', '长辈把一页写废的纸翻过来，问你想不想试一笔。院外还有同伴等你去玩。', [
    choice('try', '留下来，学写自己的名字', '写了几遍终于像个样子。你把纸折起来，打算得空再练。', { intellect: 2 }, {
      interests: { calligraphy: 40 }, skills: { calligraphy: 5 },
    }),
    choice('play', '今天先去和同伴玩', '临走前你看了一眼那张纸。后来有人写字，你还记得第一个笔画是怎么落下的。', { ties: 4 }),
  ], { ages: [11, 11], topics: ['calligraphy'] }),

  scene('brush-practice', '旧纸还能再练一面', '你找出一张能再用的纸。若肯每天抽空，月底也许就能写完一封整齐的信。', [
    choice('practice', '给自己留半个时辰练字', '几个月后，你能写整张纸，写到最后几行仍收得好。', { intellect: 4, means: -3 }, {
      interests: { calligraphy: 8 }, skills: { calligraphy: 21 },
    }),
    choice('pause', '把纸收好，暂且先帮家里', '家里的事忙了许久。你没有丢掉那几张纸，等闲下来还能再用。', { means: 5, ties: 3 }),
  ], { ages: [12, 22], when: { minInterests: { calligraphy: 25 } }, topics: ['calligraphy'] }),

  scene('brush-neighbor-letter', '邻人来请你代写一封信', '要寄给远方亲人的话，邻人口述了许久。他怕自己记漏，也怕纸上写得不清。', [
    choice('write', '陪他理清事情，再把信写好', '信写妥后，他拿去给家人看。有人认得那几行字，说可以替你问问一位先生。', { ties: 8, intellect: 3 }, {
      skills: { calligraphy: 10 },
    }),
    choice('refer', '带他去找平日代写文书的人', '信也按时寄出去了。邻人知道往后有这类事该去问谁。', { ties: 5 }),
  ], {
    ages: [13, 52], topics: ['calligraphy'],
    when: { anyOf: [
      { minSkills: { calligraphy: 20 } },
      { roles: ['书坊伙计', '代书', '塾师'] },
    ] },
  }),

  scene('brush-mentor', '先生看过你的字，来问你肯不肯学', '邻人把你替他写的信给先生看了。先生问你能不能抽出一季，每隔几日拿几页字过来。', [
    choice('study', '按约定练字，请先生逐页看', '你把过去最容易写散的几行改过来。往后再帮人写东西，也有人认得出你的字。', { means: -8, intellect: 5, ties: 5 }, {
      interests: { calligraphy: 14 }, skills: { calligraphy: 24 },
    }),
    choice('decline', '家里正缺人，先谢过先生', '先生说以后有字想问，还是可以随纸捎来。你把这句话记在心里。', { means: 4, ties: 4 }),
  ], {
    ages: [14, 54], topics: ['calligraphy'],
    when: {
      allOf: [
        { anyOf: [
          { after: { event: 'brush-discovery', option: 'try' } },
          { after: { event: 'brush-adult-return', option: 'resume' } },
        ] },
        { after: { event: 'brush-neighbor-letter', option: 'write', wait: 1, within: 8 } },
      ],
    },
    boosts: { highIntellect: { minStats: { intellect: 52 } } },
  }),

  scene('brush-adult-return', '店里有一件要写字的活', '一位熟人请你写几行清楚的字。你很久没提笔，但眼下的活不赶，邻人也肯借纸墨。', [
    choice('resume', '接下活，顺便把这门手艺练起来', '你写了几张才挑出能用的。那天之后，得空又给自己留一张纸。', { intellect: 3, means: 4 }, {
      interests: { calligraphy: 35 }, skills: { calligraphy: 20 },
    }),
    choice('send', '请更熟练的人代写', '熟人按时拿到了字，你则把腾出的工夫用在眼下的活上。', { means: 4, ties: 4 }),
  ], {
    ages: [24, 55], topics: ['calligraphy'],
    when: { anyOf: [
      { roles: ['店主', '匠人', '书坊伙计', '代书'] },
      { minInterests: { calligraphy: 20 } },
    ] },
  }),

  scene('brush-paid-work', '有人愿出工钱请你写字', '熟客拿来几页要誊写的稿子。他上次见过你的字，想照那个样子再写一份。', [
    choice('copy', '接下这单写字的活', '写完之后，对方把这份字带给亲友看。此后你偶尔也能靠写字挣些家用。', { means: 11, intellect: 3 }, {
      skills: { calligraphy: 9 },
    }),
    choice('sample', '先帮他写一页，让他自己试试', '他带着样字回去临了一阵。日后再来，也肯把写得不顺的地方拿给你看。', { ties: 9, intellect: 2 }),
  ], { ages: [20, 68], topics: ['calligraphy'], when: { minSkills: { calligraphy: 40 } } }),

  scene('brush-teach', '有孩子带着纸来学字', '邻人家孩子模仿你写的旧纸。学了几个月，还常把相近的字写混，想请你看一看。', [
    choice('teach', '教几个月，等他能自己写一封信', '孩子写得慢，后来已经会在遇到生字时自己找旧纸看。', { ties: 13, intellect: 3 }, {
      skills: { calligraphy: 7 },
    }),
    choice('leave-pages', '把最早练的几页借给他', '孩子留下纸，另找时间来还。几回往返之后，他的字慢慢写得稳了。', { ties: 8 }),
  ], { ages: [40, 85], topics: ['calligraphy'], when: { minSkills: { calligraphy: 55 } } }),
]
