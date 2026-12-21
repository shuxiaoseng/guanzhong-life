import { effect } from '../effect.js'
import { birthSkip } from './shared.js'

const childAtHome = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
const noChildAtHome = { not: childAtHome }

const marketSource = {
  title: '《唐六典》卷二十·两京诸市署',
  quote: '凡市，以日午击鼓三百声而众以会；日入前七刻，击钲三百声而众以散。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷20',
}
const passSource = {
  title: '《唐律疏议》卷八·卫禁第82条',
  quote: '诸私度关者，徒一年。越度者，加一等。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八',
}
const saltSource = {
  title: '《新唐书》卷五十四·食货志四',
  quote: '乾元元年，盐铁铸钱使第五琦初变盐法，就山海井灶近利之地置监院，游民业盐者为亭户，免杂徭。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷054',
}
const ceilingSource = {
  title: '《唐六典》卷三·尚书户部',
  quote: '凡天下之户，量其资产，定为九等。工商之家，不得预于士。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
}
const crisisSource = {
  title: '《资治通鉴》卷二百二十八·建中四年',
  quote: '初行税间架、除陌钱法……长安两市罢市，民聚哭于道。',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷228',
}

export const merchantStory = [
  {
    id: 'story-merchant-birth', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMax: 2 }, basis: 'fiction',
    source: marketSource,
    historyNote: '史实：唐代两京诸市午时击鼓三百声开市、日入前七刻击钲三百声散市，见《唐六典》卷二十。虚构：生于西市绢铺之家、听鼓钲声长大的开篇情景为游戏虚构。',
    title: '开市鼓里的啼声',
    text: '你生在长安西市旁一户商贾人家。父亲在西市租着两间绢帛杂货铺，母亲每日在灯下验丝核账。每天日午，市楼上三百声开市鼓震得窗纸轻响；傍晚日入前七刻，三百声散市钲落下，胡商驼队与牙郎才慢慢散去。父亲抱着你望向喧嚣的街市，说商贾虽是良人，却难登士林，往后要靠一双准眼和一杆公道秤吃饭。',
    options: [
      {
        id: 'west-market-home', title: '记名西市铺面之家，记住鼓钲声里的市井气', days: birthSkip, next: 'story-merchant-child',
        outcome: '你记住了西市开市时的鼓声、绢帛的靛蓝气味和柜台上的竹筹声。往后半生的起落，都从这两间铺面开始。',
        effects: [
          effect('flag', { key: 'merchant-story-born' }),
          effect('person', { id: 'father', value: { trust: 64 } }),
          effect('person', { id: 'mother', value: { trust: 62 } }),
          effect('person', { id: 'partner', value: { trust: 57 } }),
        ],
      },
    ],
  },
  {
    id: 'story-merchant-child', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMin: 6, ageMax: 11 }, basis: 'inference',
    source: ceilingSource,
    historyNote: '史实：《唐六典》卷三明言“工商之家，不得预于士”；唐代商贾重筹算验货、西市胡汉杂处见《太平广记》窦乂等条。推断：幼年学筹算、习胡语或暗读经书的抉择为据史推演。虚构：坊童嘲笑与父子对白。',
    title: '竹算筹、胡语与坊间白眼',
    text: '你刚长到能摸着柜台的高度，父亲便教你拨竹算筹、摸蜀锦与粗绢的纬线、辨西域香料的真假。同坊官宦与读书人家的孩子路过铺门，常掩着鼻笑你满身铜臭，说律令写着工商不得预于士，再有钱也上不了仕途。柜台后摊着账簿，铺外站着常来寄货的康掌柜，床头还藏着你悄悄借来的半卷经书，你得先挑一样下功夫。',
    options: [
      {
        id: 'rods', title: '专心随父学筹算验货，练一双准眼', days: 30, next: 'story-merchant-teen',
        outcome: '你把竹算筹拨得飞快，手一搭上绢匹就能辨出织造产地与成色。父亲笑着点头，说有这双手，饿不死人。',
        effects: [
          effect('stat', { key: 'intellect', delta: 8 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'merchant-child-rods' }),
        ],
      },
      {
        id: 'hu-tongue', title: '跟着康掌柜学胡语通译，结丝路熟客', days: 30, next: 'story-merchant-teen',
        outcome: '你整日泡在胡商驼队边，很快能用粟特话和康掌柜议价。西市几家大胡商见你机灵，都愿把好货先让你看一眼。',
        effects: [
          effect('stat', { key: 'ties', delta: 8 }),
          effect('stat', { key: 'learning', delta: 4 }),
          effect('person', { id: 'partner', value: { trust: 65 } }),
          effect('flag', { key: 'merchant-child-hu' }),
        ],
      },
      {
        id: 'read-classics', title: '咽不下这口气，夜里偷借经书苦读', days: 30, next: 'story-merchant-teen',
        outcome: '你在铺后油灯下把借来的《论语》和《孝经》抄了一遍又一遍。父亲没骂你，只轻声说工商入士难如登天，莫忘了账房的本钱。',
        effects: [
          effect('stat', { key: 'learning', delta: 8 }),
          effect('study', { value: { stage: 'curious', track: 'classic' } }),
          effect('flag', { key: 'merchant-child-study' }),
        ],
      },
    ],
  },
  {
    id: 'story-merchant-teen', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMin: 16, ageMax: 21 }, basis: 'historical',
    source: passSource,
    historyNote: '史实：唐代商旅度关须请过所，私度关者徒一年，见《唐律疏议》卫禁第82条及648年米巡职公验；西市购洼地筑坊铺致富见《太平广记》卷二四三窦乂条。推断：青年分得本钱后在坐贾、行商与抄底筑铺间择路为游戏推演。虚构：本钱数额与对白。',
    title: '成年分本，三路行商',
    text: '你过了加冠之年，父亲把账簿合上，从柜底数出一份本钱交到你手里，让你自定往后的行当。守着西市两间坐贾铺面最稳妥，日日有现钱进账；领了过所随康掌柜的商队远走河西与江淮，风霜盗匪多，利钱却能翻倍；城西坊角还有一块积水的废洼地正在贱卖，若敢押上全副家当垫土筑铺租给胡商，成则暴富，败则血本无归。',
    options: [
      {
        id: 'shop', title: '接手西市坐贾铺面，稳扎长安经营绢帛', days: 45, next: 'story-merchant-adult',
        outcome: '你接过父亲手里的铺门钥匙与官印铜秤，把西市绢铺收拾得井井有条。早晚听鼓钲开关门，老主顾一个也没散。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('flag', { key: 'merchant-mode-shop' }),
        ],
      },
      {
        id: 'caravan', title: '请过所远走河西江淮，做四方行商', days: 60, next: 'story-merchant-adult',
        outcome: '你备齐保人与市券领下过所，跟着驼队走出长安西门。一路风沙熬瘦了脸颊，换回来的香料与蜀锦却让你第一次见识了大宗利钱。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('health', { delta: -4 }),
          effect('stat', { key: 'ties', delta: 5 }),
          effect('object', { id: 'caravan', value: { kind: 'caravan', condition: 'in-hand' } }),
          effect('flag', { key: 'merchant-mode-caravan' }),
        ],
      },
      {
        id: 'land-spec', title: '押上家当抄底城郊荒洼地，垫土筑铺招租', days: 60, next: 'story-merchant-adult',
        outcome: '你不顾旁人嘲笑买下那片积水洼地，雇车拉来坊间瓦砾填平，盖起一排货栈租给往来胡商。头一年手头紧得发慌，开春后铺租却源源不断进门。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'intellect', delta: 6 }),
          effect('object', { id: 'warehouse', value: { kind: 'warehouse', condition: 'standing' } }),
          effect('flag', { key: 'merchant-mode-land' }),
        ],
      },
    ],
  },
  {
    id: 'story-merchant-adult', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMin: 25, ageMax: 36 }, basis: 'historical',
    source: saltSource,
    historyNote: '史实：乾元元年（758）第五琦始行盐法专卖，后刘晏推行官收商运，见《新唐书》食货志；唐代商贾结交勋贵护产见《太平广记》窦乂结李晟条；杂律严禁违禁夹带。推断：大宗商机前在循法、结权贵与夹带私货间抉择为游戏推演。虚构：具体货单与对白。',
    title: state => (state.clock?.year ?? 755) >= 758 ? '盐引官运与护货帖' : '官府和买与互市大宗',
    text: state => {
      const year = state.clock?.year ?? 755
      if (year >= 758) {
        return '人到盛年，一桩大宗商机摆到眼前：盐铁巡院正召商贾承揽官盐转运，转手一趟抵得上寻常铺面三年进项。可官运规矩森严，市令与巡院书吏处处卡关，稍有差池便血本无归。康掌柜私下给你指了三条路：规规矩矩立市券走官许盐引，出重金结交朝中勋贵换一张护货帖，或干脆在货车底暗藏私盐与违禁锦帛赌一把暴利。'
      }
      return '人到盛年，一桩大宗商机摆到眼前：官府平准署与边镇互市正召商贾采办绢帛药材，转手一趟抵得上寻常铺面三年进项。可官买规矩森严，市署与关津处处盘查，稍有差池便血本无归。康掌柜私下给你指了三条路：规规矩矩立市券走官许商路，出重金结交勋贵要人换一张护货帖，或干脆在货车底暗藏违禁锦帛赌一把暴利。'
    },
    options: [
      {
        id: 'lawful', title: '循法立市券，走官许商路挣长久钱', days: 45, next: 'story-merchant-ceiling',
        outcome: '你逐批立齐市券与过所，不掺次货也不逃关钱。一趟下来利润不算最厚，两京牙郎却都夸你字号稳当，往后大主顾自动找上门。',
        effects: [
          effect('reputation', { delta: 10 }),
          effect('resource', { key: 'money', delta: 6 }),
          effect('flag', { key: 'merchant-adult-lawful' }),
        ],
      },
      {
        id: 'patron', title: '出重金结交勋贵权要，换一张护货帖', days: 45, next: 'story-merchant-ceiling',
        outcome: '你备下厚礼登门拜谒京中勋贵，换来一纸盖着府印的护货帖。关津一路绿灯，货栈财源滚滚，你也从此绑上了权贵的战车。',
        effects: [
          effect('resource', { key: 'money', delta: 14 }),
          effect('stat', { key: 'ties', delta: 10 }),
          effect('reputation', { delta: -6 }),
          effect('flag', { key: 'merchant-patron' }),
          effect('flag', { key: 'path:merchant-patron' }),
        ],
      },
      {
        id: 'smuggle',
        title: state => (state.clock?.year ?? 755) >= 758 ? '铤而走险，车底夹带私盐与违禁锦帛' : '铤而走险，车底夹带违禁锦帛与私货',
        days: 45, next: 'story-merchant-ceiling',
        outcome: '你趁夜把禁物塞进货车夹层，绕过两处小关口侥幸脱手。钱匣一夜鼓胀，可市署不良人已经开始盯着你铺门前的车辙。',
        effects: [
          effect('resource', { key: 'money', delta: 18 }),
          effect('reputation', { delta: -10 }),
          effect('flag', { key: 'merchant-adult-smuggle' }),
        ],
      },
    ],
  },
  {
    id: 'story-merchant-ceiling', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMin: 37, ageMax: 48 }, basis: 'historical',
    source: ceilingSource,
    historyNote: '史实：《唐六典》卷三定“工商之家不得预于士”，《唐会要》卷三十一屡禁商贾乘马衣锦绣。推断：家资渐丰后遇不良人当街羞辱及州学拒收子弟，在置庄洗籍、纳粟换散官与安守市井间抉择为游戏推演。虚构：当街拦马情节。',
    title: '朱雀街上的士商之壁',
    text: '铺面越做越大，家资早已胜过寻常中户，你却在这一年狠狠撞上了阶层铁壁。先是出门赴宴时被不良人当街拦下，指着你的锦袍与骏马斥责商贾违制，当众罚钱换衣；紧接着托人送家中晚辈报州学备考贡举，学官只看了一眼户籍上的市籍注记，便冷冷把名状退了回来。有钱无名，终究任人拿捏，你得为自家选一道出路。',
    options: [
      {
        id: 'buy-estate', title: '斥巨资买田立庄，脱去商籍为后代铺路', requires: { minResource: { money: 10 } }, days: 45, next: 'story-merchant-crisis',
        outcome: '你咬牙抽出大半现钱，在关中买下一处水浇田庄，托县里办清附籍改业文书。铺面交给掌柜打理，自家从此以田庄富室立户，后代总算有了应举的门路。',
        effects: [
          effect('resource', { key: 'money', delta: -14 }),
          effect('reputation', { delta: 6 }),
          effect('role', { id: 'wealthy', tags: ['wealthy', 'land', 'trade'] }),
          effect('object', { id: 'estate', value: { kind: 'estate', condition: 'standing' } }),
          effect('flag', { key: 'merchant-deregistered' }),
          effect('flag', { key: 'merchant-ceiling-estate' }),
        ],
      },
      {
        id: 'donate-rank', title: '纳粟助军换一纸散官虚衔，先保免役护产', requires: { minResource: { money: 8 } }, days: 30, next: 'story-merchant-crisis',
        outcome: '你向度支纳了一笔军粮钱，换回一纸散官告身压在箱底。清流士人背后仍笑你铜臭，县里差科和不良人却再不敢轻易踹你的铺门。',
        effects: [
          effect('resource', { key: 'money', delta: -10 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'merchant-ceiling-rank' }),
        ],
      },
      {
        id: 'keep-market', title: '不求士流青眼，安守市井把字号做到两京驰名', days: 30, next: 'story-merchant-crisis',
        outcome: '你换回素净布袍，笑着把退回来的名状收进匣里。不入士流便不入士流，你在东西两市增设货栈邸店，让全城人都认得你的招牌。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('stat', { key: 'ties', delta: 6 }),
          effect('reputation', { delta: 2 }),
          effect('object', { id: 'warehouse', value: { kind: 'warehouse', condition: 'standing' } }),
          effect('flag', { key: 'merchant-ceiling-market' }),
        ],
      },
    ],
  },
  {
    id: 'story-merchant-crisis', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMin: 49, ageMax: 58 }, basis: 'historical',
    source: crisisSource,
    historyNote: '史实：建中四年（783）朝廷括富商钱、行税间架与除陌钱致两市罢市，见《资治通鉴》卷二二八；元和六年（811）禁私下飞钱引发便换风波，见《新唐书》食货志。推断：不同年代下遭遇借商科配或邸店柜坊挤兑时的三条去路为游戏推演。虚构：债主围门对白。',
    title: '铺门前的挤兑风波',
    text: state => {
      const year = state.clock?.year ?? 755
      if (year >= 783 && year <= 784) {
        return '变故来得比秋霜还急。朝廷军兴缺饷，派人按账括借富商现钱，街上又传出你家铺面要被查封的风声。天还没亮，税吏和寄存铜钱的客商就把铺门堵得水泄不通，人人举着契据要立刻见钱。账上大部分本钱压在未回笼的货车里，一夕之间，是要卖宅保信、托靠山缓征，还是卷款南逃，容不得你多想。'
      }
      if (year >= 811) {
        return '变故来得比秋霜还急。朝廷严查私下飞钱便换，坊间流言四起，说西市几家柜坊钱库已空。天还没亮，寄存铜钱的客商就把铺门堵得水泄不通，人人举着贴契合券要立刻兑现。账上大部分本钱压在江淮未回的货船里，一夕之间，是要卖宅保信、托靠山周转，还是连夜卷款南逃，容不得你多想。'
      }
      return '变故来得比秋霜还急。关中连旱粮贵，商路银根骤紧，坊间偏又传出你家邸店周转不灵的流言。天还没亮，寄存钱货的客商与债主就把铺门堵得水泄不通，人人举着契据要立刻兑现。账上大部分本钱压在外地未回的货车里，一夕之间，是要卖宅保信、托靠山周转，还是连夜卷款南逃，容不得你多想。'
    },
    options: [
      {
        id: 'pay-full', title: '变卖私产全额兑付存户，死保字号信誉', days: 30, next: 'story-merchant-old',
        outcome: '你把城中私院和几车存绢当街折价变现，铜钱一贯不差地码在柜台上逐一兑付。元气伤了大半，客商们散去时却纷纷拱手，字号反倒更响了。',
        effects: [
          effect('resource', { key: 'money', delta: -14 }),
          effect('reputation', { delta: 16 }),
          effect('flag', { key: 'merchant-crisis-honored' }),
        ],
      },
      {
        id: 'use-patron', title: '凭权贵靠山缓征周转，割让半数干股换平安', days: 30, next: 'story-merchant-old',
        outcome: '你连夜携契去求旧识权贵出面压住风波，又忍痛让出铺面半数干股。门前的挤兑散了，从此每岁利钱都要先分出一大份送进高门。',
        effects: [
          effect('stat', { key: 'ties', delta: -8 }),
          effect('resource', { key: 'money', delta: -4 }),
          effect('reputation', { delta: -2 }),
          effect('flag', { key: 'merchant-crisis-patron' }),
        ],
      },
      {
        id: 'flee-south', title: '连夜收拢现钱转赴江淮，舍弃长安旧铺', days: 45, next: 'story-merchant-old',
        outcome: '你趁夜把柜里剩下的现钱和轻便细软装上马车，悄悄出了春明门南下江淮。人保住了，长安西市那块经营半生的招牌彻底砸了。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('reputation', { delta: -18 }),
          effect('object', { id: 'shop', value: { condition: 'sold' } }),
          effect('place', { value: '江南' }),
          effect('flag', { key: 'merchant-crisis-fled' }),
        ],
      },
    ],
  },
  {
    id: 'story-merchant-old', story: true, line: 'merchant', roles: ['merchant'],
    requires: { ageMin: 60, ageMax: 72 }, basis: 'fiction',
    historyNote: '暮年散市钲声中合拢总账，按有子与无子分写将字号传予孩子或族侄、置义田分伙计或收摊归隐终南，为游戏虚构。',
    title: '散市钲里的总账',
    text: '过了花甲，日入前七刻的三百声散市钲听着格外悠长。你把最后一页总账合上，案头整整齐齐摆着铺面印信、磨得发亮的官印铜秤，还有写满四方牙郎与胡商名字的旧客名册。半生逐利，见过开元盛市的锦绣，也熬过兵荒税重的寒冬。这间字号和几十年攒下的家底，今日该定个归宿了。',
    options: [
      {
        id: 'legacy-child', title: '将铺面字号与官印铜秤交予孩子，嘱其守信', requires: childAtHome, days: 30, next: null,
        outcome: '你把铺门钥匙、总账和官印铜秤交到孩子手里，叮嘱他宁可亏了现钱，绝不能亏了市券上的信义。孩子郑重点头，重新点亮了柜前的灯。',
        effects: [
          effect('flag', { key: 'merchant-legacy-shop' }),
          effect('flag', { key: 'merchant-legacy-child' }),
          effect('object', { id: 'scale', value: { condition: 'shared' } }),
          effect('reputation', { delta: 4 }),
        ],
      },
      {
        id: 'legacy-kin', title: '将铺面字号与客路名册交予稳重族侄', requires: noChildAtHome, days: 30, next: null,
        outcome: '屋里没有子女，你把铺面印信、官印铜秤和四方客商名册交给踏实肯干的族侄，嘱他宁亏现钱勿亏市券，别让老字号断在自己手里。',
        effects: [
          effect('flag', { key: 'merchant-legacy-shop' }),
          effect('flag', { key: 'merchant-legacy-kin' }),
          effect('object', { id: 'scale', value: { condition: 'shared' } }),
          effect('reputation', { delta: 4 }),
        ],
      },
      {
        id: 'legacy-charity', title: '半产置义田义学，半产分给多年老伙计', days: 30, next: null,
        outcome: '你当着乡邻与伙计的面立契分产：一半买田办义学供坊里寒童读书，一半按年资分给跟着你奔波半生的伙计。碑上头一回刻下商人的名字。',
        effects: [
          effect('flag', { key: 'merchant-legacy-charity' }),
          effect('resource', { key: 'money', delta: -6 }),
          effect('reputation', { delta: 10 }),
          effect('stat', { key: 'ties', delta: 6 }),
        ],
      },
      {
        id: 'legacy-retire', title: '收摊关铺，在终南山下买方小院听雨', days: 30, next: null,
        outcome: '你结清最后一笔货款，摘下招牌收起铜秤，在终南山下置了一方清静小院。往后不再算涨跌利钱，只听山雨落阶，安度余年。',
        effects: [
          effect('flag', { key: 'merchant-legacy-retire' }),
          effect('object', { id: 'shop', value: { condition: 'remembered' } }),
          effect('health', { delta: 3 }),
          effect('reputation', { delta: 2 }),
        ],
      },
    ],
  },
]
