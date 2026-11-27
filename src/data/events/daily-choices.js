import { choice, scene } from './choices.js'
import { everydayChoices } from './everyday-choices.js'

const settled = { military: false, wartime: 'no-local', withoutEnvironment: ['famine', 'flood', 'earthquake'] }
const wellNeighbor = { event: 'daily-well-neighbor-met', wait: 1, allowReturn: true }

export const mildIllnessScene = scene('daily-take-a-break', '身子不爽利，歇还是撑',
  '近一月你一直没缓过劲来，今早又头昏、吃不下。眼下还有半日的活，歇下能缓一缓，做完家里才留得住这笔进项。', [
    choice('rest', '今天把活放一放，回去歇息', '这半日的工钱没拿到。你回去歇了一阵，傍晚能吃下饭，手脚也没早上那么沉了。', { health: 6 }, {
      detail: '休息不花家计，放弃这半日的工钱。',
      completes: ['mild-illness-handled'],
    }),
    choice('work', '把约好的活交了再歇', '你把活交上，领到了工钱。回去的路上你歇了两回，到家比早晨更乏。', { means: 2, health: -2 }, {
      completes: ['mild-illness-handled'],
    }),
  ])


const officialDailyChoices = [
  scene('official-daily-case', '案上两份口供对不上', '堂下两户各说各话，书吏把两纸口供摊在你面前。按律可以驳回重问，也可以先叫两户到廊下对质。', [
    choice('rehear', '驳回重问，把日子定在三天后', '两户先回去。书吏把新的问话次序记下，堂上暂时静了。', { learning: 2, ties: 1 }),
    choice('confront', '叫两户到廊下当面对质', '两人说到一半都改了口。你记下几处前后不合的地方。', { intellect: 2, ties: 2 }),
  ], { ages: [22, 75], when: { minAuthority: 2 }, cooldown: 300, official: true }),
  scene('official-daily-gentry', '乡绅递来一张帖子', '本地一位乡绅递帖，说想请你在公务之外过府一叙。去，是给地方面子；不去，也许少一桩人情。', [
    choice('go', '过府一叙，先听他说什么', '你坐了半个时辰，听出他真正想提的是河工摊派。', { ties: 4, means: -2 }),
    choice('decline', '回帖说公务在身，改日再约', '帖子退了回去。乡绅没有再来，衙门里却有人议论你不近人情。', { ties: -2, learning: 2 }),
  ], { ages: [22, 75], when: { minAuthority: 2 }, cooldown: 420, official: true }),
  scene('official-daily-superior', '上官的催文到了', '府里来文，限你在几日内报清本县钱粮。文书上措辞客气，末尾却点了你的名字。', [
    choice('report', '先照实数报，附上难处', '你把本县实收和欠项一并报上。府里没有立刻回，至少数字对得上。', { learning: 3, health: -2 }),
    choice('borrow', '先挪一笔补上短数，再慢慢补回', '数字先平了，你却在账上留下一笔要自己填的缺口。', { means: -4, ties: 2 }),
  ], { ages: [22, 75], when: { minAuthority: 2 }, cooldown: 360, official: true }),
]

