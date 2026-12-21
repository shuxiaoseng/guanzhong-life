import { effect } from '../../effect.js'

const marketDrumSource = {
  title: '《唐六典》卷二十·两京诸市署',
  quote: '凡市，以日午击鼓三百声而众以会；日入前七刻，击钲三百声而众以散。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷20',
}
const voucherSource = {
  title: '《唐律疏议》卷二十六·杂律第422条',
  quote: '诸买奴婢、马、牛、驼、骡、驴，已过价，不立市券，过三日，笞三十；卖者，减一等。立券之后，有旧病者，三日内听悔。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六',
}
const passSource = {
  title: '《唐律疏议》卷八·卫禁第82条',
  quote: '诸私度关者，徒一年。越度者，加一等。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第八',
}
const saltSource = {
  title: '《新唐书》卷五十四·食货志四',
  quote: '乾元元年，盐铁铸钱使第五琦初变盐法，就山海井灶近利之地置监院。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷054',
}
const jianjiaSource = {
  title: '《资治通鉴》卷二百二十八·建中四年',
  quote: '初行税间架、除陌钱法……长安两市罢市，民聚哭于道。',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷228',
}
const feiqianSource = {
  title: '《新唐书》卷五十四·食货志四',
  quote: '宪宗以钱少，复禁用铜器。时商贾至京师，委钱诸道进奏院及诸军、诸使富家，以轻装趋四方，合券乃取之，号飞钱。',
  url: 'https://zh.wikisource.org/zh-hans/新唐書/卷054',
}
const guifangSource = {
  title: '《唐国史补》卷下',
  quote: '长安西市多柜坊，富商大贾寄存财货，岁取其僦直。',
  url: 'https://zh.wikisource.org/zh-hans/唐國史補/卷下',
}
const collusionSource = {
  title: '《唐律疏议》卷二十六·杂律第421条',
  quote: '诸买卖不和，而较固取者，及更出开闭，共限一价，若参市，而规自入者，杖八十。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第二十六',
}
const sumptuarySource = {
  title: '《唐会要》卷三十一·舆服上',
  quote: '工商之家，不得乘马，不得衣锦绣罗绮。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷031',
}
const huPartnerSource = {
  title: '《太平广记》卷二百四十三·窦乂',
  quote: '长安西市胡商辐辏，与市人赊贷交市，重信义。',
  url: 'https://zh.wikisource.org/zh-hans/太平廣記/卷243',
}
const forcedPurchaseSource = {
  title: '《资治通鉴》卷二百三十五·贞元十三年',
  quote: '宫市之弊，率用直百钱物买人直数千钱物，仍索进奉门户及脚价钱。',
  url: 'https://zh.wikisource.org/zh-hans/資治通鑑/卷235',
}
const ledgerSource = {
  title: '《太平广记》卷二百四十三·治生',
  quote: '老商合账，或焚贫客旧契以树阴德，或逐户追索以留家业。',
  url: 'https://zh.wikisource.org/zh-hans/太平廣記/卷243',
}

