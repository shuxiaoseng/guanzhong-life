import { effect } from '../effect.js'

const teacher = value => effect('person', { id: 'teacher', value: { name: '陈先生', role: '塾师', known: true, ...value } })
const classmate = value => effect('person', { id: 'classmate', value: { name: '李砚', role: '同窗', known: true, ...value } })
const bookseller = value => effect('person', { id: 'bookseller', value: { name: '胡掌柜', role: '书铺', known: true, ...value } })
const books = () => [effect('object', { id: 'books', value: { kind: 'books', condition: 'in-hand', tags: ['study'], note: '几本旧书和抄本' } }), effect('study', { value: { books: 1 } })]
const homeFieldWord = state => state.character.role === 'potter' ? '窑' : state.character.role === 'farmer' ? '田' : '家'
const homeWorkWord = state => state.character.role === 'potter' ? '窑上的活' : state.character.role === 'farmer' ? '田里的活' : '手边的活'
const homeWorkAction = state => state.character.role === 'potter' ? '烧窑' : state.character.role === 'farmer' ? '种田' : '做活'
const raiseMoneyText = state => state.character.role === 'potter'
  ? '你卖了几件窑货，又向熟人借了一点钱，备齐盘缠。保人的事，最后还是靠一个熟人点头。'
  : '你卖了一担粮，又向熟人借了一点钱，备齐盘缠。保人的事，最后还是靠一个熟人点头。'

