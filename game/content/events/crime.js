import { effect } from '../effect.js'

// 冤狱→逃亡→绿林：一条独立的人生岔路。它不挂在农户/陶工职业上，
// 而是靠 custody 状态接管日常事件；具体人物、官物、山寨情节为虚构。
const interrogationSource = {
  title: '《唐律疏议》卷二十九·断狱第476条',
  quote: '诸应讯囚者，必先以情，审察辞理，反复参验；犹未能决，事须讯问者，立案同判，然后拷讯。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十九',
}
const tortureSource = {
  title: '《唐律疏议》卷二十九·断狱第477条',
  quote: '诸拷囚不得过三度，数总不得过二百……拷满不承，取保放之。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十九',
}
const prisonSource = {
  title: '《唐律疏议》卷二十九·断狱第473条',
  quote: '诸囚应请给衣食医药而不请给，及应听家人入视而不听，应脱去枷、锁、杻而不脱去者，杖六十。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十九',
}
const hearingText = state => {
  const flags = state.world.flags ?? {}
  if (flags['wrongful-evidence-seal']) return '县厅里光线很暗。官人把状纸念了一遍。你指着封条上的日期，说这匣子在你接手前就被人动过。王五站在门边，没有先开口。'
  if (flags['wrongful-evidence-both']) return '县厅里光线很暗。官人把状纸念了一遍。你把货单和证人都带了来，王五站在门边，手按着刀柄，没有先开口。'
  if (flags['wrongful-evidence-receipt']) return '县厅里光线很暗。官人把状纸念了一遍。你把货单摊在案上，王五看了日期，说这也不能证明你没碰。'
  if (flags['wrongful-evidence-witness']) return '县厅里光线很暗。官人把状纸念了一遍。周老六站在门外，等你开口叫他。'
  return '县厅不大，差役站在门边。官人问你当日经过，又问有没有人看见。你手里没有凭据，只有自己的说法。'
}
const scribe = value => effect('person', { id: 'scribe', value: { name: '李书吏', role: '书吏', known: true, ...value } })
const amnestySource = {
  title: '《唐会要》卷四十·赦宥',
  quote: '近则一年再降，远则每岁无遗。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷040',
}
const homeWork = state => state.character.role === 'potter' ? '窑上' : state.character.role === 'teacher' || state.character.role === 'official' ? '案头' : '田里'
const homePlace = state => state.character.role === 'potter' ? '窑场' : '村里'
const partialHearing = state => {
  const flags = state.world.flags ?? {}
  const read = []
  if (flags['wrongful-evidence-receipt']) read.push('看了货单')
  if (flags['wrongful-evidence-witness']) read.push('听了证词')
  return `官人${read.join('，又')}，没有深究，只让你补一份文书、交一点钱。王五站在门边，记住了你。`
}

