import { apprenticeships } from '../origin-apprenticeships.js'
import { choice, scene } from './choices.js'
import { finish } from './episodes/finish.js'

const finishedWork = 'origin-work-completed'
const returningWork = 'origin-work-return'

const workProfiles = {
  harvest: {
    title: '种粮堆里有几袋受过潮',
    choice: '分开受潮的粮，重新验一遍可用的种', check: '你把几袋粮摊开，找出了还能留下的部分。',
    handover: '田主留下能下地的种粮，请你继续帮忙料理地里的活。',
    follow: '田主请你再去看一批准备下地的种粮。', recall: '邻里分不清哪袋粮还能播，你可以像头一回验种那样先试一小撮。',
    reuse: '捻开几粒试过，再把能下地的种留出来', result: '这季要下地的种保住了。邻人省了另买的用度，也匀给你一份好种。', cost: { health: -2 },
  },
  picking: {
    title: '采下来的几篮东西混到一处了',
    choice: '按成色和嫩老重新挑分，先送该当天交的', check: '你把要趁鲜交的另外放好，再请种植的人核对了一遍。',
    handover: '没耽误送去集上的那一趟。主人留了工钱，也问你好天时能否再来。',
    follow: '先前一起采收的人又有几篮东西要分，早早捎了话给你。', recall: '另一户人家刚收下一批鲜货，拿不准哪几篮该先送。',
    reuse: '替他看过成色，分出该先交的几篮', result: '该趁鲜送的货及时出了门，主人没赔掉那一批，也分了一些给你。', cost: { health: -2 },
  },
  craft: {
    title: '作坊的试件还差一道工',
    choice: '照旧样查出缺处，再用边料试一次', check: '你在边料上把手势练顺，也找出了试件哪里需要重做。',
    handover: '试件过了验。作坊把手边合用的工具腾给你，往后可以接活。',
    follow: '作坊又收到一件相近的活，问你能不能接下一道工。', recall: '有人拿来一件旧器，试件没做齐的经历提醒你先找能拆修的地方。',
    reuse: '先辨还能修用的旧件，再试着补好', result: '旧器还能继续用，对方付了修补的工钱，省下一笔另买的钱。',
  },
  wood: {
    title: '试做的木凳还站不稳',
    choice: '看清木纹，拆下松动的凳脚重配榫头', check: '你拿边角料试紧了榫头，再把不平的一脚修齐。',
    handover: '主顾当面试坐，留下工钱，作坊也肯让你接修小件的活。',
    follow: '试凳的主顾托人来问，能否再替他修一扇走形的木门。', recall: '邻人有个摇晃的木架，你可以用试工时的办法找出是哪道榫松了。',
    reuse: '拆下松动的一节，顺着木纹重配榫头', result: '木架稳了。邻人留下一块还能做小件的好木头，算作谢礼。', cost: { means: -3 },
  },
  animals: {
    title: '临出门的牲口不肯吃草',
    choice: '把发潮的草料换开，再就近牵一趟试试', check: '牲口肯吃新草，也能走完短程。你把情况告诉车队。',
    handover: '车主请你继续帮看牲口，出车前先替他过一遍草料。',
    follow: '同一支车队换了草料，临行时又来找你过目。', recall: '另一支车队有两匹待换的马，你可以按试工经验先看草料，再查牲口。',
    reuse: '分别看草料和步态，替车主挑一匹', result: '车队换了更能走长路的马。车主道了谢，顺道给你捎了一趟货。', cost: { health: -2 },
  },
  journey: {
    title: '送货人手上的两份路单走法不同',
    choice: '核过地名和歇脚处，再走一遍短路', check: '你确认哪处能交货，也向守路的人问清了该避开的路段。',
    handover: '货件按时送到，收货人给你留了工钱，问你下趟还来不来。',
    follow: '上次收货的人又有一件东西要送，想请你帮忙理顺去路。', recall: '外乡人两头问不着路，你可以先核对地名和真实过路时辰。',
    reuse: '问清歇脚时辰，帮他换一条走得通的路', result: '外乡人赶在日落前到了歇脚处，也捎走了你本来要另托人带的信。', cost: { health: -3 },
  },
  market: {
    title: '集上的货签贴乱了',
    choice: '按实物重新点数，再请交货的人认签', check: '你把写混的那几件挑出来，请两边重新看了一回。',
    handover: '货钱按实交清。经手的商户请你继续帮他收发货。',
    follow: '上回交货的商户又来集上，想请你替他点一批新货。', recall: '别家商户手里两张货单相互矛盾，你可以按试工时的办法从实物核起。',
    reuse: '让交货人和收货人当面核实各自的货单', result: '多记的那批货被划去，两边按实收到的数付了钱，你也收下一份核货工钱。',
  },
  ferry: {
    title: '试班前船缆又松了一截',
    choice: '重新系缆，跟着船家走一趟短渡', check: '你先在岸边试过松紧，再跟着船家把这一趟人货送到对岸。',
    handover: '短渡平安靠岸，掌船人跟你把这一班的工钱和接下来的轮值说定。',
    follow: '先前带你试班的船家这几日缺人，问你可否再帮守一班渡。', recall: '有人准备在河埠装货，你可以照试班时的经验看船缆与靠岸位置。',
    reuse: '先把缆系好，替对方选一处好装货的船位', result: '货顺利上了船。对方卸货回航时，顺路捎你过了一程水路。', cost: { health: -3 },
  },
  fishing: {
    title: '准备出船时才发现网有破洞',
    choice: '趁船未离岸，先把破眼逐一补好', check: '你找出断线和挂破的两处，补完试过一遍，才把网收好。',
    handover: '这一网拉起来时没有再扯破。主人分了你一份鱼，约你下一回仍来帮手。',
    follow: '同一条渔船想趁天好再出一趟，船家来问你能否带着修网的家什一起去。', recall: '河埠有人正想丢掉一张破网，你看见裂口和第一次随船时那张相似。',
    reuse: '把网缘收住，找出断线从哪几个网眼开始', result: '原网补好后还能用。那户人家省了一笔买网钱，回岸时留下一份鱼。', cost: { health: -3 },
  },
  ledger: {
    title: '柜账比货单多出一笔',
    choice: '分开已付和欠付，再请经手的人认账', check: '你找出了多记的钱款，也把谁垫过钱一并写清。',
    handover: '经手的人都认了账。管柜的问你愿不愿把这份营生接着做。',
    follow: '先前交账的人收到一叠新凭据，想请你再来核一次。', recall: '两家拿来的账簿对不上，你可以用试工时学会的办法分别问清经手人。',
    reuse: '找齐两边经手的人，把垫款与实收分别写清', result: '两边都肯认新写的账，重记的欠款划掉，你也收了一份核账钱。',
  },
  records: {
    title: '要抄的文书漏了几行',
    choice: '先对旧稿和落款，再把漏行补上', check: '你认出了缺处，请经手的人对过姓名，再誊出一份清楚的稿子。',
    handover: '文书赶上了交付。收稿人留下工钱，往后还可来问抄写差事。',
    follow: '先前收稿的人又拿来一封家书，问你能否替他理清落款。', recall: '街坊带来一份年份有出入的字据，你可以先从原稿与落款查起。',
    reuse: '按原稿和落款核日期，再替街坊誊一份', result: '正本的日期校清，街坊留了新的字据，日前争的几份用度有了凭证。', cost: { means: -1 },
  },
  print: {
    title: '书坊的试样夹错了两页',
    choice: '照原稿校出漏字，把错页另排', check: '你翻对了页次，把版样上少的一行圈出，跟伙计从头核过。',
    handover: '掌柜收下校好的样书，往后肯让你帮着理稿和作样。',
    follow: '书坊又有一本样书等着校，伙计拿着头几页来请你先过目。', recall: '另一处书铺的散页找不全，你可以照那次校样的办法先把能确认的页排齐。',
    reuse: '核过页次，圈出确实缺掉的几处', result: '书铺只补刻了确实缺的几页。伙计付了工钱，也把整理好的旧样留你抄读。', cost: { means: -1 },
  },
  interpreting: {
    title: '两边说的交货日对不上',
    choice: '请各自说一遍集日和货数，再译清意思', check: '你听出一方说的是盘点日，另一个指的是交货日，便各问清一遍。',
    handover: '两边这才把哪天交货说定。带你来的商人结了工钱，又托你以后也在场。',
    follow: '当初请过你的商人又要和外地客谈价，问你还肯不肯替两边传话。', recall: '异地的客人急着交割一批货，听不明白对方指的是哪样。',
    reuse: '让双方拿货样指给你看，再把差别译清楚', result: '双方更正了各自写下的货名，赶在装车前换成了谈好的货。',
  },
  study: {
    title: '先生请你把旧书的一页讲清楚',
    choice: '再温一遍难懂的句子，带着疑处去请教', check: '你试着把原先只会背的句子说清，也把还有疑问的地方另记下来。',
    handover: '先生问过你几处疑难，愿意让你留下来继续读书。',
    follow: '先生托人送来一页需要辨清的旧稿，问你愿不愿再来一道读。', recall: '邻人读不明白一段契文，你可以沿用试读时的办法逐句说清。',
    reuse: '把关键几句用日常的话讲给他听', result: '邻人听明白从哪日起收租，及时同房主问清了日子，少跑了一趟冤枉路。', cost: { means: -1 },
  },
  care: {
    title: '来接手照料的人认不全用物',
    choice: '把饭食、干净布和交接时辰逐项说明', check: '你整理好用物，也请来接手的人依次认清。',
    handover: '照料接上了手，主人愿意留下工钱，以后有同样的事还可以请你搭手。',
    follow: '先前请过你的人这几日还缺帮手，想约你再过去一回。', recall: '一户人家临时更换照料的人，你可以用试工时那套办法帮他们交接。',
    reuse: '拿现成的用物走一遍交接的顺序', result: '来帮忙的人记住了饭食和热水的时辰，家人请医回来时已经有人接着照料。', cost: { health: -2 },
  },
  performance: {
    title: '开场前有一段过场接不上',
    choice: '请同伴一起把开场和转折顺一遍', check: '你找到了前后最容易错拍的地方，也跟同伴约好了各自的时辰。',
    handover: '过场按时接住。带班的人愿意让你留下，往后跟着一道做活。',
    follow: '先前的班子又要开场，班主请你去帮着接一段过场。', recall: '另一班临时少了人手，你可以照试场时的办法帮忙顺好前后次序。',
    reuse: '拿现有的人手把前后两段接起来', result: '开场没误时辰，班主分了你一份工钱，临走还请你把这一遍教给后生。', cost: { health: -2 },
  },
  food: {
    title: '摊上的第一锅还差几份',
    choice: '按来客和现有食材重算，再做好下一锅', check: '你先留出正等着的几份，把够用的料分开备齐。',
    handover: '摊主看着客人吃完，愿意再让你管一班备料或出锅的活。',
    follow: '先前的摊主碰上集日人多，想请你回来帮备一轮吃食。', recall: '另一家小摊临时来了许多人，你可以按第一次出锅的经验重新分料。',
    reuse: '先数等着的客人，再把有的料分成几锅', result: '眼前几桌都吃上了，摊主也没多买用不完的料，收摊前把工钱结给你。',
  },
  labor: {
    title: '集口的散货赶着交付',
    choice: '先分清各家的货，再同伙计分批送走', check: '你把不能混放的几包挑出，与伙计一道赶在收摊前送完。',
    handover: '集口的管事验过件数，结了工钱，往后缺人也愿意再叫你。',
    follow: '先前同去做活的伙计捎话，管事又有一批散货缺人送。', recall: '市集一批散货没人敢接，你可以用以前记货和交接的办法带几个人做完。',
    reuse: '把交货次序说给伙计，分开几趟送完', result: '货件按各家约定的时辰送到了。几名伙计当场分清工钱，下一回有活还愿意一道做。', cost: { health: -3 },
  },
}

