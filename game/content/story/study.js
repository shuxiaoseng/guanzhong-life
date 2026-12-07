import { effect } from '../effect.js'
import { hasChild, hasLivingParent, resolveChild } from '../../events.js'
import { childPresent, ifChild } from './shared.js'

const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const reputation = delta => effect('reputation', { delta })
const skill = (id, delta = 1) => effect('skill', { id, delta })
const study = value => effect('study', { value })
const teacher = value => effect('person', { id: 'teacher', value: { name: '陈先生', role: '塾师', known: true, ...value } })
const classmate = value => effect('person', { id: 'classmate', value: { name: '李砚', role: '同窗', known: true, ...value } })
const bookseller = value => effect('person', { id: 'bookseller', value: { name: '胡掌柜', role: '书铺', known: true, ...value } })

const child = value => effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', known: true, ...value } })

const targetChildEffect = (state, minAge, maxAge, value) => {
  const id = resolveChild(state, { minAge, maxAge, role: 'youngest' })
  return id ? effect('person', { id, value: { name: '孩子', role: '幼儿', known: true, ...value } }) : null
}

// 与 events/study.js 保持一致：书是物件 + study.books 计数，不新建另一套书。
const books = () => [
  effect('object', { id: 'books', value: { kind: 'books', condition: 'in-hand', tags: ['study'], note: '几本旧书和抄本' } }),
  study({ books: 1 }),
]

// 学线：从私塾窗外到晚年书箱。每一幕的 next 都由作者指定，不由事件池抽选；
// 剧情进度写入 study-story-* 旗标，授官时同步通用的科举与入仕状态。
// 科举制度骨架据《唐六典》卷四《尚书礼部》贡举条（六科：秀才、明经、进士、明法、书、算），
// 具体某科在某年开否、州县试程序与及第名额，项目资料不足，一律不写死。
const TANG_LIUBU = {
  title: '《唐六典》卷四《尚书礼部》',
  quote: '凡举试之制，每岁仲冬，率与计偕。其科有六：一曰秀才，二曰明经，三曰进士，四曰明法，五曰书，六曰算。',
  url: 'https://zh.wikisource.org/zh-hans/%E5%94%90%E5%85%AD%E5%85%B8/%E5%8D%B704',
}

