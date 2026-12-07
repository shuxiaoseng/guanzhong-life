// 非决策「日常生活光景与岁末家常」。
// 只供岁月推进时取一条温润的日常白描，不弹窗、不产生选项、不写 pending 与 journal，
// 也不消费引擎事件池的随机数。史实、推演、虚构三层分列在每条 historyNote 中。
import { childAgesOf } from '../events.js'

const SOURCES = {
  fanYe: {
    title: '《唐律疏议》卷二十六《杂律》',
    quote: '诸犯夜者，笞二十；有故者，不坐。闭门鼓后、开门鼓前行者，皆为犯夜。',
    url: 'https://zh.wikisource.org/zh-hans/唐律疏议/卷第二十六#406_犯夜',
  },
  gateRule: {
    title: '《唐六典》卷八《门下省》',
    quote: '城门郎掌京城、皇城、宫殿诸门开阖之节，奉其管钥而出纳之。候其晨昏击鼓之节而启闭之。',
    url: 'https://zh.wikisource.org/zh-hans/唐六典/卷08',
  },
  gateKey: {
    title: '《唐六典》卷八《门下省》',
    quote: '凡皇城、宫城阖门之钥，先酉而出，后戌而入；开门之钥，后丑而出，夜尽而入。',
    url: 'https://zh.wikisource.org/zh-hans/唐六典/卷08',
  },
  clothTax: {
    title: '《唐六典》卷三《户部》',
    quote: '课户每丁租粟二石；其调随乡土所产绫、绢、絁各二丈，布加五分之一；输布者麻三斤。',
    url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
  },
  saltLaw: {
    title: '《旧唐书》卷一百二十三《第五琦传》',
    quote: '于是创立盐法，就山海井灶收榷其盐，官置吏出粜。',
    url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/4021.html#p13',
  },
  saltPrice: {
    title: '《唐大诏令集》卷一百十二《减盐价敕》',
    quote: '近者军费日增，榷价日贵，至有以谷数斗易盐一升。',
    url: 'https://zh.wikisource.org/zh-hans/唐大诏令集_(四库全书本)/卷112',
  },
  medicine: {
    title: '《唐六典》卷十四《太常寺》',
    quote: '凡医师、医正、医工疗人疾病，以其全多少而书之，以为考课。',
    url: 'https://zh.wikisource.org/zh-hans/唐六典/卷14',
  },
  moxa: {
    title: '《旧唐书》卷四十七《经籍志》',
    quote: '黄帝明堂经三卷、黄帝针灸经十二卷、灸经一卷。',
    url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/3891.html#p33',
  },
  neighborHelp: {
    title: '《唐会要》卷八十三《嫁娶》',
    quote: '若贫窭之徒，将迎匮乏，仰于亲近乡里，富有之家，裒多益寡，使得资送。',
    url: 'https://zh.wikisource.org/zh-hans/唐会要/卷083',
  },
  marketLaw: {
    title: '《唐会要》卷八十六《市》',
    quote: '其市当以午时击鼓二百下，而众大会；日入前七刻，击钲三百下，散。',
    url: 'https://zh.wikisource.org/zh-hans/唐会要/卷086',
  },
  seasonRites: {
    title: '《唐会要》卷二十九《节日》',
    quote: '至若寒食上巳端午重阳，或以因人崇尚，亦播风俗。',
    url: 'https://zh.wikisource.org/zh-hans/唐会要/卷029',
  },
  academy: {
    title: '《唐六典》卷二十一《国子监》',
    quote: '凡教授之经，以《周易》《尚书》《周礼》《仪礼》《礼记》《毛诗》《春秋左氏传》《公羊传》《谷梁传》各为一经。',
    url: 'https://zh.wikisource.org/zh-hans/唐六典/卷21',
  },
  school: {
    title: '《唐会要》卷三十五《学校》',
    quote: '古者乡有序，党有塾，将以宏长儒教，诱进学徒。其天下州县，每乡之内，各里置一学，仍择师资，令其教授。',
    url: 'https://zh.wikisource.org/zh-hans/唐会要/卷035',
  },
  military: {
    title: '《唐会要》卷七十八《诸使中》',
    quote: '兵士量险隘召募，谓之健儿。给春冬衣，并家口粮。',
    url: 'https://zh.wikisource.org/zh-hans/唐会要/卷078',
  },
  thatchRoof: {
    title: '《旧唐书》卷一百十二《李岘传》',
    quote: '又劝导百姓，令变茅屋为瓦舍。',
    url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/4010.html#p6',
  },
  fuel: {
    title: '《旧唐书》卷十一《代宗本纪》',
    quote: '京兆尹黎干以京城薪炭不给，奏开漕渠，自南山谷口入京城。',
    url: 'https://ancient-china-books.github.io/jiutangshu/OEBPS/Text/2034.html#p62',
  },
  agriculture: {
    title: '《唐六典》卷三《户部》',
    quote: '辨天下之四人，使各专其业：凡习学文武者为士，肆力耕桑者为农，功作贸易者为工，屠沽兴贩者为商。',
    url: 'https://zh.wikisource.org/zh-hans/唐六典/卷03',
  },
  householdRites: {
    title: '《唐会要》卷八十三《嫁娶》',
    quote: '男年十五，女年十三以上，听婚嫁。',
    url: 'https://zh.wikisource.org/zh-hans/唐会要/卷083',
  },
}

const ELITE_ROLES = new Set(['wealthy', 'gentry', 'official'])