export const studyEvents = [
  {
    id: 'study-window',
    basis: 'fiction',
    historyNote: '私塾窗外听书、先生戒尺为游戏虚构；唐代乡学、私塾与科举教育需另核，本事件只写一个孩子第一次碰到“读书”。',
    stages: ['child', 'youth'], priority: 26, weight: 4, maxPerLife: 1,
    requires: { classTags: ['household:commoner'], ageMin: 8, ageMax: 14, notFlag: 'study-window-seen', studyStage: 'none' },
    title: '私塾的窗纸破了一角',
    text: '私塾的窗纸破了一角。陈先生在里面讲书，声音不高，正好够窗外的人听见。你蹲在墙根，手里还攥着割草的镰刀。屋里有人跟着念，念错了一个字，先生用戒尺敲了敲案。日头把你的影子拉得很长，家里的活还等着。',
    options: [
      { id: 'listen', title: '蹲下来，把这一段听完', days: 1, outcome: '你把这一段听完了。回家的路上，那几个字还在嘴里打转。', effects: [effect('stat', { key: 'learning', delta: 3 }), effect('interest', { id: '读书' }), teacher({ trust: 45 }), effect('study', { value: { stage: 'curious' } }), effect('flag', { key: 'study-window-seen' }), effect('schedule', { eventId: 'study-borrow', inDays: 90, reason: '书铺的旧书' })] },
      { id: 'help', title: '听两句就回去做活', days: 1, outcome: state => `你起身回去。${homeWorkWord(state)}还等着，读书的念头先压在心底。`, effects: [effect('flag', { key: 'study-window-seen' }), effect('flag', { key: 'study-window-missed' })] },
      { id: 'ask', title: '进去问先生，能不能旁听', days: 1, outcome: '先生看了你一眼，让你先在窗外听。你没有书，但记住了他说的第一句。', effects: [effect('stat', { key: 'learning', delta: 2 }), teacher({ trust: 48 }), effect('study', { value: { stage: 'curious' } }), effect('flag', { key: 'study-window-seen' }), effect('schedule', { eventId: 'study-borrow', inDays: 90, reason: '书铺的旧书' })] },
    ],
  },
  {
    id: 'study-borrow',
    basis: 'fiction',
    historyNote: '借书抄书、书铺赊纸为游戏虚构；唐代书肆与抄书业需另核，本事件只提供“有书可读”的入口。',
    common: false, priority: 100, maxPerLife: 1, stages: ['youth', 'young'], places: ['关中'],
    requires: { classTags: ['household:commoner'], studyStage: 'curious', notFlag: 'study-borrowed', ageMin: 12, ageMax: 22 },
    title: '书铺的旧书',
    text: '胡掌柜的书铺在县学旁边，柜上摊着几本旧书。你翻到一本缺了角的《论语》，问能不能借回去抄。胡掌柜看了看你的手，说书可以借，纸墨要自己出；李砚站在门口，抱着一摞书，像是在等你开口。',
    options: [
      { id: 'borrow', title: '借回去抄，纸墨自己想办法', requires: { minStat: { ties: 45 } }, days: 4, outcome: '你把书抱回去，白天做活，晚上抄几页。胡掌柜说，别把书角弄折了。', effects: [effect('stat', { key: 'learning', delta: 4 }), ...books(), bookseller({ trust: 50, facts: { lent: true } }), effect('flag', { key: 'study-borrowed' }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'buy', title: '拿钱买一刀纸，自己抄一本', requires: { minResource: { money: 2 } }, days: 3, outcome: '你买了纸，又向胡掌柜讨了一点旧墨。抄完一本，手指上都是墨痕。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('stat', { key: 'learning', delta: 4 }), ...books(), bookseller({ trust: 55, facts: { bought: true } }), effect('flag', { key: 'study-borrowed' })] },
      { id: 'give-up', title: '算了，先回家做活', days: 1, outcome: '你把书放回柜上。胡掌柜没有说什么，李砚抱着书走了。', effects: [effect('flag', { key: 'study-gave-up' })] },
    ],
  },
  {
    id: 'study-school',
    basis: 'fiction',
    historyNote: '入塾、束脩、帮工抵学费为游戏虚构；唐代私塾与贡举资格需另核，本事件不还原学校制度。',
    common: false, priority: 100, maxPerLife: 1, stages: ['youth', 'young', 'middle'],
    requires: { classTags: ['household:commoner'], flag: 'path-study', notFlag: 'study-schooled', ageMin: 14, ageMax: 26 },
    title: '私塾的门',
    text: '陈先生的私塾只有两间屋，一张案上摆着戒尺和茶碗。他问你读过什么，你说在窗外听过。先生没有笑，只把一本旧书推过来，让你念一段。李砚坐在窗边，抬头看了你一眼。束脩还没有交，家里这个月也紧。',
    options: [
      { id: 'pay', title: '交束脩，正式坐下', requires: { minResource: { money: 2 } }, days: 4, outcome: '你把两份现钱放在案上。先生收了，让你坐到最靠墙的位置。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('stat', { key: 'learning', delta: 8 }), teacher({ trust: 55, facts: { paid: true } }), classmate({ trust: 50 }), effect('study', { value: { stage: 'school', teacherTrust: 5 } }), effect('flag', { key: 'study-schooled' }), effect('schedule', { eventId: 'study-classics', inDays: 120, reason: '该选一条经' })] },
      { id: 'work', title: '帮先生扫地挑水，抵一部分束脩', days: 6, outcome: '你每天早到半个时辰，扫院子、挑水、研墨。先生没有多说什么，让你跟着念。', effects: [effect('health', { delta: -1 }), effect('stat', { key: 'learning', delta: 6 }), teacher({ trust: 52, facts: { worked: true } }), classmate({ trust: 50 }), effect('study', { value: { stage: 'school', teacherTrust: 3 } }), effect('flag', { key: 'study-schooled' }), effect('schedule', { eventId: 'study-classics', inDays: 120, reason: '该选一条经' })] },
      { id: 'self', title: '借书自读，不正式入塾', requires: { object: { id: 'books' } }, days: 4, outcome: '你坐在私塾的檐下自己读，遇到不懂的才去问。先生偶尔答一句，更多时候让你自己想。', effects: [effect('stat', { key: 'learning', delta: 4 }), teacher({ trust: 45 }), classmate({ trust: 45 }), effect('study', { value: { stage: 'school', teacherTrust: 1 } }), effect('flag', { key: 'study-schooled' }), effect('schedule', { eventId: 'study-classics', inDays: 150, reason: '该选一条经' })] },
    ],
  },
  {
    id: 'study-classics',
    basis: 'fiction',
    historyNote: '选经、读律、读书算为游戏虚构；唐代明经、进士、明法、书、算五科的制度骨架见《唐六典》礼部与项目科举资料，本事件只做学习方向。',
    common: false, priority: 100, maxPerLife: 1, stages: ['youth', 'young', 'middle'],
    requires: { studyStage: 'school', notFlag: 'study-classics', ageMin: 15, ageMax: 28 },
    title: '三本书',
    text: '先生把三本书摆在案上：一本经，一本律，一本算经。他说人的心力有限，先挑一条路。李砚已经选了经，胡掌柜说律和算也能换饭吃。你看着那三本书，窗外有人挑水经过，扁担吱呀响。',
    options: [
      { id: 'classic', title: '专读经，走进士与明经', days: 10, outcome: '你把经书翻到起了毛边。先生说你记性好，但文章还欠火候。', effects: [effect('stat', { key: 'learning', delta: 10 }), effect('stat', { key: 'intellect', delta: 3 }), effect('study', { value: { stage: 'classics', track: 'classic' } }), effect('flag', { key: 'study-classics' }), effect('schedule', { eventId: 'study-rival', inDays: 90, reason: '文会' })] },
      { id: 'law', title: '兼读律令，走明法', days: 10, outcome: '你把律条抄在旧纸上，遇到不懂的就问先生。律比经枯燥，却句句有用。', effects: [effect('stat', { key: 'learning', delta: 8 }), effect('stat', { key: 'intellect', delta: 5 }), effect('study', { value: { stage: 'classics', track: 'law' } }), effect('flag', { key: 'study-classics' }), effect('schedule', { eventId: 'study-rival', inDays: 90, reason: '文会' })] },
      { id: 'scribe', title: '读书算，走书与算科', days: 10, outcome: '你练字、算数，先生说你手稳，心也细。', effects: [effect('stat', { key: 'learning', delta: 8 }), effect('stat', { key: 'intellect', delta: 2 }), effect('study', { value: { stage: 'classics', track: 'scribe' } }), effect('flag', { key: 'study-classics' }), effect('schedule', { eventId: 'study-rival', inDays: 90, reason: '文会' })] },
      { id: 'mixed', title: '杂览，不专一科', days: 8, outcome: '你什么都看一点，什么都算不上精。先生没有拦你，只让你自己想清楚。', effects: [effect('stat', { key: 'learning', delta: 5 }), effect('stat', { key: 'ties', delta: 1 }), effect('study', { value: { stage: 'classics', track: 'mixed' } }), effect('flag', { key: 'study-classics' }), effect('schedule', { eventId: 'study-rival', inDays: 90, reason: '文会' })] },
      { id: 'drop', title: '家里缺人手，先回去做活', days: 2, outcome: '你把书捆好，放回架子上。先生没有留你，只说想读的时候再来。', effects: [effect('study', { value: { stage: 'dropped' } }), effect('flag', { key: 'study-dropout' }), effect('stat', { key: 'ties', delta: 1 }), effect('resource', { key: 'food', delta: 1 }), effect('schedule', { eventId: 'farmer-return-from-study', inDays: 3, reason: '书箱回屋', when: { roles: ['farmer'] } })] },
    ],
  },
  {
    id: 'study-rival',
    basis: 'fiction',
    historyNote: '同窗文会、代笔为游戏虚构；唐代举子交往与行卷需另核，本事件只写同窗之间的分寸。',
    common: false, priority: 100, maxPerLife: 1, stages: ['youth', 'young', 'middle'],
    requires: { studyStage: 'classics', notFlag: 'study-rival', ageMin: 16, ageMax: 32 },
    title: '槐树下的文会',
    text: '文会在县学后的槐树下。李砚把新作的诗摊在石桌上，几个人围过去。有人叫你也写一首，有人说你连经都没读熟。陈先生坐在远处，不插话，只看你们怎么应对。',
    options: [
      { id: 'spar', title: '与李砚切磋，互相改文', days: 3, outcome: '你和李砚互相挑了几处毛病。他嘴上不服，最后还是把改过的句子抄了一遍。', effects: [effect('stat', { key: 'learning', delta: 8 }), effect('stat', { key: 'intellect', delta: 2 }), effect('stat', { key: 'ties', delta: 2 }), classmate({ trust: 60, facts: { friendly: true } }), effect('flag', { key: 'study-rival' }), effect('schedule', { eventId: 'study-prefectural-prep', inDays: 90, reason: '州县试的告示' })] },
      { id: 'hide', title: '藏私，只拿出寻常文章', days: 2, outcome: '你只写了一篇寻常的，李砚看了你一眼，没有多说。', effects: [effect('stat', { key: 'learning', delta: 4 }), classmate({ trust: 35, facts: { rival: true } }), effect('flag', { key: 'study-rival' }), effect('schedule', { eventId: 'study-prefectural-prep', inDays: 90, reason: '州县试的告示' })] },
      { id: 'ghost', title: '替人代笔，换一点钱', days: 2, outcome: '你替一个富家子弟写了一篇。钱到手，李砚看你的眼神变了。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'learning', delta: 2 }), effect('reputation', { delta: -2 }), effect('trait', { id: 'copied' }), classmate({ trust: 30, facts: { rival: true } }), effect('flag', { key: 'study-rival' }), effect('schedule', { eventId: 'study-prefectural-prep', inDays: 90, reason: '州县试的告示' })] },
    ],
  },
  {
    id: 'study-prefectural-prep',
    basis: 'fiction',
    historyNote: '州县试前的保人、荐书、盘缠为游戏推演；唐代贡举与结保程序需按《唐六典》礼部及项目资料另核，本事件不写具体制度。',
    common: false, priority: 100, maxPerLife: 5, stages: ['youth', 'young', 'middle'],
    requires: { studyStage: 'classics', notFlag: 'study-prefectural-ready', ageMin: 18, ageMax: 38 },
    title: '州县试的告示',
    text: '州县试的告示贴在县门口。要报名，先找保人，再备盘缠。陈先生说他可以替你写一封荐书，但保人还要你自己找。李砚的家里已经备好钱，胡掌柜问你今年去不去。',
    options: [
      { id: 'recommend', title: '请先生写荐书，再找保人', requires: { minStudyTeacher: 5, minStat: { ties: 50 } }, days: 5, outcome: '先生写了荐书，熟识的人替你作了保。你把盘缠缝进衣角。', effects: [effect('stat', { key: 'learning', delta: 10 }), effect('stat', { key: 'intellect', delta: 3 }), effect('reputation', { delta: 1 }), effect('study', { value: { stage: 'prefectural', teacherTrust: 8 } }), effect('flag', { key: 'study-prefectural-ready' }), effect('schedule', { eventId: 'common-exam-notice', inDays: 10, reason: '应举文书' })] },
      { id: 'self', title: '自己筹盘缠，不麻烦人', requires: { minResource: { money: 2 } }, days: 4, outcome: raiseMoneyText, effects: [effect('resource', { key: 'money', delta: -2 }), effect('stat', { key: 'learning', delta: 8 }), effect('study', { value: { stage: 'prefectural' } }), effect('flag', { key: 'study-prefectural-ready' }), effect('schedule', { eventId: 'common-exam-notice', inDays: 10, reason: '应举文书' })] },
      { id: 'work', title: '帮先生抄书，换一封荐书', days: 5, outcome: '你替先生抄了几卷旧书，手上沾了墨。先生把荐书递给你，说路要自己走。', effects: [effect('health', { delta: -1 }), effect('stat', { key: 'learning', delta: 6 }), effect('study', { value: { stage: 'prefectural', teacherTrust: 6 } }), effect('flag', { key: 'study-prefectural-ready' }), effect('schedule', { eventId: 'common-exam-notice', inDays: 10, reason: '应举文书' })] },
      { id: 'family', title: '父亲要你回去做活，先放下考试', requires: { ageMax: 30, parentAlive: true }, days: 3, outcome: '你把告示揭下来折好，跟着父亲回去。书还在箱底，考试的日子却过去了。', effects: [effect('study', { value: { stage: 'dropped' } }), effect('flag', { key: 'study-family' }), effect('stat', { key: 'ties', delta: 1 }), effect('schedule', { eventId: 'farmer-return-from-study', inDays: 3, reason: '书箱回屋', when: { roles: ['farmer'] } })] },
      { id: 'quit-clerk', title: '今年不考，去铺子记账', days: 3, outcome: '你到胡掌柜的铺子里记账。字没有白认，只是不再往考场去了。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('study', { value: { stage: 'done' } }), effect('flag', { key: 'study-clerk' }), effect('stat', { key: 'ties', delta: 1 })] },
      { id: 'defer', title: '今年不去，再读一年', days: 2, outcome: '你把告示看了又看，还是回了家。先生没有催你，只把书往你手边推了推。', effects: [effect('stat', { key: 'learning', delta: 6 }), effect('flag', { key: 'study-wait-year' }), effect('schedule', { eventId: 'study-prefectural-prep', inDays: 180, reason: '明年再去' })] },
    ],
  },
  {
    id: 'study-capital',
    basis: 'fiction',
    historyNote: '赴京盘缠、投亲、拜谒为游戏推演；唐代举子入京与省试程序需按项目科举资料另核，本事件只写路上的选择。',
    priority: 100, weight: 5, maxPerLife: 2, stages: ['young', 'middle'],
    requires: { all: [{ flag: 'exam-prefectural' }, { flag: 'path-study' }], not: { any: [{ flag: 'exam-capital-registered' }, { flag: 'study-capital-planned' }] }, ageMin: 19, ageMax: 42 },
    title: '去京城的路',
    text: '去京城的路比你想的长。同乡的商队可以捎你一段，但要替他们看货；投亲靠友能省住处，也要看人脸色。陈先生把一封旧信交给你，说城里有一位他当年的同窗，能不能见到，看你自己的运气。',
    options: [
      { id: 'classmate', title: '找李砚同去，借他的住处', requires: { relation: { id: 'classmate', minTrust: 55 } }, days: 4, outcome: '李砚替你留了半间屋。你们白天各自读书，晚上互相问几句。', effects: [effect('stat', { key: 'learning', delta: 5 }), effect('study', { value: { stage: 'capital', patron: 'classmate' } }), effect('flag', { key: 'study-capital-planned' }), effect('schedule', { eventId: 'common-exam-capital', inDays: 10, reason: '省试' })] },
      { id: 'caravan', title: '随商队走，替人看货', days: 6, outcome: '你跟着商队上路，白天看货，晚上在驿边歇脚。到京城时，人瘦了一圈。', effects: [effect('health', { delta: -1 }), effect('stat', { key: 'learning', delta: 4 }), effect('study', { value: { stage: 'capital', patron: 'caravan' } }), effect('flag', { key: 'study-capital-planned' }), effect('schedule', { eventId: 'common-exam-capital', inDays: 10, reason: '省试' })] },
      { id: 'relative', title: '投亲靠友，先找住处', requires: { minStat: { ties: 50 } }, days: 4, outcome: '亲戚家挤出一间小屋。你白天读书，晚上帮他们做点活。', effects: [effect('stat', { key: 'learning', delta: 4 }), effect('study', { value: { stage: 'capital', patron: 'relative' } }), effect('flag', { key: 'study-capital-planned' }), effect('schedule', { eventId: 'common-exam-capital', inDays: 10, reason: '省试' })] },
      { id: 'letter', title: '拿先生的旧信去拜谒', requires: { minStudyTeacher: 8 }, days: 5, outcome: '你找到信上的人。他看了信，留你吃了一顿饭，又指给你一处安静的住处。', effects: [effect('stat', { key: 'learning', delta: 6 }), effect('stat', { key: 'intellect', delta: 2 }), effect('study', { value: { stage: 'capital', patron: 'teacher-friend' } }), effect('flag', { key: 'study-capital-planned' }), effect('schedule', { eventId: 'common-exam-capital', inDays: 10, reason: '省试' })] },
    ],
  },
  {
    id: 'study-after-fail',
    basis: 'fiction',
    historyNote: '落第后的教书、幕职、回乡、再考为游戏推演；唐代举子落第后的具体去向需按史料另核，本事件不把任何一条写成通制。',
    common: false, priority: 100, maxPerLife: 3, stages: ['young', 'middle'],
    requires: { ageMin: 19, ageMax: 42, flag: 'path-study', any: [{ flag: 'exam-failed' }, { flag: 'exam-final-failed' }] },
    title: '榜上没有你的名字',
    text: state => `榜上没有你的名字。回乡的路上，李砚没有多问，陈先生也只说了一句：先歇一歇。县学缺一个抄书的人，胡掌柜的铺子要一个记账的，家里还有${homeFieldWord(state)}。你可以再读一年，也可以先找一条活路。`,
    options: [
      { id: 'retry-prefectural', title: '再读一年，明年再考州县试', requires: { ageMax: 39, flag: 'exam-failed' }, days: 6, outcome: '你把落榜的卷子收好，重新坐到书案前。先生没有多问，只给你换了一本旧书。', effects: [effect('stat', { key: 'learning', delta: 6 }), effect('exam', { value: { stage: 'none', result: null } }), effect('flag', { key: 'exam-failed', value: false }), effect('flag', { key: 'exam-registered', value: false }), effect('flag', { key: 'study-prefectural-ready', value: false }), effect('study', { value: { stage: 'classics' } }), effect('schedule', { eventId: 'study-prefectural-prep', inDays: 180, reason: '明年再考' })] },
      { id: 'retry-capital', title: '再读一年，明年再赴省试', requires: { ageMax: 39, flag: 'exam-final-failed' }, days: 6, outcome: '你把省试的卷子收好，决定再走一趟京城。这一回，你知道路有多长。', effects: [effect('stat', { key: 'learning', delta: 6 }), effect('exam', { value: { stage: 'prefectural', result: 'pass' } }), effect('flag', { key: 'exam-final-failed', value: false }), effect('flag', { key: 'exam-capital-registered', value: false }), effect('flag', { key: 'study-capital-planned', value: false }), effect('study', { value: { stage: 'capital' } }), effect('schedule', { eventId: 'study-capital', inDays: 180, reason: '再赴省试' })] },
      { id: 'teach', title: '去县学抄书兼教童子，先安顿下来', days: 5, outcome: '你在县学找到一份抄书兼教童子的活。墨香和书声，换了一种方式留在日子里。', effects: [effect('role', { id: 'teacher', tags: ['learning', 'service'] }), effect('resource', { key: 'money', delta: 2 }), effect('reputation', { delta: 1 }), effect('study', { value: { stage: 'done' } }), effect('flag', { key: 'teaching' })] },
      { id: 'clerk', title: '去铺子记账，或做幕职', days: 4, outcome: '你替胡掌柜记账，也替县里的书吏抄过几回文书。字没有白认。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('stat', { key: 'ties', delta: 1 }), effect('study', { value: { stage: 'done' } }), effect('flag', { key: 'clerk-work' })] },
      { id: 'home', title: state => `回乡${homeWorkAction(state)}，把书收起来`, days: 3, outcome: state => `你把书捆好，放回箱底。${homeFieldWord(state)}还在，日子还要过。`, effects: [effect('study', { value: { stage: 'done' } }), effect('flag', { key: 'returned-home' }), effect('stat', { key: 'health', delta: 1 }), effect('schedule', { eventId: 'farmer-return-from-study', inDays: 3, reason: '书箱回屋', when: { roles: ['farmer'] } })] },
    ],
  },
]
