import { effect } from '../effect.js'
import { birthSkip } from './shared.js'

const childAtHome = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
const noChildAtHome = { not: childAtHome }

const shizuzhiSource = {
  title: '《旧唐书》卷六十五·高士廉传',
  quote: '贞观十二年，高士廉等修《氏族志》成，凡二百九十三姓，千六百五十一家，以皇族为首，外戚次之，降崔民干为第三等。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷065',
}
const liufangSource = {
  title: '《新唐书》卷一百九十九·柳冲传',
  quote: '山东之人质，故尚婚娅；江左之人文，故尚人物；关中之人雄，故尚冠冕。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷199',
}
const banMarriageSource = {
  title: '《资治通鉴》卷二百·显庆四年',
  quote: '禁七姓十家不得自为昏，仍禁受陪门财。然其族望为时所重，潜相聘娶，天子不能禁。',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷200',
}
const zhengtanSource = {
  title: '《资治通鉴》卷二百四十五·开成三年',
  quote: '上尝叹曰：民间修昏姻，不计官品而上阀阅，我家二百年天子，顾不及崔、卢耶！',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷245',
}
const cuishunSource = {
  title: '《旧唐书》卷一百五十九·崔群传',
  quote: '崔群字敦诗，清河武城人，少举进士，以文章礼法知名当世，终至宰相。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷159',
}