export function dailyHash(seed, year) {
  let hash = 2166136261 ^ (Number(seed) >>> 0)
  const key = `daily:${Number(year) || 0}`
  for (let index = 0; index < key.length; index++) {
    hash ^= key.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

function roleOf(state) {
  return state?.character?.role ?? state?.character?.birthRole ?? 'farmer'
}

function householdTier(state) {
  const role = roleOf(state)
  const origin = state?.character?.originRole ?? state?.character?.birthRole ?? role
  if (ELITE_ROLES.has(role) || ELITE_ROLES.has(origin)) return 'elite'
  if (state?.character?.office?.status === 'serving') return 'elite'
  return 'commoner'
}

function seasonOf(state) {
  return state?.clock?.season ?? 'autumn'
}

function yearOf(state) {
  return state?.clock?.year ?? state?.world?.year ?? 0
}

function parentAlive(state, id) {
  return Boolean(state?.people?.[id] && state.people[id].dead !== true)
}

function spouseAlive(state) {
  const id = state?.household?.partnerId
  return Boolean(id
    && state?.people?.[id]
    && state.people[id].dead !== true
    && state?.world?.flags?.widowed !== true)
}

function livingChildAges(state) {
  const ages = childAgesOf(state)
  const children = state?.household?.children ?? []
  return ages.filter((age, index) => {
    const person = state?.people?.[children[index]]
    return age >= 0 && person?.dead !== true
  })
}

function childBetween(state, minAge, maxAge) {
  return livingChildAges(state).some(age => age >= minAge && age <= maxAge)
}

// 只有能拿到真实年份、能判断存亡时才放行；任何一条 when 抛错都按不命中处理。
function safeWhen(vignette, state) {
  try {
    return typeof vignette.when !== 'function' || vignette.when(state) === true
  } catch {
    return false
  }
}

const TEXT = {
  'daily-salt-pickle-pre758': '入冬前，家里把园里最后一畦蔓菁洗净入瓮，撒上市上买来的盐，压一块河石，一冬的菜便有了着落。',
  'daily-salt-pickle-post758': '盐价一年贵过一年，瓮里只薄薄撒一层，蔓菁腌得发酸，喝粥时夹两筷，也算尝着咸味，坛底那点卤水还留着。',
  'daily-hemp-cloth-winter': '妇人夜里就着一盏油灯织麻布，机杼声一直响到二更，赶在落雪前给一家老小裁出过冬的厚衫，剩下的布头收在柜底。',
  'daily-hemp-shoes': '灯下纳麻鞋，针脚密密走一圈，鞋底垫上旧布，清早下地不冻脚，回来时鞋帮沾满薄霜，烤干了还能再穿一冬。',
  'daily-old-quilt': '入冬把旧袄拆开，絮上今年新麻与晒过的旧绵，针脚虽粗，穿在身上到底比单衣暖些，夜里盖着也不透风。',
  'daily-thatch-roof': '秋雨连下三日，屋角漏成一条线，一家人趁晴上房，把旧茅草换下，压上几捆新草，屋里才不再滴水。',
  'daily-firewood': '天晴时到村后坡上拾枯枝，背回来码在屋檐下，夜里烧一灶，炕上便有了热气，一冬的柴也算有了着落。',
  'daily-charcoal-elite': '入冬前，庄上买下南山薪炭，暖阁里炭火压得低低的，窗外雪落无声，屋里只闻茶汤轻沸，下人只在廊下候着。',
  'daily-peddler': '货郎摇着小鼓进村，担子里有针线、木梳与一小包糖饧，孩子们围了半圈，却只看看便散，货郎也不恼。',
  'daily-market-sell-grain': '秋粮下场，挑一担粟去集上，换了盐与粗布，回来时担子轻了，心里却盘算着明年的种子，一路没怎么说话。',
  'daily-potter-sell-jars': '窑户把新出的瓮罐摆到集口，拿手背敲一敲听声，卖得几文钱，先籴一斗粟回家，又盘算下一窑的柴够不够。',
  'daily-soldier-rations': '营里发下冬粮，军士把粟米分装进布袋，留一份托同乡捎回村里，自己只留够吃的，说家里比他更紧。',
  'daily-teacher-fee': '塾里收了新学童，家长提来一篮枣与几升粟作束脩，塾师推让一回，仍旧收下，说开春再添两张矮案。',
  'daily-elite-rent-silk': '秋收后，庄客把租粟与绢帛送到仓院，管事逐斗过秤，主家只在廊下看着，偶尔问一句，管事答得极恭敬。',
  'daily-curfew-rush': '集上多耽搁了一会儿，暮鼓从城门楼传来，他挑起担子就往外赶，生怕坊门下了闩，今夜回不了村，脚步一直没敢停。',
  'daily-curfew-inn': '赶到城门时鼓声已绝，只得在城外草店歇一夜，草铺上翻来覆去，惦记着圈里还没饮的牛，天不亮就起身。',
  'daily-curfew-elite': '坊门将闭，车马在青石街上紧走，仆从先一步上前递了名帖，门吏点头，才赶在下闩前归宅，车里人这才松口气。',
  'daily-curfew-drum': '夜里听见街鼓一层层敲过去，一更、二更数得分明，屋里人便说，该吹灯了，明早还要起身，谁也不好再添灯。',
  'daily-herb-market': '集上药摊铺开麻布，柴胡、生姜、艾叶分作小堆，他蹲下拣了两把，拿油纸包好揣进怀里，说回去煎水喝。',
  'daily-ginger-soup': '受了风寒，妇人切几片生姜，添一把枣，在灶前煨成一碗热汤，看他喝下去，额上才渗出细汗，夜里也睡得沉些。',
  'daily-moxa': '腰腿酸寒得厉害，请村里老人来，拈一撮干艾点着，隔着姜片灸在膝上，屋里漫开一股艾烟，灸完膝盖松快不少。',
  'daily-doctor-elite': '入夜请医家过府诊脉，灯下写了方子，仆役提灯去抓药，回来在廊下小炉上慢慢煎着，药香散了半夜。',
  'daily-cough': '一冬咳得胸口发闷，夜里把枕头垫高些，妇人温一碗姜枣汤放在炕边，等凉了又去热，一家人都睡不踏实。',
  'daily-sprain': '秋收闪了腰，邻家送来一包草药，用粗布裹了热敷，歇了两日，才又能弯下腰去捆禾，到底没误了收成。',
  'daily-night-watch': '家里有人病着，夜里轮流守灯，药罐在炉上咕嘟响，窗外风紧，谁也没说困，只盼天亮前能退热，好歇一歇。',
  'daily-military-medic': '营里有人发热，军医煮了大锅草药，一人一碗分下去，苦得皱眉，却没人敢剩下，喝完又各自回帐，夜里睡得沉。',
  'daily-father-basket': '老父坐在檐下补箩筐，青篾在指间翻来翻去，补好一只便搁在脚边，说秋后还能再装两斗粟，竹屑落了一地。',
  'daily-mother-peas': '老母端一簸箕新豆坐在门槛上剥，豆荚落了一地，嘴里念叨着今年雨水匀，豆粒比往年饱，手边还搁着麻绳。',
  'daily-spouse-soup': '夜里归家，灶上还温着一碗汤饼，妇人听见门响，起身把碗往他面前推，说趁热吃了再睡，锅里还留着半碗。',
  'daily-spouse-ledger': '灯下两人对坐，把一年的花销一笔一笔算过，谁的鞋该换了，哪笔礼该还了，都记在心里，算完才吹灯。',
  'daily-spouse-summer': '夏夜院里铺一领旧席，两人摇着蒲扇驱蚊，说些东家长西家短，直到月上墙头才回屋，院里蚊子也少了些。',
  'daily-child-toddler': '幼童刚学会走路，追着院里的鸡跑，跌了一跤也不哭，爬起来拍拍手上的土，又笑嘻嘻地扑过去，大人在后头笑。',
  'daily-child-peddler': '听见村口货郎鼓响，小童扒着门缝往外看，手里攥着半块干饼，却不敢独自跑出去，只等大人回来，才肯回屋。',
  'daily-child-market': '少年头一回跟着去集上，提着竹篮跟在大人身后，学着看秤、认钱，回来时把篮里的盐抱得紧紧的，生怕洒了一粒。',
  'daily-child-chores': '天没亮，孩子就起来抱柴喂鸡，手脚冻得通红，大人唤他回屋暖一暖，他只说再添一把草就好，大人也不再催。',
  'daily-child-adult': '成年的儿子早已能独当一面，下地看铺都接在手里，老人在一旁看着，没说话，只把斗笠往上抬了抬，半晌才起身回家。',
  'daily-neighbor-fire': '清早灶里没了火种，妇人拿一把干草去隔壁借火，回来时顺手把邻家晒的衣裳也收了进来，两家原也不计较。',
  'daily-neighbor-roof': '东邻起屋上梁，半村人都来搭手，男人上梁，女人在院里烧水做饭，笑声一直传到村口，直到日头落山。',
  'daily-neighbor-sun': '冬日午后，几个老邻蹲在墙根晒太阳，说些旧年的收成与谁家娶妇，日头偏西才各自回屋，约好明日还来。',
  'daily-elite-neighbor': '邻庄送来一篮新摘的枣与两尾鱼，主家命人回了半匹绢，说都是老邻，不必这样客气，来人吃了盏茶才走。',
  'daily-spring-swallow': '开春燕子回来，在檐下衔泥筑巢，一家人进出都放轻了脚步，怕惊着那对旧客，巢也一年年旧了，却总有人住。',
  'daily-summer-wheat': '麦子登场，院里摊满新麦，石磙碾过，空气里全是麦秸的干香，孩子在上头打滚，大人也顾不上管，只顾翻场。',
  'daily-autumn-pounding': '秋夜院里传来捣衣声，一下一下，和着远处犬吠，妇人把一家人的冬衣捶得平平整整，好收进柜里，等天冷再穿。',
  'daily-winter-sweep': '一夜大雪封了门，清早起来先扫院径，从堂屋一直扫到柴门，扫出的雪堆在墙根，像一排矮矮的堤，等日头出来再化。',
  'daily-plough-blade': '老农蹲在院里磨犁头，磨石上溅着水星，刃口一点点亮起来，照得见檐下新抽的柳芽，今年又能省些力气。',
  'daily-potter-hands': '老窑工的手背上全是干了的泥纹，洗也洗不净，他摊开手看了看，说这双手还能再拉几年坯，说完又去转轮。',
  'daily-scholar-inkstone': '书房里旧砚添了水，墨慢慢化开，窗外的光落在纸上，塾师把昨日未写完的字又描了一遍，直到日影移过窗棂。',
  'daily-garden-prune': '庭中花木抽了新枝，仆役拿剪子细细修过，主家立在廊下看了半晌，说今年该多开几朵，仆役应声退下。',
  'daily-wall-mud': '秋后趁天干，和了泥把院墙的裂缝抹一遍，孩子蹲在旁边递草筋，弄得满手是泥，说等干透了再补一道。',
  'daily-lamp-wick': '夜里灯花爆了一下，妇人拿针把灯芯挑亮些，屋里便又暖黄起来，针线活也能再走几行，直到夜深才歇。',
}

const NOTES = {
  salt: '史实：乾元元年第五琦始立盐法，就山海井灶收榷其盐，官置吏出粜；榷价既贵，民间有以谷数斗易盐一升之叹。推演：盐价与腌菜厚薄随年份松紧，758 年以前只写市盐寻常。虚构：某户某瓮蔓菁与河石压菜的细节。',
  cloth: '史实：唐前期课户调随乡土所产绫绢絁布，输布者麻三斤，关内诸州亦以布麻充调。推演：夜织、纳鞋、拆旧袄絮麻绵是普通农户过冬的常事。虚构：灯下机杼与针脚的具体声响。',
  thatch: '史实：唐代关中乡居多以茅草覆屋，秋雨之后需及时换草压顶。推演：换草、拾柴、烧炕等取暖方式因家户贫富而异。虚构：一家人趁晴上房、压新草的细节。',
  charcoal: '史实：唐代长安与关中富室冬月用南山薪炭，设有炭市；暖阁与茶汤是上户过冬的寻常光景。推演：庶民拾枯枝、富室买炭，阶层用度判然有别。虚构：某庄暖阁炭火与雪夜的静景。',
  peddler: '史实：唐代村市有货郎担售针线、木梳、糖饧等小物，小鼓为招徕之号。推演：孩童围看而无力购买，是村口常见的日常。虚构：某村货郎与孩子们围看的具体情状。',
  market: '史实：唐代市以日中击鼓而会、日入前击钲而散，粟麦布盐是常见的乡集交易。推演：农户秋后粜粟换盐布，同时预留来年种粮。虚构：某户挑担赶集、盘算种子的心思。',
  potter: '史实：唐代窑户以卖器籴粮为生，器皿是乡集上的常货。推演：窑户现钱略多、口粮略少，须随烧随卖。虚构：某窑户敲瓮听声、先籴一斗粟的细节。',
  soldier: '史实：唐代军士冬衣冬粮由营司支给，同乡之间常互相捎带。推演：边地或行营的军士会把口粮省下寄回家里。虚构：某营分粮、托同乡捎带的场景。',
  teacher: '史实：唐代乡塾与家学并存，学童入塾常以枣粟等物为束脩。推演：塾师收下薄礼、维持清贫教读，是常见生计。虚构：某塾新收学童与家长送枣粟的细节。',
  eliteRent: '史实：唐代田庄租入以粟麦绢帛为主，管事逐斗过秤、登记入仓。推演：主家通常不亲自量斗，只在廊下过问。虚构：某庄秋收后仓院过秤的具体场面。',
  curfew: '史实：《唐律疏议》卷二十六规定闭门鼓后、开门鼓前行走为犯夜，笞二十；《唐六典》卷八载城门郎候晨昏击鼓而启闭。推演：赶集人闻暮鼓急赶出城，或不得已宿城外草店。虚构：某次赶集晚归、担心坊门下闩的具体经过。',
  curfewElite: '史实：唐代坊门按街鼓启闭，官宦富室归宅亦须赶在下闩之前。推演：有仆从先递名帖、门吏验看，方可入坊。虚构：某夜车马紧走、门吏点头的细节。',
  drum: '史实：唐长安街鼓报更，一更至五更以鼓声为节，坊门随之启闭。推演：普通人家以鼓声安排熄灯与起身。虚构：某户夜里数更、互相催促吹灯的家常话。',
  herb: '史实：唐代集上有药摊出售柴胡、生姜、艾叶等常用药材，太医署与民间医人并存。推演：庶民头疼发热多先买平价草药，或请村中老人施艾。虚构：某人在药摊前拣药、用油纸包好的细节。',
  ginger: '史实：生姜、枣、艾是唐代民间常见的驱寒之物，灶前煨汤是乡居习惯。推演：受风寒后先以姜枣汤发汗，再视轻重延医。虚构：某户妇人切姜添枣、看他喝下热汤的情景。',
  moxa: '史实：唐代针灸与艾灸并用，《旧唐书·经籍志》著录《黄帝针灸经》《灸经》等。推演：乡间请老人隔姜艾灸，是缺医少药时的常法。虚构：某次膝上艾灸、满屋艾烟的具体感受。',
  doctor: '史实：唐代有医家出诊、书方、抓药、煎剂的医疗流程，太医署掌医疗之法。推演：富室官宦可请医家过府，庶民多延请村医或自行采药。虚构：某府夜诊、廊下小炉煎药的细节。',
  cough: '史实：唐代冬月风寒咳嗽常见，姜枣汤是民间常用的温补之法。推演：久咳者夜间难眠，家人轮流温汤照看。虚构：某户垫高枕头、反复热汤的具体情形。',
  sprain: '史实：唐代民间以草药热敷、包扎处理闪挫腰伤，邻家互赠草药是乡里常态。推演：秋收负重最易闪腰，须歇工两日。虚构：某次用粗布裹药热敷、邻家送药的细节。',
  nightWatch: '史实：唐代家庭病中由家人轮流守夜、煎药，药罐与灯火是常见的夜间器物。推演：守夜者次日仍须劳作，故多沉默。虚构：某户夜里守灯、药罐咕嘟作响的场景。',
  militaryMedic: '史实：唐代军队设有军医与医药，营中发热常以大锅草药分饮。推演：军士虽嫌药苦，也不敢违令剩下。虚构：某营分药、众人皱眉的具体场面。',
  father: '史实：唐代家户以父家长为主，老父在堂时常做些补箩筐、晒谷种等轻活。推演：父母存亡决定家中是否还有这一层日常。虚构：某家老父檐下补筐、惦记秋后装粟的细节。',
  mother: '史实：唐代农家中老年妇人常承担剥豆、搓麻绳、晒谷等家务。推演：母亲在堂时，灶间与门槛边总有她的身影。虚构：某家老母剥豆、念叨雨水的家常话。',
  spouseSoup: '史实：唐代普通家庭以汤饼、粟粥为日常饭食，夜归留饭是夫妻间的常情。推演：配偶健在且未守寡时，才可能有灶上温饭的场景。虚构：某户夜里推碗、让趁热吃的对白。',
  spouseLedger: '史实：唐代家户一年有租税、礼往、衣鞋等开销，年末常由夫妻共同盘点。推演：算账时先顾鞋与礼，再顾其他。虚构：某户灯下对坐、一笔笔核账的细节。',
  spouseSummer: '史实：唐代夏夜乡居常在院里铺席乘凉，以蒲扇驱蚊。推演：夫妻闲话家长里短，是劳作之余少有的松快。虚构：某户夏夜说东家西家、月上墙头才回屋的情景。',
  childToddler: '史实：唐代农家幼童多在院中学步，追鸡逐犬是常见光景。推演：二至六岁孩童刚能行走，需大人看顾。虚构：某家幼童跌倒又爬起、笑嘻嘻扑鸡的细节。',
  childPeddler: '史实：唐代村口货郎以鼓声招徕，幼童常扒门张望而不敢独出。推演：二至六岁孩童活动范围限于院门附近。虚构：某家小童攥着干饼、从门缝往外看的情状。',
  childMarket: '史实：唐代少年渐随大人赶集，学习看秤、认钱、提篮。推演：七至十四岁是开始分担家事的年纪。虚构：某家少年头回赶集、把盐篮抱紧的细节。',
  childChores: '史实：唐代农家孩童七八岁便要做抱柴、喂鸡等轻活。推演：冬晨寒冷，大人仍会唤孩子回屋暖手。虚构：某家孩子冻红双手、说再添一把草的家常话。',
  childAdult: '史实：唐代成丁男子承担田间重活，扶犁、捆禾是基本农事。推演：十五岁以上子女已可独立下地或看铺。虚构：某家老人在一旁看儿子接手活计、抬斗笠的细节。',
  neighbor: '史实：《唐会要》卷八十三载乡里之间于婚嫁匮乏时互相资送，邻里借火、帮工也是日常。推演：借火种、起屋上梁、墙根晒太阳，都是村落里的人情往来。虚构：某村某户借火、上梁、晒太阳的具体场景。',
  eliteNeighbor: '史实：唐代官宦富室与邻庄同坊之间有时鲜、节礼往还，回赠绢帛是常见礼数。推演：礼尚往来须量力而行，过厚反显生分。虚构：某庄送枣送鱼、主家回绢的细节。',
  swallow: '史实：唐代关中民居檐下多燕子筑巢，春来秋去，人家视为旧客。推演：家中进出放轻脚步，是乡居人对燕子的爱护。虚构：某户开春看燕衔泥的具体情景。',
  wheat: '史实：唐代关中夏收以麦为主，麦登场后需摊晒、碾场。推演：麦秸干香与孩子在场上打滚，是收麦时节的日常。虚构：某家院里摊麦、石磙碾过的细节。',
  pounding: '史实：唐代妇女秋夜捣衣、捶打冬衣，以便浆洗平整。推演：捣衣声常与犬吠、夜风相伴。虚构：某户秋夜捣衣、一下一下的具体声响。',
  sweep: '史实：唐代乡居冬雪后先扫院径、再清柴门，雪堆墙根是常见处理。推演：扫雪既是通行之需，也是一家人的清晨活计。虚构：某户清早扫雪、雪堆像矮堤的比喻。',
  plough: '史实：唐代农户春耕前磨犁头、修农具，磨石与柳芽是春日庭院常见之物。推演：刃口磨亮才好破土。虚构：某家老农蹲在院里磨犁、水星溅起的细节。',
  potterHands: '史实：唐代窑工长期拉坯，手背留有洗不净的泥纹。推演：老窑工会以手况估量自己还能做几年。虚构：某窑工摊手看纹、说还能再拉几年坯的家常话。',
  scholar: '史实：唐代塾师与读书人以砚台、墨、纸为日常之物，旧砚添水研墨是读书前的常例。推演：窗光落在纸上，字须一笔笔描完。虚构：某塾师在书房补写昨日未竟之字的细节。',
  garden: '史实：唐代富室官宦庭院多植花木，有仆役修剪、浇灌。推演：主家看花、说今年该多开几朵，是闲居时的消遣。虚构：某府庭中修枝、廊下看花的具体场景。',
  wall: '史实：唐代乡居院墙多以土泥草筋筑成，秋后需抹缝修补。推演：和泥、递草筋是全家可搭手的活计。虚构：某户秋后抹墙、孩子弄得满手是泥的细节。',
  lamp: '史实：唐代夜间以油灯照明，灯芯需不时挑亮，灯花爆响是常见小事。推演：灯亮些，妇人便可多做几行针线。虚构：某户夜里挑灯芯、屋里重新暖黄的情景。',
}

const source = key => ({ ...SOURCES[key] })

export const dailyVignettes = [
  // 衣食冷暖与柴米盐布
  {
    id: 'daily-salt-pickle-pre758',
    category: 'livelihood',
    basis: 'inference',
    source: source('saltLaw'),
    historyNote: NOTES.salt,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: state => yearOf(state) < 758,
    text: () => TEXT['daily-salt-pickle-pre758'],
  },
  {
    id: 'daily-salt-pickle-post758',
    category: 'livelihood',
    basis: 'historical',
    source: source('saltPrice'),
    historyNote: NOTES.salt,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: state => yearOf(state) >= 758,
    text: () => TEXT['daily-salt-pickle-post758'],
  },
  {
    id: 'daily-hemp-cloth-winter',
    category: 'livelihood',
    basis: 'historical',
    source: source('clothTax'),
    historyNote: NOTES.cloth,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-hemp-cloth-winter'],
  },
  {
    id: 'daily-hemp-shoes',
    category: 'livelihood',
    basis: 'inference',
    source: source('clothTax'),
    historyNote: NOTES.cloth,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-hemp-shoes'],
  },
  {
    id: 'daily-old-quilt',
    category: 'livelihood',
    basis: 'inference',
    source: source('clothTax'),
    historyNote: NOTES.cloth,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-old-quilt'],
  },
  {
    id: 'daily-thatch-roof',
    category: 'livelihood',
    basis: 'inference',
    source: source('thatchRoof'),
    historyNote: NOTES.thatch,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-thatch-roof'],
  },
  {
    id: 'daily-firewood',
    category: 'livelihood',
    basis: 'inference',
    source: source('fuel'),
    historyNote: NOTES.thatch,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-firewood'],
  },
  {
    id: 'daily-charcoal-elite',
    category: 'livelihood',
    basis: 'inference',
    source: source('fuel'),
    historyNote: NOTES.charcoal,
    seasons: ['winter'],
    tiers: ['elite'],
    when: () => true,
    text: () => TEXT['daily-charcoal-elite'],
  },
  {
    id: 'daily-peddler',
    category: 'livelihood',
    basis: 'inference',
    source: source('marketLaw'),
    historyNote: NOTES.peddler,
    seasons: ['spring', 'summer', 'autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-peddler'],
  },
  {
    id: 'daily-market-sell-grain',
    category: 'livelihood',
    basis: 'inference',
    source: source('marketLaw'),
    historyNote: NOTES.market,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-market-sell-grain'],
  },
  {
    id: 'daily-potter-sell-jars',
    category: 'livelihood',
    basis: 'inference',
    source: source('marketLaw'),
    historyNote: NOTES.potter,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: state => roleOf(state) === 'potter',
    text: () => TEXT['daily-potter-sell-jars'],
  },
  {
    id: 'daily-soldier-rations',
    category: 'livelihood',
    basis: 'inference',
    source: source('military'),
    historyNote: NOTES.soldier,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: state => roleOf(state) === 'soldier' || state?.world?.flags?.['in-camp'] === true,
    text: () => TEXT['daily-soldier-rations'],
  },
  {
    id: 'daily-teacher-fee',
    category: 'livelihood',
    basis: 'inference',
    source: source('school'),
    historyNote: NOTES.teacher,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: state => roleOf(state) === 'teacher',
    text: () => TEXT['daily-teacher-fee'],
  },
  {
    id: 'daily-elite-rent-silk',
    category: 'livelihood',
    basis: 'inference',
    source: source('clothTax'),
    historyNote: NOTES.eliteRent,
    seasons: ['autumn'],
    tiers: ['elite'],
    when: () => true,
    text: () => TEXT['daily-elite-rent-silk'],
  },

  // 城门暮鼓宵禁与乡间求医
  {
    id: 'daily-curfew-rush',
    category: 'curfew-medical',
    basis: 'historical',
    source: source('fanYe'),
    historyNote: NOTES.curfew,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-curfew-rush'],
  },
  {
    id: 'daily-curfew-inn',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('gateRule'),
    historyNote: NOTES.curfew,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-curfew-inn'],
  },
  {
    id: 'daily-curfew-elite',
    category: 'curfew-medical',
    basis: 'historical',
    source: source('gateKey'),
    historyNote: NOTES.curfewElite,
    seasons: ['autumn'],
    tiers: ['elite'],
    when: () => true,
    text: () => TEXT['daily-curfew-elite'],
  },
  {
    id: 'daily-curfew-drum',
    category: 'curfew-medical',
    basis: 'historical',
    source: source('fanYe'),
    historyNote: NOTES.drum,
    seasons: ['winter'],
    tiers: ['commoner', 'elite'],
    when: () => true,
    text: () => TEXT['daily-curfew-drum'],
  },
  {
    id: 'daily-herb-market',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('medicine'),
    historyNote: NOTES.herb,
    seasons: ['spring', 'autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-herb-market'],
  },
  {
    id: 'daily-ginger-soup',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('medicine'),
    historyNote: NOTES.ginger,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-ginger-soup'],
  },
  {
    id: 'daily-moxa',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('moxa'),
    historyNote: NOTES.moxa,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-moxa'],
  },
  {
    id: 'daily-doctor-elite',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('medicine'),
    historyNote: NOTES.doctor,
    seasons: ['winter'],
    tiers: ['elite'],
    when: () => true,
    text: () => TEXT['daily-doctor-elite'],
  },
  {
    id: 'daily-cough',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('medicine'),
    historyNote: NOTES.cough,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-cough'],
  },
  {
    id: 'daily-sprain',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('moxa'),
    historyNote: NOTES.sprain,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-sprain'],
  },
  {
    id: 'daily-night-watch',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('medicine'),
    historyNote: NOTES.nightWatch,
    seasons: ['winter'],
    tiers: ['commoner', 'elite'],
    when: () => true,
    text: () => TEXT['daily-night-watch'],
  },
  {
    id: 'daily-military-medic',
    category: 'curfew-medical',
    basis: 'inference',
    source: source('medicine'),
    historyNote: NOTES.militaryMedic,
    seasons: ['autumn', 'winter'],
    tiers: ['commoner'],
    when: state => roleOf(state) === 'soldier' || state?.world?.flags?.['in-camp'] === true,
    text: () => TEXT['daily-military-medic'],
  },

  // 屋里人与老邻的家常相伴
  {
    id: 'daily-father-basket',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.father,
    seasons: ['spring', 'autumn'],
    tiers: ['commoner'],
    when: state => parentAlive(state, 'father'),
    text: () => TEXT['daily-father-basket'],
  },
  {
    id: 'daily-mother-peas',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.mother,
    seasons: ['summer', 'autumn'],
    tiers: ['commoner', 'elite'],
    when: state => parentAlive(state, 'mother'),
    text: () => TEXT['daily-mother-peas'],
  },
  {
    id: 'daily-spouse-soup',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('householdRites'),
    historyNote: NOTES.spouseSoup,
    seasons: ['winter'],
    tiers: ['commoner', 'elite'],
    when: state => spouseAlive(state),
    text: () => TEXT['daily-spouse-soup'],
  },
  {
    id: 'daily-spouse-ledger',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('householdRites'),
    historyNote: NOTES.spouseLedger,
    seasons: ['winter'],
    tiers: ['commoner', 'elite'],
    when: state => spouseAlive(state),
    text: () => TEXT['daily-spouse-ledger'],
  },
  {
    id: 'daily-spouse-summer',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('householdRites'),
    historyNote: NOTES.spouseSummer,
    seasons: ['summer'],
    tiers: ['commoner', 'elite'],
    when: state => spouseAlive(state),
    text: () => TEXT['daily-spouse-summer'],
  },
  {
    id: 'daily-child-toddler',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('householdRites'),
    historyNote: NOTES.childToddler,
    seasons: ['spring', 'summer'],
    tiers: ['commoner', 'elite'],
    when: state => childBetween(state, 2, 6),
    text: () => TEXT['daily-child-toddler'],
  },
  {
    id: 'daily-child-peddler',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('marketLaw'),
    historyNote: NOTES.childPeddler,
    seasons: ['spring', 'summer', 'autumn'],
    tiers: ['commoner'],
    when: state => childBetween(state, 2, 6),
    text: () => TEXT['daily-child-peddler'],
  },
  {
    id: 'daily-child-market',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('marketLaw'),
    historyNote: NOTES.childMarket,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: state => childBetween(state, 7, 14),
    text: () => TEXT['daily-child-market'],
  },
  {
    id: 'daily-child-chores',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.childChores,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: state => childBetween(state, 7, 14),
    text: () => TEXT['daily-child-chores'],
  },
  {
    id: 'daily-child-adult',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.childAdult,
    seasons: ['autumn'],
    tiers: ['commoner', 'elite'],
    when: state => childBetween(state, 15, 85),
    text: () => TEXT['daily-child-adult'],
  },
  {
    id: 'daily-neighbor-fire',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.neighbor,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-neighbor-fire'],
  },
  {
    id: 'daily-neighbor-roof',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.neighbor,
    seasons: ['spring'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-neighbor-roof'],
  },
  {
    id: 'daily-neighbor-sun',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.neighbor,
    seasons: ['winter'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-neighbor-sun'],
  },
  {
    id: 'daily-elite-neighbor',
    category: 'family-neighbor',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.eliteNeighbor,
    seasons: ['autumn'],
    tiers: ['elite'],
    when: () => true,
    text: () => TEXT['daily-elite-neighbor'],
  },

  // 岁时院落与器物微痕
  {
    id: 'daily-spring-swallow',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('seasonRites'),
    historyNote: NOTES.swallow,
    seasons: ['spring'],
    tiers: ['commoner', 'elite'],
    when: () => true,
    text: () => TEXT['daily-spring-swallow'],
  },
  {
    id: 'daily-summer-wheat',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('agriculture'),
    historyNote: NOTES.wheat,
    seasons: ['summer'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-summer-wheat'],
  },
  {
    id: 'daily-autumn-pounding',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('clothTax'),
    historyNote: NOTES.pounding,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-autumn-pounding'],
  },
  {
    id: 'daily-winter-sweep',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('thatchRoof'),
    historyNote: NOTES.sweep,
    seasons: ['winter'],
    tiers: ['commoner', 'elite'],
    when: () => true,
    text: () => TEXT['daily-winter-sweep'],
  },
  {
    id: 'daily-plough-blade',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('agriculture'),
    historyNote: NOTES.plough,
    seasons: ['spring'],
    tiers: ['commoner'],
    when: state => roleOf(state) === 'farmer',
    text: () => TEXT['daily-plough-blade'],
  },
  {
    id: 'daily-potter-hands',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('marketLaw'),
    historyNote: NOTES.potterHands,
    seasons: ['summer', 'autumn'],
    tiers: ['commoner'],
    when: state => roleOf(state) === 'potter',
    text: () => TEXT['daily-potter-hands'],
  },
  {
    id: 'daily-scholar-inkstone',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('academy'),
    historyNote: NOTES.scholar,
    seasons: ['spring', 'autumn'],
    tiers: ['commoner', 'elite'],
    when: state => roleOf(state) === 'teacher' || roleOf(state) === 'official' || state?.character?.study?.stage !== 'none',
    text: () => TEXT['daily-scholar-inkstone'],
  },
  {
    id: 'daily-garden-prune',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('seasonRites'),
    historyNote: NOTES.garden,
    seasons: ['spring'],
    tiers: ['elite'],
    when: () => true,
    text: () => TEXT['daily-garden-prune'],
  },
  {
    id: 'daily-wall-mud',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('neighborHelp'),
    historyNote: NOTES.wall,
    seasons: ['autumn'],
    tiers: ['commoner'],
    when: () => true,
    text: () => TEXT['daily-wall-mud'],
  },
  {
    id: 'daily-lamp-wick',
    category: 'seasonal-home',
    basis: 'inference',
    source: source('clothTax'),
    historyNote: NOTES.lamp,
    seasons: ['winter'],
    tiers: ['commoner', 'elite'],
    when: () => true,
    text: () => TEXT['daily-lamp-wick'],
  },
]

const PEACEFUL = {
  farmer: [
    '这一年地里活计按节气走，春种秋收，没敢误工，一家人围着灶台吃饭，心里踏实。',
    '这一年家里没病没灾，春里借的粮还上了，秋后添了一床旧褥，日子虽紧也还过得去。',
    '这一年无甚大灾，牛虽老了些，犁地还使得动，秋后添了半缸酱，日子慢慢往前过。',
  ],
  potter: [
    '这一年窑火没断，出的瓮罐在集上卖得动，换回粟米与盐，手上泥纹又深了一层。',
    '这一年坯场顺当，烧坏的不多，窑户把账一算，除去料钱，还能给家里添件厚衫。',
    '这一年雨水匀，柴草不贵，窑里烧了几窑好器，年根底下也敢给孩子买块糖饧。',
  ],
  wealthy: [
    '这一年庄上租入平稳，仓院里的粟与绢都按数收了，主家只嘱咐管事，冬里别短了佃户的粥。',
    '这一年田庄无大碍，铺面也还过得去，年节往来照旧，家里上下都盼着来年再宽裕些。',
    '这一年收成中平，租赋纳得齐整，主家把多余的粮借给几户老佃，说秋后还本就行。',
  ],
  gentry: [
    '这一年门第安稳，子弟读书未辍，宅里修了两处屋瓦，节下与亲友往还，面上过得去。',
    '这一年家中无病无讼，庄园里的租米按时送到，主母把年礼一份份备好，吩咐逐户送去。',
    '这一年清静，老宅的桂树开了两回，亲友来住过几日，临走时都说今年气色好。',
  ],
  official: [
    '这一年任上平稳，考课无过，俸禄虽薄，也够一家嚼用，只盼来年换个近处。',
    '这一年公文堆到年根，夜里常有灯火，好在家里诸事顺当，没让他分心。',
    '这一年官舍清冷，往来都是公事，年下收了家书，说家中诸事安顺，心里便安了。',
  ],
  soldier: [
    '这一年营里操练如常，身上没添新伤，冬衣发下来，夜里站岗也不那么冷了。',
    '这一年边地无警，闲时帮同袍修了营房，年下分到半只羊，大家围着火堆吃得很香。',
    '这一年军粮接得上，家书也到了两封，说村里收成还行，叫他不必挂念。',
  ],
  teacher: [
    '这一年学塾里添了几个蒙童，束脩虽薄，纸笔够用，年下把旧书又补了一补。',
    '这一年教书没有大错，孩子们的功课渐有起色，塾师心里高兴，多喝了两杯。',
    '这一年馆中清静，闲时整理旧稿，年根底下收了各家送来的枣与粟，够过一冬。',
  ],
}

const HARVEST = '这一年风调雨顺，场上多收了几斗粟，税钱按限纳清，入冬仓底是实的。'

const HARDSHIP = {
  drought: '这一年旱象重，收上来的粮不够吃，家里省着勺底度日，身子也熬瘦了一圈。',
  debt: '这一年进项紧，税钱与家用没能凑齐，里正的欠簿上又添了一笔。',
  repay: '秋后手头略宽，总算把前些年积下的旧税欠账填上了一截，夜里睡觉也踏实些。',
  illness: '入冬受了一场沉病，在炕上咳了半月才缓过劲来，开春前不敢再下地。',
}

function noteFlags(note) {
  return Array.isArray(note?.flags) ? note.flags.filter(flag => typeof flag === 'string') : []
}

export function formatYearHouseholdLine(state, note) {
  const flags = noteFlags(note)
  const has = keyword => flags.some(flag => flag.includes(keyword))
  if (has('关辅大旱') || has('缺粮')) return HARDSHIP.drought
  if (has('欠税') || has('门户用度亏空') || has('旧欠耗羡')) return HARDSHIP.debt
  if (has('清偿旧欠')) return HARDSHIP.repay
  if (has('病了一冬') || has('窑烟伤肺')) return HARDSHIP.illness
  if (has('收成好')) return HARVEST
  const role = roleOf(state)
  const lines = PEACEFUL[role] ?? PEACEFUL.farmer
  const year = Number.isFinite(note?.year) ? note.year : yearOf(state)
  return lines[((year % lines.length) + lines.length) % lines.length]
}

export function pickDailyVignette(state, year, usedIds = new Set()) {
  if (!state || !Number.isFinite(year)) return null
  const season = seasonOf(state)
  const tier = householdTier(state)
  const candidates = dailyVignettes.filter(vignette =>
    (vignette.tiers ?? []).includes(tier)
    && (!vignette.seasons || vignette.seasons.includes(season))
    && safeWhen(vignette, state))
  if (!candidates.length) return null
  const used = usedIds instanceof Set ? usedIds : new Set(usedIds ?? [])
  const start = dailyHash(state.seed, year) % candidates.length
  let chosen = candidates[start]
  for (let offset = 0; offset < candidates.length; offset++) {
    const candidate = candidates[(start + offset) % candidates.length]
    if (!used.has(candidate.id)) {
      chosen = candidate
      break
    }
  }
  return {
    id: chosen.id,
    year,
    age: state.character?.age ?? 0,
    season,
    category: chosen.category,
    text: chosen.text(state),
    basis: chosen.basis,
    historyNote: chosen.historyNote,
  }
}
