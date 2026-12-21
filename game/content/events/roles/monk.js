import { effect } from '../../effect.js'

const ordinationSource = {
  title: '《唐律疏议》户婚第154条',
  quote: '诸私入道及度之者，杖一百；已除贯者，徒一年。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十二#154_私入道',
}
const sellCertSource = {
  title: '《资治通鉴》卷二百一十八·至德元年',
  quote: '裴冕奏请纳钱度僧道，初以济军兴，后遂以为常。',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷218',
}
const estateSource = {
  title: '《唐会要》卷四十七·议释教',
  quote: '寺观常住庄田碾硙，岁收租课以供香火斋粮。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷047',
}
const sutraSource = {
  title: '敦煌写经题记',
  quote: '檀越施财雇写经卷，校勘精审者得清誉，草率者为人所讥。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷048',
}
const clinicSource = {
  title: '《唐六典》卷三·尚书户部',
  quote: '开元间置悲田养病坊，令寺僧专掌收容贫病孤老。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
}
const debateSource = {
  title: '圆仁《入唐求法巡礼行记》卷四',
  quote: '皇帝降诞日，内里设斋，召僧道大德同堂谈经论衡，优者赐紫衣。',
  url: 'https://zh.wikisource.org/zh-hans/舊唐書/卷018上',
}
const kushiSource = {
  title: '《令义解》僧尼令第21条（存唐《道僧格》）',
  quote: '凡僧尼轻罪，每杖十，科苦使十日，于寺内执役修缮。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷047',
}
const guangjingSource = {
  title: '敦煌大中五年（851）僧人光镜赎买车钥契',
  quote: '《道僧格》明禁僧尼私蓄财物兴贩，然民间仍有僧人立私契典买器物者。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六',
}
const passSource = {
  title: '大中九年（855）圆珍越州及尚书省司门过所',
  quote: '僧人云游行脚，须持度牒赴州府司门请领过所公验，方得度关。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八#83_不應度關而給過所',
}
const funeralSource = {
  title: '《大唐开元礼》与唐代斋醮风俗',
  quote: '富室大丧，多延僧道设斋诵经超度，厚赠布施。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷048',
}

