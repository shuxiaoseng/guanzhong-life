import { effect } from '../effect.js'

// 788—790 年出生的富室开局同样只推进一季，保留幼年旱灾与家计观察。
const birthSkip = state => (state.clock.year >= 788 && state.clock.year <= 790 ? 90 : 5 * 360)

const childAtHome = { any: [{ flag: 'child' }, { minChildAge: 0 }] }
const noChildAtHome = { not: childAtHome }

const marketSource = {
  title: '《唐六典》卷二十·太府寺',
  quote: '以二物平市，以三贾均市。精为上贾，次为中贾，粗为下贾。凡与官交易及悬平赃物，并用中贾。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷020',
}
const taxSource = {
  title: '《唐会要》卷八五·定户等第',
  quote: '每至定户之时，宜委县令与村乡对定，审于众议，察以资财……每有差科，先从高等。',
  url: 'https://zh.wikisource.org/zh-hans/唐會要/卷085',
}
const granarySource = {
  title: '《唐六典》卷二十·常平署',
  quote: '凡岁丰穰，谷贱，人有余，则籴之；岁饥馑，谷贵，人不足，则粜之。',
  url: 'https://zh.wikisource.org/zh-hans/唐六典/卷020',
}
const splitSource = {
  title: '《唐律疏议》卷十二·户婚第155条',
  quote: '诸祖父母、父母在，而子孙别籍、异财者，徒三年。〈别籍、异财不相须，下条准此。〉若祖父母、父母令别籍及以子孙妄继人后者，徒二年；子孙不坐。',
  url: 'https://zh.wikisource.org/zh-hans/唐律疏議/卷第十二',
}