export const crimeEvents = [
  {
    id: 'common-official-property',
    basis: 'fiction',
    historyNote: '官物损坏、差役索赔与“见官”情节为游戏虚构；唐代官物管理、赔偿与诉讼制度需另核，本链只取“官司会介入”的社会背景。',
    stages: ['young', 'middle'], places: ['关中'], location: ['market', 'county-gate'], priority: 30, weight: 5, maxPerLife: 1,
    requires: { ageMin: 18, not: { any: [{ flag: 'official-case' }, { flag: 'wrongful-toll-seen' }, { officeStatus: 'serving' }] } },
    title: '一担官物翻在脚边',
    text: '集市上人挤，你侧身让路，撞翻了差役挑的一担官物。漆匣裂开，差役揪住你的衣领，说要押你去见官。',
    options: [
      { id: 'pay', title: '照价赔钱，把事了结', requires: { minResource: { money: 3 } }, days: 2, outcome: '你数出三份现钱，差役收了钱，骂了几句便走。漆匣的碎片还留在脚边。', effects: [effect('resource', { key: 'money', delta: -3 }), effect('flag', { key: 'official-case' }), effect('flag', { key: 'official-property-settled' }), effect('reputation', { delta: 1 })] },
      { id: 'plead', title: '求他宽限，先跟你去见官', days: 1, outcome: '差役不松手，只答应不立即动手。你们一前一后往县里去。', effects: [effect('flag', { key: 'official-case' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'arrest', title: '赔不起，被差役当场押走', days: 2, outcome: '你没有足够的钱。差役把你的手反剪，推着往县狱走。', effects: [effect('flag', { key: 'official-case' }), effect('custody', { value: 'prison', place: '县狱' }), effect('schedule', { eventId: 'prison-arrival', inDays: 1, reason: '收监' })] },
      { id: 'flee', title: '挣脱就跑，先躲过这一回', days: 1, outcome: '你撞开人群，钻进巷子。身后有人喊，你没有回头。', effects: [effect('flag', { key: 'official-case' }), effect('custody', { value: 'escape' }), effect('wanted', { delta: 1 }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'common-false-accusation',
    basis: 'fiction',
    historyNote: '栽赃、行李纠纷与失主告讼为游戏虚构；唐代告讼、搜查与断狱程序需另核，本事件只提供一条“被冤枉”的入口。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle'], location: ['market', 'county-gate'],
    requires: { flag: 'official-case', not: { officeStatus: 'serving' } },
    title: '一只不属于你的钱袋',
    text: '你替一个面生的客人看了半日行李。傍晚他带着里正找上门，说袋里的钱少了。里正把手伸向你的行李。',
    options: [
      { id: 'explain', title: '跟他们去县里，把经过说清楚', days: 1, outcome: '你被带到县里。失主咬定是你拿的，里正说，先听官人怎么问。', effects: [effect('flag', { key: 'official-case' }), effect('flag', { key: 'framed' }), effect('schedule', { eventId: 'common-magistrate-hearing', inDays: 2, reason: '县里问话' })] },
      { id: 'pay', title: '赔钱了事，不想把事闹大', requires: { minResource: { money: 3 } }, days: 2, outcome: '你赔了钱，失主收了，里正不再追问。钱袋的事没有人再提。', effects: [effect('resource', { key: 'money', delta: -3 }), effect('flag', { key: 'official-case' }), effect('flag', { key: 'official-property-settled' }), effect('reputation', { delta: -1 })] },
      { id: 'resist', title: '不认，跟他们争执起来', days: 2, outcome: '你推开里正的手，几个人一拥而上，把你按在地上。', effects: [effect('flag', { key: 'official-case' }), effect('flag', { key: 'framed' }), effect('health', { delta: -2 }), effect('custody', { value: 'prison', place: '县狱' }), effect('schedule', { eventId: 'prison-arrival', inDays: 1, reason: '收监' })] },
      { id: 'flee', title: '趁他们翻东西时从后门跑掉', days: 1, outcome: '你从后门钻进巷子。身后有人喊捉贼，你没有回头。', effects: [effect('flag', { key: 'official-case' }), effect('flag', { key: 'framed' }), effect('custody', { value: 'escape' }), effect('wanted', { delta: 1 }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'common-magistrate-hearing',
    basis: 'inference',
    source: interrogationSource,
    historyNote: '察狱先听辞理、反复参验为《唐律疏议》断狱条的制度背景；本案的官物纠纷、证人和判决为游戏推演。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { flag: 'official-case' },
    title: '县里问话',
    text: hearingText,
    options: [
      { id: 'clear-seal', title: '把封条日期指给官人看', requires: { flag: 'wrongful-evidence-seal' }, days: 2, outcome: '官人把封条和货单上的日子对了一遍，又问王五这匣子经过谁的手。王五答不上来，官人把状纸压下。', effects: [effect('flag', { key: 'wrongful-cleared' }), effect('reputation', { delta: 1 }), scribe({ trust: 40, facts: { present: true } }), effect('schedule', { eventId: 'wrongful-after-clear', inDays: 0, reason: '清白出县门' })] },
      { id: 'clear-both', title: '把货单和证人都递上去', requires: { flag: 'wrongful-evidence-both' }, days: 2, outcome: '官人把货单和证词对了一遍，又问了王五几句。王五答得含糊，官人把状纸压下，让你出去。', effects: [effect('flag', { key: 'wrongful-cleared' }), effect('reputation', { delta: 2 }), scribe({ trust: 40, facts: { present: true } }), effect('schedule', { eventId: 'wrongful-after-clear', inDays: 0, reason: '清白出县门' })] },
      { id: 'clear-partial', title: '递上手里的凭据，请官人复核', requires: { any: [{ flag: 'wrongful-evidence-receipt' }, { flag: 'wrongful-evidence-witness' }], minResource: { money: 1 } }, days: 2, outcome: partialHearing, effects: [effect('resource', { key: 'money', delta: -1 }), effect('flag', { key: 'wrongful-cleared-partial' }), scribe({ trust: 40, facts: { present: true } }), effect('schedule', { eventId: 'wrongful-after-clear', inDays: 0, reason: '清白出县门' })] },
      { id: 'pay', title: '再赔一笔，求个了结', requires: { minResource: { money: 4 } }, days: 2, outcome: '你把钱交到案上。官人收了状纸，差役不再追问。', effects: [effect('resource', { key: 'money', delta: -4 }), effect('flag', { key: 'official-property-settled' }), effect('reputation', { delta: 1 })] },
      { id: 'witness', title: '请当日看见的人来作证', requires: { notFlag: 'wrongful-accused', any: [{ minStat: { ties: 55 } }, { minReputation: 40 }] }, days: 3, outcome: '两个熟人替你说了话。官人问过几遍，终于把状纸压下。', effects: [effect('flag', { key: 'official-case-cleared' }), effect('reputation', { delta: 2 }), effect('stat', { key: 'ties', delta: 2 })] },
      { id: 'argue', title: '据理力争，不肯认下这桩事', days: 2, outcome: '你越说越急，官人拍了案。差役把你带下去，说先押几日再问。', effects: [effect('flag', { key: 'wrongful-case' }), effect('custody', { value: 'prison', place: '县狱' }), effect('schedule', { eventId: 'prison-arrival', inDays: 1, reason: '收监待问' })] },
      { id: 'bribe', title: '托人递钱，请书吏把话写轻些', requires: { minResource: { money: 2 } }, days: 1, outcome: '书吏收了钱，笔下少写了两句。官人没有再深问。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'bribed' }), scribe({ trust: 35, facts: { bribed: true } }), effect('reputation', { delta: -2 }), effect('flag', { key: 'official-property-settled' })] },
      { id: 'flee', title: '趁换班时从县厅溜走', days: 1, outcome: '你借着门边人多，侧身挤了出去。身后有人喊，你不敢停。', effects: [effect('custody', { value: 'escape' }), effect('wanted', { delta: 2 }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'prison-arrival',
    custody: 'prison',
    basis: 'inference',
    source: prisonSource,
    historyNote: '囚犯衣食医药、家人入视见《唐律疏议》断狱第473条；县狱的具体陈设、狱吏索钱和同监人物为游戏虚构。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { flag: 'official-case' },
    title: '县狱的第一夜',
    text: '狱门在身后合上。墙根渗水，同监的人挪出半块草席。狱吏说，想给家里捎话，得先拿出点钱来。',
    options: [
      { id: 'message', title: '拿出一点钱，托人给家里捎信', requires: { minResource: { money: 1 } }, days: 2, outcome: '狱吏收了钱，答应把话带到。你不知道他会不会真的去。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'asked-help' }), effect('schedule', { eventId: 'prison-interrogation', inDays: 2, reason: '提堂问话' })] },
      { id: 'endure', title: '先忍着，等提堂再说', days: 2, outcome: '你把草席往干处挪了挪，一夜没有睡实。', effects: [effect('health', { delta: -1 }), effect('schedule', { eventId: 'prison-interrogation', inDays: 3, reason: '提堂问话' })] },
      { id: 'escape', title: '趁夜撬开木栅，逃出去', requires: { minStat: { force: 40 } }, days: 1, outcome: '你用草席遮住狱吏的视线，撬开松动的木栅，贴着墙根钻了出去。', effects: [effect('health', { delta: -2 }), effect('custody', { value: 'escape' }), effect('wanted', { delta: 3 }), effect('record', { id: 'escape' }), effect('flag', { key: 'escaped' }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'prison-interrogation',
    custody: 'prison',
    basis: 'inference',
    source: tortureSource,
    historyNote: '讯囚先察辞理、拷囚不得过三度、拷满不承取保放之，均见《唐律疏议》断狱第476、477条；本案的冤情、狱吏和判决为游戏推演。',
    common: false, priority: 90, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { flag: 'official-case' },
    title: '堂上问案',
    text: '官人把状纸念了一遍，问你认不认。旁边摆着刑具，狱吏说，认了便少受些罪。',
    options: [
      { id: 'confess', title: '认下这桩事，画押求个轻判', days: 4, outcome: '你按了手印。官人把供词收进卷宗，说念你认罪，不再深究。', effects: [effect('health', { delta: -2 }), effect('record', { id: 'wrongful-conviction' }), effect('trait', { id: 'harbored-grievance' }), effect('flag', { key: 'confessed' }), effect('schedule', { eventId: 'prison-release', inDays: 30, reason: '徒刑未满，遇赦' })] },
      { id: 'endure', title: '咬住口供，受完三度也不认', days: 5, outcome: '刑具上了三回，你始终没有改口。官人见问不出，命人把你扶回监里。', effects: [effect('health', { delta: -6 }), effect('flag', { key: 'endured' }), effect('schedule', { eventId: 'prison-release', inDays: 10, reason: '拷满不承，取保放之' })] },
      { id: 'witness', title: '喊冤，请当日的人来对质', requires: { any: [{ minStat: { ties: 55 } }, { minReputation: 45 }] }, days: 3, outcome: '你喊出几个名字。官人犹豫了一阵，派人去问。几天后，有人愿意替你作证。', effects: [effect('flag', { key: 'witnessed' }), effect('reputation', { delta: 1 }), effect('schedule', { eventId: 'prison-release', inDays: 5, reason: '证人到堂' })] },
      { id: 'bribe', title: '让家里凑钱，买通狱吏', requires: { minResource: { money: 2 } }, days: 2, outcome: '钱递进牢里，狱吏把话传了出去。再问时，案卷上少了几行。', effects: [effect('resource', { key: 'money', delta: -2 }), effect('flag', { key: 'bribed' }), effect('reputation', { delta: -2 }), effect('schedule', { eventId: 'prison-release', inDays: 3, reason: '案卷改了' })] },
      { id: 'escape', title: '趁押解时撞倒狱吏，逃出去', requires: { minStat: { force: 45 } }, days: 1, outcome: '你撞开狱吏，顺着墙根跑进巷子。身后铜锣响起来。', effects: [effect('health', { delta: -3 }), effect('custody', { value: 'escape' }), effect('wanted', { delta: 3 }), effect('record', { id: 'escape' }), effect('flag', { key: 'escaped' }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'prison-release',
    custody: 'prison',
    basis: 'inference',
    source: tortureSource,
    historyNote: '拷满不承取保放之为律文；遇赦、证据不足和本局的具体刑期都是简化推演。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { flag: 'official-case' },
    title: (state) => state.world.flags.confessed ? '徒刑未满，遇赦' : '狱门开了',
    text: (state) => state.world.flags.confessed
      ? '你在狱里待了些日子。一天清早，狱吏念了一串名字，说遇赦减等，让你收拾东西出去。'
      : '官人没有再问。狱吏把门打开，说证据不足，取保放人。你走出县狱，日头刺得眼睛发疼。',
    options: [
      { id: 'out', title: '走出县狱，先回住处', days: 1, outcome: '你跨过门槛，回头看了一眼。门里的气味还留在衣服上。', effects: [effect('custody', { value: 'free' }), effect('wanted', { value: 0 }), effect('flag', { key: 'released' }), effect('schedule', { eventId: 'after-prison', inDays: 0, reason: '出狱以后' })] },
    ],
  },
  {
    id: 'after-prison',
    basis: 'fiction',
    historyNote: '出狱后的返乡、远走与投绿林为游戏虚构；唐代刑徒遇赦后的附籍、回乡限制需另核，本局不把游戏处理写成制度。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { flag: 'released' },
    title: '出狱以后',
    text: '你在家里坐了一夜。案上的旧活还在，邻里的门却关得比从前早。有人劝你忍下，也有人说，这条路已经走不回去了。',
    options: [
      { id: 'home-clean', title: '回乡照旧过日子，把这事咽下去', requires: { not: { any: [{ record: 'wrongful-conviction' }, { record: 'escape' }] } }, days: 3, outcome: state => `你回到${homeWork(state)}，邻里问起，只说是一场误会。日子慢慢接上了。`, effects: [effect('reputation', { delta: 1 }), effect('stat', { key: 'ties', delta: 2 }), effect('flag', { key: 'returned-home' })] },
      { id: 'home-stained', title: '带着案底回乡，能过一日是一日', requires: { any: [{ record: 'wrongful-conviction' }, { record: 'escape' }] }, days: 3, outcome: state => `你回了${homePlace(state)}。有人背后指点，也有人照旧来借东西。`, effects: [effect('reputation', { delta: -2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'returned-home' })] },
      { id: 'leave', title: '离开关中，去远处另找活路', days: 4, outcome: '你收拾了能带走的东西，往西边去。身后的县界越来越远。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('place', { value: '河西' }), effect('flag', { key: 'left-home' })] },
      { id: 'revenge', title: '去找告你的人算账', requires: { ageMax: 48, flag: 'official-case' }, days: 3, outcome: '你打听到那差役常走的路，揣了一把旧刀。事情从这一步起，已经不由你一个人说了算。', effects: [effect('custody', { value: 'escape' }), effect('wanted', { delta: 2 }), effect('trait', { id: 'harbored-grievance' }), effect('flag', { key: 'feud' }), effect('schedule', { eventId: 'outlaw-road', inDays: 1, reason: '不敢走大路' })] },
      { id: 'join', title: '往山里走，投一处山寨', requires: { ageMax: 48, any: [{ record: 'wrongful-conviction' }, { flag: 'official-case' }] }, days: 3, outcome: '你沿着小路进山。山口有人拦你，问你来做什么。', effects: [effect('custody', { value: 'bandit', place: '山寨' }), effect('record', { id: 'banditry' }), effect('trait', { id: 'harbored-grievance' }), effect('wanted', { delta: 1 }), effect('flag', { key: 'bandit' }), effect('schedule', { eventId: 'bandit-initiation', inDays: 1, reason: '山寨入伙' })] },
      { id: 'endure', title: '什么也不做，先把日子过下去', days: 2, outcome: '你把状纸收进箱底，第二天照常起身做活。心里那件事没有过去，只是不再提起。', effects: [effect('reputation', { delta: 1 }), effect('flag', { key: 'swallowed-case' })] },
    ],
  },
  {
    id: 'outlaw-road',
    custody: 'escape',
    basis: 'fiction',
    historyNote: '逃亡、藏匿与投山寨为游戏虚构；《唐律疏议》捕亡条对拒捕、逃亡有处罚，具体路线和山寨情节不属于史实。',
    common: false, priority: 100, weight: 6, cooldownDays: 5, maxPerLife: 100, stages: ['young', 'middle'],
    requires: { ageMin: 18, ageMax: 48 },
    title: '不敢走大路',
    text: state => `你沿着沟渠和小路走，白天躲在${state.character.role === 'potter' ? '废窑' : '草垛'}里，夜里才敢出来找吃的。前面山口有人影，不像公差。`,
    options: [
      { id: 'join', title: '跟他们进山，先求一处落脚', days: 3, outcome: '为首的人看了你半晌，让你跟上。山路越走越窄，最后进了一处有木栅的寨子。', effects: [effect('custody', { value: 'bandit', place: '山寨' }), effect('record', { id: 'banditry' }), effect('wanted', { delta: 1 }), effect('flag', { key: 'bandit' }), effect('schedule', { eventId: 'bandit-initiation', inDays: 1, reason: '山寨入伙' })] },
      { id: 'surrender', title: '回县里自首，认逃走的罪', days: 3, outcome: '你走回县门，报上姓名。差役愣了一下，还是把你带了进去。', effects: [effect('custody', { value: 'free' }), effect('wanted', { value: 0 }), effect('record', { id: 'escape' }), effect('flag', { key: 'released' }), effect('flag', { key: 'surrendered' }), effect('schedule', { eventId: 'after-prison', inDays: 0, reason: '自首以后' })] },
      { id: 'raid', title: '先抢一点盘缠，再往远处走', days: 2, outcome: '你在路口截住一个行商，夺了他的钱袋。他没有追，你也没有回头。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('resource', { key: 'food', delta: 2 }), effect('stat', { key: 'force', delta: 1 }), effect('wanted', { delta: 1 }), effect('reputation', { delta: -2 }), effect('health', { delta: -1 }), effect('flag', { key: 'raided' }), effect('schedule', { eventId: 'outlaw-road', inDays: 3, reason: '换个地方躲' })] },
      { id: 'hide', title: '继续躲，等风声过去', days: 3, outcome: '你换了几处藏身的地方，靠野菜和冷粮撑着。', effects: [effect('health', { delta: -2 }), effect('wanted', { delta: 1 }), effect('schedule', { eventId: 'outlaw-road', inDays: 4, reason: '换个地方躲' })] },
    ],
  },
  {
    // 49 岁以后不再入伙或拦路，但已经在逃的人仍要有一条自首或藏匿的出口。
    id: 'outlaw-road-late',
    custody: 'escape',
    basis: 'fiction',
    historyNote: '逃亡、藏匿与自首为游戏虚构；《唐律疏议》捕亡条对拒捕、逃亡有处罚，具体路线和投案情节不属于史实。此幕只为年长逃亡者保留出口，不写新的入伙或劫掠。',
    common: true, priority: 100, weight: 6, cooldownDays: 5, maxPerLife: 100, stages: ['middle', 'elder'],
    requires: { ageMin: 49 },
    title: '走不动的那条路',
    text: state => `你沿着沟渠和小路走，白天躲在${state.character.role === 'potter' ? '废窑' : '草垛'}里，夜里才敢出来找吃的。腿脚已经不如从前，前面山口有人影，不像公差。`,
    options: [
      { id: 'surrender', title: '回县里自首，认逃走的罪', days: 3, outcome: '你走回县门，报上姓名。差役愣了一下，还是把你带了进去。', effects: [effect('custody', { value: 'free' }), effect('wanted', { value: 0 }), effect('record', { id: 'escape' }), effect('flag', { key: 'released' }), effect('flag', { key: 'surrendered' }), effect('schedule', { eventId: 'after-prison', inDays: 0, reason: '自首以后' })] },
      { id: 'hide', title: '继续躲，等风声过去', days: 3, outcome: '你换了几处藏身的地方，靠野菜和冷粮撑着。', effects: [effect('health', { delta: -2 }), effect('wanted', { delta: 1 }), effect('schedule', { eventId: 'outlaw-road-late', inDays: 4, reason: '换个地方躲' })] },
    ],
  },
  {
    id: 'bandit-initiation',
    custody: 'bandit',
    basis: 'fiction',
    historyNote: '山寨入伙、投名状与寨规为游戏虚构；唐代盗匪、亡命与招安只见于史书零散记载，不能当作制度实录。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle'],
    requires: { ageMin: 18, ageMax: 48, flag: 'bandit' },
    title: '山寨入伙',
    text: '寨子不大，木栅后面搭着几间草棚。为首的人问你从哪里来、犯了什么事，又问你敢不敢留下。',
    options: [
      { id: 'join', title: '留下来，跟着他们下山', days: 2, outcome: '他让人给你一碗热粥，说明天跟队下山。你没有问下山做什么。', effects: [effect('stat', { key: 'force', delta: 1 }), effect('wanted', { delta: 1 }), effect('flag', { key: 'joined' }), effect('schedule', { eventId: 'bandit-raid', inDays: 5, reason: '跟队下山' })] },
      { id: 'prove', title: '立个投名状，让他们信你', requires: { any: [{ minStat: { force: 42 } }, { trait: 'harbored-grievance' }] }, days: 3, outcome: '你按他们的规矩做了一件事。回来时，寨里人看你的眼神变了。', effects: [effect('resource', { key: 'money', delta: 1 }), effect('stat', { key: 'force', delta: 2 }), effect('wanted', { delta: 2 }), effect('reputation', { delta: -2 }), effect('trait', { id: 'hardened' }), effect('flag', { key: 'joined' }), effect('schedule', { eventId: 'bandit-raid', inDays: 3, reason: '跟队下山' })] },
      { id: 'leave', title: '只借住一夜，天亮就下山', days: 2, outcome: '他们没有拦你，只把话说明白：下了山，就别再提寨子里的事。', effects: [effect('custody', { value: 'free', place: null }), effect('wanted', { delta: 1 }), effect('record', { id: 'banditry' }), effect('flag', { key: 'released' }), effect('flag', { key: 'left-bandit' }), effect('schedule', { eventId: 'after-bandit', inDays: 0, reason: '下山以后' })] },
    ],
  },
  {
    id: 'bandit-raid',
    custody: 'bandit',
    basis: 'fiction',
    historyNote: '下山劫掠、放人与寨中分赃为游戏虚构；唐代盗匪活动的具体情形需按史料另核，本事件只做叙事。',
    common: false, priority: 45, weight: 8, cooldownDays: 20, maxPerLife: 100, stages: ['young', 'middle'],
    requires: { ageMin: 18, ageMax: 48, flag: 'joined' },
    title: '下山',
    text: '队里要去山下“借粮”。为首的人说，今日只动粮，不伤人；也有人说，遇上反抗就别留手。',
    options: [
      { id: 'grain', title: '跟着抢粮，先顾寨里的嘴', days: 3, outcome: '你们把一户人家的粮袋搬空。那家人站在门口，没有敢追。', effects: [effect('resource', { key: 'money', delta: 2 }), effect('resource', { key: 'food', delta: 2 }), effect('stat', { key: 'force', delta: 1 }), effect('wanted', { delta: 1 }), effect('reputation', { delta: -3 }), effect('health', { delta: -2 }), effect('flag', { key: 'raided' }), effect('schedule', { eventId: 'bandit-heat', inDays: 12, reason: '官军进山' })] },
      { id: 'rich', title: '只挑富户下手，不碰穷家', requires: { minStat: { force: 45 } }, days: 3, outcome: '你带人翻过两家高墙，抬走几箱细软。穷巷里的人家没有动。', effects: [effect('resource', { key: 'money', delta: 4 }), effect('stat', { key: 'force', delta: 2 }), effect('wanted', { delta: 1 }), effect('reputation', { delta: -2 }), effect('health', { delta: -3 }), effect('flag', { key: 'raided' }), effect('schedule', { eventId: 'bandit-heat', inDays: 12, reason: '官军进山' })] },
      { id: 'spare', title: '把抓到的人放了，只拿一点粮', days: 2, outcome: '你松开绳子，让那家人走。同队的人骂了几句，到底没有追。', effects: [effect('reputation', { delta: 1 }), effect('health', { delta: -1 }), effect('flag', { key: 'spared' }), effect('schedule', { eventId: 'bandit-heat', inDays: 15, reason: '官军进山' })] },
      { id: 'leave', title: '趁乱离队，往别处去', days: 2, outcome: '你落在队伍后面，转身钻进林子。寨里的路，你不再认得。', effects: [effect('custody', { value: 'escape' }), effect('wanted', { delta: 1 }), effect('health', { delta: -1 }), effect('schedule', { eventId: 'outlaw-road', inDays: 3, reason: '不敢走大路' })] },
    ],
  },
  {
    id: 'bandit-heat',
    custody: 'bandit',
    basis: 'inference',
    source: amnestySource,
    historyNote: '唐代赦宥频仍见《唐会要》卷四十；本寨的招安、围剿与个人选择为游戏推演。',
    common: false, priority: 100, maxPerLife: 100, stages: ['young', 'middle', 'elder'],
    requires: { flag: 'joined' },
    title: '官军进山',
    text: '山下传来消息：县里调了弓手和乡兵，封了路口。寨里有人主张投诚，有人主张拼一场，也有人只想趁夜散伙。',
    options: [
      { id: 'amnesty', title: '接受招安，交出名册下山', requires: { maxWanted: 4 }, days: 4, outcome: '官军收了兵器，登记了姓名。你被放回家乡，案底却留在了县里的簿子上。', effects: [effect('custody', { value: 'free' }), effect('wanted', { value: 0 }), effect('flag', { key: 'released' }), effect('flag', { key: 'amnestied' }), effect('reputation', { delta: 1 }), effect('schedule', { eventId: 'after-bandit', inDays: 0, reason: '招安下山' })] },
      { id: 'surrender', title: '不等人招安，自己下山自首', days: 3, outcome: '你一个人走下山，把刀放在县门口。差役把你捆了，却没有再打。', effects: [effect('custody', { value: 'free' }), effect('wanted', { value: 0 }), effect('flag', { key: 'released' }), effect('flag', { key: 'left-bandit' }), effect('reputation', { delta: -1 }), effect('schedule', { eventId: 'after-bandit', inDays: 0, reason: '自首下山' })] },
      { id: 'move', title: '趁夜转移，往更深的山里走', requires: { ageMax: 48 }, days: 4, outcome: '你们烧了草棚，沿山脊转移。官军扑了个空，寨里的人却少了一半。', effects: [effect('wanted', { delta: 1 }), effect('health', { delta: -1 }), effect('resource', { key: 'money', delta: -1 }), effect('schedule', { eventId: 'bandit-raid', inDays: 15, reason: '另寻落脚处' })] },
      { id: 'fight', title: '守住山口，跟官军拼一场', requires: { ageMax: 48, minStat: { force: 48 } }, days: 5, outcome: '你们守到天黑，官军退了下去。寨里伤了数人，你身上也添了新伤。', effects: [effect('health', { delta: -6 }), effect('stat', { key: 'force', delta: 2 }), effect('wanted', { delta: 1 }), effect('resource', { key: 'money', delta: 3 }), effect('trait', { id: 'hardened' }), effect('schedule', { eventId: 'bandit-raid', inDays: 15, reason: '再下山' })] },
    ],
  },
  {
    id: 'after-bandit',
    basis: 'fiction',
    historyNote: '招安/自首后的回乡、远走与隐姓埋名为游戏虚构；唐代对盗匪的处置随诏令与地方而异，不能一概而论。',
    common: false, priority: 100, maxPerLife: 1, stages: ['young', 'middle', 'elder'],
    requires: { any: [{ flag: 'amnestied' }, { flag: 'left-bandit' }] },
    title: '下山以后',
    text: '你换下寨里的旧衣，把刀埋进土里。家乡还有人认得你，也有人说，山寨下来的人不该再回来。',
    options: [
      { id: 'home', title: '回乡，把剩下日子过完', days: 3, outcome: '你回到旧屋，把门前的草拔了。有人来问，你只说在外做了几年工。', effects: [effect('place', { value: '关中' }), effect('reputation', { delta: -2 }), effect('stat', { key: 'ties', delta: 1 }), effect('flag', { key: 'returned-home' })] },
      { id: 'leave', title: '不回家乡，往远处隐姓埋名', days: 4, outcome: '你换了名字，在远处落脚。旧日的田、窑和熟人都留在了身后。', effects: [effect('place', { value: '河西' }), effect('flag', { key: 'left-home' })] },
      { id: 'quiet', title: '留在山里，等风声彻底过去', days: 5, outcome: '你在山脚搭了间草棚，靠给人打短工过活。没有人再提山寨。', effects: [effect('health', { delta: -1 }), effect('flag', { key: 'hid-away' })] },
    ],
  },
]
