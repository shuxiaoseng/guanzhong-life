import { choice, scene } from './choices.js'

export const commerce = [
  scene('shop-credit', '熟客来赊账', '常买货的邻人说这两日手头紧，问能不能先带一包回家，等手里的工钱结了再还。', [
    choice('lend', '给他记在赊账簿上', '他让你写明数目，说下回赶集会把钱带来。', { means: -6, ties: 8 }),
    choice('cash', '只收现钱，替他留货', '你把货放回柜里，告诉他手头宽松再来取。', { means: 2, ties: -3 }),
  ], { ages: [17, 60], when: { roles: ['店主'] } }),
  scene('shop-credit-due', '账簿上的欠款到期', '先前赊货的熟客还没付清。他来店门口请你再等一季，身后还带着愿意帮他说话的邻人。', [
    choice('collect', '请他先还得起的部分', '对方当面清了一半。你手头宽了些，剩下的账继续记着。', { means: 7, ties: -2 }),
    choice('extend', '缓一季，先把话说清', '近邻知道你肯体谅难处，后来也介绍了几位新客。', { means: 2, ties: 10 }),
  ], { unlessCompleted: 'shop-credit-settled',
    when: { roles: ['店主'], after: { event: 'shop-credit', option: 'lend', wait: 1, within: 4, samePlace: true } } }),
  scene('shop-inventory', '换季的货还压在柜里', '新一季的货价降了，柜上还有一批旧货。照旧价再等，或早点把本钱收回来。', [
    choice('discount', '低价出清，少囤一季', '旧货很快有人问津。回来的现钱刚好够补新货。', { means: 6, learning: 5 }),
    choice('keep', '留着慢卖，减少新进的货', '几位老客回来补买，库存一点点走掉。', { ties: 5, health: 4 }),
  ], { ages: [18, 66], when: { roles: ['店主'] } }),
  scene('shop-rent', '房东来谈下一年的租', '你还开着原来的铺子，房东却说再续就得加租。隔一条街恰有一间小铺面空着。', [
    choice('stay', '留在老地方，跟他慢慢谈', '房东答应先按旧租续一阵。熟客来往照旧，手里的钱也够周转。', { means: -4, ties: 7 }, {
      success: { key: 'shop-rent-stay', failure: { outcome: '房东坚持涨租。为了保住旧门面，你只能从周转的钱里多匀一份。', effects: { means: -13, ties: 2 } } },
    }),
    choice('move', '换个便宜些的门面', '搬家费了几天力气。头两个月来客少，以后省的钱渐渐显出来。', { means: 6, health: -5 }),
  ], { ages: [20, 62], when: { roles: ['店主'] } }),
  scene('shop-joint', '有人想与你合开第二间铺', '一个相熟的商人拿着账稿来。他肯出人手，你得出一份本钱。', [
    choice('join', '写明份额，合伙开铺', '另一间铺子开起来了。每隔几月，亲友会把账抄来给你看。', { means: -17, learning: 7 }),
    choice('decline', '先把眼前这间守好', '你收回准备挪用的钱。两个熟人后来还是照常来往。', { means: 5, health: 5 }),
  ], { ages: [24, 60], when: { roles: ['店主'], minStats: { means: 35 } } }),
  scene('shop-joint-audit', '第二间铺的账少了一页', '合伙人送来的簿子里，货是出去了，少了一页的货款却没人说得清。', [
    choice('review', '约齐伙计，对一遍货和账', '折腾了几趟，你们找回误收的一笔款。之后两人约好当面交账。', { means: 9, health: -6, learning: 8 }),
    choice('exit', '先结清认得的部分，退出合伙', '你收回了一部分本钱。往后只留原来的小铺，日子反而省心。', { means: 5, ties: -4, health: 7 }),
  ], { when: { roles: ['店主'], after: { event: 'shop-joint', option: 'join', wait: 1, within: 5, samePlace: true } } }),
  scene('shop-fire', '隔壁铺面起火', '街坊喊人出来。柜里还有账本和货，你已走到门口，身后烟越来越浓。', [
    choice('leave', '退出巷子，等事情平息', '你保住了人，铺里的几件用具却没能留下。', { means: -10, ties: 3 }),
    choice('return', '回去取账本', '你带着账本出来，邻居赶来扶你。铺子需要歇几日再开。', { means: -5 }, {
      risk: { cause: '铺火中身亡', injured: '账本抢了出来，你却被烟伤着，许久不能照常开铺。' },
    }),
  ], { ages: [20, 68], when: { roles: ['店主'] } }),
  scene('shop-reopen', '街坊帮你再挂招牌', '起火之后歇了许久，几个老主顾来问要不要帮忙抬柜、收拾门面。', [
    choice('restart', '借几双手，把小铺重新开起来', '你凑齐少量存货，街坊在店门口等到了第一天开门。', { means: 5, ties: 12 }),
    choice('scale-down', '先摆摊，少花些本钱', '你把留下的货带到集日，靠来往熟客继续过日子。', { health: 7, learning: 5 }, { role: '行商' }),
  ], { when: { roles: ['店主'], after: { event: 'shop-fire', wait: 1, within: 4, samePlace: true } } }),
  scene('peddler-partner', '有人邀你换一条商路', '熟客说邻县有新的集日，愿与你一起去卖货，只是头一趟没人保准卖得出。', [
    choice('try', '带半份货去试一趟', '你多走了一日路，认识了愿意订货的客人。', { means: 8, health: -5, ties: 6 }),
    choice('wait', '先留在认得的地方做生意', '这一年的货还是照旧卖，晚些时候再向同行打听。', { means: 4, health: 3 }),
  ], { ages: [17, 62], when: { roles: ['行商'] } }),
  scene('peddler-orders', '邻县捎来第一张订单', '上次新认识的客人说货卖得动，这回订得更多了，要你在集日带来。', [
    choice('accept', '只接稳妥做得成的数量', '你准时交了货。从此每到约定的集日，对方都会来等。', { means: 11, ties: 7 }),
    choice('refer', '分一些给相熟的同行', '你少赚了点。同行也肯在你手边缺货时匀出一些。', { means: 4, ties: 11 }),
  ], { when: { roles: ['行商'], after: { event: 'peddler-partner', option: 'try', wait: 1, within: 4 } } }),
  scene('peddler-bad-batch', '外乡货的成色不对', '打开货包才见里头混着次品。好几日的路费已经花了，回去讨说法也得再走一趟。', [
    choice('return', '带回一件样品，同供货人核对', '来回误了一些生意，后来退回部分货钱，双方重新订了验货办法。', { means: 3, health: -7, learning: 8 }),
    choice('mark', '把好坏分开，照实卖掉', '次品没卖出高价，买家却说你讲得明白。', { means: -6, ties: 10 }),
  ], { ages: [20, 62], when: { roles: ['行商'] } }),
  scene('salt-ledger', '盐铺有两套账', '一边写着出货数，一边是亲族合本的分账。两本簿子核起来差了一小截，谁都不肯先认错。', [
    choice('match', '把旧票和经手人一一核对', '跑了几趟之后，你找到了被写错的一批货。亲族肯再把事交给你办。', { means: 6, health: -5, learning: 9 }),
    choice('reserve', '先搁住分钱，分头找凭据', '分账晚了几个月，手头周转却省去了一次争执。', { means: -3, ties: 8 }),
  ], { ages: [19, 59], when: { families: ['M12'], roles: ['店主', '行商'] } }),
  scene('silk-order', '布货要分开验看', '你从小见过长辈验货，这回客人来挑布，问能不能让他先看经纬，再谈整批的价。', [
    choice('inspect', '跟他把各等货一匹匹分清', '客人最后订了合适的一批。他往后也愿来商量买卖。', { means: 7, learning: 6, ties: 5 }),
    choice('sample', '挑几件样品，留时间去谈其他单子', '对方只买了几匹样货，你得以照看另一批已经订好的货。', { means: 5, health: 3 }),
  ], { ages: [16, 56], when: { families: ['T11', 'M13'], roles: ['店主', '行商'] } }),
]
