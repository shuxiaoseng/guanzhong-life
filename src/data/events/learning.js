import { choice, scene } from './choices.js'
import { sources } from '../sources.js'

const readers = ['读书人', '书坊伙计', '代书', '举人', '贡举及第者', '明经及第者', '塾师']

export const learning = [
  scene('ming-candidate-post', '候选名册终于有了回音', '先前纳资后留下的候选登记有了消息，说有一处低阶文职缺额可去核验。家里还得准备往来的文书和交接。', [
    choice('accept', '带文书去核验缺额', '你收起名籍和旧收据，先问清报到的地方和期限。', {}, { education: { candidate: false } }),
    choice('decline', '留下照应家里的营生', '你写明眼下的难处，暂且仍靠原来的营生过日子。', {}, { education: { candidate: false } }),
  ], {
    episodeKind: 'candidate-post',
    source: sources.ms72,
    history: '明代监生与候选人员的授职另有考核、资格和缺额程序。本段将等待及核验简化为个人事件。',
    when: { dynasties: ['ming'], years: [1633, 1644], military: false, education: { candidate: true },
      after: { event: 'episode-ming-donation-register', option: 'candidate', wait: 1, within: 12 } },
  }),
  scene('books-copy', '书铺缺人誊几卷书', '掌柜见你字写得稳，愿拿一些旧书抵工钱。这几卷抄完，家里的活恐怕要少做几日。', [
    choice('take', '接活，挑几卷读得懂的', '誊抄完毕你已能背出几段。掌柜还留下几张旧纸给你。', { learning: 11, health: -4, means: 3 }),
    choice('cash', '只接一卷，换些现钱', '活不算多，付的钱刚好够补一项家用。', { means: 8, learning: 3 }),
  ], { ages: [16, 49], when: { roles: readers } }),
  scene('books-mentor', '有人邀你去借看藏书', '一位识字的长辈见过你的字，说可以来读书，但每次得顺便帮他把借出的几卷整理清楚。', [
    choice('visit', '定下日子去读书', '你读到从前见不得的卷子，也留下一笔整齐的借书账。', { learning: 12, ties: 4 }),
    choice('brief', '先问两处疑难，等忙完再去', '长辈给你说明了两件事。日后再捧卷去，他还认得你。', { learning: 7, health: 3 }),
  ], { ages: [16, 36], when: { roles: ['读书人'] } }),
  scene('books-exam-return', '赴考回来还欠着盘缠', '你收妥卷子回了家。帮过忙的亲友还没提借款，家里却知道该把这笔账交代清楚。', [
    choice('work', '先靠代写文书偿还盘缠', '代写的活一点点接上了。你把挣来的钱分次交还，亲友核过旧账，这笔盘缠终于有了交代。', { means: 10, ties: 5 }, { role: '代书', education: { examLoan: false } }),
    choice('arrange', '说定还款日子，继续读书', '你把开支缩了缩，又重新给自己排了读书的日程。', { means: -4, learning: 8, ties: 2 }),
  ], { when: { roles: ['读书人', '举人', '贡举及第者', '明经及第者'],
    anyOf: [{ withoutEducationPolicy: true }, { education: { examLoan: true } }], after: [
    { event: 'exam-21', option: 'attempt', wait: 1, within: 4 },
    { event: 'exam-22', option: 'attempt', wait: 1, within: 4 },
    { event: 'exam-23', option: 'attempt', wait: 1, within: 4 },
    { event: 'exam-29', option: 'attempt', wait: 1, within: 4 },
    { event: 'exam-30', option: 'attempt', wait: 1, within: 4 },
    { event: 'exam-31', option: 'attempt', wait: 1, within: 4 },
    { event: 'exam-21', option: 'borrow', wait: 1, within: 4 },
    { event: 'exam-22', option: 'borrow', wait: 1, within: 4 },
    { event: 'exam-23', option: 'borrow', wait: 1, within: 4 },
    { event: 'exam-29', option: 'borrow', wait: 1, within: 4 },
    { event: 'exam-30', option: 'borrow', wait: 1, within: 4 },
    { event: 'exam-31', option: 'borrow', wait: 1, within: 4 },
  ] } }),
  scene('books-school', '近邻想请你教几个孩子', '有几户人家想请你帮孩子认字。束脩不多，他们却肯轮着送些饭食。', [
    choice('teach', '匀出时间，收第一批学生', '起初有人总记不住笔画，你换个法子，后来孩子能写简单的家书。', { means: 6, ties: 11 }, { role: '塾师' }),
    choice('refuse', '手头还有要读的书，先把材料借给他们', '有人带着孩子自己临字，有疑难才来问你。', { health: 4, learning: 5, ties: 5 }),
  ], { ages: [21, 61], when: { roles: readers, minStats: { learning: 56 } } }),
  scene('books-pupil', '学生把第一封家书拿来', '你收的学生终于写完一封家书。他觉得字不好，不敢亲手交给家里人。', [
    choice('encourage', '陪他把家书当面念完', '家人拿信看了许久。孩子以后每写完一页，都比原先更肯自己拿主意。', { ties: 12, learning: 5 }),
    choice('edit', '替他指出最该先改的两行', '他回去重写一遍，第二天把信递了出去。', { learning: 8, ties: 6 }),
  ], { when: { roles: ['塾师'], after: { event: 'books-school', option: 'teach', wait: 1, within: 7 } } }),
  scene('clerk-wrong-name', '簿册里的一个名字写错了', '经手的旧册里，同名的两户人被写到一处。知道事情的邻人正准备离开本地。', [
    choice('compare', '找两户和邻人核对，再订正', '多跑了几回，你终于把两户的名字分别写清。', { health: -4, learning: 9, ties: 7 }),
    choice('report', '把疑处交给熟悉旧册的人', '对方当面核准并更正。你也记下这一类误写该怎么查。', { learning: 6, ties: 4 }),
  ], { ages: [16, 62], when: { military: false, families: ['T42', 'T43', 'T44', 'T45', 'M36', 'M37', 'M38', 'M39'] } }),
  scene('medicine-learn', '家中长辈问你愿不愿学医', '药铺里有人想帮着接待来客。长辈先请你学认柜上的字，熟悉后才能跟着看诊。', [
    choice('learn', '在药铺跟着长辈学', '过了一段时日，你记得住常用的东西，也开始随长辈去邻里看顾病人。', { means: -7, learning: 14 }, { role: '医者' }),
    choice('help', '先替家里做跑腿的生意', '你替几户熟人往来送东西，手边攒下一点工钱。', { means: 8, ties: 6 }),
  ], { ages: [15, 36], when: { military: false, families: ['T34', 'T35', 'T36', 'M51', 'M52', 'M53'] } }),
  scene('medicine-care', '夜里有人来请你照看病人', '街坊说家里人病了，愿等天明再付诊钱。你前几日没歇好，今天本想早点关门。', [
    choice('go', '随熟人过去，先看看病人', '病家留你坐了许久。后来有人请诊，也知道来你的住处找你。', { health: -6, ties: 10 }),
    choice('refer', '请更近的同行先过去', '同行替你先照看了一回，隔日过来同你说明那户人家的情况。', { health: 4, learning: 5, ties: 4 }),
  ], { ages: [18, 71], when: { roles: ['医者'] } }),
  scene('medicine-ledger', '看病的人家欠了几笔诊钱', '有两家已经缓过来，另一户仍缺吃用。你也得添置铺里的日用，账已经拖了一阵。', [
    choice('collect', '分开问，先收宽裕人家的款', '收回的钱买齐了店里缺的东西。最拮据的一户还能晚些时候结。', { means: 9, ties: 5 }),
    choice('waive', '免去最难一家的一笔', '那家人后来常来帮忙，替你照看过几回门面。', { means: -5, ties: 13 }),
  ], { ages: [24, 69], when: { roles: ['医者'] } }),
  scene('performer-invite', '集日有人请家里去演一场', '你会一些从家里学来的曲子。主家说可以多留一席，让你试着上场，也可以先替亲友打理杂事。', [
    choice('perform', '试着登场，唱一段熟悉的曲子', '唱完还有人来请下一场。家中长辈同你商量以后合在一处接活。', { means: 6, ties: 9 }, { role: '艺人' }),
    choice('assist', '先守着后场，帮忙照管东西', '事情都照料妥当了，你在一旁也看懂了别人怎么圆场。', { means: 4, learning: 7 }),
  ], { ages: [15, 47], when: { military: false, families: ['T39', 'T40', 'M54', 'M55'] } }),
  scene('performer-new-host', '请你演出的那户人换了主意', '饯客的席面临时取消了，原先留好的日子空下来。街坊愿给一处地方让你自己招呼听众。', [
    choice('street', '就在街坊熟悉的场地演一场', '来的人不多，却认得你的唱腔，下回请客时有人再来叫你。', { means: 4, ties: 9 }),
    choice('rest', '趁这几日歇息，练一段新曲', '你把练不顺的地方理清楚，下次演出不再总卡在同一处。', { health: 6, learning: 8 }),
  ], { ages: [18, 65], when: { roles: ['艺人'] } }),
]
