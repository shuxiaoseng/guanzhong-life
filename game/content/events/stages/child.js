const daily = { basis: 'fiction', historyNote: '家庭生活与兴趣经历为虚构。用具和劳作只作生活背景。', maxPerLife: 1 }
const interest = id => ({ type: 'interest', id })
const practice = (key, delta) => ({ type: 'stat', key, delta })

export const childEvents = [
  {
    ...daily, id: 'child-courtyard', stages: ['child'], priority: 24,
    title: '雨停后的院子', text: '檐下剩着一团软泥，墙根的小水沟还在流。一群大孩子蹲在那里，你也挤过去。',
    options: [
      { id: 'mud', title: '跟着捏一只放得稳的小碗', outcome: '第一只底太圆，放手就倒。你把第二只的底按平，特意留下来晾。', effects: [interest('捏泥塑形')] },
      { id: 'water', title: '沿着水沟，看水流到哪儿', outcome: '一片叶子卡住了，你挪开小石头，看着它顺水漂出去。', effects: [interest('观察水路')] },
      { id: 'play', title: '喊同伴跳过水洼', outcome: '你们裤脚全湿了，只好排排坐在门口晾。', effects: [practice('ties', 1)] },
    ],
  },
  {
    ...daily, id: 'child-market', stages: ['child'], requires: { ageMin: 5 }, priority: 25,
    title: '赶集时停在哪一摊', text: '你跟着大人赶集，手还被牵着。前头有人清点货物，旁边有人把小泥鸟排成一排。',
    options: [
      { id: 'count', title: '听摊主报数，用石子跟着排', outcome: '数到后面乱了，你又从头摆。回到家还想找东西数。', effects: [interest('点数记账')] },
      { id: 'look', title: '绕到摊边，看泥鸟的脚怎么站稳', outcome: '摊主翻过一只给你看。回家你也想团一只试试。', effects: [interest('捏泥塑形')] },
      { id: 'leave', title: '拉着大人去找熟人玩', outcome: '两家人坐在一处歇脚，你和同伴玩了一路。', effects: [practice('ties', 1)] },
    ],
  },
  {
    ...daily, id: 'child-try-again', stages: ['child'], requires: { ageMin: 6 }, priority: 18,
    title: '又得了半日空闲', text: '家里腾出一个大人陪你。你可以把惦记的那件小事再做一遍，也可以走出去换个玩法。',
    options: [
      { id: 'shape', title: '拿出自己捏过的东西，再修一回', requires: { interest: '捏泥塑形' }, outcome: '你学会先把底压实，再慢慢把边往上提。', effects: [practice('craft', 2)] },
      { id: 'ditch', title: '带大人看你发现的水沟', requires: { interest: '观察水路' }, outcome: '你们一起拿两片叶子试水，原来高低只差一点，叶子就往不同方向走。', effects: [practice('intellect', 2)] },
      { id: 'tally', title: '用石子帮家里清点小物', requires: { interest: '点数记账' }, outcome: '你给每只碗摆一粒石子，这次没有漏掉。', effects: [practice('learning', 2)] },
      { id: 'roam', title: '今天想出门找人玩', outcome: '你们一路追着自己的影子跑，直到有人喊你吃饭。', effects: [practice('ties', 1)] },
    ],
  },
  {
    ...daily, id: 'child-long-walk', stages: ['child','youth'], requires: { ageMin: 5, healthCondition: '病后易倦' }, priority: 26,
    title: '同伴已经走到下一个坡头', text: '他们还想往前走，你的腿已经有些发沉。前头的人回过头来等你。',
    options: [
      { id: 'together', title: '喊大家等一等，分几段走', outcome: '你们在坡上坐了一会儿才继续。回去时，他们也记得在路口等你。', effects: [practice('ties', 2)] },
      { id: 'return', title: '留力气，和熟识的大人先回家', outcome: '你少走了一段，回家时还有精神玩上一阵。', effects: [{ type: 'health', delta: 1 }] },
    ],
  },
]