const roleProfiles = {
  农人: 'harvest', 匠人: 'craft', 船工: 'ferry', 樵夫: 'journey', 行商: 'market', 店主: 'market',
  账房: 'ledger', 军需书手: 'ledger', 代书: 'records', 书坊伙计: 'print', 塾师: 'study',
  乐工: 'performance', 艺人: 'performance', 通译: 'interpreting', 雇工: 'labor',
}
const skillProfiles = {
  wood: 'wood', food: 'food', binding: 'print', carving: 'print', copy: 'print', cargo: 'ferry',
  garden: 'picking', orchard: 'picking', mulberry: 'picking', tea: 'picking', fish: 'fishing', translate: 'interpreting', oddJobs: 'labor',
}

export function presentForLocalWork(status, place) {
  return status.place === place && !status.episodes?.some(episode => episode.kind === 'relocation' || episode.travel)
}

function prepareOption(option) {
  const { trialSkill, ...selection } = option
  const lesson = apprenticeships[trialSkill]
  const profile = option.role === '书坊伙计' ? 'print' : skillProfiles[trialSkill] ?? lesson?.use ?? roleProfiles[option.role] ?? 'labor'
  const opening = lesson ? `你想起先前学的${lesson.label}，答应先试几日。` : '你答应先试几日，腾出手头办别的事的工夫。'
  return { ...selection, episode: { kind: 'originWorkTrial', text: `${opening}商量好这件活办完再一并结算。`, data: { workProfile: profile } } }
}