export const studyStory = [
  // ── 蒙学：私塾窗外 ─────────────────────────────────────────────
  {
    id: 'story-study-child', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 5, ageMax: 9 }, basis: 'fiction',
    historyNote: '私塾、窗纸、戒尺与农家孩子旁听，都是游戏虚构；唐代乡学、村塾与童蒙识字机会需另核，本幕只写这四条线的第一次分岔。',
    title: '私塾窗外',
    text: '私塾的窗纸破了一角。陈先生在里面讲书，声音不高，正好够窗外的人听见。你蹲在墙根，手里还攥着割草的镰刀。屋里有人跟着念，念错了一个字，先生就用戒尺敲了敲案。日头把你的影子拉得很长，家里的活还在等；可你还想再听一句。',
    options: [
      {
        id: 'listen', title: '蹲下来，把这一段听完', days: 7, next: 'story-study-teen',
        outcome: '你把这一段听完了。回家的路上，那几个字还在嘴里打转。',
        effects: [stat('learning', 4), effect('interest', { id: '读书' }), teacher({ trust: 46 }), study({ stage: 'curious' }), flag('study-story-window')],
      },
      {
        id: 'ask', title: '进去问先生，能不能旁听', days: 7, next: 'story-study-teen',
        outcome: '先生打量你一番，让你先在外头听。你没有书，却记住了他说的第一句。',
        effects: [stat('learning', 3), teacher({ trust: 52 }), study({ stage: 'curious' }), flag('study-story-window')],
      },
      {
        id: 'help', title: '听两句就回去做活', days: 7, next: 'story-study-teen',
        outcome: '你起身往回走。田里的活不等人，读书的念头先压在心底。',
        effects: [resource('food', 1), ties(1), flag('study-story-window-missed')],
      },
    ],
  },

  // ── 蒙学：借书与买纸 ───────────────────────────────────────────
  {
    id: 'story-study-teen', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'fiction',
    historyNote: '书铺借书、自出纸墨、抄书为游戏虚构；唐代书肆、抄书与纸墨价钱需另核，本幕只写“没有书的人怎么弄到一本”。',
    title: '书铺的旧书',
    text: '胡掌柜的书铺在县学旁边，柜上摊着几本旧书。你翻到一本缺了角的《论语》，问能不能借回去抄。胡掌柜看了看你的手，说书可以借，纸墨要自己出。李砚抱着书站在门口，像是在等你开口；父亲在门外等你回去下地，说家里的活不能全落下。',
    options: [
      {
        id: 'borrow', title: '借回去抄，纸墨自己想办法', days: 20, next: 'story-study-young',
        requires: { flag: 'study-story-window' },
        outcome: '你把书抱回去，白天做活，晚上抄几页。胡掌柜说，别把书角弄折了。',
        effects: [stat('learning', 5), ...books(), bookseller({ trust: 52, facts: { lent: true } }), flag('study-story-books')],
      },
      {
        id: 'buy', title: '拿钱买一刀纸，自己抄一本', days: 20, next: 'story-study-young',
        requires: { minResource: { money: 2 } },
        outcome: '你买了纸，又向胡掌柜讨了一点旧墨。抄完一本，手指上全是墨痕。',
        effects: [resource('money', -2), stat('learning', 5), ...books(), bookseller({ trust: 55, facts: { bought: true } }), flag('study-story-books')],
      },
      {
        id: 'field', title: '不借了，跟父亲下地', days: 20, next: 'story-study-young',
        outcome: '你把书放回柜上。胡掌柜没有说什么，李砚抱着书走了，你跟着父亲下了地。',
        effects: [resource('food', 1), ties(1), flag('study-story-no-books')],
      },
    ],
  },

  // ── 入塾：交束脩、帮工、檐下自读 ─────────────────────────────
  {
    id: 'story-study-young', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'fiction',
    historyNote: '束脩、扫地挑水抵学费、檐下自读为游戏虚构；唐代私塾的学费与师徒关系需另核，本幕不把任何一种束脩写成通制。',
    title: '私塾的门',
    text: '陈先生的私塾只有两间屋，一张案上摆着戒尺和茶碗。他问你读过什么，你说在窗外听过。先生没有笑，只把一本旧书推过来，让你念一段。李砚坐在窗边，抬头看了你一眼。束脩还没有着落，家里这个月也紧。先生没有提钱的事，只问你明日还来不来。',
    options: [
      {
        id: 'pay', title: '交束脩，正式坐到案边', days: 15, next: 'story-study-classics',
        requires: { minResource: { money: 2 } },
        outcome: '你把两份现钱放在案上。先生收了，让你坐到最靠墙的位置。',
        effects: [resource('money', -2), stat('learning', 9), teacher({ trust: 58, facts: { paid: true } }), classmate({ trust: 52 }), study({ stage: 'school' }), flag('study-story-schooled')],
      },
      {
        id: 'work', title: '帮先生扫地挑水，抵一部分束脩', days: 15, next: 'story-study-classics',
        outcome: '你每天早到半个时辰，扫院子、挑水、研墨。先生没有多说什么，让你跟着念。',
        effects: [health(-1), stat('learning', 7), teacher({ trust: 50, facts: { worked: true } }), classmate({ trust: 48 }), study({ stage: 'school' }), flag('study-story-schooled')],
      },
      {
        id: 'self', title: '在檐下借书自读，不正式入塾', days: 15, next: 'story-study-classics',
        requires: { object: { id: 'books' } },
        outcome: '你坐在私塾的檐下自己读，遇到不懂的才去问。先生偶尔答一句，更多时候让你自己想。',
        effects: [stat('learning', 5), teacher({ trust: 46 }), classmate({ trust: 46 }), study({ stage: 'school' }), flag('study-story-schooled')],
      },
    ],
  },

  // ── 举业：选经 ───────────────────────────────────────────────
  {
    id: 'story-study-classics', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'inference',
    source: TANG_LIUBU,
    historyNote: '史实：唐代贡举有明经、进士、明法、书、算等科，明经试帖经口试答策，明法试律令，明书试《说文》《字林》。推断：一个农家子弟只来得及专攻一科，故此处用选经限制后面的科目；具体科目取舍为游戏虚构。',
    title: '三本书',
    text: '先生把几本书摆在案上：一本经，一本律，一本算经。他说人的心力有限，先挑一条路。李砚已经选了经，胡掌柜说律和算也能换饭吃。你看着那几本书，窗外有人挑水经过，扁担吱呀响。这一挑，往后几年读什么、考什么，就都定了。',
    options: [
      {
        id: 'classic', title: '专读经，走进士与明经', days: 10, next: 'story-study-exam',
        outcome: '你把经书翻到起了毛边。先生说你的记性好，文章却还欠火候。',
        effects: [stat('learning', 22), stat('intellect', 3), study({ stage: 'classics', track: 'classic' }), flag('study-story-track-classic')],
      },
      {
        id: 'law', title: '兼读律令，走明法', days: 10, next: 'story-study-exam',
        outcome: '你把律条抄在旧纸上，遇到不懂的就问先生。律比经枯燥，却句句有用。',
        effects: [stat('learning', 19), stat('intellect', 6), study({ stage: 'classics', track: 'law' }), flag('study-story-track-law')],
      },
      {
        id: 'scribe', title: '读书算，走书科与算科', days: 10, next: 'story-study-exam',
        outcome: '你练字、学算，先生说你手稳，心也细。字与数不响亮，却处处用得上。',
        effects: [stat('learning', 18), stat('intellect', 4), skill('writing', 1), study({ stage: 'classics', track: 'scribe' }), flag('study-story-track-scribe')],
      },
      {
        id: 'mixed', title: '杂览，不专一科', days: 10, next: 'story-study-exam',
        outcome: '你什么都看一点，什么都算不上精。先生没有拦你，只让你自己想清楚。',
        effects: [stat('learning', 7), stat('intellect', 1), ties(1), study({ stage: 'classics', track: 'mixed' }), flag('study-story-track-mixed')],
      },
    ],
  },

  // ── 应试：州县试与秋收撞期 ───────────────────────────────────
  {
    id: 'story-study-exam', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'inference',
    source: TANG_LIUBU,
    historyNote: '史实：礼部所掌贡举岁有常科，明经、明法、书、算各有试法。推断：农家子弟应举须让出一季农时，故设州县试与秋收撞期；是否能一边收秋一边赴试，史无明文，此处为游戏推演。',
    title: '榜帖和镰刀撞在同一个月',
    text: state => hasLivingParent(state) && state.character.age <= 30
      ? '州县试的文书到了，田里的粟也黄了。去应举，秋收就要托给别人；收完再赶路，又怕误了日子。父亲在仓门前算了一下午，母亲把干粮袋洗了又洗。先生说过，报哪一科，要看你这些年读的是什么书。你翻着书，听见场院里有人在扬粟。'
      : '州县试的文书到了，田里的粟也黄了。去应举，秋收就要托给别人；收完再赶路，又怕误了日子。仓门前的账你自己算了一下午，干粮袋也自己洗了。先生说过，报哪一科，要看你这些年读的是什么书。你翻着书，听见场院里有人在扬粟。',
    options: [
      {
        id: 'subject-classic', title: '以经应州县试，秋收托给家里', days: 45, next: 'story-study-capital',
        requires: { studyTrack: 'classic' },
        outcome: '你把经卷和干粮一起捆好，天没亮就出了村。田里的粟托给邻人和家里人。',
        effects: [stat('learning', 8), health(-1), resource('food', -1), study({ stage: 'prefectural' }), flag('study-story-sat'), flag('study-story-subject-jinshi')],
      },
      {
        id: 'subject-law', title: '以律令应州县试，先收完自家那几亩', days: 45, next: 'story-study-capital',
        requires: { studyTrack: ['law', 'mixed'] },
        outcome: '你白天割粟，夜里对条文。等赶进城时，脚上还带着田里的泥。',
        effects: [stat('learning', 2), stat('intellect', 2), resource('food', 1), study({ stage: 'prefectural' }), flag('study-story-sat'), flag('study-story-subject-mingfa')],
      },
      {
        id: 'subject-scribe', title: '以书算应州县试，请短工帮着收', days: 45, next: 'story-study-capital',
        requires: { studyTrack: ['scribe', 'mixed'], minResource: { money: 1 } },
        outcome: '你请了短工，又托邻人照看。钱花出去了，字和数都没有放下。',
        effects: [resource('money', -1), resource('food', 1), stat('learning', 3), study({ stage: 'prefectural' }), flag('study-story-sat'), flag('study-story-subject-shu')],
      },
      {
        id: 'harvest', title: '今年先收秋，不去应举了', days: 30, next: 'story-study-home',
        outcome: '你把文书折好压在梁下。粟进了仓，考试的日期也过去了。',
        effects: [resource('food', 2), ties(2), stat('learning', 1), study({ stage: 'done' }), flag('study-story-missed-exam')],
      },
    ],
  },

  // ── 赴京：商队、投亲、同窗、先生旧信 ─────────────────────────
  {
    id: 'story-study-capital', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'inference',
    source: TANG_LIUBU,
    historyNote: '史实：举子每岁仲冬与计偕入京应省试（《唐六典》卷四礼部）。推断：路费、住处、门路决定一个人能不能撑到放榜；商队捎脚、投亲、同窗借宿、执旧信拜谒，全部是游戏虚构。',
    title: '去京城的路',
    text: '去京城的路比你想的长。同乡的商队可以捎你一段，但要替他们看货；投亲靠友能省住处，也要看人脸色。陈先生把一封旧信交给你，说城里有一位他当年的同窗，能不能见到，看你自己的运气。李砚也捎话来，说住处可以挤一挤。',
    options: [
      {
        id: 'caravan', title: '随商队走，替人看货', days: 45, next: 'story-study-result',
        outcome: '你跟着商队上路，白天看货，夜里在驿边歇脚。到京城时，人瘦了一圈。',
        effects: [health(-1), stat('learning', 6), resource('money', 1), study({ stage: 'capital', patron: 'caravan' }), flag('study-story-capital-caravan')],
      },
      {
        id: 'relative', title: '投亲靠友，先找一处住处', days: 45, next: 'story-study-result',
        requires: { minStat: { ties: 48 } },
        outcome: '亲戚家挤出一间小屋。你白天读书，晚上帮他们做点活。',
        effects: [stat('learning', 4), ties(1), effect('obligation', { id: 'study-story-kin-favor', kind: 'favor', creditor: 'kin', amount: 1, note: '投亲借住的人情', dueDay: 360 }), study({ stage: 'capital', patron: 'relative' }), flag('study-story-capital-relative')],
      },
      {
        id: 'classmate', title: '找李砚同去，借他半间屋', days: 45, next: 'story-study-result',
        requires: { relation: { id: 'classmate', minTrust: 52 } },
        outcome: '李砚替你留了半间屋。你们白天各自读书，晚上互相问几句。',
        effects: [stat('learning', 10), classmate({ trust: 56 }), study({ stage: 'capital', patron: 'classmate' }), flag('study-story-capital-classmate')],
      },
      {
        id: 'letter', title: '拿先生的旧信去拜谒', days: 45, next: 'story-study-result',
        requires: { relation: { id: 'teacher', minTrust: 56 } },
        outcome: '你找到信上的人。他看了信，留你吃了一顿饭，又指给你一处安静的住处。',
        effects: [stat('learning', 12), stat('intellect', 2), teacher({ trust: 60 }), resource('money', -1), study({ stage: 'capital', patron: 'teacher-friend' }), flag('study-story-capital-letter')],
      },
    ],
  },

  // ── 放榜：入官、落第教书、记账、回乡 ─────────────────────────
  {
    id: 'story-study-result', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'inference',
    source: TANG_LIUBU,
    historyNote: '史实：礼部掌贡举政令，明经、进士等科各有试法（《唐六典》卷四）。推断：榜上有没有名字，按识字与文章分；及第后的待选、授官另属吏部程序，本幕不细写。落第者教书、记账、回乡都是游戏推演，不写成唐代举子的通例。',
    title: '榜下',
    text: '榜贴出来，人挤在墙下。你从左看到右，又看了一遍，才确认有没有自己的名字。李砚站在旁边，没有问。陈先生那句话还在耳边：先歇一歇。京城的路费已经花完，回去的路还长，家里还有田，县学也缺人。你摸了摸袖里的卷子，纸边已经磨软。',
    options: [
      {
        id: 'office', title: '榜上有名，留下待选', days: 20, next: 'story-study-office',
        requires: { minStat: { learning: 70 }, flag: 'study-story-sat' },
        outcome: '你把榜帖收进怀里，先去看了一趟城门。名字真的留在了上面。',
        effects: [reputation(6), resource('money', 2), flag('study-story-passed'), study({ stage: 'done' })],
      },
      {
        id: 'teach', title: '榜上无名，去县学抄书教书', days: 20, next: 'story-study-teach',
        requires: { maxStat: { learning: 69 } },
        outcome: '你找到县学的人，说愿意抄书，也愿意教童子。他们让你明日就来。',
        effects: [stat('learning', 2), reputation(1), flag('study-story-failed'), flag('study-story-fail-teach'), study({ stage: 'failed' })],
      },
      {
        id: 'clerk', title: '榜上无名，去铺子记账', days: 20, next: 'story-study-clerk',
        requires: { maxStat: { learning: 69 } },
        outcome: '胡掌柜的铺子正缺一个会写字的。你把卷子压在箱底，先接下了账本。',
        effects: [resource('money', 2), ties(1), flag('study-story-failed'), flag('study-story-fail-clerk'), study({ stage: 'failed' })],
      },
      {
        id: 'home', title: '榜上无名，回乡种田', days: 20, next: 'story-study-home',
        requires: { maxStat: { learning: 69 } },
        outcome: '你把书捆好背回去。村口有人问京城什么样，你想了想，只说路很远。',
        effects: [resource('food', 1), health(1), flag('study-story-failed'), flag('study-story-fail-home'), study({ stage: 'failed' })],
      },
    ],
  },

  // ── 入官 ─────────────────────────────────────────────────────
  {
    id: 'story-study-office', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'inference',
    source: { title: '《唐六典》卷三十·三府都护州县官吏', quote: '司法参军掌律、令、格、式，鞫狱定刑' },
    historyNote: '《唐六典》卷三十载州县官吏编制，司法参军掌律令及审案。三科及第后的个人去向和起家差事为游戏推演，具体任用手续仍待核。',
    title: '待选的日子',
    text: '榜上有你的名字。待选的日子，你住在城南一间小屋里，把旧书翻来覆去地看。县里的人来问你想去哪里，说关中几个县都缺人。你想起渠边的屋、仓门的锁，也想起先生说过，做官先要学会看案卷。你写了一张条陈，写完又觉得字太生。',
    options: [
      {
        id: 'county', title: '去县里做佐官，从案卷学起', days: 60, next: 'story-study-child-book',
        requires: { flag: 'study-story-subject-jinshi' },
        outcome: '你被分到县里，头一件事是把积了三年的旧案卷按年排好。字终于有了用处。',
        effects: [reputation(4), resource('money', 2), ties(1), skill('writing', 1), effect('role', { id: 'official', tags: ['learning', 'official'] }), effect('office', { value: { status: 'serving', title: '县尉', rank: '从九品下', grade: 9, since: 0 } }), effect('exam', { value: { stage: 'passed', result: 'pass' } }), flag('office-entry'), flag('study-story-office-county')],
      },
      {
        id: 'law-post', title: '去州里做律令相关的差事', days: 60, next: 'story-study-child-book',
        requires: { flag: 'study-story-subject-mingfa' },
        outcome: '州里让你管刑名文书。你把律条又抄了一遍，抄到夜里，灯芯结了花。',
        effects: [reputation(3), resource('money', 2), stat('intellect', 2), effect('role', { id: 'official', tags: ['learning', 'official'] }), effect('office', { value: { status: 'serving', title: '司法参军', rank: '从八品下', grade: 8, since: 0 } }), effect('exam', { value: { stage: 'passed', result: 'pass' } }), flag('office-entry'), flag('study-story-office-law')],
      },
      {
        id: 'scribe-post', title: '留在京里抄写文书，等一个缺', days: 60, next: 'story-study-child-book',
        requires: { flag: 'study-story-subject-shu' },
        outcome: '你在衙门里抄了两年文书。字越写越稳，缺却一直没有轮到。',
        effects: [resource('money', 2), stat('learning', 2), effect('role', { id: 'official', tags: ['learning', 'official'] }), effect('office', { value: { status: 'serving', title: '书吏', rank: '流外', grade: 9, since: 0 } }), effect('exam', { value: { stage: 'passed', result: 'pass' } }), flag('office-entry'), flag('study-story-office-scribe')],
      },
      {
        id: 'wait', title: '候缺，先回乡等消息', days: 60, next: 'story-study-child-book',
        outcome: '你把名字留在选簿上，先回了家。田还在，渠还在，等消息的日子也要过。',
        effects: [ties(1), resource('food', 1), flag('study-story-office-waiting')],
      },
    ],
  },

  // ── 落第：教书 ───────────────────────────────────────────────
  {
    id: 'story-study-teach', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'fiction',
    historyNote: '落第后教书、抄书、替铺子记账为游戏推演；唐代落第举子的实际去向需按史料另核，本幕不把教书写成落第者的通制。',
    title: '祠堂里的桌子',
    text: '榜上没有你的名字。回乡的路上，李砚没有多问，陈先生也只说了一句：先歇一歇。县学缺一个抄书的人，村里的祠堂也空着一张桌子。你认得字，字在村里未必换得来粮，却总有人上门来问。母亲问你往后还考不考，你只说先把今年过完。',
    options: [
      {
        id: 'village', title: '在村里教几个孩子，半日下地', days: 45, next: 'story-study-child-book',
        outcome: '你把旧书摊在祠堂的桌上，教几个孩子认自己的名字。下午仍旧下地，手上一边是墨，一边是土。',
        effects: [resource('money', 1), reputation(2), flag('study-story-teacher-village'), flag('study-story-village-teacher')],
      },
      {
        id: 'county-school', title: '去县学抄书，兼教童子', days: 45, next: 'story-study-child-book',
        requires: { minStat: { learning: 50 } },
        outcome: '你在县学找到一份抄书兼教童子的活。墨香和书声，换了一种方式留在日子里。',
        effects: [resource('money', 2), reputation(1), stat('learning', 2), flag('study-story-teacher-county')],
      },
      {
        id: 'ledger', title: '白天教书，夜里替铺子抄账', days: 45, next: 'story-study-child-book',
        requires: { flag: 'study-story-books' },
        outcome: '你白天教孩子，夜里在灯下替胡掌柜抄账。两份钱都不多，合起来够一家人过。',
        effects: [resource('money', 2), health(-1), ties(1), flag('study-story-teacher-ledger')],
      },
    ],
  },

  // ── 落第：记账 ───────────────────────────────────────────────
  {
    id: 'story-study-clerk', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'fiction',
    historyNote: '铺子记账、县里书吏抄文书为游戏推演；唐代书吏与商铺账目的具体情形需另核，本幕只写“字换成了饭”。',
    title: '账本',
    text: '榜上没有你的名字。胡掌柜倒是先找上门来，说铺里的账越记越乱，问你愿不愿意管一摊。县里的书吏也托人带话，说要一个会写字的。你坐在铺子后头，算盘珠子响到天黑，书还在箱子里。夜里收工，你把算盘擦干净，才想起箱子搁在梁下。',
    options: [
      {
        id: 'shop', title: '在铺里管一摊账，先安顿下来', days: 45, next: 'story-study-child-book',
        outcome: '你把三年的旧账理清，胡掌柜多给了你一份工钱，说往后账房就交给你。',
        effects: [resource('money', 3), ties(1), flag('study-story-clerk-shop')],
      },
      {
        id: 'yamen', title: '替县里书吏抄文书', days: 45, next: 'story-study-child-book',
        requires: { minStat: { learning: 50 } },
        outcome: '你替县里抄了两年文书，学会了看格式，也学会了哪些话不能写。',
        effects: [resource('money', 2), ties(1), stat('learning', 2), flag('study-story-clerk-yamen')],
      },
      {
        id: 'teach-side', title: '记账之外，晚上教两个孩子', days: 45, next: 'story-study-child-book',
        requires: { object: { id: 'books' } },
        outcome: '晚上有两个孩子来你这里认字。你把旧书摊开，讲到哪一页，就想起自己当年。',
        effects: [resource('money', 1), reputation(1), flag('study-story-clerk-teacher')],
      },
    ],
  },

  // ── 回田 ─────────────────────────────────────────────────────
  {
    id: 'story-study-home', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 20, ageMax: 30 }, basis: 'fiction',
    historyNote: '落第或误期后回乡种田、半日教书为游戏推演；唐代农户兼教蒙童的情形需另核，本幕不把回乡写成失败，也不写成安稳。',
    title: '书箱放回屋角',
    text: '你把书箱放回屋角，箱角还沾着路上的土。田里的活没有少，父亲的手已经不太稳，母亲把干粮袋收了起来。书还在，只是白天没有空翻；夜里点灯，翻两页就困。你想着，字认到这里，也算没有白认。父亲没有问你考得怎么样，只把明日的活说了一遍。',
    options: [
      {
        id: 'field', title: '把书收起来，先顾好田', days: 45, next: 'story-study-child-book',
        outcome: '你把书塞回箱底，第二天一早就下了地。田没有辜负你，字也没有丢。',
        effects: [resource('food', 2), ties(2), health(1), flag('study-story-back-field')],
      },
      {
        id: 'village-teach', title: '半日教书，半日下地', days: 45, next: 'story-study-child-book',
        requires: { minStat: { learning: 45 } },
        outcome: '上午你在祠堂教孩子，下午下地。两边都慢，两边都没有丢下。',
        effects: [resource('money', 1), reputation(1), flag('study-story-village-teacher'), flag('study-story-back-field')],
      },
      {
        id: 'cart', title: '搭县里的车，去铺子问一份活', days: 45, next: 'story-study-child-book',
        requires: { flag: 'county-cart-contact' },
        outcome: '车把式还认得你，把车停在铺门口。掌柜让你先管着出入的货账。',
        effects: [resource('money', 2), ties(1), flag('study-story-field-clerk'), flag('study-story-back-field')],
      },
    ],
  },

  // ── 中年：孩子识字与应举 ─────────────────────────────────────
  {
    id: 'story-study-child-book', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 35, ageMax: 45 }, basis: 'fiction',
    source: { title: '项目史料整理《唐代职业与出身名册》T32' },
    historyNote: '孩子识字、邻人资助村童和半读半农为游戏虚构。唐代童蒙教育与农家供读的实际负担需另核。',
    title: state => hasChild(state) ? '孩子画了一个字' : '塾窗外画字的学童',
    text: state => hasChild(state)
      ? '孩子到了认字的年纪，在地上照着告示画了一个歪歪扭扭的字，问你念什么。私塾的束脩不低，田里也正缺一只手。你看着那个字，想起自己当年蹲过的那面墙。送不送去，还是只去半天，今天就得定下来。你摸了摸他的头，没有立刻答。'
      : '村里一个学童蹲在塾窗外，拿树枝描告示上的字。你凑过去看，那一竖总往旁边歪，像极了你当年头一回下笔。先生忙着教屋里的人。你盘算手里的钱，想看看能不能替这学童出一点束脩，或等散学后教他几笔。那根写字的树枝已经磨平了。',
    options: [
      {
        id: 'school', title: state => hasChild(state) ? '送他入塾，束脩从粮里省' : '替学童凑一份束脩，请先生收下他', days: 30, next: 'story-study-school',
        requires: { minResource: { money: 2 } },
        outcome: state => hasChild(state) ? '孩子背着旧布包去了私塾。回来时手上沾着墨，念给你听的第一句，是自家的姓。' : '先生收下束脩。几天后，学童从塾里跑出来，摊开一张纸给你看，最前一行已写得端正。',
        effects: state => [resource('money', -2), targetChildEffect(state, 6, 14, { trust: 64, facts: { schooled: true } }), flag('study-story-child-schooled'), flag('study-story-child-exam-hope')].filter(Boolean),
      },
      {
        id: 'half', title: state => hasChild(state) ? '只去半天，认几个字就够' : '买些字纸，散学后教他几笔', days: 30, next: 'story-study-school',
        requires: { minResource: { money: 1 } },
        outcome: state => hasChild(state) ? '孩子上午在私塾，下午跟你下地。两边都学得慢，却都不肯丢。' : '你摊开纸，带学童一笔一画地写了自己的姓。他把那张纸折好，揣进了袖口。',
        effects: state => [resource('money', -1), targetChildEffect(state, 6, 14, { trust: 56, facts: { halfSchooled: true } }), flag('study-story-child-half')].filter(Boolean),
      },
      {
        id: 'field', title: state => hasChild(state) ? '不读了，先跟家里做活' : '替学童认出这个字，回去顾自家活计', days: 30, next: 'story-study-school',
        outcome: state => hasChild(state) ? '孩子跟着你下地，学辨土、看水。晚上他仍会在地上画那个字，只是没有再来问你。' : '你指着地上的字念了一遍。学童低头又描一次，你扛起锄头，趁天亮下了地。',
        effects: state => [ties(1), resource('food', 1), targetChildEffect(state, 6, 14, { trust: 52, facts: { field: true } }), flag('study-story-child-field')].filter(Boolean),
      },
    ],
  },

  {
    id: 'story-study-school', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 46, ageMax: 55 }, basis: 'inference',
    source: { title: '《唐六典》卷四·礼部', quote: '凡举试之制，每岁仲冬，率与计偕。其科有六：一曰秀才，二曰明经，三曰进士，四曰明法，五曰书，六曰算。', url: 'https://zh.wikisource.org/zh-hans/唐六典/卷004' },
    historyNote: '史实：礼部掌贡举、六科之名见《唐六典》卷四；州县学收人、束脩与农家供读的实际负担需另核。推断：县学与村塾两条路、半读半农与收书回家为游戏推演；虚构：具体对白。',
    title: state => hasChild(state) ? '孩子该往哪张桌子前坐' : '村塾里最用功的那个学童',
    text: state => hasChild(state)
      ? '孩子认得的字已经够读契、写信。县学秋天收人，束脩和盘缠要家里出；村塾先生说他肯坐得住，只是再往上考，家里未必供得起。你夜里翻着旧书，听见孩子在隔壁背书，也听见仓里粮袋的声音。'
      : '村塾先生捎话来，说有个学童肯坐得住，认的字比同窗都多，只是家里供不起县学的束脩。先生问你，村里有没有人愿意搭一把手。你想起自己当年蹲过的那面墙，也想起仓里还剩几袋粮，灯下坐了很久。你没有立刻答，只问了一句：这学童家里还有几口人。',
    options: [
      { id: 'county', days: 20, title: state => hasChild(state) ? '送去县学，家里紧一紧' : '与几户凑钱，送学童去县学', requires: { minResource: { money: 2 } }, next: 'story-study-son-exam', outcome: state => hasChild(state) ? '你凑齐束脩和盘缠，把孩子送到县学门口。他回头看了一眼，才跟着人进去。' : '几个铜钱凑在一起，学童背着旧布包去了县学。先生在门口朝你们拱了拱手。', effects: state => [resource('money', -2), ties(1), targetChildEffect(state, 6, 14, { trust: 62, facts: { countySchool: true } }), flag('study-story-child-county')].filter(Boolean) },
      { id: 'village', days: 10, title: '留在村塾半读，半日下地', next: 'story-study-son-exam', outcome: state => hasChild(state) ? '孩子上午在村塾，下午跟你下地。两边都学得慢，却都不肯丢。' : '学童留在村塾，散学后仍来帮你拾穗。他说认得的字够写家书了。', effects: state => [ties(2), targetChildEffect(state, 6, 14, { trust: 56, facts: { villageSchool: true } }), flag('study-story-child-village')].filter(Boolean) },
      { id: 'field', days: 8, title: '收书回家，先把田种好', next: 'story-study-son-exam', outcome: state => hasChild(state) ? '孩子把书收进箱底，第二天一早就跟你下了地。田没有辜负他，字也没有全丢。' : '你没有再提县学的事。学童后来跟着家里下地，路过塾门时仍会停一停。', effects: state => [resource('food', 1), ties(1), targetChildEffect(state, 6, 14, { trust: 52, facts: { field: true } }), flag('study-story-child-field-late')].filter(Boolean) },
    ],
  },

  // ── 晚年：书箱 ───────────────────────────────────────────────
  {
    id: 'story-study-son-exam', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 52, ageMax: 59 }, basis: 'inference',
    source: { title: '《唐六典》卷四·礼部', quote: '凡举试之制，每岁仲冬，率与计偕。' },
    historyNote: '史实：礼部贡举每岁仲冬与计偕，见《唐六典》卷四；州县试的保状、盘缠与陪送需另核。推断：农家供子弟下场、落第后回村教书为游戏推演；虚构：对白与选择。',
    title: state => hasChild(state) ? '孩子也要下场了' : '村塾学童要去州试',
    text: state => hasChild(state)
      ? '孩子在县学读了几年，先生捎话说可以下场试试。州试要盘缠、要保状，家里还得有人陪着去。若是落第，回来是接着读，还是下地？你翻出当年的旧书，灯芯短了一截。保状上要写清籍贯和三代名讳，你怕写错，让先生又念了一遍。'
      : '村塾那个学童要去州试，先生来问你肯不肯作保。盘缠、保状和路上的日子都要算；若是落第，回来未必还读得起。你翻出当年的旧书，灯芯短了一截，窗纸被风吹得直响。保状上要写清籍贯和三代名讳，你让先生念一遍，才按了手印。',
    options: [
      { id: 'fund', days: 15, title: '凑盘缠让他去，家里紧一紧', requires: { minResource: { money: 2 } }, next: 'story-study-old', outcome: state => hasChild(state) ? '你把钱串数了两遍，又托人写了保状。孩子走那天，背包里塞着两件旧衣和一包干粮。' : '你替他凑了盘缠，又在保状上按了手印。学童走那天，把借去的旧书用布包好还了回来。', effects: [resource('money', -2), flag('study-story-exam-funded')] },
      { id: 'delay', days: 8, title: '先缓一年，把秋收顾完', next: 'story-study-old', outcome: '你把下场的事往后推了一年。秋收进了仓，书也没有丢，只是先生再来时，话少了几句。', effects: [resource('food', 1), flag('study-story-exam-delayed')] },
      { id: 'stop', days: 6, title: '不考了，回村教书或下地', next: 'story-study-old', outcome: state => hasChild(state) ? '你把旧书收回箱底，说先把日子过稳。孩子没有争，第二天一早就跟着下了地。' : '你把旧书收回箱底，说先把日子过稳。学童没有争，第二天一早就跟着下了地。', effects: [ties(1), flag('study-story-exam-stopped')] },
    ],
  },
  {
    id: 'story-study-old', story: true, line: 'study', roles: ['farmer'],
    requires: { ageMin: 60, ageMax: 85 }, basis: 'fiction',
    source: { title: '项目史料整理《唐代职业与出身名册》T32' },
    historyNote: '晚年翻书箱、卖书、教村童为游戏虚构；唐代民间藏书的规模与书籍流通需另核，本幕只收束这条学线，不做结局判定。',
    title: state => hasChild(state) ? '晚年书箱' : '独自打开旧书箱',
    text: state => hasChild(state)
      ? '你已经很久没有翻那口书箱。箱底压着抄了一半的《论语》、一叠写废的纸、先生当年的旧信。孩子从外头回来，说县里又贴了榜。你把箱子推开一条缝，闻见旧墨和潮气，想了一想，还是叫他过来认几个字。这一次，没有人催他去割草。'
      : '你独自在屋里掀开书箱。抄了一半的《论语》还压着先生的旧信，纸边沾了潮气。村里学童的诵读声从窗外传进来。你把纸一张张理平，想起当年自己也是循着那样的声音找到塾窗的。窗外的诵声停了，你仍坐在那里，把先生的信又读了一遍。',
    options: [
      {
        id: 'keep', title: state => hasChild(state) ? '把书箱留着，等孩子再来翻' : '把书箱留在旧屋，得闲再翻', days: 5, next: null,
        outcome: state => hasChild(state) ? '你把书箱推到炕边，没有上锁。孩子哪天想翻，就让他翻。' : '你给书箱垫了一块干木板，把旧信夹回书页。天晴时，还能搬到窗边再读几行。',
        effects: state => [flag('study-story-bookbox-kept'), targetChildEffect(state, 0, 99, { trust: 60 })].filter(Boolean),
      },
      {
        id: 'hand-over', title: '把书箱交给孩子，让他接着读', days: 5, next: null,
        requires: { all: [childPresent, { flag: 'study-story-child-schooled' }] },
        outcome: '你把书箱推到孩子面前，说这些书没有读完，你接着读。他点了点头。',
        effects: [flag('study-story-bookbox-given'), reputation(1), child({ trust: 68, facts: { tookBooks: true } })],
      },
      {
        id: 'reply-letter', title: '给先生或李砚回一封信', days: 5, next: null,
        requires: { any: [{ flag: 'study-story-capital-letter' }, { flag: 'study-story-capital-classmate' }] },
        outcome: '你托人带了一封信。回信很短，说旧书还在，问你还读不读。',
        effects: [flag('study-story-letter-back'), reputation(1), teacher({ trust: 62 })],
      },
      {
        id: 'sell', title: '把书卖了，换几斗粮', days: 5, next: null,
        outcome: '书铺按旧纸的价钱收下了。你拿着钱出门，回头看了一眼那口空箱。',
        effects: [resource('money', 2), resource('food', 1), flag('study-story-books-sold')],
      },
      {
        id: 'teach', title: '在村里教蒙童认字，直到教不动', days: 5, next: null,
        requires: { any: [{ flag: 'study-story-teacher-village' }, { flag: 'study-story-village-teacher' }, { flag: 'study-story-teacher-county' }] },
        outcome: '祠堂的桌子还在。你教他们写自己的姓，写到手腕发酸，就让他们自己练。',
        effects: [flag('study-story-late-teacher'), reputation(2), ties(1)],
      },
    ],
  },
]
