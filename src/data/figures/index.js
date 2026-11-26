// 史传人生：六条独立事件线。
// 这一层只定义“史载节点 + 玩家能做的动作 + 身后揭晓”，暂不接入投生 UI。
// 接 UI 时按 figureNodesAt 取节点；宏观历史结果由 node.historyImpact 决定是否允许分支。

const source = (title, url) => ({ title, url })
const option = (id, title, outcome, effects = {}, extra = {}) => ({ id, title, outcome, effects, ...extra })
const node = (id, year, age, title, place, dilemma, options, history, src) => ({ id, year, age, title, place, dilemma, options, history, source: src })

const tangSources = {
  taizong: source('《旧唐书》卷二·太宗本纪', 'https://zh.wikisource.org/wiki/舊唐書/卷2'),
  tongjian189: source('《资治通鉴》卷一八九', 'https://zh.wikisource.org/wiki/資治通鑑/卷189'),
  tongjian191: source('《资治通鉴》卷一九一', 'https://zh.wikisource.org/wiki/資治通鑑/卷191'),
  tongjian192: source('《资治通鉴》卷一九二', 'https://zh.wikisource.org/wiki/資治通鑑/卷192'),
  qinqiong: source('《旧唐书》卷六十八·秦叔宝传', 'https://zh.wikisource.org/wiki/舊唐書/卷68'),
  weizheng: source('《旧唐书》卷七十一·魏徵传', 'https://zh.wikisource.org/wiki/舊唐書/卷71'),
  zhenguan: source('《贞观政要》', 'https://zh.wikisource.org/wiki/貞觀政要'),
}
const mingSources = {
  taizu: source('《明史》卷一·太祖本纪', 'https://zh.wikisource.org/wiki/明史/卷1'),
  hairui: source('《明史》卷二百二十六·海瑞传', 'https://zh.wikisource.org/wiki/明史/卷226'),
  qijiguang: source('《明史》卷二百一十二·戚继光传', 'https://zh.wikisource.org/wiki/明史/卷212'),
  zhangjuzheng: source('《明史》卷二百一十三·张居正传', 'https://zh.wikisource.org/wiki/明史/卷213'),
}