const merchantTexts = {
  'merchant-drum-market': [
    '日午时分，西市市楼上三百声开市鼓刚刚敲罢，一队新到长安的西域驼帮便卸下几箱乳香与蜀锦。街角几家大铺已经派牙郎围上来探价，今日早市行情看涨，立刻高价出手能稳落现钱；若压在货栈里等下月节庆再沽，利钱更厚，却怕潮气坏货或市价骤跌。',
    '开市鼓声刚落，南行绸缎牙人便气喘吁吁跑进你铺门，说刚从巴蜀运来一批上等绯绫，染坊成色极鲜。街上主顾正多，趁早市放出一半能立刻回笼铜钱；也可先把好料压进内柜，等秋凉达官裁衣时再抬价出售，只是本钱得压上两三个月。',
    '午鼓三百声响彻东西两市，铺前顿时人声鼎沸。一批江南新茶与青瓷刚卸进栈房，两拨客商同时递来帖子询价。趁行情正热当场成交，利虽薄却落袋为安；若硬压几日待外州商队进城再卖，说不定能多挣三成，也可能赶上官府平抑市价。',
  ],
  'merchant-livestock-voucher': [
    '你在牲畜市相中三匹健壮的关中驮马，成色筋骨都极合心意。过完价钱，马贩却悄悄把你拉到棚后，说去市署立市券要交市税又费工夫，不如两家私下写张白契省事。可《杂律》明言买卖牛马驼骡三日内不立市券要笞三十，且立了券三日内若发现旧病还能退悔。',
    '商队缺两头能负重的骆驼，你在西市畜行谈妥了价。牵驼的牙人挤眉弄眼，劝你免去市署官印市券，省下的税钱两家对分。你伸手摸了摸那头领头骆驼的牙口与蹄甲，看着精神，心里却嘀咕：万一三日内发了暗疾，没立市券连说理的凭据都没有。',
    '秋后货运忙，你打算添置两头骡子拉车。卖家急着回乡，说只要现钱痛快，肯便宜两吊钱，只求别去市署排队立市券。你翻了翻手里的铜钱，依法立券虽多花点税钱和半日工夫，却保着律法给的三日病退权，省事还是求稳，全在一念之间。',
  ],
  'merchant-pass-checkpoint': [
    '货车行至潼关，关楼下排起长队。你递上县署签发的过所与市券，一切人畜数目分毫不差。守关的公人却把过所翻来覆去看了半天，慢悠悠说车上绢匹封条模糊，要留车细查三日，眼神直往你袖口瞟。耽搁三日栈钱和行情都要赔，塞一串茶钱立刻放行，还是据律向关令申诉？',
    '商队押着药材过蒲津关，秋雨淋得车辙泥泞。验过所的关吏挑刺说你随行伙计的岁数与文书差了一岁，非要把货车扣在关外候查。康掌柜低声劝你，出门在外别和关吏斗气，破财消灾最省事；可你明知文书无误，若这次低头，往后每过此关都要被敲一笔。',
    '商队满载蜀锦行经蓝田关，关门眼看要落锁。关吏接过你的过所却不肯落印，推说今日簿子已满，明早再验，又暗示备几吊茶钱便可通融放行。关外荒野夜里不安全，货车露宿一夜风险极大，破财快行还是硬着头皮守在关下据理力争，你得立刻定夺。',
  ],
}

const rotateMerchant = (state, id) => {
  const list = merchantTexts[id]
  return list[(state.eventState?.counts?.[id] ?? 1) % list.length]
}

