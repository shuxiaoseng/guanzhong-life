import { effect } from '../effect.js'
import { hasChild } from '../../events.js'

const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const obligation = value => effect('obligation', value)
const storyFocus = state => {
  if (state.character.role === 'potter') return '窑'
  if (state.character.role === 'teacher' || state.character.role === 'official') return '书箱'
  if (state.story?.line === 'study') return '书箱'
  if (state.story?.line === 'ox') return '牛'
  if (state.story?.line === 'water') return '水渠'
  return '田里的活'
}

// 历史事件不是背景数值，而是插进故事线的一幕。
// 每一幕解决后用 resume 回到原线；也可以 next 到一条短支线。
const contact = {
  story: true, interrupt: true, line: null, roles: ['farmer', 'potter'],
  priority: 100, weight: 0, maxPerLife: 1,
}

export const interruptStory = [
  {
    ...contact,
    id: 'story-war-755',
    roles: ['farmer', 'potter', 'wealthy', 'gentry'],
    places: ['关中', '河西'],
    requires: { year: 755, ageMin: 10 },
    chancePerLife: 0.55,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二一七',
      quote: '出内府钱帛，于京师募兵十一万，号曰天武军，旬日而集，皆市井子弟也。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html#p41',
    },
    historyNote: '天宝十四载十一月京师募兵、市井子弟旬日而集为史实；同书及《安禄山事迹》又记百姓“百年老公未尝见范阳兵马向南者”的忧惧。某户在县门听到消息、是否应募及归期为推演；富室捐财换护庄帖、闭庄囤粮，官宦子弟替官署筹办军需、护眷西行，均为到户推演；未满十八的富室与官宦子弟由家长主事，为本局约定；人物对白为虚构。',
    title: '县门外的募兵榜',
    text: {
      farmer: '县门外新贴了募兵榜。差役说京师已经募了十一万人，号天武军，市井子弟旬日就集齐了。茶摊上的老人摇头，说他活了这么大，没见过范阳的兵马往南走。粮价当天就涨了，路上有推车的、有送子的。你站在榜下，手里还攥着家里等钱用的口袋。',
      potter: '县门外新贴了募兵榜。你刚送完一窑碗盏，车上的绳还没解，就听见差役说京师已经募了十一万人，号天武军。茶摊上的老人摇头，说没见过范阳的兵马往南走。窑上的柴价和粮价一起涨，主顾都在观望。你站在榜下，想着窑里那批还没出火的坯。',
      wealthy: '县门外的募兵榜前挤满了人，赵伯从城里回来，说京师的仓廪和钱帛都拨了出去，市井子弟旬日就集了十一万。庄上的佃户问，今年租子还收不收；铺里的掌柜问，布帛要不要先囤。你手里攥着庄契和账钥匙，知道这一回捐财、闭庄还是观望，都要在几日里定下。',
      gentry: '父亲从官署带回消息，说范阳的兵马已经南下，京师正在募兵，内府的钱帛一车车拨出。家中书房里摊着告身、家谱和一叠未发的公文。官署要人筹办文书军需，西去的路上也需要人护送家眷。你站在阶下，听见门外有车马声，知道这一回不能只坐在书案前。',
    },
    options: [
      { id: 'heard', title: '只看了一眼，先回家', requires: { roles: ['farmer', 'potter'] }, days: 1, resume: true, outcome: '你把榜上的字记了个大概，回家把粮价的事说了。', effects: [flag('story-war-755'), flag('war-heard'), resource('food', -1)] },
      { id: 'stay', title: '留在村里，把粮藏好', requires: { roles: ['farmer', 'potter'] }, days: 3, resume: true, outcome: '你和邻人把粮袋挪进地窖，又轮流在村口守夜。县里的消息一天比一天乱。', effects: [flag('story-war-755'), flag('war-stayed'), flag('war-labor-short'), health(-1), ties(1)] },
      { id: 'enlist', title: '应募去，拿命换一份钱粮', requires: { roles: ['farmer', 'potter'], ageMin: 15 }, days: 2, next: 'story-war-service', outcome: '你在榜下按了手印，领了一份钱粮。回家交代时，母亲没有抬头。', effects: [flag('story-war-755'), flag('war-enlisted'), flag('in-camp'), resource('money', 2), resource('food', 1)] },
      { id: 'flee', title: '带家人往西走，先躲过兵灾', requires: { roles: ['farmer', 'potter'] }, days: 5, resume: true, outcome: '你们锁了门，往西走了几天。再回来时，村里的粮价已经换了一轮。', effects: [flag('story-war-755'), flag('war-fled'), resource('food', -1), resource('money', -1), ties(1)] },
      { id: 'kiln-bank', title: '压住窑火，把器坯藏进土窖', requires: { roles: ['potter'] }, days: 3, resume: true, outcome: '你把窑口封小，火压到只剩余温，又把未烧的坯搬进土窖。这一季的订单多半等不到了。', effects: [flag('story-war-755'), flag('war-kiln-banked'), resource('money', -1), health(-1)] },
      { id: 'wealthy-donate-755', title: '捐一笔财，换一张护庄帖', requires: { roles: ['wealthy'], ageMin: 18 }, days: 3, resume: true, outcome: '你让赵伯开仓点钱，又托人把捐输的数目报进县衙。护庄帖贴在门后，庄上的佃户那几日没有散。', effects: [flag('story-war-755'), flag('war-donated'), flag('wealthy-donate-755'), resource('money', -4), effect('reputation', { delta: 3 }), ties(2)] },
      { id: 'wealthy-hoard-755', title: '闭庄囤粮，先看兵势再动', requires: { roles: ['wealthy'], ageMin: 18 }, days: 4, resume: true, outcome: '你让庄门早关，仓房加锁，佃户来借粮也只推说没有。兵乱过去，仓里还有陈粟，门外的怨声也留了下来。', effects: [flag('story-war-755'), flag('war-hoarded'), flag('wealthy-hoard-755'), resource('food', 2), resource('money', 1), effect('reputation', { delta: -2 }), ties(-2)] },
      { id: 'gentry-draft-755', title: '替官署筹办文书军需', requires: { roles: ['gentry'], ageMin: 18 }, days: 4, resume: true, outcome: '你在官署帮着誊清军需文书，又把家里的纸墨送了一车去。案牍堆到年关，父亲的名字和你的一笔小字都留在簿上。', effects: [flag('story-war-755'), flag('gentry-draft-755'), resource('money', -2), stat('learning', 2), effect('office', { merit: 1 }), effect('reputation', { delta: 2 })] },
      { id: 'gentry-escort-kin-755', title: '护家眷往西避一避', requires: { roles: ['gentry'], ageMin: 18 }, days: 6, resume: true, outcome: '你护着母亲和家眷往西走，车马丢了一半，人没有散。到邻县落脚时，你才听说长安城里的消息又变了一回。', effects: [flag('story-war-755'), flag('war-fled'), flag('gentry-escort-kin-755'), resource('money', -2), resource('food', -1), health(-1), ties(2)] },
    ],
  },
  {
    id: 'story-war-service', story: true, line: null, roles: ['farmer', 'potter'],
    requires: { ageMin: 15 }, basis: 'inference',
    source: {
      title: '《资治通鉴》卷二一七',
      quote: '皆市井子弟也。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6361.html#p41',
    },
    historyNote: '募兵多为市井子弟、未经战阵为史实；一个农家子或窑户子在营中一冬的遭遇、是否逃归为游戏推演，对白为虚构。',
    title: '营里的一冬',
    text: '营里的饭是稀的，兵器是旧的。同伍的人有市井子弟，也有被征来的农家子和窑户子。第一场仗还没打，已经有人夜里逃走。你摸了摸贴身藏着的家里地址，想起县门外那张榜。',
    options: [
      { id: 'endure', title: '熬到开春，领了遣散的钱回家', days: 180, resume: true, outcome: '你熬过一冬，领了不多的钱，沿原路回家。村里有人没回来。', effects: [flag('in-camp', false), flag('war-served'), health(-3), resource('money', 2), stat('force', 1)] },
      { id: 'desert', title: '趁夜逃回去，不再吃这口粮', days: 180, resume: true, outcome: '你趁夜离营，绕小路回村。没人追来，但这个名字从此不能随便提。', effects: [flag('in-camp', false), flag('war-deserted'), health(-1), resource('food', -1), stat('ties', -1)] },
      { id: 'recapture', title: '留在行营，随军收复京师', requires: { ageMin: 16 }, days: 180, next: 'story-war-recapture', outcome: '你没有走。开春后队伍没有散，操演一天紧过一天。同伍的人开始议论，什么时候打回长安去。', effects: [flag('war-served'), flag('war-stayed-camp'), flag('in-camp'), health(-2), stat('force', 1)] },
    ],
  },
  {
    id: 'story-war-recapture', story: true, line: null, roles: ['farmer', 'potter'],
    requires: { ageMin: 16, year: 757 }, basis: 'inference',
    source: {
      title: '《资治通鉴》卷二二〇',
      quote: '癸卯，大军入西京。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6364.html#p5',
    },
    historyNote: '至德二载（757）九月癸卯官军入西京、百姓老幼夹道为史实；某军士在城下是登城、押粮还是约束同伍，为游戏推演，具体对白为虚构。',
    title: '收复长安城外',
    text: '队伍开到长安城外。城墙上还挂着叛军的旗，城下散着逃难时丢下的车和箱子。队正说，先登城的有赏，押粮入城的也不能乱。你握着兵器，听见前面有人喊了一声。',
    options: [
      { id: 'vanguard', title: '抢先登城，把名字留在军牒上', days: 10, next: 'story-war-aftermath', outcome: '你跟着先登的一队攀上城头，肩上挨了一下，脚却没有退。战后队正把你的名字记了下来。', effects: [flag('in-camp', false), flag('war-merit'), health(-12), stat('force', 2), effect('reputation', { delta: 4 })] },
      { id: 'convoy', title: '押粮入城，先让城里人吃上一口', days: 12, next: 'story-war-aftermath', outcome: '你押着一队粮车进城，沿街有人伸手，也有人只是看着。粮袋没有少，你的名字也没有少。', effects: [flag('in-camp', false), flag('war-supplied'), resource('food', 1), ties(1)] },
      { id: 'restrain', title: '入城先约束同伍，不许扰民', days: 10, next: 'story-war-aftermath', outcome: '你拉住两个要闯民宅的同伍，把刀横在门前。城里人隔着门缝看你们，没有出声。', effects: [flag('in-camp', false), flag('war-spared-civilians'), ties(2), effect('reputation', { delta: 3 })] },
    ],
  },
  {
    id: 'story-war-aftermath', story: true, line: null, roles: ['farmer', 'potter'],
    requires: { ageMin: 16 }, basis: 'inference',
    source: {
      title: '《资治通鉴》卷二二〇',
      quote: '战亡之家，给复二载。郡县来载租、庸三分蠲一。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6364.html#p39',
    },
    historyNote: '至德二载十二月战亡之家给复二载、郡县来年租庸三分蠲一为史实；某军士凭功放还或留镇长戍，为游戏推演，人物对白为虚构。',
    title: '收复之后',
    text: '长安收复了，营里开始点名。有人领了赏钱要回乡，有人被留下来守新复的军镇。队正把名册摊在案上，问你往后怎么打算。你想起家里的田或窑，也想起这一路没回来的同伍。',
    options: [
      { id: 'return', title: '凭功放还回乡，重拾旧业', days: 15, resume: true, outcome: '你把军中的赏钱缝进衣里，沿原路回去。村口的路没有变，田界和窑棚却都要重新认一遍。', effects: [flag('in-camp', false), flag('war-returned'), resource('money', 2), resource('food', 1), ties(1)] },
      { id: 'stay-camp', title: '留在军镇长戍，不再回旧业', days: 15, next: null, outcome: '你把旧农具或窑具托人带回，自己在军镇名册上按了手印。从此吃的是行营的粮，守的是新复的城。', effects: [flag('in-camp', false), flag('soldier-transferred'), effect('role', { id: 'soldier', tags: ['military', 'service'] }), resource('money', 1), effect('reputation', { delta: 2 })] },
    ],
  },
  {
    ...contact,
    id: 'story-tax-780',
    roles: ['farmer', 'potter', 'wealthy', 'gentry'],
    places: ['关中', '河西', '江南'],
    requires: { year: 780, ageMin: 18, registrationStatus: 'registered' },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《通典》卷六·赋税下',
      quote: '百姓及客等，约丁产，定等第，均率作，年支两税。夏税六月内纳毕，秋税十一月内纳毕。',
      url: 'https://zh.wikisource.org/zh-hans/通典/卷006',
    },
    historyNote: '建中元年（780）行两税、约丁产定等第、夏秋两限为史实；某户被评第几等、里正上门先后、隐瞒与请缓的后果为推演。富室按高户报庄铺或寄名远庄、官宦核报家产或引品官旧例交涉职田赐宅，为到户推演；品官优免范围待核；人物对白为虚构。',
    title: '簿子上的户等',
    text: {
      farmer: '里正带着新簿子进村，说从今年起按现居和家产定户等，夏、秋两回纳。他问了丁口、田亩和牲口，又看了看檐下的农具。旧簿子还摊在桌上，墨迹没有干。这一页写高写低，往后几年都照着算。',
      potter: '里正带着新簿子进窑棚，说从今年起按现居和家产定户等，夏、秋两回纳。他问了丁口、窑口和存器，又看了看棚下码着的瓮。旧簿子还摊在桌上，墨迹没有干。这一页写高写低，往后几年都照着算。',
      wealthy: '里正带着新簿子到庄上，说从今年起按现居和家产定户等，夏税六月、秋税十一月两回纳。他把田庄、城中铺面和存粮逐项问过，又看了看仓房与佃户名册。赵伯在旁低声说，远庄寄在族中名下，等第能压低些；可一旦查出，往后差科只会更重。你看着簿子上那一行空白，知道这一笔要落得明白。',
      gentry: '建中元年行两税，县里把品官之家也列入核报。里正送来新簿，问田产、职田、赐宅和家中丁口。父亲在任，宅里的旧例是职田与赐宅另算；可新法说约丁产定等第，旧例未必还照旧。你若带头核报，门第清名可保；若引旧例交涉，眼下能省一笔，日后却难说。',
    },
    options: [
      { id: 'register', title: '照实报丁口和田亩', requires: { roles: ['farmer', 'potter'] }, days: 2, resume: true, outcome: '里正一行行念，你点头，他落笔。你家的户等从此定在县里的册子上。', effects: [flag('two-tax-registered'), resource('money', -1), ties(1)] },
      { id: 'hide', title: '把新垦的坡地瞒下', requires: { roles: ['farmer', 'potter'] }, days: 2, resume: true, outcome: '你只报了旧田。里正没有多问，秋后那片坡地的收成留在了自家瓮里。', effects: [flag('two-tax-hidden-field'), resource('food', 1), stat('ties', -1)] },
      { id: 'plead', title: '请里正把户等写低些', requires: { roles: ['farmer', 'potter'] }, days: 2, resume: true, outcome: '里正没有立刻答应，只说先照旧等第报上去，秋后再看。', effects: [flag('two-tax-plea'), obligation({ id: 'two-tax-favor', kind: 'favor', creditor: 'lizheng', amount: 1, note: '请里正缓报户等', dueDay: 180 })] },
      { id: 'kiln-assess', title: '把窑口和存器折成旧产报上去', requires: { roles: ['potter'] }, days: 2, resume: true, outcome: '你报窑口旧、存器少，里正绕着窑棚看了一圈，最后照你说的写了。', effects: [flag('two-tax-kiln-assessed'), resource('money', -1), ties(1)] },
      { id: 'wealthy-tax-declare-780', title: '照实报庄铺，按高户纳两税', requires: { roles: ['wealthy'] }, days: 4, resume: true, outcome: '你让赵伯把田庄、铺面和存粮照实报上，户等定在高户。夏税秋税都比往年重，簿子上的字却写得清清楚楚。', effects: [flag('story-tax-780'), flag('wealthy-tax-declared-780'), resource('money', -3), resource('food', -2), ties(1), effect('reputation', { delta: 3 })] },
      { id: 'wealthy-tax-split-780', title: '远庄寄名族人，压低户等', requires: { roles: ['wealthy'] }, days: 4, resume: true, outcome: '你把远庄寄在族中一户名下，又在簿子上少写了几间铺面。户等果然压低一等，赵伯却把那张寄名契锁进了最里层。', effects: [flag('story-tax-780'), flag('wealthy-tax-split-780'), resource('money', 2), resource('food', 1), ties(-1), effect('reputation', { delta: -2 })] },
      { id: 'gentry-tax-lead-780', title: '带头核报家产，不苛避新法', requires: { roles: ['gentry'] }, days: 4, resume: true, outcome: '你把田产、职田和赐宅逐项报给里正，没有请人说话。户等定下后，宅里的用度紧了一截，县里的人却先记住了你的名字。', effects: [flag('story-tax-780'), flag('gentry-tax-lead-780'), resource('money', -2), ties(1), effect('office', { merit: 2 }), effect('reputation', { delta: 4 })] },
      { id: 'gentry-tax-cite-780', title: '引品官旧例，交涉职田赐宅优免', requires: { roles: ['gentry'] }, days: 4, resume: true, outcome: '你翻出父亲任官的旧牒，引品官职田赐宅的旧例与里正分说。簿子上暂按旧例注了一笔，里正说还要报上去再看。', effects: [flag('story-tax-780'), flag('gentry-tax-cite-780'), resource('money', 1), effect('office', { merit: 1 }), effect('reputation', { delta: -1 })] },
    ],
  },
  {
    ...contact,
    id: 'story-jingyuan-783',
    roles: ['farmer', 'potter', 'wealthy', 'gentry'],
    places: ['关中'],
    requires: { year: 783, ageMin: 15 },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二二八',
      quote: '今泾军以犒赐不丰，遽有披猖，使乘舆播越。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6372.html#p42',
    },
    historyNote: '建中四年（783）十月泾原兵过浐水，因犒师薄而倒戈，德宗出奔奉天，见《通鉴》卷二二八；某村听到消息、卖粮遇盘查、投亲半月为推演。富室暗筹粮资送往行在或破财打点过境兵马，官宦间道奔赴奉天或闭门拒伪署，为到户推演；人物对白为虚构。',
    title: '从县城带回来的消息',
    text: {
      farmer: '去县城卖柴的人带回消息：泾原的兵在长安闹起来，天子出了城，往奉天去了。村里有人套车往外走，也有人往地窖里搬粮。里正只说各家看好门户，别往大道上去。你听见远处有车轴响，没敢出门。',
      potter: '去县城送器的人带回消息：泾原的兵在长安闹起来，天子出了城，往奉天去了。窑棚里还有一窑没出火的器，主顾的定钱已经收了。里正只说各家看好门户，别往大道上去。你听见远处有车轴响，先去看窑门。',
      wealthy: '泾原的兵在长安倒戈，天子出奔奉天的消息传到庄上。县令派人来借粮，说是送往行在；过境的兵马又另有人来打点，话里带着刀。赵伯把仓钥匙和铺面的现钱都摆在案上。暗筹粮资送往奉天，能换一份忠义的名声；破财打点过境兵马，能保庄门一时。两条路都要动家底。',
      gentry: '泾原兵变，天子出奔奉天。父亲随驾与否，家里还没有准信。官道上尽是兵马，宅中有人劝你闭门称疾，也有人劝你间道奔赴行在。告身还在箱中，若携它上路，遇上乱兵便是一道催命符；若留在宅里，伪署的征召迟早会到门前。你在灯下把告身看了又看，天快亮了。',
    },
    options: [
      { id: 'stay', title: '留村，把粮挪进地窖', requires: { roles: ['farmer', 'potter'] }, days: 2, resume: true, outcome: '你把粮袋挪到地窖最里头，又用柴草盖住窖口。夜里几个后生轮流守路口。', effects: [flag('jingyuan-stayed'), stat('ties', 1), health(-1)] },
      { id: 'grain', title: '装一车粮，趁乱进城换钱', requires: { roles: ['farmer', 'potter'], minResource: { food: 2 } }, days: 3, resume: true, outcome: '城门口盘查得紧，你把粮卸给一个老主顾，价钱比平日高。回村时绕开了有兵的道。', effects: [resource('food', -2), resource('money', 3), health(-2), flag('jingyuan-grain-run')] },
      { id: 'kin', title: state => hasChild(state) ? '带孩子去邻县亲戚家挤几日' : '去邻县亲戚家挤几日', requires: { roles: ['farmer', 'potter'] }, days: 12, resume: true, outcome: state => hasChild(state) ? '亲戚家的灶房也挤，你们铺了草席。回来时田里的活已经落下十几天。' : '亲戚家的灶房也挤，你在灶边铺了草席。回来时田里的活已经落下十几天。', effects: [resource('food', -1), stat('ties', 1), flag('jingyuan-sheltered-kin'), health(-1)] },
      { id: 'kiln-hide', title: '先把器坯和存器藏进土窖', requires: { roles: ['potter'] }, days: 2, resume: true, outcome: '你和家人把成器裹上草，坯子码进土窖，窑门用土封了。能不能保住这一窑，只能等乱兵过去再说。', effects: [flag('jingyuan-kiln-hidden'), resource('money', -1), health(-1)] },
      { id: 'wealthy-jingyuan-supply-783', title: '暗筹粮资，绕小路送往奉天', requires: { roles: ['wealthy'] }, days: 6, resume: true, outcome: '你让赵伯把仓里的粟和铺面的现钱分作几批，绕小路送往奉天。车队回来时少了两辆，押车的人说，行在的粮价已经高得吓人。', effects: [flag('story-jingyuan-783'), flag('jingyuan-supply-783'), flag('jingyuan-elite-loyal'), resource('food', -3), resource('money', -4), ties(2), effect('reputation', { delta: 5 })] },
      { id: 'wealthy-jingyuan-bribe-783', title: '破财打点过境兵马，保庄', requires: { roles: ['wealthy'] }, days: 4, resume: true, outcome: '你备了钱帛和酒食，打点过境的兵马。庄门没有破，仓里的粮却少了一截。带队的军官收了东西，只说往后还会再来。', effects: [flag('story-jingyuan-783'), flag('jingyuan-bribe-783'), flag('jingyuan-elite-kept'), resource('money', -5), resource('food', -1), health(-1), effect('reputation', { delta: -2 })] },
      { id: 'gentry-jingyuan-fengtian-783', title: '间道奔赴奉天，扈从守节', requires: { roles: ['gentry'] }, days: 8, resume: true, outcome: '你揣着告身，沿山间小路往奉天去，走了几夜才赶上行在的队伍。验过身份，有人把你编进随驾的文吏里，案牍当夜就堆到了手边。', effects: [flag('story-jingyuan-783'), flag('jingyuan-fengtian-783'), flag('jingyuan-elite-loyal'), resource('money', -2), health(-3), stat('learning', 1), effect('office', { merit: 2 }), effect('reputation', { delta: 4 })] },
      { id: 'gentry-jingyuan-refuse-783', title: '闭门称疾，拒伪署待收京', requires: { roles: ['gentry'] }, days: 6, resume: true, outcome: '你闭门称疾，把告身藏进书箱，拒了伪署的征召。来人去了又回，你只让老仆回话，说病重不能见客。收京的消息传来时，你才把门打开。', effects: [flag('story-jingyuan-783'), flag('jingyuan-refuse-783'), flag('jingyuan-elite-kept'), resource('food', -1), health(-1), ties(1), effect('reputation', { delta: 2 })] },
    ],
  },
  {
    ...contact,
    id: 'story-locust-784',
    places: ['关中', '北方'],
    requires: { year: 784, ageMin: 10 },
    chancePerLife: 0.55,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二三一',
      quote: '蝗徧远近，草木无遗，惟不食稻，大饥，道殣相望。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6375.html#p64',
    },
    historyNote: '兴元元年（784）蝗遍远近、草木无遗、大饥为史实；某户扑蝗、抢收、借粮的具体后果为推演，对白为虚构。',
    title: '蝗虫过田',
    text: {
      farmer: '蝗虫来得像一阵灰雨。先是田埂上的草，再是粟叶，最后连仓边的簸箕都落满了。邻人敲着铜盆赶，赶不走；老人说，蝗虫不吃稻，可这里没有稻。你站在田里，脚下是嚼碎的叶子和空壳。',
      potter: '蝗虫来得像一阵灰雨。窑棚外的草先被啃光，柴堆上也落了一层。粮价一天一涨，来买瓮的人却多了，都说得买个大器存粮。可柴也贵了，烧一窑的本钱比上月高出一截。你站在窑口，手里还攥着没烧的坯。',
    },
    options: [
      { id: 'fight', title: '带家人下田扑蝗，能救一垄是一垄', days: 3, resume: true, outcome: '你们在田里扑了几天，救下靠水的一小片。剩下的田只剩秆。', effects: [health(-2), resource('food', 1), flag('locust-fought'), stat('ties', 1)] },
      { id: 'borrow', title: '先向邻家借粮，把这个冬天熬过去', days: 2, resume: true, outcome: '邻家借给你一袋粮。你把数目记在门后，知道明年要先还这一笔。', effects: [resource('food', 2), obligation({ id: 'locust-grain-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 2, note: '蝗年借粮', dueDay: 120 }), flag('locust-borrowed')] },
      { id: 'leave', title: '锁门去别处找活，等蝗过去', days: 10, resume: true, outcome: '你把田托给兄弟，去县里做短工。回来时田里只剩蝗虫咬过的秆。', effects: [resource('food', -1), flag('locust-left-field'), stat('ties', 1)] },
      { id: 'kiln-stop', title: '柴贵，先停火，把没烧的坯盖住', requires: { roles: ['potter'] }, days: 3, resume: true, outcome: '你把窑火撤了，用湿席把坯盖严。存粮的瓮价还会再涨，可这一窑的本钱实在烧不起。', effects: [flag('locust-kiln-stopped'), resource('money', -1), stat('ties', 1)] },
    ],
  },
  {
    ...contact,
    id: 'story-drought-790',
    places: ['关中', '江南'],
    requires: { year: 790, ageMin: 10 },
    chancePerLife: 0.45,
    basis: 'historical',
    source: {
      title: '《新唐书》卷三五·五行二',
      quote: '六年春，关辅大旱，无麦苗。',
      url: 'https://ancient-china-books.github.io/xintangshu/OEBPS/Text/4151.html#p183',
    },
    historyNote: '贞元六年（790）春关辅大旱、无麦苗为史实；争水次序据《唐六典》卷七“凡用水自下始”、卷二三渠长斗门“均其灌溉”。某户守渠、挖井、离乡的后果为推演。',
    title: '渠里只剩一线水',
    text: {
      farmer: '贞元六年春，关辅没下过一场透雨，麦苗没长起来。上游渠口有人日夜守着，轮到下游只剩一线水。井边也排着队，有人说再旱下去，井底也要见泥。田里的裂缝能塞进一根手指。',
      potter: '贞元六年春，关辅没下过一场透雨，井边的队伍从清早排到天黑。和泥要水，窑工喝水也要水，窑棚里的存水只够再撑两日。上游渠口有人日夜守着，下游连一线水都难轮到。你看着干裂的泥堆，知道这一窑不能照原样烧了。',
    },
    options: [
      { id: 'water', title: '守住上游渠口，先浇自家田', days: 2, resume: true, outcome: '你把水引进自家垄里，守到天亮。下游的人来问，你没有让。苗活了，两家的来往也断了。', effects: [health(-2), stat('ties', -2), flag('drought-took-water'), flag('water-right-claimed')] },
      { id: 'well', title: '在院里往下挖一口井', requires: { minResource: { money: 1 } }, days: 6, resume: true, outcome: '挖到一人多深才见水，井台用碎砖砌好。邻家也来打水，你立在井边说，先紧着各家的苗。', effects: [resource('money', -1), health(-3), flag('dug-well'), flag('well-water-right')] },
      { id: 'leave', title: '锁门离乡，去有水的地方找活', days: 20, resume: true, outcome: '你把农具寄在邻家，锁了门。走到半路回头，村里的树只剩一个影子。', effects: [resource('food', -1), health(-1), stat('ties', 1), flag('drought-left-village')] },
      { id: 'kiln-cut', title: '井水先紧着人喝，这一窑减半', requires: { roles: ['potter'] }, days: 4, resume: true, outcome: '你把和泥的水减了一半，坯少做了一批，窑工的水却没有断。出窑的器不如往年齐整。', effects: [flag('drought-kiln-cut'), resource('money', -1), health(-1)] },
    ],
  },
  {
    ...contact,
    id: 'story-flood-792',
    places: ['江南', '北方'],
    requires: { year: 792, ageMin: 10 },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《唐会要》卷七七·水灾',
      quote: '应诸州百姓，因水不能自存者，委宣抚使赈给；死者各加赐物。',
      url: 'https://zh.wikisource.org/zh-hans/唐會要/卷077',
    },
    historyNote: '贞元八年（792）秋江淮至河朔大水、溺死二万余人，见《新唐书》卷三六·五行三；《通鉴》卷二三四记陆贽请遣使赈抚；《唐会要》卷七七记宣抚使赈给。领赈、修屋、投亲到户细节为推演。',
    title: '水退之后领不领赈',
    text: {
      farmer: '大水退下去，屋基还泡在泥里，田里的苗已经烂了。县里贴出告示，说宣抚使下来赈给，要先报户名。也有人说，高处的亲戚家还能挤一挤，只是这一走，田就没人看了。邻家在墙上划了一道水痕，比去年高出半尺。',
      potter: '大水退下去，窑棚的土墙塌了一角，码在棚下的坯泡成了泥。县里贴出告示，说宣抚使下来赈给，要先报户名。也有人说，高处的亲戚家还能挤一挤，只是这一走，窑就没人看了。邻家在窑棚柱上划了一道水痕，比去年高出半尺。',
    },
    options: [
      { id: 'relief', title: '报上户名，排队领赈', requires: { registrationStatus: 'registered' }, days: 2, resume: true, outcome: '你在县衙前排了半日，按户领到一斗多粟。宣抚使的人还在簿上记了你家损田的亩数。', effects: [resource('food', 2), flag('relief-registered'), stat('ties', 1)] },
      { id: 'repair', title: '先借钱把塌的一角屋垒起来', requires: { minResource: { money: 1 } }, days: 4, resume: true, outcome: '你和邻人换工，把冲塌的一角墙重新垒起。屋顶补好那晚又下雨，屋里没有再进水。', effects: [resource('money', -1), health(-2), stat('ties', 1), flag('house-repaired'), obligation({ id: 'flood-repair-loan', kind: 'money-loan', creditor: 'neighbor', amount: 1, note: '修屋借邻家钱', dueDay: 180 })] },
      { id: 'kin', title: state => hasChild(state) ? '带孩子去高处亲戚家挤一挤' : '去高处亲戚家挤一挤', days: 15, resume: true, outcome: state => hasChild(state) ? '亲戚家的灶房也挤，你们搭了铺。水退后回来，田里的淤泥盖过脚面，界石也找不着了。' : '亲戚家的灶房也挤，你在灶边搭了铺。水退后回来，田里的淤泥盖过脚面，界石也找不着了。', effects: [resource('food', -1), stat('ties', 1), flag('flood-sheltered-kin'), flag('field-boundary-lost')] },
      { id: 'kiln-rescue', title: '先抢出没泡透的坯，再把湿泥重练', requires: { roles: ['potter'] }, days: 4, resume: true, outcome: '你从泥里抢出几排还没散架的坯，湿泥摊在棚下重练。塌掉的土墙要等天晴，这一季的窑期已经误了。', effects: [flag('flood-kiln-rescued'), resource('money', -1), health(-2), stat('craft', 1)] },
    ],
  },
  {
    ...contact,
    id: 'story-fall-756',
    roles: ['farmer', 'potter', 'wealthy', 'gentry'],
    places: ['关中'],
    requires: { year: 756, ageMin: 10, notFlag: 'war-enlisted' },
    chancePerLife: 0.5,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二一八',
      quote: '潼关既败，于是河东、华阴、冯翊、上洛防御使皆弃郡走，所在守兵皆散。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6362.html#p9',
    },
    historyNote: '至德元载（756）六月潼关失守、败兵散入关中为史实；某村是守窖还是避山、窑户是否被封窑或征发砖瓦，为游戏推演。富室组织庄丁守寨或散粮入山，官宦携告身奔赴行在或易服拒伪署，同为到户推演；人物对白为虚构。',
    title: '溃兵到了县界',
    text: {
      farmer: '从潼关方向退下来的兵散在县界上，有人丢盔，有人还背着旗。村里传话说长安已经丢了，天子往西去了。里正让各家把粮藏好，不要往大道上走。你看着场院上还没收完的粟，听见远处有马蹄声。',
      potter: '从潼关方向退下来的兵散在县界上，有人丢盔，有人还背着旗。县里传话说长安已经丢了，天子往西去了。窑棚的柴被人抱走几捆，主顾也不来了。里正让各家看好门户，你看着还没出火的窑，听见远处有马蹄声。',
      wealthy: '潼关败下来的兵散在县界，长安失守的话一天比一天真。庄上的佃户把粮袋往地窖里挪，几个后生问要不要闭寨。赵伯说，庄墙还能挡一阵，仓里的陈粮却只够分给旧佃。你看着场院上没打完的粟，又看了看城中铺面送来的急信，守寨与散粮只能先选一样。',
      gentry: '潼关失守的消息传到宅里，父亲还在官署未归。母亲让人把告身、家谱和几卷旧书收进箱笼，门外已有易服逃难的邻人。往西去行在，路远而险；留在宅中，就要面对入城的叛军和伪署的征召。你摸着书房门上的铜环，知道这一次的选择，往后会写进家史。',
    },
    options: [
      { id: 'cellar', title: '把粮和值钱的东西藏进地窖', requires: { roles: ['farmer', 'potter'] }, days: 2, resume: true, outcome: '你和家人把粮袋、钱串和几件好器挪进地窖，上面压了柴草。夜里有人敲门，你们没有应。', effects: [flag('story-fall-756'), flag('fall-hid-756'), resource('food', -1), stat('ties', 1)] },
      { id: 'hills', title: '带上家人往山里避几日', requires: { roles: ['farmer', 'potter'] }, days: 8, resume: true, outcome: '你们只带了口粮和一件旧衣，往山里走了两天。回来时院门开着，粮少了一袋，人都在。', effects: [flag('story-fall-756'), flag('fall-fled-756'), resource('food', -1), health(-1), stat('ties', 1)] },
      { id: 'kiln-seal', title: '封窑藏器，把火种留在灶里', requires: { roles: ['potter'] }, days: 3, resume: true, outcome: '你把窑门用土封了，成器埋进窑棚后的土坑，灶里留了一点火种。窑一时烧不成，器却还在。', effects: [flag('story-fall-756'), flag('fall-kiln-sealed-756'), resource('money', -1), health(-1)] },
      { id: 'tile-corvee', title: '应下砖瓦差事，换一份口粮', requires: { roles: ['potter'], ageMin: 15 }, days: 5, resume: true, outcome: '县里要修寨墙，收砖瓦也收人。你把存着的砖瓦交了一部分，换回一袋口粮和一句“往后再说”的欠话。', effects: [flag('story-fall-756'), flag('fall-corvee-756'), resource('food', 1), resource('money', 1), health(-2)] },
      { id: 'wealthy-fortify-756', title: '点起庄丁，闭门守寨', requires: { roles: ['wealthy'] }, days: 4, resume: true, outcome: '你把庄丁点到墙下，分班守夜，又把仓门和井台都上了锁。乱兵从大道过去，庄墙没有破，佃户却有几家被挡在门外。', effects: [flag('story-fall-756'), flag('fall-fortified-756'), flag('fall-elite-756'), resource('money', -2), health(-1), ties(2), effect('reputation', { delta: 2 })] },
      { id: 'wealthy-scatter-756', title: '散陈粮安佃户，再带家人入山', requires: { roles: ['wealthy'] }, days: 6, resume: true, outcome: '你开仓把陈粮分给旧佃，让他们各带口粮入山。庄子空了，人却大多活着。回来时仓房见底，院里的门板也少了几扇。', effects: [flag('story-fall-756'), flag('fall-fled-756'), flag('fall-elite-756'), flag('wealthy-scatter-756'), resource('food', -3), health(-1), ties(3)] },
      { id: 'gentry-follow-court-756', title: '携告身奔赴行在', requires: { roles: ['gentry'] }, days: 8, resume: true, outcome: '你把告身缝进衣里，随最后一批官眷往西走。到行在时鞋底已经磨穿，验过告身，才有人给你一碗热汤。', effects: [flag('story-fall-756'), flag('fall-fled-756'), flag('fall-elite-756'), flag('gentry-follow-court-756'), resource('money', -2), health(-2), effect('office', { merit: 1 }), effect('reputation', { delta: 2 })] },
      { id: 'gentry-hide-identity-756', title: '易服隐匿，拒伪署征召', requires: { roles: ['gentry'] }, days: 5, resume: true, outcome: '你换上短衣，把告身藏进书箱夹层，闭门不接外客。伪署的人来过两回，你都称病不见。长安收复前，你一步没有出坊。', effects: [flag('story-fall-756'), flag('fall-hid-756'), flag('fall-elite-756'), flag('gentry-hide-identity-756'), resource('food', -1), health(-1), effect('reputation', { delta: 1 }), ties(1)] },
    ],
  },
  {
    ...contact,
    id: 'story-recovery-757',
    roles: ['farmer', 'potter', 'wealthy', 'gentry'],
    places: ['关中'],
    requires: {
      year: 757, ageMin: 10,
      any: [{ flag: 'war-fled' }, { flag: 'fall-fled-756' }, { flag: 'war-served' }, { flag: 'fall-elite-756' }],
    },
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二二〇',
      quote: '战亡之家，给复二载。郡县来载租、庸三分蠲一。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6364.html#p39',
    },
    historyNote: '至德二载（757）收复长安、十二月给复战亡之家并蠲减来年租庸为史实；某户返乡认田界、窑户重开冷窑的经过为游戏推演。富室招旧佃减租复耕、官宦呈验告身清白文状，为到户推演；人物对白为虚构。',
    title: '回村认界，重开冷窑',
    text: {
      farmer: '官军收复长安的消息传到县里，逃出去的人陆续回来了。田界石被人挪过，地头的树也少了一棵。县门贴出减免租庸的告示，说战亡之家给复二载。你站在自家地头，先蹲下去摸了摸土。',
      potter: '官军收复长安的消息传到县里，逃出去的人陆续回来了。窑棚塌了半边，窑门还封着，土缝里长出草。县门贴出减免租庸的告示，说战亡之家给复二载。你站在冷窑前，先伸手试了试窑壁的温度。',
      wealthy: '官军收复长安的告示贴到县门，逃出去的人陆续回来。庄墙塌了一段，佃户的名册被雨泡皱，城中铺面的门板也少了两扇。赵伯问，是先招旧佃减租复耕，还是先修铺面把货摆出来。县里说战亡之家给复二载，郡县来年租庸三分蠲一，你看着荒了的田和空了的仓，得先定一个次序。',
      gentry: '官军收复长安，宅里的旧仆先回来扫院。父亲托人带回口信，说行在正在核验百官告身，凡曾受伪署者都要自陈。书房里的书卷散了一半，告身还压在箱底。你若要重理门户，就得先去县里呈验告身与清白文状；若要等父亲回来，又怕迟了被人抢先议论。',
    },
    options: [
      { id: 'claim-field', title: '先把田界重新认一遍', requires: { roles: ['farmer'] }, days: 4, resume: true, outcome: '你请邻家和里正到场，把界石重新埋好。两家的地界各让出半步，往后少一桩争执。', effects: [flag('story-recovery-757'), flag('recovery-field-claimed'), resource('food', 1), stat('ties', 1)] },
      { id: 'reopen-kiln', title: '重开冷窑，先烧一窑粗器', requires: { roles: ['potter'] }, days: 8, resume: true, outcome: '你把窑门拆开，清了窑灰，先用剩柴烧一窑粗碗。火起来时，棚外站着几个看热闹的邻人。', effects: [flag('story-recovery-757'), flag('recovery-kiln-reopened'), resource('money', -1), health(-1), stat('craft', 1)] },
      { id: 'tax-relief', title: '去县里问清减免租庸的告示', requires: { roles: ['farmer', 'potter'], registrationStatus: 'registered' }, days: 2, resume: true, outcome: '你在县衙前挤了半日，抄回一张减免的条目。里正说，先按旧簿记着，秋后再说。', effects: [flag('story-recovery-757'), flag('recovery-tax-relief'), resource('money', 1), ties(1)] },
      { id: 'mutual-help', title: '先帮邻家把塌的屋角垒起来', requires: { roles: ['farmer', 'potter'] }, days: 5, resume: true, outcome: '你与邻家换工，把两家的破墙都补了一遍。自家的活落下几天，门口却多了几双肯搭手的手。', effects: [flag('story-recovery-757'), flag('recovery-mutual-help'), health(-1), stat('ties', 2)] },
      { id: 'wealthy-rebuild-estate-757', title: '招旧佃减租复耕，重开铺面', requires: { roles: ['wealthy'] }, days: 12, resume: true, outcome: '你把旧佃一户户请回庄上，先减租，再借种子，城中铺面也重新上了门板。头一季收成不厚，田埂上却重新有了人声。', effects: [flag('story-recovery-757'), flag('recovery-estate-rebuilt'), resource('money', -3), resource('food', 2), ties(4), effect('reputation', { delta: 3 })] },
      { id: 'gentry-clear-record-757', title: '呈验告身，重理旧宅书房', requires: { roles: ['gentry'] }, days: 6, resume: true, outcome: '你把告身、家状和这几年的公牍一并呈到县里，逐条说明未曾受伪署。文状批下来那天，你回宅扫了书房，把旧卷重新上架。', effects: [flag('story-recovery-757'), flag('recovery-record-cleared'), resource('money', -1), effect('office', { merit: 1 }), effect('reputation', { delta: 3 }), stat('learning', 1)] },
    ],
  },
  {
    ...contact,
    id: 'story-tibetan-763',
    roles: ['farmer', 'potter', 'wealthy', 'gentry'],
    places: ['关中'],
    requires: { year: 763, ageMin: 10 },
    chancePerLife: 0.4,
    basis: 'historical',
    source: {
      title: '《资治通鉴》卷二二三',
      quote: '吐蕃剽掠府库市里，焚闾舍，长安中萧然一空。',
      url: 'https://ancient-china-books.github.io/zizhitongjian/OEBPS/Text/6367.html#p12',
    },
    historyNote: '广德元年（763）十月吐蕃入长安、代宗幸陕州、郭子仪复京师为史实；京畿民户闭户、留客或护货西避为游戏推演。富室开庄收留佃户乡邻、官宦护家藏书卷与告身出坊，为到户推演；人物对白为虚构。',
    title: '西边的马队',
    text: {
      farmer: '西边来的马队过了渭水，县里一夜之间全是关门的声音。有人说天子去了陕州，也有人说郭令公正在收兵。邻家来问能不能在你家柴房挤两日，他家的男人还没回来。你看着场院上的粮车，不知该先推哪一样。',
      potter: '西边来的马队过了渭水，县里一夜之间全是关门的声音。有人说天子去了陕州，也有人说郭令公正在收兵。窑棚里还有一批成器，主顾的欠钱也没有收。邻家来问能不能在你家柴房挤两日，你看着窑门，先摸了摸门闩。',
      wealthy: '吐蕃的马队过了渭水，县里一夜都是关门声。庄外的佃户拖家带口来敲门，说屋里粮少，路上有散兵。赵伯把庄门开了一条缝，问收多少人、守几夜。仓里的陈粟还够支应几日，铺面却已关了。你看着门廊下越聚越多的人，知道开庄门是拿自家的粮换一乡人的命。',
      gentry: '吐蕃入长安的消息传来，坊里一片关门声。家中藏书还在架上，告身和家谱收在一只旧箱里。父亲昔日的同僚有的往陕州去，有的闭门不出。你若要护住这些书卷，就得连夜出坊，找一处僻静的庄舍；若留在宅中，兵乱一起，纸墨最容易被点火。你站在书房门口，先数了数箱笼。',
    },
    options: [
      { id: 'close-gate', title: '闭户守望，等马队过去', requires: { roles: ['farmer', 'potter'] }, days: 3, resume: true, outcome: '你把门闩顶死，和家人轮流守夜。外面有马蹄和喊声，天亮前渐渐远了。', effects: [flag('story-tibetan-763'), flag('tibetan-kept-home'), resource('food', -1), health(-1)] },
      { id: 'shelter', title: '收留避兵的熟人，挤一挤灶房', requires: { roles: ['farmer', 'potter'] }, days: 4, resume: true, outcome: '灶房里铺了草席，几家分着吃一锅粥。马队走后，他们临走时把柴垛重新码好。', effects: [flag('story-tibetan-763'), flag('tibetan-sheltered'), resource('food', -2), stat('ties', 2)] },
      { id: 'guard-goods', title: '护着成器和粮车往西避一避', requires: { roles: ['potter'] }, days: 7, resume: true, outcome: '你把成器装车，连夜往西走了两天。东西保住了，窑棚却没人看，回来时门板少了一扇。', effects: [flag('story-tibetan-763'), flag('tibetan-potter-fled'), resource('money', -1), resource('food', -1), health(-1)] },
      { id: 'wealthy-shelter-tenants-763', title: '开庄门收留佃户乡邻，轮班守夜', requires: { roles: ['wealthy'] }, days: 5, resume: true, outcome: '你让庄门开到天黑，灶上支起大锅，佃户和乡邻分住在柴房与廊下。庄里的粮少了半仓，守夜的人却一班接一班，没有断。', effects: [flag('story-tibetan-763'), flag('tibetan-shelter-tenants'), resource('food', -3), resource('money', -1), health(-1), ties(4), effect('reputation', { delta: 4 })] },
      { id: 'gentry-save-books-763', title: '护家藏书卷与告身，出坊避乱', requires: { roles: ['gentry'] }, days: 6, resume: true, outcome: '你连夜把家藏书卷和告身装进几只木箱，雇车出坊，寄到城南一处旧庄。回来时坊门已闭，书房里只剩空架，纸墨的气味还在。', effects: [flag('story-tibetan-763'), flag('tibetan-books-saved'), resource('money', -2), resource('food', -1), health(-2), stat('learning', 2), effect('reputation', { delta: 2 })] },
    ],
  },
  {
    ...contact,
    id: 'story-corvee-teen',
    roles: ['farmer', 'potter'],
    requires: { ageMin: 16, ageMax: 20 },
    chancePerLife: 0.6,
    basis: 'inference',
    source: { title: '《唐六典》卷三·尚书户部', quote: '十六为中，二十有一为丁。里正兼课植农桑，催驱赋役。' },
    historyNote: '史实：十六为中、二十有一为丁，中男服杂徭，见《唐六典》卷三丁中制；里正催驱赋役亦见同卷。推断：十日役期、自带口粮与家里替役为游戏推演；虚构：对白与选择。',
    title: '中男也要出十日',
    text: '里正说县里修渠，中男也要出十日杂徭，自带口粮。你还没到丁年，名字却已经写进簿子。家里的重活正等着人，十日不长，来回路上还要两天。母亲把干粮数了又数，最后多塞了一块咸菜。',
    options: [
      { id: 'serve', title: '自己去，十日就十日', days: 12, resume: true, outcome: '你跟着队伍上了渠，晚上睡在席棚里。十日后回家，肩膀晒脱了一层皮，渠边的土倒是踩熟了。', effects: [health(-2), resource('food', -1), flag('corvee-teen-served')] },
      { id: 'family', title: '让家里长辈替你去', requires: { parentAlive: true }, days: 2, resume: true, outcome: '父亲去了渠上，回来时腰弯得更低。里正没有说什么，你替他捶了半宿的背。', effects: [ties(1), effect('person', { id: 'father', value: { trust: 62 } }), flag('corvee-teen-family')] },
      { id: 'hire', title: '凑钱请人顶这十日', requires: { minResource: { money: 1 } }, days: 3, resume: true, outcome: '你把攒下的钱数给里正，他另点了一个外乡人。十日过去，家里的活没有落下。', effects: [resource('money', -1), flag('corvee-teen-hired')] },
    ],
  },
]

