import { effect } from '../effect.js'
import { hasChild } from '../../events.js'
import { ifChild } from './shared.js'

const flag = (key, value = true) => effect('flag', { key, value })
const resource = (key, delta) => effect('resource', { key, delta })
const health = delta => effect('health', { delta })
const stat = (key, delta) => effect('stat', { key, delta })
const ties = delta => effect('stat', { key: 'ties', delta })
const reputation = delta => effect('reputation', { delta })
const skill = (id, delta = 1) => effect('skill', { id, delta })
const person = (id, value) => effect('person', { id, value })
const obligation = value => effect('obligation', value)
const object = (id, value) => effect('object', { id, value })

// 粮线：从认种到交出仓门。每一幕的 next 都由作者指定，不由事件池抽选；
// 留种/卖种、借粮/不借、进城/守村三条分岔各自留下可读的旧账与人情。
const taxSource = {
  title: '《唐六典》卷三·户部',
  quote: '课户每丁租粟二石',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003',
}
const disasterSource = {
  title: '《唐六典》卷三·户部',
  quote: '凡水、旱、虫、霜为灾害，则有分数：十分损四已上，免租',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷003',
}
const granarySource = {
  title: '《唐六典》卷二十·太府寺',
  quote: '凡岁丰穰，谷贱，人有余，则籴之，岁饥馑，谷贵，人不足，则粜之',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷020',
}
const debtSource = {
  title: '《唐律疏议》卷二十六·杂律',
  quote: '诸负债违契不偿，一匹以上，违二十日笞二十',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏议/卷第二十六',
}