export const dailyChoices = [
  scene('daily-shop-end', '收铺前来了最后一位客人', '柜台已经收拾妥当。门外来人问能否再拣一件小物，你今晚本来还要早些回家。', [
    choice('stay', '再留一会儿做完买卖', '你等他挑好才合上铺门，到家时饭已经凉了。', { means: 3, health: -1 }),
    choice('tomorrow', '约他明早再来', '客人问清明日开门的时辰。你赶上了家里吃饭。', { health: 2 }),
  ], { ages: [16, 80], when: { roles: ['店主'] }, cooldown: 400 }),
  scene('daily-field-help', '有人请你搭手挪粮', '邻人忙着在收席前把粮袋挪回去。你若帮一把，自己手头的事就得晚些做。', [
    choice('help', '腾出工夫去帮忙', '你们赶在收席前搬完了。那家人道了谢，回头还捎了些家里做的吃食。', { health: -2, ties: 3, force: 1 }, {
      success: { key: 'daily-field-help', failure: { outcome: '搬到一半你已经没了力气，只好等另一户来接手。自己的活也耽搁了。', effects: { health: -5, ties: 1 } } },
    }),
    choice('decline', '先把自家的活做完', '邻人另外喊到了人，你赶在天黑前收拾妥当。', { means: 1 }),
  ], { ages: [11, 69], when: { groups: ['rural'], minStats: { force: 38 } }, cooldown: 470 }),
  scene('daily-brush-practice', '台边剩了半张干净纸', '这点纸家里用不上，正好能写上几行。眼下另有件小差，做完今晚就能多歇一阵。', [
    choice('write', '留下来临几行字', '写完后你把纸折好，和从前练过的几页放在一起。', { intellect: 2 }, { skills: { calligraphy: 2 } }),
    choice('errand', '先把当天的差事做完', '手头的事理顺了，剩纸也收在了干净的地方。', { health: 2 }),
  ], { ages: [11, 75], when: { minInterests: { calligraphy: 30 } }, cooldown: 330 }),
  scene('daily-copy-receipt', '旧账有一笔对不上', '熟人把两张字据拿来。他已问过别人，仍弄不清其中一笔写了些什么。', [
    choice('check', '帮他把两张字据对齐', '你找到了抄重的一行。他把改过的账清清楚楚记了下来。', { ties: 3, intellect: 2 }),
    choice('refer', '指给他一个平日核账的人', '他收好纸去了，向你问清那人的住处。', { ties: 1 }),
    choice('old-ledger', '用小时候的记账法分开核实欠款和实收', '你请两边找出已经付过的凭据，把重记的欠款划去。熟人拿回改过的字据，这笔钱不用再付。', { ties: 5, intellect: 3 },
      { when: { apprenticeship: 'ledger' } }),
  ], { ages: [15, 75], when: { anyOf: [{ minStats: { intellect: 50 } }, { apprenticeship: 'ledger' }] }, cooldown: 420 }),
  scene('daily-take-a-break', '半日的活还没做完', '手边这份活还得花半日，你今日格外乏。一旁的熟人问要不要代你收尾。', [
    choice('rest', '托人收尾，自己先歇一会儿', '你少拿了一点工钱，夜里却比前几日睡得安稳。', { means: -2, health: 4 }),
    choice('work', '把这一份做完再歇', '活交上了，你直到回家才缓过劲来。', { means: 2, health: -2 }),
  ], { ages: [16, 85], when: { maxStats: { health: 34 } }, cooldown: 230 }),
  scene('daily-water-load', '岸边有人招呼帮手', '水上来了一条客船，有些行李要卸。船家认识你家，问你此时能不能腾出一只手。', [
    choice('unload', '去岸边帮人卸几件行李', '忙过一阵，船家留下一点工钱。', { means: 3, health: -2, force: 1 }),
    choice('family', '回家捎话，看谁腾得出手', '家里替船家问到了人，双方约好下回再见。', { ties: 2 }),
  ], { ages: [12, 68], when: { tags: ['water'] }, cooldown: 410 }),
  scene('daily-market-strength', '集上有人摆石比力', '粮摊东家在空地划了道线，摆下三块由轻到重的石锁。搬完三块的，可以领一袋米。摊边另有几筐轻货等着归置。', [
    choice('compete', '下场搬三块石锁', '你把最沉的石锁也稳稳放在线内。粮摊东家照约称了一袋米给你，站在一旁的货主还特地问了你住哪儿。', { means: 7, health: -3, force: 2 }, {
      detail: '武力和康健影响能否搬完。',
      completes: ['daily-market-strength-won'],
      when: { minStats: { health: 25 } },
      success: { key: 'daily-market-strength', failure: {
        outcome: '前两块搬过去了，最后一块你试着提了提，还是放回原地。你歇了一阵，后来替摊主挪了两筐轻货，挣到一点工钱。',
        effects: { means: 1, health: -4 }, completes: [],
      } },
    }),
    choice('light-work', '领下摊边的轻货短工', '你把筐子一一搬进棚下，领了说好的工钱。空地那边还围着人，你已腾得出手回家办事。', { means: 3, health: -1 }),
    choice('watch', '站在边上瞧一会儿', '最小的一块石锁被锈得发红。有人上场前大声说准能搬完，下来时自己先笑了。'),
  ], { ages: [12, 70], when: settled, cooldown: 525 }),
  scene('daily-well-neighbor', '井边落了一只水桶', '邻居刘婶借井边的木凳放桶，起身时忘了带走。她还没走远，你手上也正有一件事要办。', [
    choice('return', '捎上水桶，顺路叫住刘婶', '她接过桶，问清你住在哪里。以后在井边碰上，她会先和你说一声哪会儿人少。', { ties: 2 }, { completes: ['daily-well-neighbor-met'] }),
    choice('leave', '把桶留在井边，先去办自己的事', '你把桶挪到凳下，留出汲水的地方。刘婶回头自己取走了。'),
  ], { ages: [8, 90], when: settled, cooldown: 290, unless: { localAfter: wellNeighbor } }),
  scene('daily-well-dispute', '两户争用一口井', '孙家说先来，应当先汲水。周家要在开工前装满缸，已经等了许久。你也提着空桶，两家各说了一个时辰。', [
    choice('ask-neighbor', '请认识的刘婶来听两家的话', '刘婶记得你替她捎回过水桶，肯陪你问清两家何时用水。孙家先提一桶，周家随后装缸，往后的轮次也当面说好了。你在自家开灶前提到了水。', { ties: 3, health: 1 }, {
      detail: '人缘影响刘婶是否愿意出面。',
      when: { localAfter: wellNeighbor }, completes: ['daily-well-turn-agreed'],
      success: { key: 'daily-well-dispute', failure: {
        outcome: '刘婶说她认得你，可两家此时都在气头上，她也抽不开身。你只得分头去问，最后先到巷尾打了水，误了开灶的时辰。',
        effects: { health: -2 }, completes: [],
      } },
    }),
    choice('ask-both', '分头问清时辰，再请两家排好轮次', '你来回走了两趟，弄清周家什么时候开工，也知道孙家打完一桶就要回去。两边终于谈拢，你晚些才轮到打水。', { health: -2, ties: 1 }, { completes: ['daily-well-turn-agreed'] }),
    choice('other-well', '绕去巷尾另一口井', '水是打到了，路上多耽搁了些工夫。回去经过井边时，两家还没商量出个准话。', { health: -1 }),
  ], { ages: [10, 90], when: settled, cooldown: 285 }),
  scene('daily-muddy-cart', '雨后车轮陷进了泥里', '一场阵雨刚过，赶车人在近处的铺门外犯了难。车轮陷得不深，车上却压着几筐货。你本来还要赶在收市前办完自己的事。', [
    choice('push', '和车主一起把车推出来', '你和车主一使劲，车轮便出了泥。他省下一趟卸货的工夫，谢过你。你也赶在收市前办完了自己的事。', { health: -2, ties: 2, force: 1 }, {
      detail: '武力和康健影响能否连货一起推动。',
      when: { minStats: { health: 25 } },
      success: { key: 'daily-muddy-cart', failure: {
        outcome: '车只动了一点，你们便失了力。你改帮车主卸下几筐，车总算推出去了。等重新装好，市集已经散了。', effects: { health: -5, ties: 1 },
      } },
    }),
    choice('unload', '先卸两筐，再合力推车', '你先把两筐货放在干处。车轻了，两人很快把车推出泥坑，只是重新装车多费了些工夫。', { health: -2, ties: 1 }),
    choice('call', '请门边歇脚的两个人来搭手', '两人听说车堵了铺门，过来帮着推了一把。你道了声谢，还来得及赶去办自己的事。', { ties: 1 }),
  ], { ages: [11, 78], months: [4, 5, 6, 7, 8, 9, 10], when: { ...settled, withoutEnvironment: [...settled.withoutEnvironment, 'drought'] }, cooldown: 195 }),
  scene('daily-market-hauling', '比力时见过你的货主来问短工', '那天看你搬石锁的货主在集边认出了你。他手上有一趟短活，工钱当面说好，你今天也可以照做自己的事。', [
    choice('accept', '接这一趟短工', '你把说定的那一趟货搬到棚下，货主当面结了钱。晚上回家，你把这笔进项另记了一行。', { means: 5, health: -2 }),
    choice('decline', '谢过货主，照办自己的事', '货主自己另找了人，你也没有耽搁原先约好的事。'),
  ], { when: { ...settled, localAfter: { event: 'daily-market-strength-won', wait: 7, within: 12 } }, cooldown: 525 }),
  scene('daily-fraud', '有人兜售一批便宜货', '集边有人压低声音卖一批“从官仓流出来”的粮布，价钱只有市面一半。他说今日就要走，过了这村没有这店。', [
    choice('buy', '贪便宜，先买下一份', '你付了钱，回家打开才发现分量不足，底下还掺了沙土。你把这回吃亏记在心里。', { means: -6, intellect: 2 }),
    choice('check', '先验货，再问清来路', '你把袋口解开，又问了旁边两个摊主。那人见你问得细，改口说只剩这些。', { intellect: 2 }, {
      success: { key: 'fraud-check', failure: {
        outcome: '你验了上面一层，没看出底下掺的东西，回家才发现吃了亏。', effects: { means: -3, intellect: 2 },
      } },
    }),
    choice('refuse', '不贪这个便宜，走开', '你走开时，那人又去拦下一个过路的人。'),
    choice('expose', '当众把货里的问题指出来', '你抓出一把掺沙的粮，让周围的人看。那人收了摊，匆匆走了。', { ties: 4, intellect: 1 },
      { when: { minStats: { intellect: 55 } } }),
  ], { ages: [16, 75], when: { military: false }, cooldown: 720 }),
  scene('daily-broken-tool', '水车卡住了，木犁也裂了口', '春耕前水车转不动，木犁的犁头也裂了一道缝。家里等着用，修不好就得误一季。', [
    choice('fix', '自己拆开看看，试着修', '你拆下卡住的轴，发现是一截断木卡在齿轮里。装回去后，水车又能转了。', { force: 2, intellect: 1 }, {
      success: { key: 'repair-self', failure: {
        outcome: '你拆到一半装不回去，只好用绳子先绑住。犁头还是裂着，误了几天工。', effects: { health: -2, means: -2 },
      } },
    }),
    choice('hire', '请匠人来修', '匠人换了犁头，又把水车的轴重新校过。你付了工钱，赶在下一场雨前修好。', { means: -5 }),
    choice('jury', '先拿绳子绑一绑，将就用', '你勉强把犁头绑住，耕到一半又松了。这一季多费了不少力气。', { health: -1, means: -2 }),
    choice('overhaul', '把整件拆开重装一遍', '你把水车和木犁都拆开，换了磨损的轴和楔子。装好后比原先还顺。', { force: 3, intellect: 2 },
      { when: { minStats: { force: 55 } } }),
  ], { ages: [14, 70], when: { groups: ['rural', 'craft'] }, cooldown: 480 }),

  scene('daily-trust-introduction', '邻人愿意替你引荐一门差事', '常来往的邻人听说你在找活，愿意替你向熟识的铺子说一句话。成不成还要看铺子缺不缺人。', [
    choice('accept', '请他替你说一声，自己去试工', '铺子让你次日去试半天。邻人把话带到，也把你这几日的难处说清了。', { means: 4, ties: 3, health: -2 }),
    choice('decline', '谢过他的好意，先做手头的活', '邻人没有勉强，只说下回有合适的再提。', { ties: 1 }),
  ], { ages: [16, 70], when: { minStats: { ties: 55 } }, cooldown: 420 }),
  scene('daily-strength-help', '渡口有人求人搭手', '渡口的船家要把几件重货挪到岸上，同行的人手不够。你正好路过，家里也还有一点自己的事。', [
    choice('help', '搭手搬完，领一份工钱', '你和船家把货挪完，船家照说好的数给了工钱。', { means: 5, health: -3, force: 1 }),
    choice('pass', '先办自己的事，回头再看', '船家另喊了人。你路过时，货已经挪完。', { ties: -1 }),
  ], { ages: [16, 65], when: { minStats: { force: 45 } }, cooldown: 360 }),
  scene('daily-trust-mediation', '两户人家为一句闲话起了争执', '两户人家都说对方先说了难听的话，旁边的邻人各有各的说法。有人问你能不能出面把话问清。', [
    choice('mediate', '把两边分开，各问一遍经过', '你把两边的说法对上，找出最先传话的人。两家没有立刻和好，至少肯坐下来。', { ties: 4, learning: 2, health: -1 }),
    choice('avoid', '不掺和，让他们自己说去', '两边又争执了一阵。你没有站到任何一边。', { ties: -1 }),
  ], { ages: [18, 70], when: { minStats: { ties: 50 } }, cooldown: 480 }),
  ...officialDailyChoices,
  ...everydayChoices,
]