export const monkEvents = [
  // === 3 条核心高频日常（含 3 条文本轮换） ===
  {
    id: 'monk-temple-estate',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 42,
    weight: 7,
    cooldownDays: 180,
    basis: 'historical',
    source: estateSource,
    historyNote: '唐代寺观多有常住庄田与佃户，见《唐会要》卷四十七及敦煌寺户文书；旱年减租与收租取舍为游戏推演。',
    title: '常住庄田秋租',
    text: [
      '秋风刚过，城外常住庄田的几个佃户背着空粮袋跪在山门外，说今岁天旱谷秕，实在交不足定额租粟，恳请寺里宽减三成。库司在旁皱眉提醒，冬月里全寺上下几十口人的斋粮与灯油都指着这笔庄租。',
      '又到收常住庄租的日子，庄头押着两车新粟进院，后头跟着满脸愁容的佃户。今年渠水来得迟，薄田收成少了一截，寺里修缮大殿又正缺钱粮，宽减还是照章催收，全看你一句话。',
      '常住庄上的租簿摊在库司案头，两户遭了雹灾的佃农送来半车干瘪麦子，求寺观念在慈悲缓收余欠。旁边的知客低声说，若开了减租的口子，怕其余佃户也跟着效仿。',
    ],
    options: [
      {
        id: 'reduce-rent',
        title: '念其荒岁不易，宽减三成庄租',
        days: 3,
        outcome: '你在租簿上提笔勾去三成欠租，佃户们连磕几个响头才离去。常住余粮紧了一截，山门的慈悲名声却传遍了十里乡邻。',
        effects: [
          effect('resource', { key: 'food', delta: -1 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
      {
        id: 'collect-full',
        title: '照旧例收足定额租粟，保住常住斋粮',
        days: 2,
        outcome: '你按旧契让庄头把定额租粟称足入仓。冬月里寺中斋饭无忧，佃户们离去时却低着头一言不发。',
        effects: [
          effect('resource', { key: 'food', delta: 2 }),
          effect('resource', { key: 'money', delta: 1 }),
          effect('reputation', { delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'monk-sutra-copy',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 40,
    weight: 7,
    cooldownDays: 150,
    basis: 'historical',
    source: sutraSource,
    historyNote: '唐代檀越出钱雇僧道写经祈福极为普遍，敦煌遗书中保存大量写经题记与校勘记录。',
    title: '檀越雇抄经卷',
    text: [
      '城中一位檀越送来一捆黄麻纸与上好松烟墨，托你替他病重的老母抄录一部经卷祈福，并愿奉上香火铜钱。细校严抄要熬伤眼睛，赶工多抄则能多赚几百文贴补常住。',
      '坊间有户人家新得贵子，遣仆人带着笔墨润资来到山门，求你手书一卷平安经供在堂前。案头油灯昏黄，你掂量着是慢工出细活，还是趁手快多接两卷。',
      '写经坊里新来一桩活计，一位远行客商愿出厚资雇抄护身经卷。师兄弟都劝你挑字少的快抄几卷，好早些换铜钱置办冬衣。',
    ],
    options: [
      {
        id: 'copy-careful',
        title: '净手焚香细校严抄，一笔不苟',
        days: 5,
        outcome: '你逐字校对毫无错漏，卷尾楷书工整如刻。檀越捧着经卷赞叹不已，虽熬得眼涩，清名与学问却都长了一截。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('stat', { key: 'learning', delta: 3 }),
          effect('reputation', { delta: 3 }),
          effect('health', { delta: -1 }),
        ],
      },
      {
        id: 'copy-fast',
        title: '赶工多抄两卷，先换香火铜钱',
        days: 3,
        outcome: '你连夜赶出三卷交差，手里多了几贯香火钱。只是收卷的人挑出两处涂改，私下说笔迹略显草率。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('reputation', { delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'monk-charity-clinic',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 39,
    weight: 6,
    cooldownDays: 210,
    basis: 'historical',
    source: clinicSource,
    historyNote: '唐开元间置悲田养病坊，由寺僧专掌收容贫病流民，见《唐六典》与《唐会要》。',
    title: '悲田养病坊施药',
    text: [
      '秋凉起风，城外悲田养病坊里又挤满了咳喘不止的贫病流民。药柜里的草药眼看要见底，米缸也只剩半缸陈粟。亲手熬药看护既耗精力又怕染病，出门化缘募米则要看尽富户脸色。',
      '悲田坊的看护僧匆匆跑来报信，说昨夜新收了七八名染了风寒的孤老，急缺姜汤与草药。你摸了摸袖中仅剩的铜钱，盘算着先救眼前哪一头。',
      '冬雪初降，悲田养病坊屋顶漏风，几个病弱老人缩在草席上发抖。坊里缺柴少药，你站在山门前，决定是自己亲手配药照料，还是持钵进坊向檀越募化。',
    ],
    options: [
      {
        id: 'tend-sick',
        title: '亲手煎药敷伤，在悲田坊看护数日',
        days: 5,
        outcome: '你守在药炉旁昼夜照料，替十余名病患压住了热症。自己累得咳了两声，坊间百姓却都合掌称你活菩萨。',
        effects: [
          effect('health', { delta: -2 }),
          effect('stat', { key: 'craft', delta: 2 }),
          effect('reputation', { delta: 5 }),
        ],
      },
      {
        id: 'beg-alms',
        title: '持钵进坊向周檀越等富户化缘募米',
        days: 4,
        outcome: '你顶着冷风走遍几处富户门庭，总算募回三石粟米与两贯药钱，悲田坊熬过了这波寒潮。',
        effects: [
          effect('resource', { key: 'food', delta: 1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 2 }),
        ],
      },
    ],
  },

  // === 其余 4 条日常 ===
  {
    id: 'monk-ku-shi-labor',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 36,
    weight: 5,
    cooldownDays: 240,
    basis: 'historical',
    source: kushiSource,
    historyNote: '唐《道僧格》轻罪科苦使（每杖十，苦使十日），由寺内三纲监督执行；具体同门监工情景为游戏推演。',
    title: '寺内苦使修廊庑',
    text: '一名年轻同门因私自饮酒违犯清规，依《道僧格》免于送官，被三纲罚作三十日寺内苦使，每日挑土修缮后院坍塌的廊庑。寺主命你从旁监工，见他肩头磨破渗血，你心里暗自斟酌。',
    options: [
      {
        id: 'strict-supervise',
        title: '依《道僧格》从严监工，不容半点敷衍',
        days: 3,
        outcome: '你板着脸盯他按日做足苦使，廊庑修得结结实实。寺主赞你持戒严明，那同门却暗地里恨了你许久。',
        effects: [
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: -2 }),
        ],
      },
      {
        id: 'help-labor',
        title: '白日照章点卯，暗中替他分担几担土石',
        days: 4,
        outcome: '你趁无人时替他挑了几担泥灰，又送去一包金疮药。三十日苦使期满，他对你感激涕零，此后守戒也踏实了许多。',
        effects: [
          effect('health', { delta: -2 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('reputation', { delta: 1 }),
        ],
      },
    ],
  },
  {
    id: 'monk-private-contract',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 37,
    weight: 5,
    cooldownDays: 240,
    basis: 'historical',
    source: guangjingSource,
    historyNote: '《道僧格》明禁僧尼兴贩蓄私财，但敦煌大中五年（851）光镜赎买车钥契证明现实中僧人仍有私契交易与违戒风险。',
    title: '光镜式私契之诱',
    text: '坊间一位熟识的牙人找上门来，说有批旧车具与铜器急着典押，愿付三贯中人利钱，只求借你寺中静室暂存并由你画押立私契。《道僧格》明文禁止僧道私蓄财物兴贩，可这笔钱足够修补漏雨的禅房。',
    options: [
      {
        id: 'refuse-contract',
        title: '恪守《道僧格》清规，当场回绝私契',
        days: 1,
        outcome: '你合掌婉拒，言明方外之人不得兴贩作保。牙人悻悻而去，你虽错失一笔现钱，心头却坦荡无愧。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: -1 }),
        ],
      },
      {
        id: 'sign-private-contract',
        title: '暗中画押立私契赚取利钱，贴补修房用度',
        days: 2,
        outcome: '你趁夜在契尾画了押，收下三贯利钱补好了漏雨屋顶。只是风声若传到三纲或县吏耳中，便是一桩违戒隐患。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('reputation', { delta: -4 }),
          effect('flag', { key: 'monk-private-contract-signed' }),
        ],
      },
    ],
  },
  {
    id: 'monk-travel-pass',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 35,
    weight: 5,
    cooldownDays: 270,
    basis: 'historical',
    source: passSource,
    historyNote: '唐代僧人出外云游须持度牒向州府及尚书省司门请领过所公验，见855年圆珍过所实物。',
    title: '司门请领云游过所',
    text: '邻州名刹开讲经会，你持度牒赴州府司门递状请领过所公验。案前书吏翻来覆去核验你的度牒与随身行李单，话里话外暗示若不给些润笔茶钱，这份过所怕要压上十天半月。',
    options: [
      {
        id: 'wait-legally',
        title: '据律陈请绝不行贿，在驿舍耐心候批',
        days: 6,
        outcome: '你在客舍里一连等了六日，每日抄经自修。书吏见捞不到油水，终于照章盖印签发了过所。',
        effects: [
          effect('stat', { key: 'learning', delta: 2 }),
          effect('reputation', { delta: 3 }),
        ],
      },
      {
        id: 'pay-clerk-tea',
        title: '奉上一贯润笔茶钱，当日领过所起程',
        requires: { minResource: { money: 1 } },
        days: 2,
        outcome: '书吏收下铜钱立刻换了笑脸，半个时辰便盖好朱印。你如期赶上经会，结识了不少四方大德。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('stat', { key: 'learning', delta: 1 }),
        ],
      },
    ],
  },
  {
    id: 'monk-lay-patron-funeral',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 36,
    weight: 5,
    cooldownDays: 240,
    basis: 'historical',
    source: funeralSource,
    historyNote: '唐代富户丧事多延请僧道设斋超度并赠厚礼，见《大唐开元礼》及唐代墓志。',
    title: '富户丧事设斋超度',
    text: '城东一户殷实商贾办大丧，备下厚礼延请你登门诵经设斋超度。谁知刚念完头卷，亡者两房子弟竟在灵堂外为分产大打出手，主家管事塞给你两贯布施钱，只求你早早收场莫管闲事。',
    options: [
      {
        id: 'mediate-funeral',
        title: '停经劝谕两房子弟以孝为重，安抚灵堂',
        days: 3,
        outcome: '你以因果孝悌之理反复开导，两房子弟终于红着眼眶停了手。主家老夫人感激不尽，坊间都赞你有高僧气度。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: 3 }),
        ],
      },
      {
        id: 'take-alms-leave',
        title: '诵完定数经卷，收下布施便即告辞',
        days: 1,
        outcome: '你照常诵完经卷，收下布施铜钱转身回寺。俗家分产的是非没有沾身，手头也宽裕了两贯。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('reputation', { delta: -1 }),
        ],
      },
    ],
  },

  // === 4 条专属节点 ===
  {
    id: 'monk-ordination-check',
    roles: ['monk'],
    stages: ['young', 'middle'],
    priority: 52,
    weight: 6,
    maxPerLife: 2,
    cooldownDays: 360,
    basis: 'historical',
    source: ordinationSource,
    historyNote: '《唐律疏议·户婚第154条》严查私度，州县里正协同祠部稽查度牒为全唐常态。',
    title: '里正祠部稽查私度',
    text: '州县里正带着祠部差人突然来到山门，命全寺僧道逐一排班呈验度牒与戒腊籍帐。查得极严，凡无官给朱印度牒者，按《户婚律》立杖一百并勒令还俗归籍。',
    options: [
      {
        id: 'show-valid-cert',
        title: '从容呈验官给度牒，核对朱印名籍',
        requires: { notFlag: 'monk-private-ordained' },
        days: 2,
        outcome: '差人仔细比对了你的度牒朱印与祠部底册，点头放行。合法方外之身免去了这场风波。',
        effects: [
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'pay-make-up-cert',
        title: '托寺主作保补交文书费，急请补录名籍',
        requires: { flag: 'monk-private-ordained', minResource: { money: 3 } },
        days: 4,
        outcome: '你掏出三贯积蓄托寺主反复说情，总算补录了名籍免去杖责。从此再不敢做私度行者。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('flag', { key: 'monk-private-ordained', value: false }),
          effect('flag', { key: 'monk-has-cert' }),
          effect('object', { id: 'ordination-cert', value: { condition: 'in-hand' } }),
        ],
      },
      {
        id: 'hide-from-check',
        title: '趁乱躲进后山柴房，避过今日点名',
        requires: { flag: 'monk-private-ordained' },
        days: 3,
        outcome: '你缩在柴垛后头挨到天黑才敢出来，虽躲过杖责，身上沾满灰土，往后在寺里越发抬不起头。',
        effects: [
          effect('health', { delta: -2 }),
          effect('reputation', { delta: -4 }),
        ],
      },
    ],
  },
  {
    id: 'monk-sell-cert-756',
    roles: ['monk'],
    stages: ['young', 'middle', 'elder'],
    priority: 56,
    weight: 6,
    maxPerLife: 1,
    requires: { yearMin: 756 },
    basis: 'historical',
    source: sellCertSource,
    historyNote: '至德元年（756）裴冕始行纳钱鬻度牒以济军兴，此后屡行不绝，见《资治通鉴》与《新唐书·食货志》。',
    title: '官府鬻度牒之风',
    text: '军兴缺饷，官府公然挂出告示纳钱卖空白度牒，一纸百贯便可免去民户差科。城中一位富室子弟连夜托人送来重金，请你以古寺名义替他代请一纸度牒挂名避役，并愿捐钱替寺里重修大殿。',
    options: [
      {
        id: 'refuse-sell-cert',
        title: '严词拒绝代请，宁可大殿漏雨也不辱山门',
        days: 2,
        outcome: '你把银钱原封退回，直言佛道清净地岂能作避役之所。大殿修缮一时无着，长安高僧却纷纷致书称赞你的风骨。',
        effects: [
          effect('reputation', { delta: 8 }),
          effect('stat', { key: 'ties', delta: -2 }),
        ],
      },
      {
        id: 'proxy-sell-cert',
        title: '替富室代请挂名度牒，换取重修大殿之资',
        days: 3,
        outcome: '你替那富室子弟办妥挂名度牒，大殿漏雨的琉璃瓦很快换了新。只是此后寺里清誉蒙尘，常有人讥笑山门铜臭。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('reputation', { delta: -6 }),
          effect('stat', { key: 'ties', delta: 4 }),
        ],
      },
    ],
  },
  {
    id: 'monk-imperial-debate',
    roles: ['monk'],
    stages: ['middle', 'elder'],
    priority: 54,
    weight: 6,
    maxPerLife: 1,
    requires: { minStat: { learning: 48 } },
    basis: 'historical',
    source: debateSource,
    historyNote: '唐代皇帝诞辰常于内殿设斋召僧道三教论衡，优胜者赐紫袈裟或紫衣，见圆仁《入唐求法巡礼行记》卷四。',
    title: '内殿三教论衡',
    text: '皇帝诞辰将至，礼部下帖征召京畿名寺大德与道观上座入内殿设斋论衡。若能辩倒同堂对手，便有希望获赐紫衣袈裟；可宫中风向微妙，直陈经义本旨怕触逆鳞，一味迎合圣意又失方外气节。',
    options: [
      {
        id: 'speak-truth',
        title: '直陈经义本旨，不阿权贵不媚圣意',
        days: 5,
        outcome: '你在御前引经据典、不卑不亢，虽未抢得头彩赐紫，满座高僧羽士与士大夫却都对你肃然起敬。',
        effects: [
          effect('stat', { key: 'learning', delta: 4 }),
          effect('reputation', { delta: 10 }),
        ],
      },
      {
        id: 'please-court',
        title: '巧借祥瑞典故迎合圣意，争一份赐紫荣宠',
        days: 5,
        outcome: '你一番辞藻华丽、深合圣心，天子大悦赐下紫衣与绢帛。山门一时门庭若市，清修旧友却暗暗叹了口气。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('stat', { key: 'ties', delta: 8 }),
          effect('reputation', { delta: -3 }),
          effect('flag', { key: 'monk-purple-robe' }),
        ],
      },
    ],
  },
  {
    id: 'monk-elder-disciple',
    roles: ['monk'],
    stages: ['elder'],
    priority: 55,
    weight: 6,
    maxPerLife: 1,
    basis: 'historical',
    source: sutraSource,
    historyNote: '唐代寺观长老晚年择徒继掌经藏与常住，常在“守清规”与“善理寺产”之间权衡。',
    title: '暮年择法嗣弟子',
    text: '你年岁渐高，寺中经藏与常住账簿都需早早托付。膝下两名弟子性格迥异：大弟子精于筹算交际，能把庄田香火打理得滴水不漏；二弟子木讷寡言，却十年如一日严守清规、字字校经。',
    options: [
      {
        id: 'pick-pure-disciple',
        title: '择木讷苦修的二弟子接掌经藏，守住清规',
        days: 3,
        outcome: '你把经藏钥匙交给二弟子，叮嘱他宁可香火清淡，不可坏了戒律。山门清誉稳稳传了下去。',
        effects: [
          effect('reputation', { delta: 6 }),
          effect('flag', { key: 'monk-heir-pure' }),
        ],
      },
      {
        id: 'pick-able-disciple',
        title: '择精明善理的大弟子掌管常住，护住寺产',
        days: 3,
        outcome: '你把常住印信交给大弟子，庄田收支很快井井有条，几十名僧众的衣食再无后顾之忧。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'monk-heir-able' }),
        ],
      },
    ],
  },
]