export const wealthyStory = [
  {
    id: 'story-wealthy-birth', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMax: 2 }, basis: 'fiction',
    historyNote: '富室添丁、高墙大院与账房灯火为游戏虚构；唐代田庄富户的家口、宅院与乳养情形需按墓志、户籍和家产文书另核，本幕只做故事起点。',
    title: '高墙大院的灯火',
    text: '你生在一座有高墙的院子里。院外是田庄的场院，院里点着灯，账房里拨弄算筹的轻响到很晚才停。父亲说，这院子的每一盏灯都要用租子点着；母亲把你抱到窗前，让你看仓房和远处的田。你还听不懂，只记得灯火很亮，门外有人低声叫赵伯。',
    options: [
      {
        id: 'remember', title: '记住灯下的算筹声', days: birthSkip, next: 'story-wealthy-child',
        outcome: '你记住了灯下的算筹声。后来很多事，都从这一本账和这一座庄子开始。',
        effects: [
          effect('flag', { key: 'wealthy-story-born' }),
          effect('person', { id: 'father', value: { trust: 62 } }),
          effect('person', { id: 'mother', value: { trust: 62 } }),
          effect('person', { id: 'steward', value: { trust: 64 } }),
        ],
      },
    ],
  },
  {
    id: 'story-wealthy-child', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMin: 5, ageMax: 10 }, basis: 'fiction',
    historyNote: '富室子弟在家塾读经、到账房学筹算、随长辈下庄看秋收为游戏虚构；唐代私塾、家学与田庄经营的实际安排需另核，本幕只写三种最初的本事。',
    title: '账房、家塾与田庄',
    text: '你到了能认字的年纪。父亲让你每日去家塾坐半个时辰，赵伯却更想先教你布筹算账；庄上的秋收也开始了，场院里堆着新割的粟。先生念的是经，账房教的是出入，田庄教你看天时和佃户的脸色。三样都学，一日只有那么长，你只能先挑一样扎下根。',
    options: [
      {
        id: 'abacus', title: '跟赵伯学筹算，先认清一进一出', days: 30, next: 'story-wealthy-teen',
        outcome: '你学会了看租册上的田亩、斗斛和欠数。赵伯说，账上的字比墙上的字更早让人长大。',
        effects: [
          effect('stat', { key: 'learning', delta: 3 }),
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('stat', { key: 'craft', delta: 1 }),
          effect('flag', { key: 'wealthy-child-abacus' }),
        ],
      },
      {
        id: 'classics', title: '在家塾读经，把字句读顺', days: 30, next: 'story-wealthy-teen',
        outcome: '你从《孝经》读到《论语》，先生说你坐得住。父亲听见了，只让人往书房多添一盏灯。',
        effects: [
          effect('stat', { key: 'learning', delta: 5 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('study', { value: { stage: 'curious', track: 'classic' } }),
          effect('flag', { key: 'wealthy-child-classics' }),
        ],
      },
      {
        id: 'harvest', title: '下庄看秋收，认一认佃户和地界', days: 30, next: 'story-wealthy-teen',
        outcome: '你跟着赵伯走到田头，第一次知道哪一块是自家的，哪一块是佃户租去的。佃户见你来了，把新粟捧出一把。',
        effects: [
          effect('stat', { key: 'ties', delta: 4 }),
          effect('stat', { key: 'learning', delta: 1 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'wealthy-child-harvest' }),
        ],
      },
    ],
  },
  {
    id: 'story-wealthy-teen', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMin: 12, ageMax: 18 }, basis: 'inference',
    source: { title: '项目史料整理《唐代职业与出身名册》', quote: '庄园佃户：庄园佃户，依庄主与租约。' },
    historyNote: '史实：项目名册据唐代庄田与租佃材料列有庄园佃户，其耕作依庄主与租约。推断：少年接手租册、查账与减租为游戏推演。虚构：父亲病、赵伯报账与族叔评理的对白。',
    title: '第一次查庄与算账',
    text: '父亲病了一场，把庄上的租册交到你手里。赵伯说，今年的租数比去年少了三成，佃户说旱，账上却有几笔对不上。你可以一页页严查，也可以先去田里看看，再决定减不减租；族叔听到风声，也来问这庄子往后怎么管。你第一次觉得，一本账能压得人抬不起头。',
    options: [
      {
        id: 'audit', title: '严查账目，一笔一笔对到田头', days: 60, next: 'story-wealthy-adult',
        outcome: '你带着赵伯走了三天田埂，把虚报的亩数和重复的斗斛挑出来。佃户没有闹，账房却安静了好些天。',
        effects: [
          effect('stat', { key: 'intellect', delta: 4 }),
          effect('stat', { key: 'learning', delta: 2 }),
          effect('resource', { key: 'money', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'wealthy-teen-audited' }),
        ],
      },
      {
        id: 'reduce', title: '先减佃租，稳住庄上的人', days: 60, next: 'story-wealthy-adult',
        outcome: '你让受灾最重的几户减了一成租，余户照旧。仓里少进了一些粟，田埂上见你时却有人肯停下来行礼。',
        effects: [
          effect('resource', { key: 'money', delta: -1 }),
          effect('resource', { key: 'food', delta: -1 }),
          effect('stat', { key: 'ties', delta: 5 }),
          effect('reputation', { delta: 3 }),
          effect('flag', { key: 'wealthy-teen-lenient' }),
        ],
      },
      {
        id: 'clan', title: '请族叔来评理，把话摆到桌面上', days: 45, next: 'story-wealthy-adult',
        outcome: '族叔坐在堂上听完两边的话，最后让你把租册和庄上的旧例一并收好。他没有替你拿主意，却替你把话说开了。',
        effects: [
          effect('stat', { key: 'ties', delta: 3 }),
          effect('reputation', { delta: 2 }),
          effect('person', { id: 'uncle', value: { name: '族叔', role: 'kin', trust: 55, known: true } }),
          effect('flag', { key: 'wealthy-teen-clan' }),
        ],
      },
    ],
  },
  {
    id: 'story-wealthy-adult', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMin: 22, ageMax: 34 }, basis: 'inference',
    source: marketSource,
    historyNote: '史实：两京诸市署以二物平市、三贾均市，官交易用中贾，见《唐六典》卷二十。推断：富室子弟赴西市行商、以家塾底子应举为游戏推演。虚构：守庄、行商与闭门治经三条路的具体对白。',
    title: '守庄、行商还是赴举',
    text: '二十几岁，家里的路摆在你面前。守庄理铺，接的是父亲和赵伯的旧账，稳，却难再大；去长安西市行商，市署以三贾均市，消息快，风险也快；闭门治经赴举，家塾的底子够你试一试，只是几年不进门，庄上的事就要交给别人。赵伯把三串钥匙放在桌上，没有催你。',
    options: [
      {
        id: 'estate', title: '守庄理铺，把家业接稳', days: 60, next: 'story-wealthy-crisis',
        outcome: '你接过庄契和铺面的钥匙，先把旧账理清，再把佃租和铺货一季季对上。日子没有变阔，却比从前稳。',
        effects: [
          effect('resource', { key: 'money', delta: 6 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 1 }),
          effect('flag', { key: 'wealthy-adult-estate' }),
        ],
      },
      {
        id: 'trade', title: '去长安西市行商，先跑一趟布帛', days: 60, next: 'story-wealthy-crisis',
        outcome: '你跟着相熟的牙人进了西市，先看斗秤，再看三贾成色。第一趟布帛没有大赚，却让你认得了几个肯赊货的铺户。',
        effects: [
          effect('resource', { key: 'money', delta: 10 }),
          effect('stat', { key: 'intellect', delta: 2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('person', { id: 'merchant', value: { name: '布商', role: 'merchant', trust: 58, known: true } }),
          effect('flag', { key: 'wealthy-adult-trade' }),
        ],
      },
      {
        id: 'study', title: '闭门治经，赴州县举', days: 60, next: 'story-wealthy-crisis',
        outcome: '你把铺面交给赵伯，自己搬进书房。晨起读经，午后抄义，夜里温习旧卷；家塾的底子终于被你一页页接了起来。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('stat', { key: 'learning', delta: 10 }),
          effect('stat', { key: 'intellect', delta: 3 }),
          effect('study', { value: { stage: 'school', track: 'classic' } }),
          effect('flag', { key: 'wealthy-adult-study' }),
        ],
      },
    ],
  },
  {
    id: 'story-wealthy-crisis', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMin: 34, ageMax: 44 }, basis: 'historical',
    source: taxSource,
    historyNote: '史实：天宝四载敕定户等须察资财、明立簿书，差科先从高等；建中元年行两税法，按居处与资产定等，见《唐会要》卷八五。官仓平粜见《唐六典》卷二十常平署。推断：三等上户在荒年被摊派、私庄减价售粮为游戏推演。虚构：赵伯摊开三本账与具体对白。',
    title: '高户差科与开仓平粜',
    text: '这些年县里按资产重定户等，差科先到上户。你是三等上户，帖子一进门就点名要粮要钱；偏又逢上荒年，粮价一日三变。仓里还有陈粟，庄外已有饥民。开仓平粜能换名声，输财助官能免一时差科，闭庄囤粮则能保住家底。赵伯把三本账同时摊开，等你发话，院外的敲门声一直没停。',
    options: [
      {
        id: 'open', title: '开仓平粜，按低于市价卖粮', days: 60, next: 'story-wealthy-split',
        outcome: '你让人在庄门前支起斗斛，按低于市价的钱卖陈粟。仓底薄了一层，来买粮的人却在门外排了半条街。',
        effects: [
          effect('resource', { key: 'money', delta: 4 }),
          effect('resource', { key: 'food', delta: -5 }),
          effect('reputation', { delta: 6 }),
          effect('stat', { key: 'ties', delta: 5 }),
          effect('flag', { key: 'wealthy-crisis-open' }),
          effect('flag', { key: 'wealthy-open-granary' }),
        ],
      },
      {
        id: 'donate', title: '输财助官，求免今年差科', days: 45, next: 'story-wealthy-split',
        outcome: '你把一笔现钱送到县司，换来一纸减免的批语。差科暂时轻了，庄外的人却不知道这钱去了哪里。',
        effects: [
          effect('resource', { key: 'money', delta: -6 }),
          effect('reputation', { delta: 3 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('flag', { key: 'wealthy-crisis-donated' }),
        ],
      },
      {
        id: 'hoard', title: '闭庄囤粮，等粮价再涨', days: 60, next: 'story-wealthy-split',
        outcome: '你让庄门早关，仓房加锁，陈粟一袋也没有动。粮价后来果然又涨了一截，庄外的议论也一起涨了。',
        effects: [
          effect('resource', { key: 'money', delta: 10 }),
          effect('resource', { key: 'food', delta: 2 }),
          effect('reputation', { delta: -5 }),
          effect('stat', { key: 'ties', delta: -5 }),
          effect('flag', { key: 'wealthy-crisis-hoarded' }),
        ],
      },
    ],
  },
  {
    id: 'story-wealthy-split', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMin: 46, ageMax: 55 }, basis: 'historical',
    source: splitSource,
    historyNote: '史实：《唐律疏议》户婚第155条规定，祖父母、父母在而子孙别籍异财者徒三年；尊长令别籍者徒二年。推断：父母已故后兄弟立分书均分、留公田赡族为游戏推演；义庄之名盛于后世，本局只作乡里借称。虚构：赵伯摆出田契房契与各房争执。',
    title: '析产与别籍',
    text: '孩子们大了，兄弟和族亲都开始问田庄、铺面往后怎么分。父母若还在，别籍异财是律条明文禁止的；若已经不在，兄弟分爨也要立分书、请尊长见证。赵伯把田契、房契和铺面的股账摆在桌上，公田、私田、旧债与新债都要在这一回说清，堂下几房人的脸色都不太好看。',
    options: [
      {
        id: 'divide', title: '按律立分书，把田房一次分清', days: 60, next: 'story-wealthy-old',
        outcome: '你请族中长辈作证，把田房、铺股和旧债逐项写明。父母若还在，分书先定各房份例，田房仍归公账；父母已不在，则当场交割。',
        effects: [
          effect('resource', { key: 'money', delta: -4 }),
          effect('resource', { key: 'food', delta: -2 }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
          effect('flag', { key: 'wealthy-split-divided' }),
        ],
      },
      {
        id: 'clan-land', title: '留公田设义庄，赡族中孤寡', days: 50, next: 'story-wealthy-old',
        outcome: '你留出一块公田，租子专供族中孤寡和年节祭祖。乡里把这处田叫义庄，各房分灶而食，祭祖时仍在一处。',
        effects: [
          effect('resource', { key: 'money', delta: -5 }),
          effect('resource', { key: 'food', delta: -3 }),
          effect('stat', { key: 'ties', delta: 5 }),
          effect('reputation', { delta: 5 }),
          effect('flag', { key: 'wealthy-split-clan-land' }),
        ],
      },
      {
        id: 'keep', title: '暂缓析产，自己再掌几年总账', days: 45, next: 'story-wealthy-old',
        outcome: '你把分书压下，仍旧自己掌总账。各房没有当场翻脸，只是往后每回交用度，都要多问一句什么时候分。',
        effects: [
          effect('resource', { key: 'money', delta: 2 }),
          effect('reputation', { delta: -1 }),
          effect('stat', { key: 'ties', delta: -2 }),
          effect('flag', { key: 'wealthy-split-kept' }),
        ],
      },
    ],
  },
  {
    id: 'story-wealthy-old', story: true, line: 'wealthy', roles: ['wealthy'],
    requires: { ageMin: 58, ageMax: 70 }, basis: 'fiction',
    historyNote: '晚年交总账、卖远庄与捐田办学为游戏虚构；唐代田产买卖、分书与族产的实际手续需按契约和律令另核。有子交孩子、无子交族中后生，是本幕刻意分开的两条晚年。',
    title: '账簿合上的那一天',
    text: '你已经不大去庄上了。总账翻到最后一页，田契、铺面的股账和赵伯记了一辈子的旧客名册都堆在案上。孩子若在身边，自然由孩子接；若屋里没有子女，族中也有稳重的后生可以托付。远庄、旧宅、义学，每一样都要有一个去处。赵伯站在案边，等你把最后一笔落下。',
    options: [
      {
        id: 'to-child', title: '把总账与庄契交给孩子', requires: childAtHome, days: 45, next: null,
        outcome: '孩子接过总账、庄契和铺面的钥匙。赵伯把旧客名册翻到最后一页，让孩子记住哪几家要按期，哪几家爱压价。',
        effects: [
          effect('flag', { key: 'wealthy-story-given-child' }),
          effect('object', { id: 'ledger', value: { condition: 'remembered' } }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'to-kin', title: '把总账与庄契交给族中后生', requires: noChildAtHome, days: 45, next: null,
        outcome: '族中稳重的后生接过总账、庄契和铺面的钥匙。赵伯把旧客名册交给他，又把哪一房该照应、哪一笔旧债不能忘，一处处指过。',
        effects: [
          effect('flag', { key: 'wealthy-story-given-kin' }),
          effect('object', { id: 'ledger', value: { condition: 'remembered' } }),
          effect('person', { id: 'clan-heir', value: { name: '族侄', role: 'kin', trust: 60, known: true } }),
          effect('stat', { key: 'ties', delta: 2 }),
          effect('reputation', { delta: 2 }),
        ],
      },
      {
        id: 'sell-far', title: '变卖远庄，只留旧宅与一间铺面', days: 60, next: null,
        outcome: '你把远庄的田契交给买主，换回一笔现钱。旧宅和城中铺面留着，赵伯说，往后的日子不必再管那么多佃户了。',
        effects: [
          effect('resource', { key: 'money', delta: 12 }),
          effect('object', { id: 'estate', value: { condition: 'sold' } }),
          effect('flag', { key: 'wealthy-story-sold-far' }),
          effect('stat', { key: 'ties', delta: -1 }),
        ],
      },
      {
        id: 'school', title: '捐田设义学，把名字留在乡里', days: 60, next: null,
        outcome: '你捐出一块田，请先生在庄外设学。头一年只有几个孩子来，后来书声渐渐盖过了账房的算筹声。',
        effects: [
          effect('resource', { key: 'money', delta: -10 }),
          effect('resource', { key: 'food', delta: -3 }),
          effect('object', { id: 'estate', value: { condition: 'shared' } }),
          effect('flag', { key: 'wealthy-story-school' }),
          effect('reputation', { delta: 8 }),
          effect('stat', { key: 'ties', delta: 5 }),
        ],
      },
    ],
  },
]