export function withOriginWorkTrials(event) {
  const immediate = ['work', 'school', 'join', 'clear-old-account']
  const options = event.options.map(option => {
    if (immediate.includes(option.id) || option.role === '读书人' || (event.episodeKind === 'ferryLedgerTrial' && option.id === 'ferryLedger')) return option
    return prepareOption(option)
  })
  options.push(prepareOption(choice('market-trial', '去集口试做几日，争取熟客再来找你', '',
    { means: 9, ties: 4 }, { role: '雇工' })))
  return { ...event, options }
}

const quit = choice('quit', '交回这份活，先去做短工', '你交代清做到哪一步，随后去接了一份按日算钱的活。',
  { means: 4 }, { role: '雇工', episodeNext: null })

export const originWorkTrial = {
  title: '头一份试工',
  first: 'check',
  local: {
    available: presentForLocalWork,
    interrupted: {
      title: '这份试工得先交还', dilemma: '已经动身离开原处，这几日回不去同对方当面把活交清。',
      options: [choice('leave-town', '托人说明经过，在落脚处另找活计',
        '你把做过的事交代给对方，到落脚处再问有没有短工。', {}, { role: '雇工', episodeNext: null })],
    },
  },
  nodes: { check: { day: 2 }, settle: { day: 4 } },
  variant(episode) {
    const job = workProfiles[episode.workProfile]
    if (episode.node === 'check') return {
      title: job.title, dilemma: '这处得先解决，接着试要多搭进去一日工夫。你也可以现在交还这份活。',
      options: [choice('try', job.choice, job.check, job.cost ?? { means: -2 }, { episodeNext: 'settle' }), quit],
    }
    return {
      title: '把试做的活交给对方', dilemma: '先前那处难题已经理清。今天就可以把这份活交了，听听对方怎么说。',
      options: [{ ...finish('finish', '交活，定下眼前的营生', job.handover), completes: [finishedWork], completedWork: episode.workProfile }],
    }
  },
}

export function originWorkReturnAt(date, status) {
  const prior = status.completed.get(finishedWork)
  const profile = workProfiles[prior?.work]
  if (!profile || status.completed.has(returningWork) || !presentForLocalWork(status, prior.place)) return null
  const elapsed = date.day - prior.day
  if (elapsed < 7 || elapsed > 21) return null
  return scene(returningWork, '试工时的熟人又来请你搭手', profile.follow, [
    choice('accept', '接下来，照前一回的法子做', '你应下这份活，办清之后按先前商量的方式结算。', { means: 6, ties: 3 }),
    choice('decline', '推掉这回，先去办自己的事', '对方另找了帮手，你也赶得上手头的安排。'),
  ], { scheduleDay: date.absoluteDay })
}

export function originWorkRecallAt(status, when) {
  const profile = workProfiles[status.completed.get(finishedWork)?.work]
  if (!profile) return null
  return scene('origin-recall', '又遇到一件试工时办过的事', profile.recall, [
    choice('use-work-experience', profile.reuse, profile.result, { means: 7, ties: 4 }),
    choice('elsewhere', '把知道的情况交代清，照常去忙', '你把知道的说清，对方也好接着找人去问。', { means: 2 }),
  ], when)
}