export const merchantEvents = [
  {
    id: 'merchant-salt-monopoly',
    tier: 'node',
    basis: 'historical',
    source: saltSource,
    historyNote: '史实：乾元元年（758）第五琦始行盐法专卖，后刘晏整顿盐铁巡院推行官收商运，见《新唐书》食货志。推断：商贾竞标官盐盐引、面对私盐低价冲击与巡院缉查为游戏推演。虚构：竞标与盐商议论。',
    stages: ['young', 'middle'], roles: ['merchant'], priority: 48,
    weight: 6, cooldownDays: 720, maxPerLife: 2,
    requires: { yearMin: 758, ageMin: 22 },
    title: '盐铁专卖，竞买官盐引',
    text: '盐铁巡院贴出告示，官收民盐后放给商贾买引转运。拿下一张盐引要压进大笔现钱，利钱却极厚；可坊间私盐贩子压价极狠，巡院缉查又严如秋霜。康掌柜问你，是凑钱竞买官盐引走正路，还是只做外围脚力转运，不碰这口烫手锅。',
    options: [
      {
        id: 'buy-license', title: '凑本竞买官盐引，走正途转运官盐', requires: { minResource: { money: 6 } }, days: 25,
        outcome: '你交足本钱领下盐引，押着官盐运往关中诸县。虽然被私盐抢去一成主顾，凭着官印文凭一路畅通，结算时仍赚了厚利。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'merchant-salt-licensed' }),
        ],
      },
      {
        id: 'haul-only', title: '只承揽脚力转运，稳赚脚钱不担盐引险', days: 18,
        outcome: '你不去争那张昂贵盐引，只替大盐商出车马跑转运。风霜虽苦，脚钱按趟现结，巡院查账也牵连不到你头上。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('health', { delta: -1 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-jianjia-783',
    tier: 'node',
    basis: 'historical',
    source: jianjiaSource,
    historyNote: '史实：建中四年（783）朝廷行税间架、除陌钱并括富商钱，长安两市罢市，见《资治通鉴》卷二二八。推断：商贾在闭铺罢市与交钱保命间抉择为游戏推演。虚构：同行串门串联情节。',
    stages: ['young', 'middle', 'elder'], roles: ['merchant'], priority: 52,
    weight: 8, cooldownDays: 360, maxPerLife: 1,
    requires: { yearMin: 783, yearMax: 784, ageMin: 18 },
    title: '税间架与除陌钱，两市罢市',
    text: '建中四年军兴告急，朝廷骤行税间架、除陌钱，又派使者按贯括借富商钱。每交易一贯先抽五十文，铺面按屋架分等征税，长安东西两市哗然罢市，满街铺户落板哭于道旁。税吏已到坊口敲门，你是随同行闭铺抗税，还是咬牙交钱先保铺面？',
    options: [
      {
        id: 'pay-levy', title: '咬牙交足间架与除陌钱，先保铺面无虞', days: 12,
        outcome: '你忍痛数出大笔铜钱交与税吏，换回一纸完税凭据。钱匣瘪了一大截，铺子总算没被封条锁死，街坊却骂你先低了头。',
        effects: [
          effect('resource', { key: 'money', delta: -8 }),
          effect('reputation', { delta: -2 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'merchant-jianjia-seen' }),
        ],
      },
      {
        id: 'strike-market', title: '随东西市同行落板罢市，据理上诉', days: 15,
        outcome: '你把铺门木板一一插上，跟着两市老商去京兆府前请愿。虽然歇业半月亏了不少进项，同行却都服你有骨气，事后生意反倒更齐心。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: 4 }),
          effect('flag', { key: 'merchant-jianjia-seen' }),
        ],
      },
    ],
  },
  {
    id: 'merchant-feiqian-811',
    tier: 'node',
    basis: 'historical',
    source: feiqianSource,
    historyNote: '史实：元和六年（811）禁私下飞钱，元和七年（812）三司官办飞钱便换、每贯加钱百文，见《新唐书》食货志及《唐会要》卷八十九。推断：商贾在官办飞钱与私下便换间抉择为游戏推演。虚构：进奏院与同行对白。',
    stages: ['young', 'middle', 'elder'], roles: ['merchant'], priority: 48,
    weight: 6, cooldownDays: 720, maxPerLife: 2,
    requires: { yearMin: 811, ageMin: 20 },
    title: '元和飞钱，官办还是私兑',
    text: '京师铜钱日少，朝廷严禁客商私下托诸道进奏院与富家做飞钱便换，改由户部、度支、盐铁三司官办合券，每贯抽手续费百文。你有一笔大额货款要汇往江淮，走官办飞钱抽水虽重却稳如泰山，托旧识暗中私兑能省下百文，一旦被查便要没官治罪。',
    options: [
      {
        id: 'official-feiqian', title: '改走三司官办飞钱，交百文费换一路安稳', days: 15,
        outcome: '你按例把铜钱交进官库，领回加盖官印的半边合券轻装南下。虽少了一成利钱，人货平安无事，不必提心吊胆防巡查。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('flag', { key: 'merchant-feiqian-official' }),
        ],
      },
      {
        id: 'private-exchange', title: '托旧识暗中私兑合券，省下官府抽水', days: 12,
        outcome: '你避开三司柜台，借熟客进奏院的暗账私下划转了货款。省下一笔不小的手续费，夜里却总听见坊外巡逻不良人的脚步声。',
        effects: [
          effect('resource', { key: 'money', delta: 9 }),
          effect('reputation', { delta: -4 }),
          effect('flag', { key: 'merchant-feiqian-private' }),
        ],
      },
    ],
  },
  {
    id: 'merchant-elder-ledger',
    tier: 'node',
    basis: 'inference',
    source: ledgerSource,
    historyNote: '史实：唐代商贾晚年结账与善举多见于《太平广记》治生类笔记。推断：晚年清点陈年呆账时在焚契买名与逐户追讨间抉择为游戏推演。虚构：账房翻检欠契情节。',
    stages: ['elder'], roles: ['merchant'], priority: 44,
    weight: 6, cooldownDays: 720, maxPerLife: 1,
    requires: { ageMin: 60 },
    title: '晚年清点陈年呆账',
    text: '秋凉无事，你把账房最底层的旧匣搬出来，里面压着一厚叠陈年欠契。有早年遭旱断炊赊布的穷街坊，也有落魄的远方小贩，合起来虽有几十贯，真去追讨多半也只剩哭声。老伙计问你，是趁早逐户讨回给后人留钱，还是一把火烧了换份清名。',
    options: [
      {
        id: 'burn-debts', title: '当街焚毁贫客陈年欠契，替字号积一份阴德', days: 10,
        outcome: '你在铺前支起铜盆，把那些穷苦街坊的陈年欠契一张张投入火中。灰烬飞起时，坊里老人纷纷合掌致谢，你的名声传遍两市。',
        effects: [
          effect('reputation', { delta: 10 }),
          effect('stat', { key: 'ties', delta: 6 }),
          effect('flag', { key: 'merchant-burned-debts' }),
        ],
      },
      {
        id: 'collect-debts', title: '按契逐户追讨，能收回几贯是几贯', days: 15,
        outcome: '你派伙计按账挨家上门催讨，连折带抵总算追回一笔旧钱。钱匣沉了些，坊里人见了你却纷纷绕道低头。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('reputation', { delta: -6 }),
          effect('stat', { key: 'ties', delta: -4 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-drum-market',
    basis: 'historical',
    source: marketDrumSource,
    historyNote: '史实：两京诸市午时击鼓三百声开市、日入前七刻击钲三百声散市，见《唐六典》卷二十。推断：开市抢早价与压货待沽的商情抉择为游戏推演。虚构：具体货品与牙人对白。',
    stages: ['youth', 'young', 'middle', 'elder'], roles: ['merchant'], priority: 34,
    weight: 8, cooldownDays: 120, maxPerLife: 5,
    title: '开市鼓响，早市抢沽',
    text: state => rotateMerchant(state, 'merchant-drum-market'),
    options: [
      {
        id: 'sell-early', title: '趁早市行情稳妥出手，落袋为安', days: 8,
        outcome: '你赶在午后行情变冷前把货分批出清，铜钱当场过秤入柜。利钱不算暴涨，心里却踏实得很。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('stat', { key: 'intellect', delta: 1 }),
        ],
      },
      {
        id: 'hold-stock', title: '压货入栈待高价，搏一笔厚利', days: 14,
        outcome: '你把好货锁进内栈，耐心熬过半月才逢高放出。扣掉栈钱与防潮费，到底比早市多挣了一笔。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('health', { delta: -1 }),
          effect('stat', { key: 'ties', delta: 1 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-livestock-voucher',
    basis: 'historical',
    source: voucherSource,
    historyNote: '史实：《唐律疏议》杂律第422条定买卖牛马驼骡驴过价不立市券过三日笞三十，立券后三日内有旧病听悔，731年米禄山卖驼券可证。推断：省税私契与依法立券的取舍为游戏推演。虚构：马贩对白。',
    stages: ['young', 'middle'], roles: ['merchant'], priority: 33,
    weight: 8, cooldownDays: 120, maxPerLife: 5,
    title: '牲畜市买马立市券',
    text: state => rotateMerchant(state, 'merchant-livestock-voucher'),
    options: [
      {
        id: 'make-voucher', title: '坚持赴市署依法立市券，保三日病退权', days: 8,
        outcome: '你拉着卖家进市署交税验畜、立齐官印市券。次日果然查出一匹马蹄有暗伤，凭市券顺利换回健马，丝毫没吃亏。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'intellect', delta: 2 }),
        ],
      },
      {
        id: 'private-deal', title: '图省税钱写白契私下成交', days: 5,
        outcome: '你省下市税和半日工夫，把牲畜直接牵回栈房。虽没被市署撞见，心里总记挂着那匹走起来略跛的骡子。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('reputation', { delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-pass-checkpoint',
    basis: 'historical',
    source: passSource,
    historyNote: '史实：唐代度关须验过所，私度关徒一年，见《唐律疏议》卫禁第82条。推断：关吏留难索茶钱时破财快行或据律申诉为游戏推演。虚构：关楼盘查对白。',
    stages: ['young', 'middle'], roles: ['merchant'], priority: 32,
    weight: 8, cooldownDays: 120, maxPerLife: 5,
    title: '关津验过所，关吏留难',
    text: state => rotateMerchant(state, 'merchant-pass-checkpoint'),
    options: [
      {
        id: 'pay-tea', title: '破财塞一串茶钱，求早些放行赶行情', requires: { minResource: { money: 2 } }, days: 6,
        outcome: '你悄悄递过去两吊茶钱，关吏脸色立时转晴，提笔落印放行。货车赶在开市前进了城，一趟下来倒也把钱赚了回来。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: -1 }),
        ],
      },
      {
        id: 'appeal-law', title: '亮出齐备过所与市券，据律向关令申诉', days: 12,
        outcome: '你捧着过所和市券直奔关令值房陈情。关令核验无误后斥退了刁难的关吏，虽耽搁了两日脚程，往后走这道关没人再敢卡你。',
        effects: [
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('health', { delta: -1 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-guifang-deposit',
    basis: 'historical',
    source: guifangSource,
    historyNote: '史实：中晚唐长安西市柜坊林立，富商寄存财货按岁收僦直，凭贴契印信支取，见《唐国史补》卷下。推断：严核贴契印信防范冒领或放宽手续多揽存户为游戏推演。虚构：存户寄存细节。',
    stages: ['young', 'middle', 'elder'], roles: ['merchant'], priority: 32,
    weight: 7, cooldownDays: 160, maxPerLife: 4,
    requires: { yearMin: 780 },
    title: '柜坊寄存，严核贴契印信',
    text: '两京商旅往来渐密，一名江淮客商拉着沉甸甸的铜钱箱登门，欲寄存千贯在你柜坊里，按月付僦直。可近来西市屡出伪造贴契冒领钱箱的贼案，雇护院严核贴契与保人印信开销不小，若草率收钱却怕惹来赔光家底的官司。',
    options: [
      {
        id: 'strict-vault', title: '严核贴契印信并加派守夜，稳收僦直', days: 10,
        outcome: '你逐项验清客商保人、核对双份贴契印记，又添了两名稳重护院守库。利钱薄了些，四方富商却更放心把大笔铜钱寄在你柜坊。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('reputation', { delta: 4 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
      {
        id: 'fast-deposit', title: '简化手续压低僦直，抢揽大笔存钱周转', days: 8,
        outcome: '你凭熟人一句话便痛快收下钱箱，顺手把部分闲钱拿去短线周转。这季多赚了一笔利差，夜里查库时却总忍不住多点两遍锁。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('reputation', { delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-price-collusion',
    basis: 'historical',
    source: collusionSource,
    historyNote: '史实：《唐律疏议》杂律第421条定买卖不和较固取利及共限一价者杖八十。推断：同行行头邀约联手抬价时入伙分利或守法拒绝为游戏推演。虚构：行头茶肆密议情节。',
    stages: ['young', 'middle'], roles: ['merchant'], priority: 31,
    weight: 7, cooldownDays: 150, maxPerLife: 4,
    title: '行头邀约较固抬价',
    text: '入冬前绢帛紧俏，西市绢行行头把几家大掌柜约进茶肆，提议各铺联手封仓五日，把寻常生绢的价格齐齐抬高三成。你心里清楚，《杂律》明文严禁较固取利与共限一价，违者杖八十；可若独独你不肯入伙，怕立时就要遭同行排挤。',
    options: [
      {
        id: 'refuse-collusion', title: '婉拒行头邀约，照旬估常价开门售绢', days: 10,
        outcome: '你推说自家本钱周转不开，照常价开门卖绢。行头暗中冷眼看你，市丞巡查得知后却记了你一笔守法，买绢的百姓挤满了铺门。',
        effects: [
          effect('reputation', { delta: 5 }),
          effect('resource', { key: 'money', delta: 3 }),
          effect('stat', { key: 'ties', delta: -2 }),
        ],
      },
      {
        id: 'join-collusion', title: '随行头联手压货抬价，分一笔厚利', days: 10,
        outcome: '你跟着大伙封了五日库门，开仓那天生绢果然卖出高价。钱匣顿时沉了一截，坊间百姓指着绢行招牌骂了一整个冬天。',
        effects: [
          effect('resource', { key: 'money', delta: 8 }),
          effect('reputation', { delta: -5 }),
          effect('stat', { key: 'ties', delta: 3 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-sumptuary-ban',
    basis: 'historical',
    source: sumptuarySource,
    historyNote: '史实：《唐会要》卷三十一等屡申工商之家不得乘马、不得衣锦绣罗绮之禁。推断：着丝绸乘马赴宴被不良人拦下检举时的应对为游戏推演。虚构：街头拦马对白。',
    stages: ['young', 'middle'], roles: ['merchant'], priority: 30,
    weight: 6, cooldownDays: 180, maxPerLife: 3,
    title: '舆服禁令，街头拦马',
    text: '你谈成一笔大买卖，换了件新裁的暗花绫袍、骑着健马去坊外赴宴。刚过坊门，两名巡街不良人便横杖拦下马头，高声斥责商贾违制乘马衣锦绣，要押你去京兆府问罪。街边围满看热闹的士子，你是低头认罚换回布衣，还是托熟官出面说情？',
    options: [
      {
        id: 'accept-fine', title: '低头认罚换回布衣，不与公人硬顶', requires: { minResource: { money: 2 } }, days: 5,
        outcome: '你翻身下马赔礼认罚，当场交了罚钱换上粗布袍步行赴宴。脸上火辣辣的，到底没把事闹进官府。',
        effects: [
          effect('resource', { key: 'money', delta: -2 }),
          effect('reputation', { delta: 1 }),
          effect('stat', { key: 'intellect', delta: 2 }),
        ],
      },
      {
        id: 'call-connection', title: '递上熟官名刺打点疏通，保住颜面', requires: { minResource: { money: 4 } }, days: 6,
        outcome: '你亮出平日往来权贵的名刺，又塞给不良人一笔茶钱，对方这才拱手放行。颜面保住了，心里却更明白铜钱换不来真正的体面。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: -2 }),
        ],
      },
    ],
  },
  {
    id: 'merchant-hu-partner',
    basis: 'inference',
    source: huPartnerSource,
    historyNote: '史实：长安西市胡汉商贾云集、赊贷交市重信义，见《太平广记》及吐鲁番出土借贷契据。推断：胡商合伙赊货遇风雪延期时追债夺押物或展期结交为游戏推演。虚构：康掌柜商队遇雪情节。',
    stages: ['young', 'middle', 'elder'], roles: ['merchant'], priority: 31,
    weight: 7, cooldownDays: 150, maxPerLife: 4,
    title: '胡商赊货遇风雪延期',
    text: '康掌柜领着几位西域胡商在你铺里赊了一批蜀锦，约好入冬归还货款。不料河西大雪封道，商队滞留半月未归，康掌柜满脸愧色登门，只愿把几箱琥珀先押在你这里。按契你大可立刻变卖押物止损，若肯宽限两月展期，却能结下过命的交情。',
    options: [
      {
        id: 'extend-credit', title: '退回琥珀押物，宽限两月助他渡关', days: 10,
        outcome: '你把琥珀箱推回康掌柜手里，只说大雪封道非人之过，宽限两月不加利钱。开春商队归来，胡商不仅如数还清，还把头等香料优先让给了你。',
        effects: [
          effect('resource', { key: 'money', delta: 5 }),
          effect('reputation', { delta: 5 }),
          effect('stat', { key: 'ties', delta: 5 }),
          effect('person', { id: 'partner', value: { trust: 74 } }),
        ],
      },
      {
        id: 'seize-collateral', title: '照契扣押琥珀折价变卖，先保自家本钱', days: 8,
        outcome: '你冷着脸按契扣下琥珀箱折现填账，一文没亏。康掌柜拱手离去后，西市胡商圈子里再没人肯把稀罕货先送到你门前。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('stat', { key: 'ties', delta: -5 }),
          effect('reputation', { delta: -3 }),
          effect('person', { id: 'partner', value: { trust: 42 } }),
        ],
      },
    ],
  },
  {
    id: 'merchant-forced-purchase',
    basis: 'historical',
    source: forcedPurchaseSource,
    historyNote: '史实：唐代官府和买与中晚唐宫市常以低价强买市肆上等货品，见《资治通鉴》卷二三五。推断：铺中上等绢帛遭官府低价强买时忍亏求安或以次充好为游戏推演。虚构：来使选绢对白。',
    stages: ['young', 'middle', 'elder'], roles: ['merchant'], priority: 30,
    weight: 6, cooldownDays: 180, maxPerLife: 4,
    title: '官府和买，低价强取上绢',
    text: '官署派来的采办吏带着两名公人径直走进铺里，指着柜上最值钱的十匹上等白绢，扔下一小串远低于市价的铜钱，说是官府和买急用。忍亏把真货奉上能换一时安稳，若暗中把库底的次等旧绢换进去糊弄，能保住本钱，却冒着查出欺官的大险。',
    options: [
      {
        id: 'endure-loss', title: '忍亏奉上上等白绢，花钱买个铺面平安', days: 6,
        outcome: '你赔着笑把十匹上等白绢包好送上车，记账时笔尖微微发抖。采办吏满意离去，至少这一季官府没再来寻你的晦气。',
        effects: [
          effect('resource', { key: 'money', delta: -3 }),
          effect('reputation', { delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
        ],
      },
      {
        id: 'swap-stock', title: '趁装车暗换次等旧绢，保住自家本钱', days: 8,
        outcome: '你使眼色让伙计把库底颜色相近的次等旧绢装进了车底，蒙混过了眼。本钱保住了，一连半月你听见门外马蹄声都心惊。',
        effects: [
          effect('resource', { key: 'money', delta: 3 }),
          effect('reputation', { delta: -3 }),
          effect('stat', { key: 'intellect', delta: 1 }),
        ],
      },
    ],
  },
]