export const grainStory = [
  {
    id: 'story-grain-child', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 5, ageMax: 9 }, basis: 'fiction',
    historyNote: '孩童在仓边认种、辨粮袋为游戏虚构；唐代农家留种与粟作需按农书及出土文书另核，本幕只写粮线的第一次分岔。',
    title: '仓门朝北',
    text: '秋收后的第一场霜落在瓦上。母亲把仓门推开一半，让你看里面几口瓮。她说最满的那袋不能动，是明年的种；靠门的那袋才是眼下吃的。你踮脚往里看，只看见一片黑，闻到粟壳和土的味道。母亲把一把粟摊在你手心，让你分清哪几粒是瘪的。',
    options: [
      { id: 'pick-seed', title: '跟着母亲一粒粒挑种', days: 7, next: 'story-grain-teen', outcome: '你挑得慢，母亲也不催。最后留下的那把粟，粒粒都沉手。', effects: [flag('grain-seed-eye'), stat('learning', 1)] },
      { id: 'shell-eat', title: '抓一把想烤着吃', days: 7, next: 'story-grain-teen', outcome: '母亲拍开你的手，还是从靠门那袋里舀了半升，让你在灶灰里烘熟。', effects: [health(1), ties(1)] },
      { id: 'ask-door', title: '问仓门为什么朝北', days: 7, next: 'story-grain-teen', outcome: '母亲说北风冷，仓里才不容易返潮。你把这句话记了很久。', effects: [stat('learning', 1), flag('grain-store-north')] },
    ],
  },
  {
    id: 'story-grain-teen', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 12, ageMax: 15 }, basis: 'inference', source: taxSource,
    historyNote: '秋粮入仓后先留种、还租或借邻，为农事推演；课户每丁租粟二石见《唐六典》卷三，具体家户的先后次序为虚构。',
    title: '秋后仓门',
    text: '又到秋后，父亲把一袋最饱满的粟推到门槛上。留种、卖给收粮的人、借给断了粮的周家，只能先顾一样。母亲不说话，只把仓门的木闩拨了一下。父亲看着你，说这一袋今年由你定。院外有车铃，周家的孩子站在门口，手里提着一只空袋。',
    options: [
      { id: 'keep', title: '留作明年的种', days: 10, next: 'story-grain-keep', outcome: '父亲把袋口重新扎紧，和你一起放到梁下。他说，这一袋要留到最饿的时候也不能动。', effects: [resource('seed', 2), flag('seed-reserved'), flag('grain-seed-kept'), person('father', { trust: 64 })] },
      { id: 'sell', title: '卖给收粮的人，换现钱', days: 10, next: 'story-grain-sold', outcome: '收粮的人掂了掂袋，把钱数在门槛上。父亲没说什么，只把空出来的仓角扫了一遍。', effects: [resource('money', 2), resource('seed', -1), flag('sold-seed'), flag('grain-seed-sold')] },
      { id: 'lend', title: '借给断粮的周家', days: 10, next: 'story-grain-lent', outcome: '周家的孩子把空袋抱在怀里，先跑回去报信。父亲看着那袋粮出了门，说秋后要记得问一声。', effects: [resource('food', -1), person('neighbor', { trust: 56, known: true }), flag('lent-harvest'), obligation({ id: 'grain-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 1, note: '周家借走一袋粮', dueDay: 180 })] },
    ],
  },
  {
    id: 'story-grain-keep', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'fiction',
    historyNote: '留种后邻人借种、粮贩买种为村户推演；唐代农家选种与换种需按农书及出土文书另核，本幕只写“守着一袋种”的代价。',
    title: '梁下那袋种',
    text: '开春前，梁下那袋种还在。周家来借种，说秋后还两升；集上的粮贩也来问，肯出比去年高的价。你蹲在仓门口，把袋口解开又扎上。母亲留下的那把小簸箕挂在墙上，风一吹就碰一下墙。田里的土已经化开，等着下种。你把袋口凑近鼻子，闻到一股干草味。',
    options: [
      { id: 'lend-seed', title: '匀一升种给周家', days: 10, next: 'story-grain-market', outcome: '周家把种倒进围裙里，一路小跑回去。你家的田晚下种半日，垄沟却还是齐的。', effects: [resource('seed', -1), person('neighbor', { trust: 58 }), flag('seed-lent')] },
      { id: 'plant', title: '一粒不借，全撒进自家田里', days: 10, next: 'story-grain-market', outcome: '你把种撒得很匀，连田角都点到了。周家从门口过，没有停下来。', effects: [skill('farm'), flag('seed-whole'), ties(-1)] },
      { id: 'sell-half', title: '卖半袋种，换钱修犁', days: 10, next: 'story-grain-market', outcome: '你换了新犁头，也少留了半袋种。来年若不够，只能再想办法。', effects: [resource('money', 2), resource('seed', -1), flag('sold-seed')] },
    ],
  },
  {
    id: 'story-grain-sold', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'fiction',
    historyNote: '卖种后借种、买种或少种一垄为游戏虚构；唐代农户种子来源与青苗借贷需另核，本幕只写一次卖种留下的空垄。',
    title: '空着的那条垄',
    text: '种卖了，仓底只剩口粮。别人家都下了种，你家田里空着一条窄垄。周家愿意借种，说秋后还两升；拿卖种的钱去买，也能买回一小袋。母亲把最后一点陈粟倒进锅里，没有问你为什么。你站在田头，风把干土吹到脚面上。你把空袋叠好，压在仓角的石头下。',
    options: [
      { id: 'borrow', title: '向周家借种，秋后还两升', days: 10, next: 'story-grain-market', outcome: '周家把种借给你，又在你家门槛上画了一道记号，说秋后照这个数还。', effects: [resource('seed', 1), person('neighbor', { trust: 55 }), flag('seed-borrowed'), obligation({ id: 'seed-loan', kind: 'grain-loan', creditor: 'neighbor', amount: 2, note: '借种两升', dueDay: 200 })] },
      { id: 'buy', title: '拿卖种的钱去买种', requires: { minResource: { money: 1 } }, days: 10, next: 'story-grain-market', outcome: '你从集上买回一小袋，价钱比卖出去时高。田到底还是种上了。', effects: [resource('money', -1), resource('seed', 1), flag('seed-bought')] },
      { id: 'less', title: '少种一垄，先把口粮留住', days: 10, next: 'story-grain-market', outcome: '那条垄空着，你把它翻了一遍，打算秋天补种豆子。家里人这个春天没有饿着。', effects: [resource('food', 1), flag('less-sown')] },
    ],
  },
  {
    id: 'story-grain-lent', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'inference', source: debtSource,
    historyNote: '借粮与还粮的期限、违契不偿的处罚见《唐律疏议》卷二十六；律文只规定立契违限的责任，村邻借粮未必立契，本幕只写人情与欠数。',
    title: '开春还粮',
    text: '开春时，周家扛着半袋粮站在门口。去年借的那一袋，今年只还得起这些；余下的，或等秋后，或用几个工来抵。周家的孩子躲在大人身后，手里攥着一根空粮袋的绳。你没有催，只把门槛让开，让他们进来把粮倒进瓮里。瓮底还有一层去年的陈粟，被新粮盖住了。',
    options: [
      { id: 'accept', title: '收下这半袋，余下的到秋后再说', days: 10, next: 'story-grain-market', outcome: '周家把粮倒进瓮里，反复说秋后一定补齐。你在门后的木板上又添了一道。', effects: [resource('food', 1), ties(1), flag('grain-returned-partial'), flag('grain-owed')] },
      { id: 'full', title: '让他们再凑一凑，一次还清', days: 10, next: 'story-grain-market', outcome: '周家又回去借了半升，凑齐了。两家人站在门口，都没有多说话。', effects: [resource('food', 2), ties(-1), flag('grain-returned-full')] },
      { id: 'forgive', title: '余下的不用还了', days: 10, next: 'story-grain-market', outcome: '周家男人站了一会儿，把空袋折好，说往后你家忙时他来搭手。', effects: [ties(2), reputation(1), flag('grain-forgiven')] },
    ],
  },
  {
    id: 'story-grain-market', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 16, ageMax: 19 }, basis: 'inference', source: granarySource,
    historyNote: '粮贩进城、集上零卖为农事推演；常平仓丰籴歉粜见《唐六典》卷二十。唐代市券用于奴婢牛马，不用于粮食，本幕不写市券。',
    title: '收粮人的车',
    text: '收粮人的车停在村口，车板上还沾着去年的谷壳。他说县里铺子缺人点袋，跟一趟车，当天结钱；留在集上零卖，天黑前也能回家。眼下的粮价还没起来，仓里的粟却一天比一天轻。你把袋口系好，又解开，风从车辕中间穿过去。',
    options: [
      { id: 'cart', title: '跟车进城，把袋点清', days: 20, next: 'story-grain-rent-tax', outcome: '铺主收下最后一袋，把工钱数给你，又说下回来找哪扇门。回村时天已经黑了。', effects: [resource('money', 2), health(-2), flag('county-cart-contact'), flag('sold-harvest')] },
      { id: 'market', title: '只在集上卖，天黑前回村', days: 10, next: 'story-grain-rent-tax', outcome: '你在集上守到午后，卖掉一半，价钱平常。回家时车上还剩下几袋。', effects: [resource('money', 1), flag('sold-harvest')] },
      { id: 'store', title: '不卖了，把粮留到开春', days: 10, next: 'story-grain-rent-tax', outcome: '你把粮重新码进仓里，用木板隔开。开春若粮价起来，也许能多换一点。', effects: [resource('food', 2), flag('stored-grain')] },
    ],
  },
  {
    id: 'story-grain-rent-tax', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 25, ageMax: 30 }, basis: 'inference', source: taxSource,
    historyNote: '唐前期课户每丁租粟二石、灾伤按分数免租见《唐六典》卷三；本幕把秋税、旧账与报灾放在同一天，先后次序为游戏推演。',
    title: '秋税与旧账',
    text: '秋税限到了，里正把簿子摊在门槛上，手指点着你的名字。仓里的粮还要留到开春，旧账上又添了当年借种或借粮的一笔。里正说，先交租，还是先把旧账理清，今日得有个说法；若田里确实歉收，也可以报上去，等县里来看。里正没有抬头。',
    options: [
      { id: 'pay', title: '先交秋税，旧账往后挪一挪', days: 15, next: 'story-grain-famine', outcome: '里正在簿上划去你的名字。旧账还留在门后的木板上，等下一季再说。', effects: [resource('money', -2), flag('tax-paid'), flag('grain-tax-paid')] },
      { id: 'defer', title: '先还旧账，请里正宽几日', requires: { any: [{ flag: 'seed-borrowed' }, { flag: 'grain-owed' }, { flag: 'sold-seed' }, { flag: 'lent-harvest' }] }, days: 15, next: 'story-grain-debt', outcome: '你先把旧账还了一部分，税限请里正宽到下一旬。里正合上簿子，说下回不再宽。', effects: [resource('money', -1), flag('tax-deferred'), flag('old-debt-open'), ties(1)] },
      { id: 'report', title: '把歉收的田报上去，请县里来看', days: 15, next: 'story-grain-famine', outcome: '里正跟着你走到田边，捏了一把土，答应把灾情一并报县。税限暂时缓了。', effects: [flag('tax-reported'), flag('grain-tax-reported'), stat('learning', 1), ties(1)] },
    ],
  },
  {
    id: 'story-grain-famine', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 35, ageMax: 45 }, basis: 'inference', source: disasterSource,
    historyNote: '灾伤按分数免租见《唐六典》卷三，常平仓平粜见卷二十；关中连年少雨、粮价与卖地价钱为游戏推演，未坐实某一年份。',
    title: '荒年的田',
    text: '连着两季少雨，粟苗没长过膝盖。县里开了常平仓平粜，粮价还是压不下去。有人来问田卖不卖，价钱只够换一冬的粮；周家说若你守着田，他家可以匀一点粮，等秋后再说。你把田埂上的土捏碎，指缝里全是干末。周家的孩子从田埂上跑过去，手里提着一只空桶。',
    options: [
      { id: 'hold', title: '守住田，向周家借粮撑到下一季', days: 20, next: 'story-grain-granary', outcome: '周家匀出半袋粮，你按了手印，说秋后还。田没有卖，犁还靠在檐下。', effects: [resource('food', 1), flag('field-kept'), flag('grain-field-kept'), flag('famine-borrowed'), obligation({ id: 'famine-grain', kind: 'grain-loan', creditor: 'neighbor', amount: 1, note: '荒年借粮', dueDay: 180 })] },
      { id: 'sell', title: '卖地换粮，先把这一冬过了', days: 20, next: 'story-grain-granary', outcome: '买主量了田界，把钱放在桌上。你收拾农具时，周家站在田埂上看着，没有过来。', effects: [resource('money', 4), object('field', { condition: 'sold' }), flag('sold-field'), flag('grain-field-sold')] },
    ],
  },
  {
    id: 'story-grain-debt', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 35, ageMax: 45 }, basis: 'inference', source: debtSource,
    historyNote: '负债违契不偿的处罚见《唐律疏议》卷二十六；本幕债主上门对账、以工抵账与再宽一季为游戏虚构，未写具体利息。',
    title: state => hasChild(state) ? '门后的旧账' : '旧屋门后的欠账',
    text: state => `债主拿着门后木板上的记号来对账，一笔是借种，一笔是借粮。${hasChild(state) ? '孩子要添衣' : '旧屋的屋顶漏雨，得换些茅草'}，田里又等着下种；卖地能一次还清，用工抵账则要把田留到明年。债主说不急在这一日，但账总要有个了结。你摸到木板背面还有一道旧刻痕，是父亲当年留下的。`,
    options: [
      { id: 'sell', title: '卖地，把旧账一次还清', days: 20, next: 'story-grain-granary', outcome: '债主收了钱，把木板上的记号一道一道刮掉。田界石被买主挪走时，你没有去看。', effects: [resource('money', 2), object('field', { condition: 'sold' }), flag('sold-field'), flag('grain-field-sold'), flag('debt-cleared')] },
      { id: 'labor', title: '用工抵账，田留着', days: 30, next: 'story-grain-granary', outcome: '你给债主家做了几季短工，账一笔笔划去。田还在，只是每年的力气先归别人。', effects: [health(-2), flag('debt-labor'), flag('field-kept'), flag('grain-field-kept')] },
      { id: 'delay', title: state => hasChild(state) ? '再宽一季，先顾孩子' : '再宽一季，先补旧屋漏雨的地方', days: 20, next: 'story-grain-granary', outcome: state => `债主把木板留在门后，说下一季再来。${hasChild(state) ? '孩子添了衣' : '屋顶的漏处补上了'}，田里也下了种，账还挂着。`, effects: [ties(1), flag('debt-open'), flag('grain-debt-open')] },
    ],
  },
  {
    id: 'story-grain-granary', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 46, ageMax: 55 }, basis: 'inference',
    source: granarySource,
    historyNote: '史实：太府寺常平所掌为岁丰籴、岁饥粜，见《唐六典》卷二十；私家仓房修葺、分粮与趁价卖粮为游戏推演。虚构：塌角受潮、孩子分户与里正催税的具体对白。',
    title: state => hasChild(state) ? '仓房漏了，粮放在哪' : '仓房漏了，粮往哪儿放',
    text: state => hasChild(state)
      ? '秋收后连着几场雨，仓房西北角塌了一小块，靠墙的粮袋受了潮。孩子已经成家，说不如把粮分到两边屋里；里正又踩着泥来催下一季的税，说上面的簿子已经画了红。修仓要钱，分粮要粮，趁价高卖一半也能换现钱。你站在仓门口，闻着潮粟的味道，手在粮袋上按了按。'
      : '秋收后连着几场雨，仓房西北角塌了一小块，靠墙的粮袋受了潮。里正又踩着泥来催下一季的税，说上面的簿子已经画了红。修仓要钱，分粮给族里刚分户的后生也是一条路，趁价高卖一半也能换现钱。你站在仓门口，闻着潮粟的味道，手在粮袋上按了按。',
    options: [
      { id: 'repair', days: 8, title: '先修仓，宁可少吃一口', next: 'story-grain-split', outcome: '你请人补了墙，又把受潮的粮摊在檐下晒。仓里少了几斗，往后的雨天却不用再拿盆接水。', effects: [resource('money', -2), resource('food', -1), flag('granary-repaired')] },
      { id: 'split', days: 5, title: state => hasChild(state) ? '把粮分给成家的孩子，各过各的' : '把粮分一份给族里刚分户的后生', next: 'story-grain-split', outcome: state => hasChild(state) ? '你把粮袋分成两堆，让孩子挑走一堆。仓里空了一半，院里的说话声也少了。' : '你把粮分出一份，送到族里后生的新屋。仓里空了一半，往后借他的牛也方便些。', effects: [resource('food', -2), ties(2), ifChild(person('child', { trust: 64 })), flag('grain-split-household')] },
      { id: 'sell', days: 4, title: '趁粮价还没落，卖一半', requires: { minResource: { food: 2 } }, next: 'story-grain-split', outcome: '你把一半新粟卖给收粮的人，换回一串钱。粮价第二年春果然落了，你却没有粮再卖。', effects: [resource('money', 2), resource('food', -1), flag('grain-sold-high')] },
    ],
  },
  {
    id: 'story-grain-split', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 50, ageMax: 57 }, basis: 'inference',
    source: { title: '《唐律疏议》卷十二·户婚第155条', quote: '诸祖父母、父母在，而子孙别籍、异财者，徒三年。' },
    historyNote: '史实：父母在世而子孙别籍异财徒三年，见《唐律疏议》户婚第155条；里正改手实与分产不分户为游戏推演。虚构：分家、租田与一家人怎么处的对白。',
    title: state => hasChild(state) ? '孩子要分出去过' : '族里后生来问承户的事',
    text: state => hasChild(state)
      ? '孩子成了家，媳妇提出分爨另过。里正翻了旧簿，说父母在世，子孙别籍要按律治罪，只能先分产不分户。田、仓里的粮和门后的旧账都要先划清。你握着那袋留种的粟，想着一家人往后怎么处。灶上还温着昨天的粥，媳妇把碗一只只收进柜里，没有看你。'
      : '族里后生要分户另过，来问你承户的手实怎么改。里正说父母在世别籍有罪，可你们这一支没有子嗣，往后户名总要有人接。你翻出旧手实，看着上头的名字，想了很久。灶上还温着昨天的粥，屋里只有你一个人，碗筷碰在一起很响。',
    options: [
      { id: 'divide', days: 10, title: '先分产不分户，田划出一块给他种', next: 'story-grain-old', outcome: state => hasChild(state) ? '你把靠渠的一小块田划给孩子，粮也分了一份出去。户册仍写在一处，锅灶却分开了。' : '你把靠渠的一小块田划给后生种，手实仍写在一处。他逢年过节仍来添一炷香。', effects: [resource('food', -1), ties(1), flag('grain-property-divided')] },
      { id: 'together', days: 6, title: state => hasChild(state) ? '不分，仍在一口锅里吃饭' : '不分户，手实仍写在一处', next: 'story-grain-old', outcome: state => hasChild(state) ? '你没有点头分家。媳妇沉着脸收了几日碗筷，后来也就照旧了。仓里的粮没有再往外分。' : '你没有点头分户。后生沉着脸走了，逢年过节仍来坐一坐。仓里的粮没有再往外分。', effects: [ties(2), flag('grain-household-together')] },
      { id: 'lease', days: 8, title: '把田租出去，留一份口粮养老', next: 'story-grain-old', outcome: '你把田租给族里人种，按季收一点粮。仓里空出一块地方，你坐着的时候多了。', effects: [resource('money', 2), resource('food', 1), flag('grain-field-leased')] },
    ],
  },
  {
    id: 'story-grain-old', story: true, line: 'grain', roles: ['farmer'],
    requires: { ageMin: 60, ageMax: 85 }, basis: 'fiction',
    source: { title: '项目史料整理《唐代户籍制度与出生附籍》' },
    historyNote: '仓门、种袋与旧账交后辈为游戏虚构；唐代家户传承、田宅与债务继承需按律令及出土文书另核，本幕只收束粮线。',
    title: state => hasChild(state) ? '仓门的木闩' : '旧屋里还留着一袋种',
    text: state => `仓门的木闩换过三回，门槛也被踩得凹下去。${hasChild(state) ? '孩子' : '邻家后生'}站在仓里，问哪一袋是明年的种，哪一袋该先吃。你把袋上的记号一一指过去，又想起当年父亲把一袋粟推到门槛上的那个秋后。风从门缝进来，吹动梁下挂着的旧簸箕。对方没有立刻接话，只把袋口重新扎紧。`,
    options: [
      { id: 'pass', title: state => hasChild(state) ? '把选种、看仓门的法子教给孩子' : '把挑种的法子教给邻家后生', days: 30, next: null, outcome: state => hasChild(state) ? '你让孩子自己摸一遍袋里的粟，再告诉他哪几粒该留下。仓门的木闩交到他手里，比你想的要沉。' : '你让邻家后生抓一把粟，挑出最饱满的几粒。他捧着种回去，你独自把旧屋的仓门掩好。', effects: [flag('grain-line-kept'), skill('farm'), ifChild(person('child', { trust: 60 }))] },
      { id: 'settle', title: '把当年借粮、借种的旧账说清', requires: { any: [{ flag: 'grain-owed' }, { flag: 'old-debt-open' }, { flag: 'grain-debt-open' }, { flag: 'seed-borrowed' }, { flag: 'famine-borrowed' }] }, days: 30, next: null, outcome: state => hasChild(state) ? '你让孩子把门后的木板取下来，一笔一笔对给他听。该还的还，该免的免，木板最后被劈成了柴。' : '你把旧木板带去债主家，当面一笔笔对清。回到旧屋时，门后已经空了。', effects: [flag('grain-debt-settled'), ties(1), reputation(1)] },
      { id: 'cart', title: state => hasChild(state) ? '搭孩子的车，再去县里看那扇铺门' : '搭邻家后生的车，再看看县里那扇铺门', requires: { flag: 'county-cart-contact' }, days: 30, next: null, outcome: state => `车在铺门前停稳，${hasChild(state) ? '孩子' : '邻家后生'}伸手扶你下来。掌柜已经换了人，门框上的旧记号还在。`, effects: [ifChild(flag('cart-child-legacy')), effect('flag', { key: 'cart-legacy', value: true }), ties(1)] },
    ],
  },
]