// 故事线中的家庭插曲：让出生开局的农户不必等故事结束后才成家。
export const familyStory = [
  {
    story: true, interrupt: true, line: null,
    id: 'story-family-marriage', roles: ['farmer', 'potter'],
    requires: { ageMin: 18, ageMax: 36, married: false, notFlag: 'mourning' },
    priority: 100, weight: 0, maxPerLife: 1,
    basis: 'fiction',
    source: { title: '《唐律疏议》卷十三·户婚', quote: '诸居父母及夫丧而嫁娶者，徒三年' },
    historyNote: '居父母丧禁嫁娶见《唐律疏议》户婚第179条。故事线中的议亲为游戏虚构；唐代婚配禁令与良贱界限见《唐律疏议》户婚第191、192条，具体人家与礼钱为推演。',
    title: '有人来问你的婚事',
    text: state => `媒人坐在门槛上，说邻村有一户人家，儿女年纪相当，问你家愿不愿意先见一面。你手里还有${storyFocus(state)}要照看，成家会多一双手，也会多一张嘴。`,
    options: [
      { id: 'marry', title: '应下这门亲事，先见一面', days: 3, resume: true, outcome: '两家换了庚帖，量过用度，把婚事定了下来。', effects: [effect('person', { id: 'spouse', value: { name: '配偶', role: '良人', trust: 60, known: true } }), effect('household', { value: { partnerId: 'spouse', members: ['player', 'spouse'] } }), effect('flag', { key: 'married' }), effect('flag', { key: 'story-married' }), effect('schedule', { eventId: 'life-wedding-feast', inDays: 2, reason: '成亲', unique: true })] },
      { id: 'wait', title: '先缓一缓，等手头宽裕', days: 1, resume: true, outcome: '你让媒人先回话。门关上后，屋里安静了一会儿。', effects: [effect('flag', { key: 'marriage-deferred' })] },
    ],
  },
  {
    story: true, interrupt: true, line: null,
    id: 'story-family-child', roles: ['farmer', 'potter'],
    requires: { ageMin: 19, ageMax: 40, flag: 'married', notFlag: 'child' },
    priority: 100, weight: 0, maxPerLife: 1,
    basis: 'fiction',
    historyNote: '婚后添子为游戏虚构；唐代家庭生育、照护与户籍登记需另核，本幕只写家里多一口人。',
    title: '家里添了一口人',
    text: '孩子出生在秋后。屋里多了一张小床，粮袋和柴火都要重新算。你抱着孩子，第一次觉得自己的手这么笨。',
    options: [
      { id: 'care', title: '自己多照看，少接一点活', days: 3, resume: true, outcome: '你夜里起来几回，白天眼睛发涩，孩子却渐渐认得你的声音。', effects: [effect('resource', { key: 'money', delta: -1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 70, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
      { id: 'kin', title: '请亲族搭手，先把这一季熬过去', days: 2, resume: true, outcome: '亲族轮流来帮了几日，家里勉强周转。', effects: [effect('resource', { key: 'food', delta: 1 }), effect('person', { id: 'child', value: { name: '孩子', role: '幼儿', trust: 65, known: true } }), effect('household', { value: { children: ['child'], members: ['player', 'spouse', 'child'] } }), effect('flag', { key: 'child' })] },
    ],
  },
]