export const aristocratStory = [
  {
    id: 'story-aristocrat-birth', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMax: 2 }, basis: 'fiction',
    source: liufangSource,
    historyNote: '史实：唐代山东旧士族重谱牒、婚娅与礼法家学，见《新唐书》柳冲传引柳芳《氏族论》。虚构：生于两代无现役高官的清门支系、厅堂悬郡望匾额而庭院青苔已深的开篇情景为游戏虚构。',
    title: '青苔旧宅里的郡望匾',
    text: '你生在博陵旧士族的一个分支人家。正堂梁上高悬着前朝传下来的郡望匾额，樟木箱里叠着数百年未断的房支宗谱与经史礼书，门庭看着仍是一派清雅。只是庭院石阶青苔已深，家中两代无人做过高官，父亲只是白衣族老，全靠城外一处残存薄庄收租勉强撑着祭祀与体面。满月酒席简素得很，大房族叔却郑重把你的乳名写进了宗谱。',
    options: [
      {
        id: 'enter-genealogy', title: '记入宗谱房支，记住旧宅里的礼书墨香', days: birthSkip, next: 'story-aristocrat-child',
        outcome: '族叔落笔把你的名字添进泛黄的宗谱。你还不懂什么是五姓清望，只记住了厅堂里淡淡的旧纸墨香。',
        effects: [
          effect('flag', { key: 'aristocrat-story-born' }),
          effect('person', { id: 'father', value: { trust: 64 } }),
          effect('person', { id: 'mother', value: { trust: 64 } }),
          effect('person', { id: 'clan-elder', value: { trust: 52 } }),
        ],
      },
    ],
  },
  {
    id: 'story-aristocrat-child', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMin: 6, ageMax: 11 }, basis: 'inference',
    source: liufangSource,
    historyNote: '史实：山东旧士族重礼法、家学与谱系，见《新唐书》柳冲传；唐代进士科以诗赋取士渐盛，见《通典》选举。推断：幼年专攻《仪礼》《左传》、偷习进士诗赋或替父核对残庄租账的分岔为游戏推演。虚构：族叔训诫对白。',
    title: '五服礼法与旧庄租簿',
    text: '刚满开蒙之年，母亲便每日在灯下教你五服礼仪与进退跪拜，父亲令你背诵《仪礼》和《左传》。大房族叔来家吃茶，捧着宗谱反复告诫你，宁可做五姓寒素，绝不与暴发新贵为伍。可你夜里常听见父亲对着城外薄庄的租簿长叹，又听坊里书生说如今朝廷最重进士诗赋。书案上的旧礼书、诗赋抄本与残庄租账，你得先挑一样下功夫。',
    options: [
      {
        id: 'rites', title: '专攻《仪礼》与《左传》，守住百年家学', days: 30, next: 'story-aristocrat-teen',
        outcome: '你一字一句把家藏礼书注疏背得滚瓜烂熟，言谈举止全合古礼。族中长辈连连颔首，都夸你最有清门气度。',
        effects: [
          effect('stat', { key: 'learning', delta: 8 }),
          effect('reputation', { delta: 4 }),
          effect('study', { value: { stage: 'school', track: 'classic' } }),
          effect('flag', { key: 'aristocrat-child-rites' }),
        ],
      },
      {
        id: 'poetry', title: '私下习作时兴进士诗赋，为日后赴举铺路', days: 30, next: 'story-aristocrat-teen',
        outcome: '你白日照常读经，夜里却对照长安新传的诗卷苦练声律对仗。父亲发现了并未责骂，只轻轻叹了口气。',
        effects: [
          effect('stat', { key: 'learning', delta: 6 }),
          effect('stat', { key: 'intellect', delta: 6 }),
          effect('study', { value: { stage: 'classics', track: 'classic' } }),
          effect('flag', { key: 'aristocrat-child-poetry' }),
        ],
      },
      {
        id: 'ledger', title: '替父核对城外残庄租账，先稳住自家生计', days: 30, next: 'story-aristocrat-teen',
        outcome: '你拿着竹算筹替父亲厘清了薄庄陈年欠租，堵住管庄仆人的克扣。族叔皱眉说你有失清雅，家里的米缸却实打实稳住了。',
        effects: [
          effect('stat', { key: 'intellect', delta: 6 }),
          effect('resource', { key: 'money', delta: 3 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'aristocrat-child-ledger' }),
        ],
      },
    ],
  },
  {
    id: 'story-aristocrat-teen', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMin: 16, ageMax: 20 }, basis: 'historical',
    source: shizuzhiSource,
    historyNote: '史实：贞观十二年（638）修《氏族志》贬抑旧姓，显庆四年（659）修《姓氏录》以皇朝官品定等第，无现役高官之旧士族子弟无门荫可依，须怀牒自进应贡举，见《旧唐书》高士廉传与《资治通鉴》卷二百。推断：青年在怀牒赴举、清门游幕与典卖旧藏间择路为游戏推演。虚构：差科催逼细节。',
    title: '无荫可依的加冠礼',
    text: state => {
      const year = state.clock?.year ?? 755
      if (year >= 659) {
        return '你刚行过加冠礼，县里里正便拿着户籍簿登门催派差科，只因你家已两代无现役品官，按律不能优免。宗祠里群情激愤，痛斥朝廷《姓氏录》只认现官品秩、轻贱千年郡望。父亲却把你叫进书房，坦白家中既无门荫可依，薄庄又入不敷出，若想重振门第，唯有自己定夺：放下高门矜持怀牒自进考进士、持名刺往大族幕府求辟，或先典卖旧藏字画撑住宗祠。'
      }
      if (year >= 638) {
        return '你刚行过加冠礼，县里里正便拿着户籍簿登门催派差科，只因你家已两代无现役品官，按律不能优免。宗祠里群情激愤，痛斥朝廷重修《氏族志》刻意贬抑山东旧姓。父亲却把你叫进书房，坦白家中既无门荫可依，薄庄又入不敷出，若想重振门第，唯有自己定夺：放下高门矜持怀牒自进考进士、持名刺往大族幕府求辟，或先典卖旧藏字画撑住宗祠。'
      }
      return '你刚行过加冠礼，县里里正便拿着户籍簿登门催派差科，只因你家已两代无现役品官，按律不能优免。宗祠里长辈议论纷纷，叹息新朝关陇贵戚当道，旧族门庭日渐冷落。父亲却把你叫进书房，坦白家中既无门荫可依，薄庄又入不敷出，若想重振门第，唯有自己定夺：放下高门矜持怀牒自进考进士、持名刺往大族幕府求辟，或先典卖旧藏字画撑住宗祠。'
    },
    options: [
      {
        id: 'exam', title: '放下身段怀牒自进，以家学备考进士科', days: 45, next: 'story-aristocrat-marriage',
        outcome: '你亲手写好乡贡名状递进县署，不再以与寒门同场试诗赋为耻。父亲久久凝视着你的背影，把祖传砚台交到了你手里。',
        effects: [
          effect('stat', { key: 'learning', delta: 4 }),
          effect('study', { value: { stage: 'prefectural', track: 'classic' } }),
          effect('flag', { key: 'aristocrat-choice-exam' }),
          effect('schedule', { eventId: 'common-exam-notice', inDays: 45, reason: '怀牒赴州县贡举', unique: true }),
        ],
      },
      {
        id: 'patron', title: '耻于自投状牒，持名刺往清门幕府求辟', days: 45, next: 'story-aristocrat-marriage',
        outcome: '你备好名刺与诗文卷轴，拜访了几位与本族有旧的清流大员。虽未入流内正途，总算得了一席幕府书记之位，维持了清门体面。',
        effects: [
          effect('stat', { key: 'ties', delta: 8 }),
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'aristocrat-choice-patron' }),
        ],
      },
      {
        id: 'sell-art', title: '暂缓仕进，典卖几轴前朝字画先撑住家计', days: 30, next: 'story-aristocrat-marriage',
        outcome: '你趁夜包起两轴先人旧藏碑帖送进西市书画铺，换回一笔现钱填补了祭祀与税欠。族叔得知后痛心疾首，家里的燃眉之急却解了。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('reputation', { delta: -4 }),
          effect('flag', { key: 'aristocrat-choice-sell' }),
        ],
      },
    ],
  },
  {
    id: 'story-aristocrat-marriage', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMin: 22, ageMax: 32 }, basis: 'historical',
    source: banMarriageSource,
    historyNote: '史实：显庆四年（659）朝廷诏禁七姓十家自为婚姻并禁受陪门财，然时人仍重禁婚家，潜相聘娶，见《资治通鉴》卷二百；郑覃宁嫁九品同门而不攀权贵见卷二四五。推断：婚事面前在同门清贫婚、收陪门财与折中良人户间抉择为游戏推演。虚构：具体媒人与债额。',
    title: state => (state.clock?.year ?? 755) >= 659 ? '禁婚诏与陪门财' : '门第清望与陪门财',
    text: state => {
      const year = state.clock?.year ?? 755
      if (year >= 659) {
        return '媒人接连踏破旧宅门槛，婚事一下子成了全族头等大事。一头是新近发迹的寒门富室，愿奉上厚重陪门财与整套庄契求亲，足够一次清偿你家十年旧债、修缮漏雨的宗祠；另一头是同属七姓十家的清贫九品官门第，虽清雅相配，既无妆奁助家，又犯显庆四年禁婚诏，只能悄悄潜相聘娶。此外还有一户本分读书良人之家托媒问亲，你得拿定主意。'
      }
      return '媒人接连踏破旧宅门槛，婚事一下子成了全族头等大事。一头是新近发迹的寒门富室，愿奉上厚重陪门财与整套庄契求亲，足够一次清偿你家十年旧债、修缮漏雨的宗祠；另一头是同属五姓望族的清贫九品官门第，门风清雅相配，却家徒四壁、半文妆奁也拿不出。此外还有一户本分读书良人之家托媒问亲，守望还是救家，全在一念之间。'
    },
    options: [
      {
        id: 'pure-match',
        title: state => (state.clock?.year ?? 755) >= 659 ? '拒陪门财，顶风潜相聘娶清贫同门' : '拒陪门财，与清贫同门望族结亲',
        days: 30, next: 'story-aristocrat-court',
        outcome: '你把富室送来的厚重礼单原封退回，简素迎娶了同门清贫女眷。旧债依旧压在账上，长安清流士林却人人称赞你家骨气未坠。',
        effects: [
          effect('reputation', { delta: 16 }),
          effect('resource', { key: 'money', delta: -4 }),
          effect('person', { id: 'spouse', value: { name: '崔氏', role: 'lady', trust: 68, known: true } }),
          effect('household', { value: { partnerId: 'spouse', members: ['player', 'father', 'mother', 'spouse'] } }),
          effect('flag', { key: 'married' }),
          effect('flag', { key: 'aristocrat-marriage-pure' }),
        ],
      },
      {
        id: 'peimencai', title: '收下陪门财与新贵富室联姻，清偿十年旧债', days: 30, next: 'story-aristocrat-court',
        outcome: '迎亲那日车马绵延半条坊街，厚重陪门财一举清偿了旧债，宗祠屋顶也换了新瓦。大房族叔却当场闭门不见，背后骂你卖婚辱祖。',
        effects: [
          effect('resource', { key: 'money', delta: 20 }),
          effect('resource', { key: 'debt', delta: -12 }),
          effect('reputation', { delta: -16 }),
          effect('person', { id: 'clan-elder', value: { trust: 25 } }),
          effect('person', { id: 'spouse', value: { name: '配偶', role: 'lady', trust: 58, known: true } }),
          effect('household', { value: { partnerId: 'spouse', members: ['player', 'father', 'mother', 'spouse'] } }),
          effect('flag', { key: 'married' }),
          effect('flag', { key: 'aristocrat-marriage-wealth' }),
          effect('flag', { key: 'path:clan-财婚' }),
        ],
      },
      {
        id: 'moderate', title: '不犯禁诏也不贪财，循礼另聘读书良人户', days: 30, next: 'story-aristocrat-court',
        outcome: '你婉拒了暴发富室的重金，也避开了惹人注目的高门潜婚，循礼聘了一户清白读书良人家的女儿。日子平顺，两头都少些是非。',
        effects: [
          effect('reputation', { delta: 2 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('person', { id: 'spouse', value: { name: '配偶', role: 'lady', trust: 62, known: true } }),
          effect('household', { value: { partnerId: 'spouse', members: ['player', 'father', 'mother', 'spouse'] } }),
          effect('flag', { key: 'married' }),
          effect('flag', { key: 'aristocrat-marriage-moderate' }),
        ],
      },
    ],
  },
  {
    id: 'story-aristocrat-court', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMin: 33, ageMax: 45 }, basis: 'inference',
    source: cuishunSource,
    historyNote: '史实：唐代士族清流在朝野清议中地位极重，常与寒门权贵及近侍势力产生冲突，见《旧唐书》崔群传与《资治通鉴》中晚唐党争诸条。推断：中年遇权贵欲借郡望清名背书时的三条抉择为游戏推演。虚构：密使登门情节。',
    title: '权贵登门借清名',
    text: '人到中年，无论你已在官署供职还是在幕府与乡里主持清议，你身上那块五姓郡望的金字招牌都引来了朝局风波。一位当红权贵遣心腹夜访，言明只需你出面替他的政见与门荫子弟作保背书，便立刻荐你迁转清要，并替你房支补上几个馆学名额。清流旧友纷纷来信探你口风，不卖清名便要吃亏，顺势合作却要背负变节骂名。',
    options: [
      {
        id: 'refuse', title: '援礼法直言拒之，宁遭冷落不卖清名', days: 30, next: 'story-aristocrat-decline',
        outcome: '你当着来使的面合上礼书，一句“礼法不可徇私”把厚礼退回门外。往后几年升迁之路果然受阻，士林清议却将你的名字传遍两京。',
        effects: [
          effect('reputation', { delta: 14 }),
          effect('stat', { key: 'ties', delta: -10 }),
          effect('flag', { key: 'aristocrat-court-refused' }),
        ],
      },
      {
        id: 'cooperate', title: '务实合作借势中兴，换子弟前程与实惠', days: 30, next: 'story-aristocrat-decline',
        outcome: '你提笔替权贵写了那篇序文与保状。次年家里进项宽裕了许多，族中几个后生也得了补缺门路，只是昔日清流挚友从此不再登门。',
        effects: [
          effect('resource', { key: 'money', delta: 10 }),
          effect('stat', { key: 'ties', delta: 10 }),
          effect('reputation', { delta: -10 }),
          effect('flag', { key: 'aristocrat-court-cooperated' }),
        ],
      },
      {
        id: 'retreat', title: '称疾避锋，退居终南精舍编修族谱诗文', days: 45, next: 'story-aristocrat-decline',
        outcome: '你称病闭门谢客，搬去终南山下小院静心校勘古礼与诗文。是非漩涡绕开了你，身子骨也在山风里硬朗了几分。',
        effects: [
          effect('health', { delta: 6 }),
          effect('stat', { key: 'learning', delta: 6 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'aristocrat-court-retreated' }),
        ],
      },
    ],
  },
  {
    id: 'story-aristocrat-decline', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMin: 46, ageMax: 58 }, basis: 'inference',
    source: zhengtanSource,
    historyNote: '史实：中晚唐旧门阀庄园凋敝、支系分化，部分族人难以维持清门排场而面临典卖祖产与转业自救，见《资治通鉴》及唐代墓志史料。推断：宗祠祭田与祖传宗谱面临盗卖抵债时的三条抉择为游戏推演。虚构：远支族人争产情景。',
    title: '宗祠祭田存亡关',
    text: '连年税重加上两回荒岁，老宅的青瓦漏了雨，家底一天薄过一天。祸不单行，几位窘迫的远支族人竟悄悄联系了城中牙人，要把宗祠赖以维系香火的祭田和一份旧抄宗谱抵债变卖。族中老少吵成一团，眼看数百年门第就要在自己手里散架。散尽私蓄赎回祭田、打破清规准许族人分房治生，还是卖掉京城旧宅收缩回乡，必须立刻定夺。',
    options: [
      {
        id: 'redeem', title: '散尽私蓄赎回祭田宗谱，死守血脉根基', days: 30, next: 'story-aristocrat-old',
        outcome: '你把箱底的现钱和最后几件古玩全部凑出，从牙人手里赎回了祭田契书与旧谱。自家过回粗茶淡饭，宗祠香火总算没断。',
        effects: [
          effect('resource', { key: 'money', delta: -12 }),
          effect('reputation', { delta: 12 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'aristocrat-decline-redeemed' }),
        ],
      },
      {
        id: 'reform', title: '主持分房立灶，准许族人耕作经商自活', days: 30, next: 'story-aristocrat-old',
        outcome: '你当着列祖牌位宣布分房立灶，破例不再禁阻寒素族人耕作或开铺治生。顽固族老气得拍案离席，可一大家子终于有了活路。',
        effects: [
          effect('reputation', { delta: -8 }),
          effect('resource', { key: 'money', delta: 4 }),
          effect('stat', { key: 'ties', delta: 6 }),
          effect('flag', { key: 'aristocrat-reformed' }),
        ],
      },
      {
        id: 'retrench', title: '变卖京城旧宅收缩门户，迁回关中旧庄', days: 45, next: 'story-aristocrat-old',
        outcome: '你忍痛摘下京城旧宅的郡望匾额，卖宅得钱清了外账，携着宗谱和几箱礼书退回乡下旧庄。门庭小了，日子反倒踏实下来。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('object', { id: 'ancestral-hall', value: { condition: 'sold' } }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'aristocrat-decline-retrenched' }),
        ],
      },
    ],
  },
  {
    id: 'story-aristocrat-old', story: true, line: 'aristocrat', roles: ['aristocrat'],
    requires: { ageMin: 60, ageMax: 74 }, basis: 'fiction',
    source: cuishunSource,
    historyNote: '史实：唐代士族晚年常重修谱牒、整理家学遗文（如开元十年李氏墓志记孙女整编遗文五卷）。虚构：暮年晚风穿堂、按有子与无子分写重修宗谱传世、捐书州学或安坐旧宅看落花为游戏虚构。',
    title: '泛黄宗谱与暮色旧宅',
    text: '过了花甲，晚风穿过斑驳的厅堂，吹得膝头摊开的宗谱哗哗作响。从幼年背诵《仪礼》到中年历经婚嫁、清议与宗祠浮沉，数百年郡望的荣光与重负都在这一生里走过了一遍。案头整齐码着重校过的宗谱、祖传礼书与你半生写下的诗文稿本，眼看旧门阀的时代正在远去，你该决定把这些东西托付给谁。',
    options: [
      {
        id: 'legacy-child', title: '重修宗谱交予孩子，嘱其以科举家学立身', requires: childAtHome, days: 30, next: null,
        outcome: '你在宗谱末页工整添上训诫，亲手交给孩子，叮嘱他真正的清望不在前朝血统，而在读书明理与不折的骨气。',
        effects: [
          effect('flag', { key: 'aristocrat-legacy-clan' }),
          effect('flag', { key: 'aristocrat-legacy-child' }),
          effect('object', { id: 'genealogy', value: { condition: 'shared' } }),
          effect('reputation', { delta: 4 }),
        ],
      },
      {
        id: 'legacy-kin', title: '重修宗谱与家学遗文，托付给好学族侄', requires: noChildAtHome, days: 30, next: null,
        outcome: '屋里没有子女，你把重修好的宗谱和几箱礼书郑重交给踏实好学的族侄，嘱他莫恋空名，凭真学问替房支挣出前程。',
        effects: [
          effect('flag', { key: 'aristocrat-legacy-clan' }),
          effect('flag', { key: 'aristocrat-legacy-kin' }),
          effect('object', { id: 'genealogy', value: { condition: 'shared' } }),
          effect('reputation', { delta: 4 }),
        ],
      },
      {
        id: 'legacy-books', title: '整理家藏礼书与遗文，尽数捐入州学', days: 30, next: null,
        outcome: '你花了一个月把祖传礼书与先人遗文逐卷装裱，雇车送进州学书库。寒门学子也能翻阅五姓旧藏，千年家学从此散入人间。',
        effects: [
          effect('flag', { key: 'aristocrat-legacy-books' }),
          effect('object', { id: 'old-books', value: { condition: 'shared' } }),
          effect('reputation', { delta: 10 }),
          effect('stat', { key: 'learning', delta: 4 }),
        ],
      },
      {
        id: 'legacy-quiet', title: '合上宗谱安坐旧宅看落花，此生无愧先人', days: 30, next: null,
        outcome: '你轻轻合上泛黄的宗谱收进樟木箱，搬把竹椅坐在青苔阶前看庭院落花。旧时代已经过去，你守过礼也尽过力，心里再无牵挂。',
        effects: [
          effect('flag', { key: 'aristocrat-legacy-quiet' }),
          effect('object', { id: 'genealogy', value: { condition: 'remembered' } }),
          effect('health', { delta: 3 }),
          effect('reputation', { delta: 2 }),
        ],
      },
    ],
  },
]
