import { choice, scene } from './choices.js'

// 普通营生线，不挂史事；用一两件事把只当过标签的角色接上后续。
export const thinRoles = [
  scene('translate-commission', '商队请你随行译货', '一支走远路的商队缺个能听懂两边话的人。他们给的钱不少，路上也要替熟客遮掩几句。', [
    choice('honest', '照实译，先把两边的货名和数目说清', '两边把货单重新对过，少了一桩后来的争执。商队约你下趟再来。', { means: 5, ties: 4, learning: 3 }),
    choice('favor', '替熟客把一两句话圆过去', '这趟多得了一些钱。收货的人后来发现数目不对，先来问的是你。', { means: 8, ties: -4 }),
    choice('decline', '推掉这趟，仍做本地零活', '你留在本地替人看货单，少挣了一笔，也少了一桩难说的话。', { means: 1, health: 2 }),
    choice('trade', '跟商队走一趟，往后自己贩货', '你把两边的货名和价都记下。回程时自己也带了一小批货，试着算本钱和路费。', { means: -6, ties: 3 }, { role: '行商' }),
  ], { ages: [18, 66], when: { roles: ['通译'] } }),
  scene('music-patron', '有人请你到宴席上奏一曲', '主家办寿席，听说你会几段旧曲，问能不能去坐一席。席上也有几位常请乐工的客人。', [
    choice('play', '去席上奏一曲，顺势认识几位客人', '席散后有人记下你的住处。往后几个月，又有人来请。', { means: 6, ties: 5 }),
    choice('teach', '不去席上，留在家里教两个学生', '你把指法和节拍分开教。学生学得慢，却肯按时来。', { means: 3, learning: 4 }),
    choice('stage', '借这席试试登台，不只坐在角落里伴奏', '你把一段曲子从头唱到尾。主家多留了一席，也有人说下回请你去别处。', { means: 7, ties: 6 }, { role: '艺人' }),
  ], { ages: [18, 66], when: { roles: ['乐工'] } }),
  scene('join-group-choice', '队伍要换地方，你算哪一头', '这支人马拉你入伙时说过管吃住。如今他们要往别处去，问你跟不跟。', [
    choice('leave', '结清这几日的杂活，回短工里过日子', '你按约离开，重新去接零活。先前那点事仍按各自的经过处理。', { means: 4 }, { role: '雇工' }),
    choice('follow', '再跟一段，等看清他们要去哪', '你跟着走了几日，仍没拿到准话。手里的钱够撑一阵。', { means: 2, health: -3 }),
  ], { ages: [16, 45], when: { roles: ['入伙者'] }, unlessCompleted: 'family-levy-exit' }),
  scene('army-clerk-ledger', '军需簿上有一批货对不上', '营里交来的领用簿和入库簿差了一批。管事的问你能否把两边的日期和经手人重新排一遍。', [
    choice('audit', '把两本簿子逐项对清', '你找出重记的一笔，也把经手人的名字补上。营里往后仍让你管这类文书。', { means: 4, learning: 5, health: -3 }),
    choice('pass', '照旧例先交上去，省得得罪人', '册子交上去了，那笔差额仍留在原处。', { means: 2, ties: -1 }),
    choice('recommend', '把核账的本事写成条陈，请上官荐举', '上官把你的条陈留下，说往后有文职缺可替你问一声。', { learning: 6, ties: 4 }, { completes: ['army-clerk-recommended'] }),
  ], { ages: [18, 60], when: { roles: ['军需书手'] } }),
  scene('army-clerk-transfer', '县里来问你的名字', '上回你写的条陈被转到县里。经手处问你是否愿意去补一个主簿的缺，营里也可以留你。', [
    choice('take', '去县里做主簿，把军中的账法带过去', '你交清营里的文书，到县里接主簿的印。旧同伍仍来找你核过几笔账。', { means: 5, ties: 3, learning: 3 }, { role: '主簿', completes: ['army-clerk-transfer'] }),
    choice('stay', '留在营里，继续管军需文书', '你把县里的回话推了，仍留在营中。', { means: 3, ties: 2 }, { completes: ['army-clerk-transfer'] }),
  ], { ages: [20, 60], when: { roles: ['军需书手'], after: { event: 'army-clerk-ledger', option: 'recommend', wait: 1, within: 4, samePlace: true } } }),
  scene('medicine-apprentice', '有人送孩子来学认药', '邻人说他家孩子记性好，问能不能跟着你在药铺里认药、抄方。', [
    choice('accept', '收下孩子，从认药和抄方教起', '孩子学得慢，但知道先问清分量。邻人送来一点束脩。', { means: 4, ties: 5, learning: 3 }),
    choice('refer', '荐给同行，自己仍守着铺子', '同行收下了孩子。你偶尔去问，也从他那里听到几味药的用法。', { ties: 3, learning: 2 }),
    choice('clinic', '把铺面收拾出一角，正式坐堂', '你在铺里添了一张桌，来问诊的人渐渐知道这里。', { means: -5, ties: 4 }, { role: '医者' }),
  ], { ages: [24, 66], when: { roles: ['医者'] } }),
  scene('performer-troupe', '班子邀你入伙', '一个走江湖的班子缺人手，说可以带你一起跑码头。也有人说，留在本地接零散的堂会更稳。', [
    choice('join', '随班子走一段，多学几出戏', '你跟着班子跑了几个码头，台步和场面都熟了些。', { means: 3, ties: 5, learning: 3 }),
    choice('solo', '留在本地，接零散的堂会', '本地几家有事仍来请你。挣得不多，日子却稳。', { means: 4, health: 2 }),
    choice('music', '把唱段拆开，改教几个学生', '你收了两个学生，把旧曲一段段教下去。', { means: 2, learning: 5 }, { role: '乐工' }),
  ], { ages: [18, 60], when: { roles: ['艺人'] } }),
  scene('print-shop', '书坊要刻一部新书', '书坊接了一部新书的刻版，东家问你能不能盯着校样和刻工。', [
    choice('proof', '逐页校样，把错字记下来', '你查出几处错字，书坊少返了一回工。东家记下你的名字。', { means: 3, learning: 4, health: -2 }),
    choice('manage', '替东家管这一批刻工和料钱', '你把这批活的工钱和料钱分开记，东家问你是否愿意长做。', { means: 6, ties: 3 }, { role: '店主' }),
    choice('decline', '只做自己手上的刻版', '你按件交活，不多揽事。', { means: 2 }),
  ], { ages: [18, 62], when: { roles: ['书坊伙计'] } }),
  scene('wood-trade', '山货商来收木炭', '你烧的一批炭还堆在坡上。山货商压价，也有人说可以自己挑到集上卖。', [
    choice('sell', '按山货商的价出手，先把钱收回来', '你收了钱，省下挑担的力气。', { means: 4, health: 2 }),
    choice('carry', '自己挑到集上，试试能不能卖高些', '你在集上守了半日，卖出的价高一些，肩膀也磨破了。', { means: 7, health: -4 }),
    choice('trade', '跟山货商搭伙，往后替他收附近几家的炭', '你开始替山货商跑附近几家。往后不只是烧炭，也管收炭。', { means: 6, ties: 3 }, { role: '行商' }),
  ], { ages: [18, 62], when: { roles: ['樵夫'] } }),
  scene('boat-owner', '船主要卖旧船', '常走这条水路的船主要换新船，旧船肯低价让给你。买下来，往后就能自己接货。', [
    choice('buy', '凑钱买下旧船，自己跑这条水路', '你把船修了一遍，往后接货不必只看船主的日子。', { means: -8, ties: 4 }, { role: '船工' }),
    choice('partner', '与船主合股，先跑一季看看', '你们说好分成。船主仍管揽货，你管船上的事。', { means: -3, ties: 5 }),
    choice('pass', '仍替人撑船，不担这份本钱', '你继续按趟接活，少挣些，也少担风浪。', { means: 3 }),
  ], { ages: [20, 62], when: { roles: ['船工'] } }),
  scene('farmhand-foreman', '雇主让你带几个短工', '农忙时雇主腾不出手，问你愿不愿意带几个短工下地，工钱另算。', [
    choice('lead', '带人下地，把每日的活分清楚', '你把几块地分给各人，活赶在雨前做完。雇主说下回还找你。', { means: 6, ties: 4, health: -3 }),
    choice('own', '只做自己的那份，不带人', '你按日领工钱，收工就回家。', { means: 3, health: 2 }),
    choice('settle', '攒些钱，另租一小块地自己种', '你租下一小块地，往后不再只看别人的日子。', { means: -5, health: -2 }, { role: '农人' }),
  ], { ages: [20, 62], when: { roles: ['乡里雇工'] } }),
  scene('translate-dispute', '两边为一句译话争起来', '收货的人说你译错了数量，送货的人说你偏着买家。两边都把手按在货单上。', [
    choice('clarify', '把两份货单和实物一起对', '你逐项重译，发现是量词不同。两边各让一步，货单重新写过。', { learning: 4, ties: 4, health: -2 }),
    choice('favor', '替熟客把那一句圆过去', '熟客的货先收了。送货的人后来另找了通译，也不再叫你。', { means: 6, ties: -4 }),
    choice('refuse', '说明自己译不了这一句，请他们另找', '两边都不太高兴。你少挣了这一笔，也没有把话说偏。', { ties: 1, health: 2 }),
  ], { ages: [18, 66], when: { roles: ['通译'] } }),
  scene('translate-route', '商队要绕远路，缺个认路的人', '商队说前头官道设了卡，想绕一条旧路。那条路你只听人说过，没亲自走过。', [
    choice('guide', '凭听来的路名带他们走一段', '你们绕过了卡子，也走错了一个岔口。商队多花半日，仍到了集镇。', { means: 7, health: -4, learning: 2 }),
    choice('decline', '只送到岔口，不跟他们走远路', '商队另找了个向导。你留在本地接短活，少挣一笔。', { means: 2, ties: 2 }),
    choice('partner', '与他们合伙贩这一趟货', '你出一份本钱，也管路上的译话。到了集镇，你第一次自己算清一趟货的利。', { means: -5, ties: 3 }, { role: '行商' }),
  ], { ages: [18, 66], when: { roles: ['通译'] } }),
  scene('music-festival', '庙会要请几班乐工', '庙会的主事来问你能不能带一班人去。报酬不高，来听的人却多。', [
    choice('perform', '带人去庙会奏一场', '庙会上人挤人，你们奏到天黑。有人来问下回能不能去别处。', { means: 5, ties: 6, health: -3 }),
    choice('teach', '不去庙会，留在家里教学生', '你把几段曲子拆开教，学生学得慢，却肯按时来。', { means: 3, learning: 4 }),
    choice('decline', '推掉这一场，先歇几日', '庙会另请了别人。你在家把旧曲重新理了一遍。', { health: 4, learning: 2 }),
  ], { ages: [18, 66], when: { roles: ['乐工'] } }),
  scene('music-teach', '有人想让孩子跟着学乐器', '邻人说孩子手稳，问能不能跟着你学。束脩不多，要占去你几个下午。', [
    choice('accept', '收下孩子，从指法和节拍教起', '孩子学得慢，但知道先调弦。邻人送来一点束脩。', { means: 3, ties: 4, learning: 3 }),
    choice('group', '再找两个孩子，凑成一班教', '几个孩子一起学，互相听得出错处。你多收了几份束脩。', { means: 5, ties: 4, health: -2 }),
    choice('decline', '仍以演出为主，不接学生', '你推了邻人，仍去接零散的堂会。', { means: 2, health: 2 }),
  ], { ages: [20, 66], when: { roles: ['乐工'] } }),
  scene('performer-patron', '一位富户要包一场堂会', '富户说只请你一个人，唱几段不常演的曲子。给的錢多，席上的人却不好应付。', [
    choice('accept', '应下堂会，按他的曲目唱', '席上的人点了不少曲子。你唱完拿到钱，也听了几耳朵不好听的话。', { means: 8, ties: 2, health: -4 }),
    choice('negotiate', '先问清席上的规矩和曲目', '富户把话说清，减了两段不合适的。钱少一点，席上却安稳。', { means: 5, ties: 4 }),
    choice('decline', '推掉这一场，接熟客的堂会', '熟客的堂会钱少，唱得自在。富户后来另请了别人。', { means: 3, ties: 3 }),
  ], { ages: [18, 62], when: { roles: ['艺人'] } }),
  scene('performer-rival', '另一班人把你的曲子拿去了', '邻镇的班子演了你常唱的一段，连改词的地方都一样。你的熟客来问是怎么回事。', [
    choice('confront', '去找班主当面问清', '班主说是听来的，不肯认。你们不欢而散，熟客却记住了你的话。', { ties: 3, health: -3 }),
    choice('new', '把这段先放下，另排一出新的', '你关起门排了新段子。下一场有人专门来听新的。', { learning: 4, ties: 4, health: -2 }),
    choice('ignore', '不与他们争，照旧接自己的场', '你没有去问。那班人仍在演，你的熟客也仍来找你。', { means: 3, ties: 1 }),
  ], { ages: [18, 62], when: { roles: ['艺人'] } }),
  scene('outlaw-raid', '队伍要去抢一处粮仓', '队伍说夜里去抢一处粮仓，问你去不去。仓里的人家也正缺粮。', [
    choice('join', '跟着去，先顾队伍里的人', '你们抢到一批粮。仓里的人家哭了一夜，你分到的那份压在铺盖下。', { means: 8, ties: 3, health: -3 }),
    choice('refuse', '留在庙里，不参与这一趟', '队伍回来时没有多说。你仍跟着他们过日子，只是分粮时排在后面。', { ties: -3, health: 2 }),
    choice('leave', '趁他们出发，离开队伍另找短工', '你走了半日，回到集上接零活。队伍的事仍按各自的经过处理。', { means: 2 }, { role: '雇工' }),
  ], { ages: [16, 45], when: { roles: ['入伙者'] }, unlessCompleted: 'family-levy-exit' }),
  scene('outlaw-split', '队伍里为往哪走吵起来', '队伍分成两拨，一拨要往北，一拨要往南。有人问你想跟哪一边。', [
    choice('north', '跟北边那拨走一段', '你们走了几日，人越来越少。你开始想另找一条路。', { means: 3, health: -2 }),
    choice('south', '跟南边那拨走一段', '南边那拨熟水路，你们在集镇外歇下。', { means: 4, ties: 2 }),
    choice('leave', '两边都不跟，自己回短工里', '你趁夜里离开，第二天在集上接了一份短工。', { means: 2 }, { role: '雇工' }),
  ], { ages: [16, 45], when: { roles: ['入伙者'] }, unlessCompleted: 'family-levy-exit' }),
  scene('scribe-contract', '邻人拿来一份要写的契', '两家人要写一份借契，一方悄悄说可以把利息写低些，另一方没有听清。', [
    choice('fair', '照两家说定的写，把利息写明', '两家当面把数目对过，按了手印。你留下了一份底。', { ties: 5, learning: 3 }),
    choice('favor', '按熟客的意思把利息写低', '契写成了。另一方后来拿着契来问，你只得说当时没听清。', { means: 5, ties: -4 }),
    choice('refuse', '让他们另请人写，自己不作中人', '两家另找了代书。你少挣一笔，也没有卷进后来的争执。', { ties: 1, health: 2 }),
  ], { ages: [18, 66], when: { roles: ['代书'] } }),
  scene('scribe-petition', '有人要写一张告状的呈子', '来人说里正加派了脚钱，要写一张呈子递到县里。呈子写得不好，可能被驳回来。', [
    choice('write', '按他说的写清，又核了一遍数目', '呈子递上去，县里批了查。来人后来捎话说，里正退了那笔钱。', { ties: 5, learning: 4, health: -3 }),
    choice('advise', '先劝他走里甲，再写呈子', '他先按程序去问，里正退了一半。呈子没有递。', { ties: 3, learning: 3 }),
    choice('decline', '不接这张呈子，只写寻常书信', '他另找了人。你仍替人写家书和契据。', { means: 2, ties: 1 }),
  ], { ages: [18, 66], when: { roles: ['代书'] } }),
]