export const historicalFigures = [
  {
    id: 'li-shimin', name: '李世民', dynasty: 'tang', type: 'emperor',
    birth: { year: 599, place: '武功别馆', note: '《旧唐书》记开皇十八年十二月，公历翌年初；另有 598 年异说。' },
    familyHint: '关陇军府人家，家中长辈在隋末有实职。',
    reveal: { title: '唐太宗', description: '身后由宗室记录与庙号揭晓。这一局实际走过的位置、用人和承诺，另行写入手记。' },
    source: tangSources.taizong,
    nodes: [
      node('li-shimin-617', 617, 18, '晋阳起兵，营中先听谁的', '晋阳 · 军中',
        '父亲已经起兵。营里有人主张先取关中，有人担心粮道。你手里只有一小队人。',
        [
          option('advise', '先听清两边的粮道和路程', '你把两家的说法记下，先报给父亲。', { learning: 4, ties: 3 }, { flags: ['li-shimin-listened'] }),
          option('vanguard', '请领前锋，先占一处渡口', '你带人先占了渡口，后续队伍跟上来。', { force: 2, health: -4, ties: 4 }, { flags: ['li-shimin-vanguard'] }),
          option('stay', '留在中军，先管粮册', '你把中军的粮册和人数对了一遍。', { means: 3, learning: 3 }, { flags: ['li-shimin-supply'] }),
        ],
        '617 年李渊在晋阳起兵，随后入关中。具体军中分工与日期为游戏推演。', tangSources.tongjian189),
      node('li-shimin-621', 621, 22, '洛阳城下，先清点哪一处', '洛阳 · 城外',
        '洛阳将降。官库、粮仓和城中住户都等着人接手。你只有一队人，先做哪一件？',
        [
          option('treasury', '先封官库，登记封存', '官库的册子和钥匙先交到经手人手里。', { learning: 4, ties: 2 }, { flags: ['li-shimin-treasury'] }),
          option('granary', '先开仓问城中缺粮的人家', '你先分出军粮和赈粮，城外排起了领粮的队。', { means: -4, ties: 6 }, { flags: ['li-shimin-granary'] }),
          option('surrender', '先受降将，稳住城中军心', '降将交出兵器，城中没有大乱。', { ties: 5, health: -2 }, { flags: ['li-shimin-surrender'] }),
        ],
        '621 年虎牢、洛阳战事结束，唐军接收洛阳。具体接收次序为游戏推演。', tangSources.tongjian189),
      node('li-shimin-626', 626, 27, '玄武门前的最后一夜', '长安 · 宫城北',
        '储位之争已到门前。有人劝你先发制人，有人劝你交出兵权，也有人劝你请父亲裁断。',
        [
          option('act', '按既定部署先控制宫门', '宫门在天亮前换了守卫。此后发生的事按史载推进。', { force: 2, health: -5, ties: -4 }, { flags: ['li-shimin-xuanwu'], historyImpact: 'historical' }),
          option('withdraw', '交出兵权，退出储位之争', '你交出兵权，迁出长安。本局转入宗室生活线。', { means: 4, ties: 3 }, { flags: ['li-shimin-withdraw'], historyImpact: 'if' }),
          option('father', '先入宫请父亲当面裁断', '你在宫门前等到天明，父亲没有给出准话。', { learning: 3, ties: -1 }, { flags: ['li-shimin-father'], historyImpact: 'if' }),
        ],
        '626 年玄武门之变，李建成、李元吉被杀，李世民随后即位。Player 退出储位为本局架空。', tangSources.taizong),
      node('li-shimin-627', 627, 28, '新朝第一笔粮', '长安 · 朝堂',
        '关中缺粮，边军也在等粮。朝堂上有人请先顾京师，有人请先顾军需。',
        [
          option('relief', '先赈关中，军粮另筹', '关中开了粥厂，边军粮车晚了几日。', { means: -6, ties: 6 }, { flags: ['li-shimin-relief'] }),
          option('army', '先保军粮，再劝地方节省', '军粮按时发出，关中的粥厂少了几处。', { means: 4, ties: -4 }, { flags: ['li-shimin-army'] }),
          option('audit', '先核仓账，再定先后', '你查出两处重记，赈粮和军粮各挪出一部分。', { learning: 5, health: -2 }, { flags: ['li-shimin-audit'] }),
        ],
        '贞观初年关内饥荒，朝廷赈济、军需并行。具体处置为游戏推演。', tangSources.tongjian192),
    ],
  },
  {
    id: 'qin-qiong', name: '秦琼', dynasty: 'tang', type: 'military',
    birth: { year: null, place: '齐州历城', note: '生年、生地未从本传坐实，按隋末军中经历取开场范围。' },
    familyHint: '齐州军户，家中有旧部与伤病。',
    reveal: { title: '胡国公', description: '身后由家录或本局官府文书揭晓姓名。史载追赠与画像另见附记。' },
    source: tangSources.qinqiong,
    nodes: [
      node('qin-qiong-mourning', 612, 20, '母丧未毕，军里来问归期', '齐州 · 家中',
        '母亲丧事未完，军中捎话问归期。院里还有借来的桌凳要还。',
        [
          option('return', '按期归营，托亲人料理家务', '你按期回营，家里的事交给亲人。', { means: 3, ties: 3, health: -2 }, { flags: ['qin-returned'] }),
          option('delay', '请求宽限，亲自结清丧事', '你多留了几日，军中记了一次迟归。', { means: -3, ties: 5 }, { flags: ['qin-delayed'] }),
          option('leave', '借此离开军伍，另找生计', '你交还号衣，留在乡里接短工。', { means: 2, health: 2 }, { flags: ['qin-left-army'], historyImpact: 'if' }),
        ],
        '秦琼在隋末从军，本传载曾遭母丧。具体归期与家务为游戏推演。', tangSources.qinqiong),
      node('qin-qiong-616', 616, 24, '旧营散了，伤兵还在路上', '齐州 · 旧营',
        '张须陀战死，旧部各自寻去处。裴仁基营中来招，另有人说伤兵还滞留在路上。',
        [
          option('pei', '去裴仁基营中接差', '你带能跟上的人去了裴营，领到一份军粮。', { means: 5, ties: 3, health: -3 }, { flags: ['qin-pei'] }),
          option('wounded', '留下找伤兵，先安顿他们', '你找到两名伤兵，花掉几日口粮。', { means: -4, ties: 7 }, { flags: ['qin-wounded'] }),
          option('home', '回齐州，不再追旧营', '你回齐州，旧部的关系留在原处。', { means: 2, health: 2 }, { flags: ['qin-home'], historyImpact: 'if' }),
        ],
        '张须陀战死是史载节点；秦琼此后转入裴仁基、李密一系。具体旧部去向为游戏推演。', tangSources.qinqiong),
      node('qin-qiong-619', 619, 27, '王世充营中，走还是留', '洛阳 · 王世充营',
        '王世充待你以厚礼，但旧同袍说此人不可久留。程咬金也在营中。',
        [
          option('tang', '与程咬金等阵前归唐', '你们在阵前转向唐军。此后按唐军官职接续。', { means: 4, ties: 4, health: -3 }, { flags: ['qin-tang'] }),
          option('stay', '留在王世充营中，先看局势', '你留在原营。王世充败后，你另寻去处。', { means: 3, ties: -2 }, { flags: ['qin-stay'], historyImpact: 'if' }),
          option('quiet', '不表态，先保住手下的人', '你把能带走的人聚在一处，等局势明朗。', { ties: 5, health: -2 }, { flags: ['qin-quiet'] }),
        ],
        '秦琼后来离开王世充归唐，程知节同行。具体阵前细节为游戏推演。', tangSources.qinqiong),
      node('qin-qiong-old', 638, 46, '旧伤复发，还能不能再接军差', '长安 · 家中',
        '旧伤在阴天发作。军中仍来问能否接差，家里也劝你少操劳。',
        [
          option('serve', '再接一任，把旧部带完', '你接了差，旧部有了着落。', { means: 3, health: -5, ties: 4 }, { flags: ['qin-served'] }),
          option('retire', '交还差事，回家养伤', '你交还差事，在家里养伤。', { health: 5, ties: 2 }, { flags: ['qin-retired'] }),
          option('teach', '把军中旧事教给后生', '你收了两个后生，教他们认旗号和旧例。', { learning: 3, ties: 4 }, { flags: ['qin-taught'] }),
        ],
        '秦琼晚年多病，本传自述曾多次重伤。具体晚年去留为游戏推演。', tangSources.qinqiong),
    ],
  },
  {
    id: 'wei-zheng', name: '魏征', dynasty: 'tang', type: 'civil',
    birth: { year: 580, place: '巨鹿曲城（地望有异说）', note: '《旧唐书》称巨鹿曲城人；出生时地需合校。' },
    familyHint: '读书人家，长辈曾为州县书吏。',
    reveal: { title: '郑国公', description: '身后由家录或治丧文书揭晓姓名；本局实际谏议与去留写入评价。' },
    source: tangSources.weizheng,
    nodes: [
      node('wei-zheng-clerk', 610, 30, '一页要誊清的公文', '河北 · 元宝藏幕',
        '元宝藏递来一页草稿，让你誊清。稿中说各地都愿相从，你手里却只见到两封回信。',
        [
          option('copy', '照稿誊清，按时交差', '你按时交了公文，领到一份口粮。', { means: 3, ties: 2 }, { flags: ['wei-copied'] }),
          option('verify', '先核能写进公文的消息', '你核了两封回信，交差晚了一日。', { learning: 4, health: -2 }, { flags: ['wei-verified'] }),
          option('decline', '辞谢这份差事，另找生计', '你辞了差事，去教书。', { means: 2, learning: 2 }, { flags: ['wei-declined'], historyImpact: 'if' }),
        ],
        '魏征隋末为元宝藏掌书记，后事李密。具体公文为游戏推演。', tangSources.weizheng),
      node('wei-zheng-626', 626, 46, '东宫旧人还押在路上', '磁州 · 驿路',
        '你奉使安辑河北，遇见先前东宫、齐王府旧属被押解。赦免的告示刚下，州县还在观望。',
        [
          option('release', '释人并奏报，以差遣担责', '你放了人，另写奏报说明依据。', { learning: 3, ties: 5, health: -2 }, { flags: ['wei-released'] }),
          option('hold', '留人待复核，先请朝廷明示', '人被留下，州县按文书办事。', { learning: 4, ties: 2 }, { flags: ['wei-held'] }),
          option('send', '照旧押送，专做安抚', '你继续赶路，被押的人由原经手处带走。', { ties: 2, health: 2 }, { flags: ['wei-sent'] }),
        ],
        '626 年后魏征奉使安辑河北，在磁州释放被押旧属并奏报。具体处置为游戏推演。', tangSources.tongjian191),
      node('wei-zheng-remonstrate', 630, 50, '一封还可以收回的奏稿', '长安 · 朝堂',
        '州县为接待新增使臣加派差役。你手里有一份奏稿，可以当面奏陈，也可以先问地方实情。',
        [
          option('speak', '当面奏陈，请减接待', '奏稿递上去，朝中有人不高兴。', { learning: 4, ties: -2, health: -2 }, { flags: ['wei-spoke'] }),
          option('investigate', '先派人问州县实情，再奏', '你拿到两份回文，奏陈晚了几日。', { learning: 5, ties: 3 }, { flags: ['wei-investigated'] }),
          option('silent', '把奏稿收回，暂不进言', '你把奏稿收进匣子。', { means: 3, ties: 1 }, { flags: ['wei-silent'] }),
        ],
        '魏征在贞观朝以谏议著称；具体奏稿与接待为游戏推演。', tangSources.zhenguan),
      node('wei-zheng-late', 643, 63, '病中最后一封奏稿', '长安 · 家中',
        '你病重，朝中仍有人来问政事。旧稿堆在案头，学生等你交代。',
        [
          option('last', '把最后一件该说的话写完', '你把奏稿交给来取的人。', { learning: 4, health: -3, ties: 3 }, { flags: ['wei-last'] }),
          option('students', '把旧稿交给学生整理', '学生把稿子按年编好。', { learning: 3, ties: 5 }, { flags: ['wei-students'] }),
          option('rest', '不再问政，安静养病', '你闭门养病，旧人来时只见一面。', { health: 5, ties: 2 }, { flags: ['wei-rest'] }),
        ],
        '魏征卒于贞观十七年（643）。具体病中情形为游戏推演。', tangSources.weizheng),
    ],
  },
  {
    id: 'zhu-yuanzhang', name: '朱元璋', dynasty: 'ming', type: 'emperor',
    birth: { year: 1328, place: '濠州钟离', note: '《明史》记生于元天历元年。' },
    familyHint: '淮西贫家，家中长辈租田、做短工。',
    reveal: { title: '明太祖', description: '身后由宗室记录与庙号揭晓；本局实际建立的范围另记。' },
    source: mingSources.taizu,
    nodes: [
      node('zhu-1344', 1344, 16, '皇觉寺里，粥薄得照见人', '濠州 · 皇觉寺',
        '家里遭疫，你入寺做行童。寺里粥薄，外面到处在招人。',
        [
          option('stay', '留在寺里，先熬过荒年', '你在寺里扫地、撞钟，粥仍薄。', { health: -3, learning: 2 }, { flags: ['zhu-temple'] }),
          option('beg', '出寺游方，边走边找吃的', '你走了几县，见过饥民和乱兵。', { health: -4, ties: 4, learning: 3 }, { flags: ['zhu-begged'] }),
          option('home', '回村找旧邻，另寻短工', '你回村接短工，旧邻给了你一口饭。', { means: 2, ties: 3 }, { flags: ['zhu-home'] }),
        ],
        '1344 年濠州大疫，朱元璋入皇觉寺，后游方。具体游方路线为游戏推演。', mingSources.taizu),
      node('zhu-1352', 1352, 24, '郭子兴营前，先报什么', '濠州 · 红巾军营',
        '你到郭子兴营前投军。营里问你会什么，也问你来历。',
        [
          option('honest', '照实说家世和游方经历', '你把来历说清，被留在亲兵队。', { ties: 4, health: -2 }, { flags: ['zhu-honest'] }),
          option('skill', '先说自己识几个字、会算账', '营里让你管一小队名册。', { learning: 4, means: 3 }, { flags: ['zhu-clerk'] }),
          option('brave', '请领一件先登的差事', '你带人冲了一处寨门，立下小功。', { force: 3, health: -5, ties: 4 }, { flags: ['zhu-brave'] }),
        ],
        '1352 年朱元璋投郭子兴红巾军。具体投军情形为游戏推演。', mingSources.taizu),
      node('zhu-1363', 1363, 35, '鄱阳湖上，先断哪一边', '鄱阳湖',
        '陈友谅的船大，你的船小。诸将有人主张退守，有人主张火攻。',
        [
          option('fire', '用火攻，先烧大船', '火船趁风出去，湖面烧了一夜。', { force: 2, health: -4, ties: 3 }, { flags: ['zhu-fire'] }),
          option('block', '先堵湖口，断粮道', '你分兵守住湖口，敌军粮船进不来。', { learning: 4, ties: 3 }, { flags: ['zhu-block'] }),
          option('retreat', '先退守，等敌军自乱', '你退到岸上，保存了船队。', { means: 3, health: 2 }, { flags: ['zhu-retreat'], historyImpact: 'if' }),
        ],
        '1363 年鄱阳湖之战，朱元璋击败陈友谅。具体战术为游戏推演。', mingSources.taizu),
      node('zhu-1368', 1368, 40, '称帝前夜，先定哪一件', '应天 · 府中',
        '诸将劝进。有人请先定国号、礼制，有人请先安百姓、核田亩。',
        [
          option('rites', '先定国号与礼制', '礼官连夜拟仪注，登基按礼举行。', { learning: 4, ties: 3 }, { flags: ['zhu-rites'] }),
          option('people', '先免一路田租，安百姓', '应天附近免了一年田租。', { means: -6, ties: 6 }, { flags: ['zhu-people'] }),
          option('army', '先定军功封赏', '诸将按功受赏，军中安定。', { means: 3, ties: 4 }, { flags: ['zhu-army'] }),
        ],
        '1368 年朱元璋在应天称帝，建立明朝。具体登基次序为游戏推演。', mingSources.taizu),
    ],
  },
  {
    id: 'hai-rui', name: '海瑞', dynasty: 'ming', type: 'civil',
    birth: { year: 1514, place: '广东琼山', note: '《明史》记海瑞，琼山人。' },
    familyHint: '琼山读书人家，家中清贫。',
    reveal: { title: '海青天', description: '身后由治丧文书与地方记述揭晓；本局实际任官与去留写入评价。' },
    source: mingSources.hairui,
    nodes: [
      node('hai-1549', 1549, 35, '中举之后，先教书还是再考', '琼山 · 学馆',
        '乡试中举。家里供不起你长期赴京，学馆请你去做教谕。',
        [
          option('teach', '任教谕，先顾家计', '你到学馆教书，束脩不多，家里安稳。', { means: 3, learning: 2 }, { flags: ['hai-teach'] }),
          option('exam', '再赴会试，搏一科', '你赴京会试，盘缠花去大半。', { means: -5, learning: 4 }, { flags: ['hai-exam'] }),
          option('both', '边教书边备考', '你白天教书，夜里读书。', { learning: 3, health: -3 }, { flags: ['hai-both'] }),
        ],
        '海瑞嘉靖二十八年（1549）中举，后任教谕。具体去留为游戏推演。', mingSources.hairui),
      node('hai-1558', 1558, 44, '淳安知县，先动哪一笔', '淳安 · 县衙',
        '县里赋役不均，富户少摊、贫户多摊。上官也在催税。',
        [
          option('equalize', '重新核田亩，均摊赋役', '你重核田亩，富户告到府里。', { learning: 4, ties: 4, health: -3 }, { flags: ['hai-equalize'] }),
          option('press', '先按旧册催税，稳住上官', '税按时交上，贫户卖粮。', { means: 5, ties: -4 }, { flags: ['hai-press'] }),
          option('report', '把不均报给上官，请核', '上官派人来查，减了一部分。', { learning: 3, ties: 2 }, { flags: ['hai-report'] }),
        ],
        '海瑞任淳安知县，清丈田亩、均赋役。具体处置为游戏推演。', mingSources.hairui),
      node('hai-1566', 1566, 52, '《治安疏》写不写', '北京 · 户部',
        '你看到朝政积弊，写了一份直谏的奏疏。递上去可能下狱，不递则留在案头。',
        [
          option('submit', '递上奏疏，直陈时政', '奏疏递上去，你被下狱。', { learning: 5, ties: 4, health: -5 }, { flags: ['hai-memorial'], historyImpact: 'historical' }),
          option('hold', '留在案头，等更合适的时机', '你把奏疏收好，继续任事。', { means: 3, learning: 2 }, { flags: ['hai-held'], historyImpact: 'if' }),
          option('friends', '先给旧友看，听他们怎么说', '旧友劝你三思，也帮你留了副本。', { ties: 4, learning: 3 }, { flags: ['hai-friends'] }),
        ],
        '1566 年海瑞上《治安疏》，被下狱。具体细节为游戏推演。', mingSources.hairui),
      node('hai-1569', 1569, 55, '应天巡抚，先查哪一处', '应天 · 巡抚衙门',
        '应天积弊多：侵田、水利、讼狱。你手里只有几个月。',
        [
          option('land', '先查侵田，退还给民', '你查了几处侵田，豪户告到京里。', { learning: 4, ties: 5, health: -4 }, { flags: ['hai-land'] }),
          option('water', '先修水利，救今年收成', '你修了几处水闸，田里赶上了水。', { means: -4, ties: 4 }, { flags: ['hai-water'] }),
          option('cases', '先清积案，平反冤狱', '你翻了旧案，放了几个人。', { learning: 3, ties: 4, health: -3 }, { flags: ['hai-cases'] }),
        ],
        '1569 年海瑞以右佥都御史巡抚应天，清丈田亩、兴修水利、平反冤狱。具体先后为游戏推演。', mingSources.hairui),
    ],
  },
  {
    id: 'qi-jiguang', name: '戚继光', dynasty: 'ming', type: 'military',
    birth: { year: 1528, place: '山东登州', note: '《明史》记戚继光，登州人。' },
    familyHint: '登州军户，家中世袭武职。',
    reveal: { title: '少保', description: '身后由家录与军中旧部记述揭晓；本局实际军功与去留写入评价。' },
    source: mingSources.qijiguang,
    nodes: [
      node('qi-1555', 1555, 27, '浙江沿海，先练哪一队', '浙江 · 海防营',
        '倭寇登陆，卫所兵不堪用。上官给你几百人，问你怎么练。',
        [
          option('drill', '先练号令和阵形', '你按旗鼓练了半个月，队伍能站住。', { learning: 3, force: 2, health: -3 }, { flags: ['qi-drill'] }),
          option('recruit', '另募矿工和农民', '你从义乌一带募了一批人。', { means: -4, ties: 4, force: 2 }, { flags: ['qi-recruit'] }),
          option('defend', '先守港口，等敌军上岸', '你守住港口，没让倭寇深入。', { ties: 3, health: -2 }, { flags: ['qi-defend'] }),
        ],
        '1555 年戚继光调浙江抗倭，后募义乌兵。具体练兵为游戏推演。', mingSources.qijiguang),
      node('qi-1561', 1561, 33, '台州大捷，追不追', '台州 · 海岸',
        '倭寇败退，海上还有船。追出去可能中伏，不追则沿海仍受扰。',
        [
          option('chase', '追到海边，烧掉敌船', '你追到海口，烧了几艘船。', { force: 2, health: -4, ties: 4 }, { flags: ['qi-chase'] }),
          option('fortify', '先修海防，守住已复的地方', '你修了几处烽堠，沿海安定。', { learning: 3, ties: 4 }, { flags: ['qi-fortify'] }),
          option('rest', '先整队，等下一战', '你整队休整，没有追。', { health: 3, ties: 1 }, { flags: ['qi-rest'] }),
        ],
        '1561 年台州大捷，戚继光率戚家军多次击败倭寇。具体追击为游戏推演。', mingSources.qijiguang),
      node('qi-1568', 1568, 40, '蓟镇练兵，先动谁', '蓟镇 · 边墙',
        '北边边墙年久失修，守军缺饷。朝廷让你练兵，也让你修墙。',
        [
          option('drill', '先练车营和火器', '你练了车营，边军能用火器配合。', { learning: 4, force: 3, health: -3 }, { flags: ['qi-drill-north'] }),
          option('wall', '先修边墙和敌台', '你修了几座敌台，边墙连成一线。', { means: -5, ties: 4 }, { flags: ['qi-wall'] }),
          option('pay', '先清军饷，稳住守军', '你查出克扣，补发了一部分军饷。', { means: -4, ties: 5 }, { flags: ['qi-pay'] }),
        ],
        '1568 年戚继光调蓟镇，练车营、修边墙。具体先后为游戏推演。', mingSources.qijiguang),
      node('qi-1582', 1582, 54, '张居正死后，军中的旧账', '蓟镇 · 军中',
        '张居正死后，朝中清算旧党。有人劝你上疏自辩，有人劝你交出兵权。',
        [
          option('defend', '上疏自辩，说明军务', '你上了疏，朝中仍有人疑你。', { learning: 3, ties: 2, health: -3 }, { flags: ['qi-defend'] }),
          option('yield', '交出兵权，回登州养病', '你交出兵权，回登州。', { health: 4, ties: 3 }, { flags: ['qi-yield'], historyImpact: 'if' }),
          option('troops', '先安顿旧部，再谈去留', '你把旧部的军饷和差事交清。', { ties: 5, means: -2 }, { flags: ['qi-troops'] }),
        ],
        '1582 年张居正死后，戚继光被调广东，后罢归登州。具体去留为游戏推演。', mingSources.zhangjuzheng),
    ],
  },
]

export const figureById = id => historicalFigures.find(figure => figure.id === id)
export const figureNodesAt = (figureId, age) => figureById(figureId)?.nodes.filter(node => node.age === age) ?? []
export const figureNodeById = (figureId, nodeId) => figureById(figureId)?.nodes.find(node => node.id === nodeId)
