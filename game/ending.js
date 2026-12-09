import { roleProfile } from './content/index.js'
import { formatTangYear } from './content/world/index.js'
import { hasChild } from './events.js'
import {
  seasonLabels, conditionLabels, objectLabels, registrationLabels, custodyLabels,
  recordLabels, skillLabels, lineLabels, officeStatusLabels, obligationKindLabels,
} from './labels.js'

const flagsOf = state => state.world.flags ?? {}
const recordsOf = state => state.character.record ?? []
const textLength = text => Array.from(text).length
const sentence = text => /[。！？]$/.test(text) ? text : `${text}。`
const originRoleOf = state => state.character?.originRole ?? state.character?.birthRole ?? state.character?.role
const isEliteOrigin = state => ['wealthy', 'gentry'].includes(originRoleOf(state))
const narrativeProfileFor = state => isEliteOrigin(state)
  ? roleProfile(originRoleOf(state))
  : roleProfile(state.character.role)

function legacyFor(state) {
  const flags = flagsOf(state)
  const skills = state.character.skills ?? {}
  const records = recordsOf(state)
  const role = state.character.role
  const customLegacy = narrativeProfileFor(state)?.ending?.legacy?.(state)
  if (customLegacy) return customLegacy

  if (state.character.custody === 'bandit' || state.character.custody === 'escape') {
    return '山寨与逃亡路上没有田契，只有分给同伙的旧账和一条回不去的路。'
  }
  if (state.character.custody === 'prison') return '狱中没有田契，只有一页没写完的供词。'

  // 盗案、逃亡最重；冤狱再分“昭雪/仍带旧痕”，案底不自动抹掉一生。
  if (records.includes('banditry')) return '案底里记着盗案，田和窑都换不回从前。'
  if (records.includes('escape')) return '案底里记着越狱，走到哪里都要先看城门。'
  if (flags['wrongful-exonerated']) {
    return '旧卷重翻，那桩冤情终于昭雪；案底虽曾压在你身上，乡里到底重新认了你。'
  }
  if (records.includes('wrongful-conviction')) {
    if (flags['amnestied'] || flags['explained-record'] || flags['neighbor-solidarity'] || flags['repaid-kindness']) {
      return '虽有旧痕，乡里仍有人肯替你说话；你靠着熟人、旧活和一点好名声，在村中重新安下身来。'
    }
    return '案底跟着你，后来的人只记得你走过的弯路。'
  }

  if (role === 'soldier') {
    if (flags['soldier-retired'] && flags['soldier-letter-delivered']) return '解甲那年你把旧甲交回军库，行囊里只剩几封替同伍送过的家书；回乡后，阴雨天仍会想起城头。'
    if (flags['soldier-retired']) return '解甲归乡时，军镇名册上留着你的名字；田里的活重新拾起来，旧伤在阴天提醒你曾经打过仗。'
    if (flags['soldier-stayed-camp']) return '你没有解甲，老在营里教新卒认旗号、守夜；后来的人记得行营里那个说话很慢的老军士。'
    if (flags['war-merit']) return '收复长安那一次的功记在军牒上，后来的人提起你，先说的是城头那一日。'
    if (flags['war-spared-civilians']) return '入城那日你拦过同伍的刀，军镇里后来还有人记得这件事。'
    return '留下一副旧甲、几封同伍的家书和一段行营里的日子。'
  }

  if (role === 'official') {
    if (flags['official-retired']) {
      if (flags['official-farm-upright']) return '交印归乡时，当年劝过的渠和补种的田还在；县衙的鼓声只在梦里响。'
      if (flags['official-law-clear']) return '交印归乡时，案牍里还压着几件断得清楚的旧案，乡里记得你没有枉过谁。'
      if (flags['official-tax-harsh']) return '交印归乡时，考课簿上的功过都留在衙里；乡里记得的，是那些催得急的日子。'
      if (flags['official-duoqing']) return '你曾夺情留任，后来交印归乡；印信放下了，乡里对你的议论没有全放下。'
      return '你把印信交回，回到乡里；县衙的鼓声偶尔还会传进梦里。'
    }
    if (flags['official-duoqing']) return '任上遇父母丧而夺情留任，案牍没有断，乡里的议论也留在了身后。'
    if (flags['official-tax-harsh']) return '催科严急的年月，考课簿上好看，乡里见你却先低头。'
    if (flags['official-law-clear']) return '你断过的案子和积下的卷宗留在衙里，后人翻到时还看得见几行清楚的批语。'
    if (flags['official-farm-upright']) return '你劝过的农、修过的渠和补种的田，后来还有人照着做。'
    if (flags['study-story-office-law']) return '书箱里那几卷旧书，后来跟着你进了官署，压在律令文书旁边。'
    if (flags['study-story-office-county']) return '书箱里那几卷旧书，后来跟着你进了县衙。'
    if (flags['study-story-office-scribe']) return '你抄过的文书和写稳的字，留在了衙门的值房里。'
    if (Math.max(state.character.office?.evaluations ?? 0, (state.journal ?? []).filter(entry => entry.eventId === 'official-evaluation').length) > 0) {
      return '历任考课和几卷案牍留在衙里，品阶不高，日子却是一年一年熬出来的。'
    }
    return '任上的公事和考课簿留在衙里，你带着一身官场规矩退到晚年。'
  }

  if (role === 'teacher') {
    if (flags['teacher-bookbox-given']) return '书箱留给了村学，里面的旧书还有孩子接着读。'
    if (flags['teacher-bookbox-sold']) return '书箱卖了，换过一点养老钱；学屋里还留着几张你写过的字纸。'
    if (flags['teacher-bookbox-kept']) return '书箱留在身边，纸边发脆，夜里仍有人点灯翻一页。'
    if (flags['teacher-county']) return '县学的抄书桌和村学的旧案，都记得你教过的孩子。'
    if (flags['teacher-village']) return '祠堂那张桌子和几册旧书，留给了村里的孩子。'
    if (flags['teacher-student-recommended']) return '你写过的荐书和教过的学童，后来还有人提起。'
    return '留下的是一口书箱、几张字纸和几个认得了字的孩子。'
  }

  if (role === 'potter') {
    if (flags['potter-story-sold']) return '窑卖了，屋里只留下几件旧器；买主量窑那天的日头，你后来常想起。'
    if (flags['potter-story-handed']) return '窑火、泥性和旧客商都交给了学徒，窑没有熄。'
    if (flags['potter-story-kept']) return '最后一窑的器物没有卖，留在屋里；火光照过的裂纹，后来还在。'
    if (flags['recovery-kiln-reopened']) return '乱后重开的冷窑又烧了几年，窑壁上还留着那一次补过的裂。'
    if (flags['war-merit'] && flags['war-returned']) return '收复京师那年你随军登城，后来带着赏钱回到窑上；旧伤在阴天疼，窑火却没有再断。'
    if (flags['tibetan-potter-fled']) return '吐蕃入京那年你护着成器往西避过一回，回来时窑棚少了一扇门，火却又点上了。'
    if ((flags['wrongful-cleared'] || flags['wrongful-cleared-partial']) && !records.length) {
      return '那场官物官司没有留下案底，县门外的日头，你后来常想起。'
    }
    if (flags['potter-kiln-fixed']) return '中年修过的那口窑撑到了晚年，火路和窑壁都还有你补过的痕迹。'
    if (flags['potter-master']) return '把火候、泥性和器样传给了学徒。'
    if (flags['potter-handover']) return '窑有人接着烧，旧客商也认这口窑。'
    if (flags['potter-last-firing']) return '最后一窑的器物分给了邻人和学徒，窑口从此封上。'
    if ((skills.kiln ?? 0) >= 4) return '留下一窑烧熟的器样和几个认得的客商。'
    return '留下一口旧窑和几件没卖完的器物。'
  }

  if (role === 'farmer') {
    if (flags['recovery-field-claimed']) return '乱后重新埋下的界石还在田头，两家人各让出的半步，后来成了走熟的路。'
    if (flags['war-merit'] && flags['war-returned']) return '收复京师那年你随军登城，后来带着赏钱回乡；田界重认过，旧伤在阴天还疼。'
    if (flags['tibetan-sheltered']) return '吐蕃入京那年，柴房里挤过避兵的熟人；后来他们还来帮过工。'
    if (flags['county-friend-legacy']) return '走老了的县城路上，还有一辆肯停下来捎你的车。'
    if (flags['water-friend-legacy']) return '当年分过半夜水的两户人家，如今还轮着提灯走渠。'
    if (flags['cart-child-legacy'] || flags['cart-legacy']) return hasChild(state) ? '孩子接过你的熟路，县里和田边都有一扇为家人开着的门。' : '邻家后生接过你的熟路，县里和田边都有一扇为家人开着的门。'
    if (flags['grain-forgiven']) return '当年借出的那半袋粮，最后换回春耕时的一班工。'
    if (flags['seed-reserved']) return '梁下那袋种粮，让后来的春播没有断。'
    if (flags['kept-night-water']) return '那夜的水先浇了自家，后来再走渠口，下游的人只是点了点头。'
    if (flags['drought-left-village']) return '旱年你锁了门，去有水的地方找活；再回来时，田还在，人已经换了活法。'
    if (flags['calf-kept']) return '牛棚里那头犊后来长成了家里的半个劳力。'
    if (flags['child-schooled']) return '孩子认得字，后来能自己读契、写信，不必再请人看纸上写了什么。'
    if (flags['village-teacher']) return '你在祠堂教过几个孩子认字，农忙时仍旧下地。'
    if (flags['water-line-handed']) return hasChild(state) ? '你把水口和渠边那块石头，一起交给了孩子。' : '你把水口和渠边那块石头，一起交给了邻家后生。'
    if (flags['water-line-ledger']) return '你把旧簿和欠工一页页交代了下去，水口和账目都有了着落。'
    if (flags['water-line-left-old']) return '你把水口留给邻人，自己搬去了别处；走远时水声还跟在身后。'
    if (flags['ox-gone'] || flags['neighbor-helps-old']) return '牛棚空过，后来替你搭手的，还是当年换过工的那几户人家。'
    if (flags['child-learns-ox']) return '孩子学会了使牛，牛棚里的绳结和旧犁都有人接着用。'
    if (flags['kept-ox-promise']) return '借过的牛都还了工，晚年门口总有人愿意停下来问一句。'
    if (flags['war-served']) return '那一年应募去，在营里过了一冬；回来时，田里的活已经换了一季。'
    if (flags['war-fled']) return '兵灾那年你带着家人往西走，后来再回来，村口的路已经换了样子。'
    if (flags['locust-left-field']) return '蝗年你锁门去别处找活，回来时田里只剩蝗虫咬过的秆。'
    if (flags['flood-sheltered-kin']) return '大水那年你带孩子去高处投亲，回来时田界石已经找不着了。'
    if (flags['grain-field-sold']) return '田卖过，仓门空过，后来的人只记得你算得清每一袋粮。'
    if (flags['grain-debt-settled'] || flags['grain-line-kept']) return '仓门的木闩和选种的法子一起交了下去，旧账也在木板上划清了。'
    if (flags['study-story-office-county']) return '书箱里那几卷旧书，后来跟着你进了县衙。'
    if (flags['study-story-office-law']) return '书箱里那几卷旧书，后来跟着你进了官署。'
    if (flags['study-story-office-scribe']) return '书箱里那几卷旧书，后来跟着你进了衙门的值房。'
    if (flags['study-story-village-teacher'] || flags['study-story-fail-teach'] || flags['study-story-teacher-village']) return '你教过的孩子认得了字，农忙时仍旧下地。'
    if (flags['study-story-child-schooled']) return '孩子识了字，后来能自己读契、写信。'
    if (flags['study-story-bookbox-given']) return '书箱交了出去，里面的旧书有人接着读。'
    if (flags['study-story-bookbox-kept']) return '书箱留在屋角，里面的旧书和字纸都还在。'
    if (flags['study-story-books-sold']) return '书卖了，换过几斗粮；箱底还留着几页没写完的字。'
    if (flags['tax-corrected']) return '税簿上争回过一斗，里正后来见你，总要先把数目念一遍。'
    if ((flags['wrongful-cleared'] || flags['wrongful-cleared-partial']) && !records.length) {
      return '那场官物官司没有留下案底，县门外的日头，你后来常想起。'
    }
    if (flags['farmer-master']) return '把辨种、看水、养地的办法传给了后辈。'
    if (flags['farmer-handover']) return '田界、旧账和邻里的往来交给了孩子。'
    if (!state.household.partnerId && !(state.household.children?.length)) return '屋里没有等你的人，田还是那块田，水路也还是那条水路。'
    if ((skills.farm ?? 0) >= 4) return '留下几季试出来的种法和一条走熟的田埂。'
    return '留下几亩田和一本没算完的旧账。'
  }

  return '把读过的书和做过的事，留给了后来的人。'
}

function originFor(state) {
  const birthPlace = state.character.birthPlace ?? '关中'
  const birthRole = originRoleOf(state)
  const birthProfile = roleProfile(birthRole)
  const currentProfile = roleProfile(state.character.role)
  const birthLabel = birthProfile?.ending?.birthLabel
    ?? (birthRole === 'potter' ? '窑户人家' : birthRole === 'teacher' ? '读书人' : '农家子')
  const place = state.world.place ?? birthPlace
  const moved = place !== birthPlace
  if (isEliteOrigin(state) && state.character.role !== birthRole) {
    if (state.character.role === 'teacher') {
      return moved
        ? `你生在${birthPlace}的${birthLabel}，后来迁居${place}，设帐授徒为业`
        : `你生在${birthPlace}的${birthLabel}，后来以教书授徒为业`
    }
    if (state.character.role === 'official') {
      return moved
        ? `你生在${birthPlace}的${birthLabel}，后来落脚${place}，入仕理案`
        : `你生在${birthPlace}的${birthLabel}，后来考中入官`
    }
  }
  const customOrigin = (narrativeProfileFor(state) ?? currentProfile)?.ending?.originFor?.(state, { birthPlace, birthLabel, place, moved })
  if (customOrigin) return customOrigin
  if (state.character.role === 'soldier') {
    if (moved) return `你本是${birthPlace}的子弟，后来迁到${place}，以军士立身`
    return `你生在${birthPlace}，后来入行营为军士`
  }
  if (state.character.role === 'official') {
    return moved
      ? `你本是${birthPlace}的${birthLabel}，后来落脚${place}，入了官`
      : `你本是${birthPlace}的${birthLabel}，后来入了官`
  }
  if (state.character.role === 'teacher') {
    const teacherOrigin = birthRole === 'farmer' || birthRole === 'teacher' ? '读书人' : birthLabel
    return moved
      ? `你本是${birthPlace}的${teacherOrigin}，后来落脚${place}，以教书为业`
      : `你本是${birthPlace}的${teacherOrigin}，后来以教书为业`
  }
  if (state.character.role === 'potter') {
    return moved
      ? `你本是${birthPlace}的窑户人家，后来落脚${place}`
      : `你生在${birthPlace}的窑户人家`
  }
  return moved
    ? `你本是${birthPlace}的农户人家，后来落脚${place}`
    : `你生在${birthPlace}的农户人家`
}

function mainLineFor(state) {
  const line = state.story?.line
  const flags = flagsOf(state)
  const customLine = narrativeProfileFor(state)?.ending?.mainLineFor?.(state)
  if (customLine) return customLine
  const lineText = {
    water: '这一生围着渠水与田亩打转',
    ox: '这一生与耕牛、农具相伴',
    grain: '这一生守着仓门与种粮过活',
    study: '这一生从私塾窗外读进考场',
    potter: '这一生守着窑火与泥性',
  }
  if (state.character.role === 'soldier') {
    return flags['soldier-retired']
      ? '这一生从行营走到军镇，晚年解甲归乡'
      : '这一生在行营、戍楼与军镇间度过'
  }
  if (lineText[line]) return lineText[line]
  if (state.character.role === 'official') return '一生在案牍、簿书和考课里'
  if (state.character.role === 'teacher') return '一生与书箱、学童为伴'
  if (state.character.role === 'potter') return '一生守着窑火与泥性'
  return '一生守着田里的活'
}

function mainTurningFor(state) {
  const flags = flagsOf(state)
  const records = recordsOf(state)
  const counts = state.eventState?.counts ?? {}
  const office = state.character.office ?? { status: 'none' }
  const civilian = state.character.role === 'farmer' || state.character.role === 'potter'
  if (records.includes('wrongful-conviction') && flags['wrongful-exonerated']) return '你递状申诉，旧日那桩案子终于重新开审，把压在身上的案底翻了过去。'
  if (state.character.role === 'soldier' && flags['war-merit']) return '收复长安那年你随军登城，凭功留在军镇，从此吃的是行营的粮。'
  if (state.character.role === 'soldier' && flags['soldier-retired']) return '你在军镇熬到年老，解甲归乡时把旧甲交回军库，沿来路慢慢走回村里。'
  if (state.character.role === 'soldier' && flags['soldier-stayed-camp']) return '军镇的名册换过几回，你的名字一直没有被划掉。'
  if (state.character.role === 'soldier') return '应募入营后你没有回乡，转成了军镇名册上的军士。'
  if (civilian && (flags['wrongful-cleared'] || flags['wrongful-cleared-partial'])) return '一场官物官司，你在县厅里把凭据说清，最后空着手出了县门。'
  // 晚唐三次时代转折：广明离乱、会昌括寺、元和平蔡，晚于安史诸幕，先写最近的一回。
  if (flags['huangchao-followed-emperor']) return '广明元年冬，你随驾南奔兴元，蜀道上一路回望长安。'
  if (flags['huangchao-burned-gaoshen']) return '广明元年冬，你焚了告身，换粗褐匿入农庄，躲过齐军搜捕。'
  if (flags['huangchao-fort-village']) return '广明元年冬，你深埋庄契，散粮给佃户结寨，守住了乡里。'
  if (flags['huangchao-fled-mountain']) return '广明元年冬，你舍了城中铺面，携细软避入终南山坞。'
  if (flags['huangchao-shut-door']) return '广明元年冬，你闭门藏粮，不沾街市，听乱军从巷口过去。'
  if (flags['huangchao-gleaned']) return '广明元年冬，你趁坊市大乱，拾遗弃的器物柴米，贴补了一冬。'
  if (flags['huangchao-buried-ware']) return '广明元年冬，你把成器埋进窑膛，封窑闭户，守住了手艺。'
  if (flags['huichang-inspected']) return '会昌五年，你奉檄检括寺产，秉公造册，得罪了一些旧交。'
  if (flags['huichang-saved-sutra']) return '会昌五年，你暗中护下几卷古经碑刻，没让它们进炉。'
  if (flags['huichang-bought-estate']) return '会昌五年，你筹钱买下没官寺庄，把几处熟田并进门下。'
  if (flags['huichang-coin-shop']) return '会昌五年，你趁新钱入市，把铺面的周转重新盘活。'
  if (flags['huichang-temple-rent']) return '会昌五年，你租下没官寺田，趁拆寺的乱劲续了一季春耕。'
  if (flags['huichang-brick-haul']) return '会昌五年，你替官坊搬运废寺砖瓦铜料，挣了一份工钱。'
  if (flags['huichang-bronze-melt']) return '会昌五年，你在官坊熔钟磬铸钱，炉火烤了一冬。'
  if (flags['yuanhe-conscripted']) return '元和十一年，你应和雇推车运军粮，回来时鞋底磨穿。'
  if (flags['yuanhe-commuted']) return '元和十一年，你凑了折色钱免去远役，仓里却空了一角。'
  if (flags['yuanhe-kiln-jars']) return '元和十一年，你替官坊烧装粮陶瓮，抵了远役，也误了一窑。'
  if (flags['yuanhe-army-supply']) return '元和十一年，你认购军前供办，换回一纸度支凭帖。'
  if (flags['yuanhe-retrenched']) return '元和十一年，你缩减江淮货路，稳守关中的庄铺。'
  if (flags['yuanhe-office-desk']) return '元和十一年，你在署中佐理供军羽书，几夜没有回家。'
  if (flags['yuanhe-remonstrated']) return '元和十一年，你上言请宽京畿加配，名字留在了奏底。'
  if (civilian && flags['war-merit'] && flags['war-returned']) return '收复长安那年你随军登城，凭功放还，带着军中的赏钱与旧伤回到乡里。'
  if (civilian && flags['war-spared-civilians'] && flags['war-returned']) return '收复长安后你拦住同伍的刀，放还回乡时，城里有人记得你守在门前的样子。'
  // 终卷只写玩家亲手选出的经历：公共世界旗标只进“亲历大事”，不补写成个人行为。
  if (civilian && flags['recovery-field-claimed']) return '官军收复长安后，你回乡重埋田界石，借着减免租庸的告示缓过一口气。'
  if (civilian && flags['recovery-kiln-reopened']) return '官军收复长安后，你拆开封门的冷窑重烧，借着减免租庸的告示缓过一口气。'
  if (civilian && flags['recovery-tax-relief']) return '官军收复长安后，你去县衙抄回蠲减租庸的告示，缓过一口气。'
  if (civilian && flags['recovery-mutual-help']) return '官军收复长安后，你与邻家换工补起破墙，缓过一口气。'
  if (civilian && flags['tibetan-kept-home']) return '吐蕃入长安那年，你把门闩顶死，和家人轮流守夜，等郭令公收兵复了京师。'
  if (civilian && flags['tibetan-sheltered']) return '吐蕃入长安那年，你腾出灶房收留避兵的熟人，几家分粥熬过了兵乱。'
  if (civilian && flags['tibetan-potter-fled']) return '吐蕃入长安那年，你护着成器与粮车连夜西避，乱平后又回窑重烧。'
  if (civilian && flags['fall-fled-756']) return '潼关失守那年，你带着家人避进山里；再回来时，长安已经换了旗。'
  if (civilian && flags['fall-hid-756']) return '潼关失守那年，你把粮和值钱的东西藏进地窖，听马蹄从大道上过去。'
  if (civilian && flags['fall-kiln-sealed-756']) return '潼关失守那年，你用土封了窑门、埋好成器，把火种留在灶里。'
  if (civilian && flags['fall-corvee-756']) return '潼关失守那年，你交出存下的砖瓦应差，换回一袋救急的口粮。'
  // 开元盛年与永淳饥荒：若同一条命还经过安史之乱，兵灾先写；只有盛年记忆时才轮到这两幕。
  if (flags['boom-stored-seed']) return '开元十三年，你趁谷贱满仓存种，又把耕具添齐。'
  if (flags['boom-saw-festival']) return '开元十三年，你带家人进城看赐酺百戏，松了一口长气。'
  if (flags['boom-kiln-fuel']) return '开元十三年，你趁贱价囤下窑柴，把窑壁补了一遍。'
  if (flags['boom-caravan']) return '开元十三年，你组商队往东都贩绢帛，赶上了一趟好行情。'
  if (flags['boom-bought-land']) return '开元十三年，你广置关中水田，把庄上的界石往外挪了。'
  if (flags['boom-tribute-ode']) return '开元十三年，你献上一篇封禅颂赋，换回几分清誉。'
  if (flags['boom-bought-books']) return '开元十三年，你趁书贾云集，购校了几部旧善本。'
  if (flags['famine-followed-grain']) return '永淳元年，你随逐粮人流往东都，一路见过倒在道旁的乡人。'
  if (flags['famine-dug-roots']) return '永淳元年，你掘草根守住田窑，把一家人从春荒里拖出来。'
  if (flags['famine-kiln-sealed']) return '永淳元年，你封了窑，随流民往东都，回来时窑棚塌了半边。'
  if (flags['famine-porridge']) return '永淳元年，你开仓设粥，护住庄子，也记住了门外那些眼睛。'
  if (flags['famine-luoyang-grain']) return '永淳元年，你押车往洛阳籴粮，回来时两京道上多了新坟。'
  if (flags['famine-follow-court']) return '永淳元年，你随百司扈从东都，行在的粮也不宽裕。'
  if (flags['famine-guard-kin']) return '永淳元年，你留守旧宅接济宗族，把最后一点陈粟分完。'
  if (flags['war-served'] || flags['served-war-winter']) return '兵灾那年你应募入营，在营里熬过一冬，回来时田里的活已经换了一季。'
  if (flags['war-fled']) return '兵灾起时你带着家人往西走，再回来，村口的路已经换了样子。'
  if (flags['drought-left-village'] || flags['locust-left-field']) return '荒年你锁了门，去别处找活，回来时田里只剩一季的残秆。'
  if (flags['flood-sheltered-kin']) return '大水那年你带孩子去高处投亲，回来时田界石已经找不着了。'
  if (flags['official-retired']) {
    const route = flags['exam-passed'] || flags['exam-prefectural'] ? '你从州县榜下走进官府，' : ''
    return `${route}在任上熬到年老，把印信交回，回到乡里。`
  }
  if (flags['exam-passed'] || flags['exam-prefectural']) return '你从州县榜下一路考到省试，把名字留在了榜上。'
  if (flags['study-story-office-county'] || flags['study-story-office-law'] || flags['study-story-office-scribe']) return '后来你凭着几卷旧书进了官府，从案卷和簿书里学做事。'
  if (office.status === 'serving') return '你在县衙里坐堂理案，考课簿一年年记下去。'
  if (flags['grain-field-sold']) return '荒年卖过田，仓门空过，后来又一点点把日子接上。'
  if ((counts['common-war-shortage'] ?? 0) > 0 || flags['story-war-755']) return '安史兵起，粮价连涨，你数着存粮把日子一季季接过来。'
  return ''
}

function successionFor(state) {
  const flags = flagsOf(state)
  if (!flags['household-succeeded']) return ''
  const origin = originRoleOf(state)
  if (origin === 'gentry') return '长辈辞世后，你守礼除服，接过了堂前门户与家声。'
  if (origin === 'wealthy') return '长辈走后，你接过账房钥匙与庄契，撑起这一门家业。'
  const fatherDead = state.people?.father?.dead === true
  const motherDead = state.people?.mother?.dead === true
  const bothDead = fatherDead && motherDead
  const age = Number(flags['succession-age'] ?? state.character?.age ?? 35)
  const mode = flags['succession-mode']
  if (mode === 'bao' || flags['mourning-helped-by-bao']) {
    return '长辈走后，四邻五保凑粟帛相助，你办完丧事去里正处承了户。'
  }
  if (mode === 'rush') {
    return '长辈走时你赶回墓前补了泣拜，随后去里正处把户册理清。'
  }
  if (!bothDead && (fatherDead || motherDead)) {
    const gone = fatherDead ? '父亲' : '母亲'
    const left = fatherDead ? '母亲' : '父亲'
    return `${gone}走后，你去里正处承了户名，${left}还在堂前，家事仍有人商量。`
  }
  if (bothDead && age <= 26) {
    return '双亲走得早，你年纪还轻便去里正处改写手实，把户名顶了下来。'
  }
  if (bothDead && (state.household?.children?.length ?? 0) > 0) {
    return '双亲先后走后，你带着孩子去里正处改写手实，把一户生计扛在肩上。'
  }
  return '家里长辈走后，你去里正处改写手实，承了户名，从此独自当家。'
}

function turningFor(state) {
  const main = mainTurningFor(state)
  const succ = successionFor(state)
  if (!succ) return main
  // 若已有足够厚重的个人转折（翻案、从军、入仕等），承户退入下方 facts，不再每局霸占正文。
  if (main && textLength(main) >= 24) return main
  return `${main}${succ}`
}

const childCountText = count => ({ 1: '一个', 2: '两个', 3: '三个' }[count] ?? `${count}个`)

function familyFor(state, compact = false) {
  const flags = flagsOf(state)
  const partner = state.household.partnerId
    ? state.people[state.household.partnerId]?.name ?? '伴侣'
    : null
  const children = state.household.children?.length ?? 0
  const genericPartner = partner === '配偶'
  const childText = `${childCountText(children)}孩子`
  const widowed = flags['widowed'] === true
  if (compact) {
    if (widowed && children) return `老伴先走了，${childText}送你最后一程。`
    if (widowed) return '老伴先走了，屋里只剩你一个人。'
    if (partner && children) return genericPartner ? `家里有老伴和${childText}送终。` : `家里有${partner}和${childText}送终。`
    if (partner) return genericPartner ? '老伴一直陪你到晚年。' : `${partner}一直陪你到晚年。`
    if (children) return `${childText}后来各自立了户。`
    if (flags['child-lost']) return '曾有幼子早夭，晚年没有子女送终。'
    return '没有成家，也没有子女送终。'
  }
  let text
  if (widowed && children) {
    const prefix = genericPartner ? `成家后，夫妻俩把${childText}拉扯大；` : `成家后，${partner}和你把${childText}拉扯大；`
    const tail = flags['spouse-tended-end']
      ? '老伴先走了一步，最后一夜是你守着药炉过的。'
      : flags['spouse-buried-neighbors']
        ? '老伴先走了一步，四邻帮着按礼送了山。'
        : flags['spouse-buried-alone']
          ? '老伴先走了一步，丧事是你一个人静静办完的。'
          : '老伴先走了一步，好在孩子还常回屋里接话。'
    text = prefix + tail
  } else if (widowed) {
    const prefix = genericPartner ? '成家后，夫妻俩过了半辈子；' : `成家后，${partner}陪你过了半辈子；`
    const tail = flags['spouse-tended-end']
      ? '老伴先走了一步，守完药炉后你独自守着小院。'
      : flags['spouse-buried-neighbors']
        ? '老伴先走了一步，四邻帮着发引后屋里只剩你一人。'
        : flags['spouse-buried-alone']
          ? '老伴先走了一步，你一个人办完丧事守着旧院。'
          : '老伴先走了一步，后来的日子你一个人守着小院。'
    text = prefix + tail
  } else if (partner && children) text = genericPartner ? `成家后，夫妻俩把${childText}拉扯大。` : `成家后，${partner}和你把${childText}拉扯大。`
  else if (partner) text = genericPartner ? '成家后，夫妻俩一直过到晚年。' : `成家后，${partner}一直陪你过到晚年。`
  else if (children) text = `你独自把${childText}带大。`
  else text = '成家的事始终没有落定，日子大多一个人过。'
  if (flags['child-lost']) text += children ? '曾有一个孩子没熬过幼年。' : '曾有过孩子，幼年没能熬过去。'
  // 夫妻患难不另起一段，只接在成家之后，作为同一段日子的回声；老伴已先走则不再说“守了回来”。
  if (!widowed && flags['spouse-cared-illness']) text += '那年那口子病倒，你停下活守在炕边煎药，总算把人守了回来。'
  else if (!widowed && flags['spouse-shared-hardship']) text += '最紧的那些年，你们轮着守夜，把病榻上的日子熬了过去。'
  else if (!widowed && flags['spouse-delayed-care']) text += '那口子病时你先去赶活，往后想起总有些愧疚。'
  return text
}

function oldAgeFor(state) {
  const flags = flagsOf(state)
  let text
  if (flags['final-words-spoken']) {
    text = '临走前把家里人叫到榻前，把最后几句话交代清楚。'
  } else if (flags['last-look-home']) {
    text = '临走前让人扶到门前，又看了一眼自家的田垄与村路。'
  } else if (flags['neighbor-solidarity'] || flags['county-friend-legacy'] || flags['water-friend-legacy'] || flags['neighbor-helps-old']) {
    text = '晚年门口常有人来坐，缺什么也有人搭手。'
  } else if ((state.character.reputation ?? 0) >= 45) {
    text = '晚年乡里还肯叫你一声，路上遇见的总要点个头。'
  } else if ((state.character.reputation ?? 0) < 25) {
    text = '晚年门前的路冷清，来往的人不多。'
  } else {
    text = '晚年日子过得慢，门前那条路走熟了。'
  }
  if (flags['child-married']) {
    if (flags['child-got-house']) text += '孩子成了家，东屋和靠渠的田分了出去。'
    else if (flags['child-married-simple']) text += '孩子的婚事从简办完，家里添了一门亲。'
    else text += '你备下礼钱替孩子成了家。'
  }
  if (flags['grandchild']) text += '院里添了孙辈，檐下常有一双小手翻弄谷种。'
  if (flags['elder-settled-house']) text += '家底和旧账早立了字据，屋里的事交代得清楚。'
  if (flags['elder-seventy']) text += '活过七十，家里备过一碗热面。'
  if (flags['elder-eighty']) text += '同辈多已不在，来人常问旧界旧事。'
  if (flags['joined-village-she']) text += '社日里你在社树下分过肉，也扶过更老的人入席。'
  if (flags['cold-food-swept']) text += '寒食那天你去茔南门外培土，回来时在门楣插了一枝新柳。'
  return text
}

// 时代留下的硬痕：和市、逃户连保与两税折钱。终卷不让它们盖过家事，
// 只挑两件最重的写在晚年之后，能留则留，留不下时由 facts 保底。
function eraFor(state) {
  const flags = flagsOf(state)
  const parts = []
  if (flags['bao-covered-fled']) parts.push('五保里那户逃荒，你和邻家替他垫过一季税，也替他看过荒田。')
  else if (flags['bao-reported-fled']) parts.push('五保里那户逃荒，你引诏书去县司报逃，请核虚额。')
  else if (flags['bao-refused-fled']) parts.push('五保里那户逃荒，你只交自家那一份，硬顶过里正的摊派。')
  if (flags['argued-heshi']) parts.push('县司和市那回，你拉同保去县衙争过实价。')
  else if (flags['suffered-heshi']) parts.push('县司和市那回，你交货只换回一纸欠帖。')
  else if (flags['bribed-heshi']) parts.push('县司和市那回，你塞钱求减半，心里一直不安。')
  if (flags['two-tax-commuted-pain']) parts.push('两税折钱那几年，新粟贱卖，才凑够一串税钱。')
  return parts.slice(0, 2).join('')
}

const CLOSING_FILLERS = [
  '身后事按乡里的规矩办完，熟人送到村口。',
  '旧屋、田契和几件家什，后来都由后人照看。',
  '村路上偶尔还有人提起你，说那是一户本分人家。',
]

function buildLifeText({ core, turning, family, compactFamily, era, oldAge, legacy }) {
  const part = value => value ? sentence(value) : ''
  const pieces = {
    core: part(core),
    turning: part(turning),
    family: part(family),
    compactFamily: part(compactFamily),
    era: part(era),
    oldAge: part(oldAge),
    legacy: part(legacy),
  }
  // 由丰到简挑一条仍能落在 160 字以内的正文；传下永远保留在末句。
  const bodyVariants = [
    ['core', 'turning', 'family', 'era', 'oldAge'],
    ['core', 'turning', 'family', 'era'],
    ['core', 'turning', 'family', 'oldAge'],
    ['core', 'turning', 'family'],
    ['core', 'turning', 'era'],
    ['core', 'turning', 'compactFamily'],
    ['core', 'era'],
    ['core', 'family'],
    ['core', 'compactFamily'],
    ['core'],
  ]
  const budget = 160 - textLength(pieces.legacy)
  let body = ''
  let bodyScore = -1
  for (const keys of bodyVariants) {
    const candidate = keys.map(key => pieces[key]).filter(Boolean).join('')
    if (textLength(candidate) > budget) continue
    // 一家人怎么过，优先于时代大事的罗列：先保住 family，再按长度取最丰满的一条。
    const hasFamily = keys.includes('family')
    const hasCompact = keys.includes('compactFamily')
    const score = (hasFamily ? 2000 : hasCompact ? 1000 : 0) + textLength(candidate)
    if (score > bodyScore) { bodyScore = score; body = candidate }
  }
  if (!body) body = Array.from(pieces.core).slice(0, Math.max(0, budget)).join('')
  // 短于九十字时补乡里常语，补到九十为止；补语放在传下之前，不抢末句。
  for (const filler of CLOSING_FILLERS) {
    if (textLength(body + pieces.legacy) >= 90) break
    if (textLength(body + filler + pieces.legacy) <= 160) body += filler
  }
  let text = body + pieces.legacy
  if (textLength(text) < 90) {
    // 极端旧档仍可能过短：补一句最短的乡里常语，保证九十至一百六十字的红线。
    text = body + '身后事按乡里的规矩办完，熟人送到村口。' + pieces.legacy
  }
  if (textLength(text) > 160) {
    const room = 160 - textLength(pieces.legacy)
    body = Array.from(body).slice(0, Math.max(0, room)).join('')
    text = body + pieces.legacy
  }
  if (textLength(text) > 160) text = Array.from(text).slice(0, 159).join('') + '。'
  return text
}

// 终局只读已经落下的状态：不再新增事件，也不改写前面的选择。
export function lifeEnding(state) {
  if (!state?.character || state.character.alive !== false) return null
  const death = state.character.death ?? {
    reason: 'age', year: state.clock.year, age: state.character.age,
    place: state.world.place, season: state.clock.season,
  }
  const profile = roleProfile(state.character.role)
  const partner = state.household.partnerId
    ? state.people[state.household.partnerId]?.name ?? '已成家'
    : '未成家'
  const children = state.household.children?.length ?? 0
  const marriedChildren = state.household.marriedChildIds?.length ?? 0
  const belongings = Object.values(state.objects)
    .filter(object => object.id !== 'home')
    .map(object => `${objectLabels[object.id] ?? object.id}（${conditionLabels[object.condition] ?? object.condition ?? '旧物'}）`)
  const openObligations = Object.values(state.obligations)
    .filter(item => item.status !== 'settled' && item.status !== 'closed')
    .map(item => item.note || obligationKindLabels[item.kind] || item.kind)
  const publicEvents = (state.world.public ?? []).map(item => item.title)
  const choices = state.journal.filter(entry => entry.eventId !== 'life-end').length
  const age = death.age ?? state.character.age
  const office = state.character.office ?? { status: 'none' }
  const officeFacts = office.status === 'none'
    ? []
    : [['官职', `${office.title ?? '在任'}${office.rank ? ` · ${office.rank}` : ''}`], ['仕途', officeStatusLabels[office.status] ?? office.status]]
  const custody = state.character.custody ?? 'free'
  const wanted = state.character.wanted ?? 0
  const records = state.character.record ?? []
  const statusFacts = [
    custody === 'free' ? null : ['境况', (custodyLabels[custody] ?? custody) + (state.character.custodyPlace ? ` · ${state.character.custodyPlace}` : '')],
    wanted > 0 ? ['通缉', `${wanted} 级`] : null,
    records.length ? ['案底', records.map(id => recordLabels[id] ?? id).join('、')] : null,
    flagsOf(state)['wrongful-exonerated'] ? ['旧案', '已昭雪'] : null,
  ].filter(Boolean)
  const skillFacts = Object.entries(state.character.skills ?? {})
    .filter(([, value]) => value > 0)
    .map(([key, value]) => `${skillLabels[key] ?? key} ${value}`)
  const legacy = legacyFor(state)
  const counts = state.eventState?.counts ?? {}
  const flags = flagsOf(state)
  const narrativeProfile = narrativeProfileFor(state)
  const careerRoleFacts = state.character.role === 'official'
    ? [
      ['历任考课', `${Math.max(office.evaluations ?? 0, (state.journal ?? []).filter(entry => entry.eventId === 'official-evaluation').length)} 次`],
      ['品阶', `${office.title ?? '未入官'}${office.rank ? ` · ${office.rank}` : ''}`],
      ['官声', flags['official-farm-upright'] ? '劝农循吏' : flags['official-law-clear'] ? '理讼明察' : flags['official-tax-harsh'] ? '催科严急' : flags['official-duoqing'] ? '夺情留任' : '循例任事'],
    ]
    : state.character.role === 'teacher'
      ? [
        ['教席', flags['teacher-county'] ? '县学' : flags['teacher-village'] ? '村学' : '私塾'],
        ['书箱', flags['teacher-bookbox-given'] ? '留给村学' : flags['teacher-bookbox-sold'] ? '已卖' : flags['teacher-bookbox-kept'] ? '留在身边' : '几卷旧书'],
        ['学童', flags['teacher-student-recommended'] ? '替学生写过荐书' : `${counts['teacher-tuition'] ?? 0} 季束脩`],
      ]
      : []
  const originTradeFacts = narrativeProfile?.ending?.tradeFacts?.(state)
  const tradeFacts = originTradeFacts
    ? [...originTradeFacts, ...(isEliteOrigin(state) && state.character.role !== originRoleOf(state) ? careerRoleFacts : [])]
    : (state.character.role === 'farmer'
      ? [['收成', `${counts['farmer-harvest'] ?? 0} 季`], ['田土', conditionLabels[state.objects.field?.condition] ?? '旧田']]
      : state.character.role === 'potter'
        ? [
          ['烧窑', `${(state.journal ?? []).filter(entry => entry.eventId === 'potter-firing' && entry.optionId !== 'repair').length || (counts['potter-firing'] ?? 0)} 窑`],
          ['窑口', flags['potter-story-sold'] ? '已卖' : conditionLabels[state.objects.kiln?.condition] ?? '旧窑'],
          ['客商', flags['regular-buyer'] ? '有长期主顾' : '靠集市零卖'],
          ['传艺', flags['potter-story-sold'] ? '窑已易主' : flags['potter-story-handed'] || flags['potter-master'] ? '有人接火' : '自己守火'],
        ]
        : state.character.role === 'soldier'
          ? [
            ['操演', `${counts['soldier-drill'] ?? 0} 次`],
            ['战功', flags['war-merit'] ? '收复京师登城' : flags['war-spared-civilians'] ? '入城约束同伍' : '循例戍守'],
            ['同伍', flags['soldier-letter-delivered'] ? '送过遗物家书' : flags['soldier-letter-sent'] ? '托驿使送过遗物' : '同伍往来'],
            ['晚岁', flags['soldier-retired'] ? '解甲归乡' : flags['soldier-stayed-camp'] ? '老于行伍' : '在军镇'],
          ]
          : careerRoleFacts)

  const text = buildLifeText({
    core: `你活到 ${age} 岁。${originFor(state)}，${mainLineFor(state)}。`,
    turning: turningFor(state),
    family: familyFor(state),
    compactFamily: familyFor(state, true),
    era: eraFor(state),
    oldAge: oldAgeFor(state),
    legacy: sentence(legacy),
  })

  return {
    title: death.reason === 'age' ? '寿终' : custody === 'prison' ? '狱中病故' : custody === 'bandit' ? '亡命途中' : '伤病没有再起来',
    text,
    facts: [
      ['享年', `${age} 岁`],
      ['卒年', `公元 ${death.year ?? state.clock.year} 年 · ${seasonLabels[death.season] ?? '冬'}`],
      ['纪年', formatTangYear(death.year ?? state.clock.year)],
      ['卒地', death.place ?? state.world.place],
      ['营生', profile?.label ?? state.character.role],
      ...tradeFacts,
      ['身份', `${state.household.legalStatus} · ${registrationLabels[state.household.registration.status] ?? state.household.registration.status}`],
      ...officeFacts,
      ...statusFacts,
      ['名声', state.character.reputation],
      ['伴侣', flags['widowed'] ? `${partner}（已故）` : partner],
      ['子女', children ? (flags['child-lost'] ? `${children} 个（曾有幼子夭折）` : `${children} 个`) : (flags['child-lost'] ? '无（曾有幼子夭折）' : '无')],
      ['家业', belongings.length ? belongings.join('、') : '无'],
      ...(skillFacts.length ? [['本事', skillFacts.join('、')]] : []),
      ...(state.story?.line ? [['主线', lineLabels[state.story.line] ?? state.story.line]] : []),
      ['传下', legacy],
      ...(flags['child-supper-memory'] ? [['家事', '那一晚分吃烘粟，孩子把最好的一粒留给你。']] : []),
      ...(flags['child-first-row'] ? [['家事', '孩子第一回独自播的那一垄，垄头插着你留下的树枝。']] : []),
      ...(flags['child-schooled'] ? [['家事', '孩子认得字，能替家里读契、写信。']] : []),
      ...(flags['child-married'] ? [['家事',
        marriedChildren > 1 ? `${marriedChildren} 个孩子先后成了家。`
          : flags['child-got-house'] ? '孩子成了家，东屋和几亩田分给了小辈。'
            : flags['child-married-simple'] ? '孩子的婚事从简办妥，两桌近亲见证。'
              : '备下礼钱与庚帖，替孩子把婚事办妥。',
      ]] : []),
      ...(flags['grandchild'] ? [['家事', '院里添了孙辈，檐下晒日头时有人递谷种。']] : []),
      ...(flags['old-friend-attended'] ? [['旧事', '当年换过工的老邻故人走了，你去灵前送了一程。']]
        : flags['old-friend-mourned-home'] ? [['旧事', '当年换过工的老邻故人走了，你在门前听着唢呐默送。']]
          : flags['old-friend-gone'] ? [['旧事', '当年换过工的老邻故人走了。']] : []),
      ...(flags['household-succeeded'] ? [['家事', successionFor(state)]] : []),
      ...(flags['spouse-cared-illness'] ? [['家事', '那口子病倒时，你停下活守在炕边煎药，把人守了回来。']] : []),
      ...(flags['spouse-shared-hardship'] ? [['家事', '最紧的那些年，夫妻轮着守夜，把病榻上的日子熬过去。']] : []),
      ...(flags['spouse-delayed-care'] ? [['家事', '那口子病时你先去赶活，往后想起总有些愧疚。']] : []),
      ...(flags['spouse-tended-end'] ? [['家事', '那口子病重那阵，你守着煎药，直到最后一夜。']] : []),
      ...(flags['spouse-buried-neighbors'] ? [['家事', '那口子走后，四邻帮着发引垒土，你把这份人情记在心里。']] : []),
      ...(flags['spouse-buried-alone'] ? [['家事', '那口子走后，你一个人办了丧事，没有惊动旁人。']] : []),
      ...(flags['joined-village-she'] ? [['乡里', '春秋社日，你在社树下分过肉，也扶过更老的人入席。']] : []),
      ...(flags['cold-food-swept'] ? [['乡里', '寒食那天，你去茔南门外培土泣拜，或折柳插在门楣。']] : []),
      ...(flags['joined-zhonghe'] ? [['乡里', '中和节那日，你在社树下祭过句芒，分过一勺中和酒。']] : []),
      ...(flags['duanwu-zongzi'] ? [['乡里', '端午你包过角黍，分给门口的孩子。']]
        : flags['duanwu-race'] ? [['乡里', '端午你带孩子去河下看过竞渡。']] : []),
      ...(flags['kept-new-year-watch'] ? [['家事', '岁除那一夜，你守着院里的火到天亮。']]
        : flags['new-year-shared'] ? [['乡里', '岁除那晚，你把锅里的一点肉分给了隔壁孤老。']] : []),
      ...(flags['climbed-chongyang'] ? [['乡里', '重阳你带家人登过坡，采过一把菊。']]
        : flags['sold-chrysanthemum'] ? [['家事', '重阳你采菊去集上换过几个钱。']] : []),
      ...(flags['epidemic-nursed'] ? [['旧事', '疫病那年，你先顾了自家病人，托人进城抓药。']]
        : flags['epidemic-shared'] ? [['乡里', '疫病那年，你把药分了一半给邻家。']]
          : flags['epidemic-shut'] ? [['旧事', '疫病那年，你闭门不出，等疫气过去。']] : []),
      ...(flags['thief-chased'] ? [['旧事', '夜里有贼翻墙，你提棍追出去，捡回半袋粮。']]
        : flags['thief-reported'] ? [['官司', '遭了夜盗，你去县里报过官，差役只记了几笔。']]
          : flags['thief-let-go'] ? [['旧事', '夜里有贼拖走一袋粮，你退回屋里，装作没看见。']] : []),
      ...(flags['corvee-served'] ? [['旧事', '县里修渠点丁，你应役去了二十日。']]
        : flags['corvee-hired'] ? [['旧事', '县里修渠点丁，你出钱雇人代了役。']]
          : flags['corvee-evaded'] ? [['旧事', '县里点丁修渠，你托病躲过一回，里正多看了你一眼。']] : []),
      ...(flags['boundary-surveyed'] ? [['旧事', '界石那回，你请里正按旧簿量过田界。']]
        : flags['boundary-yielded'] ? [['旧事', '界石那回，你让了一步，先顾了那一季。']]
          : flags['boundary-filed'] ? [['官司', '田界那回，你去县里递过状，县司说等农隙再勘。']] : []),
      ...(flags['temple-fair-went'] ? [['乡里', '村寺斋会那日，你去随喜过半升米。']]
        : flags['temple-fair-attended'] ? [['乡里', '村寺斋会那日，你空手去帮过忙。']]
          : flags['temple-fair-skipped'] ? [['旧事', '村寺斋会那日，你没有去。']] : []),
      ...(flags['wedding-full'] ? [['家事', '成亲那日，你按礼摆了两桌酒。']]
        : flags['wedding-simple'] ? [['家事', '成亲那日，只请了两家近亲，一锅肉、两坛薄酒。']]
          : flags['wedding-gift-kept'] ? [['家事', '成亲那日没有摆酒，礼钱留给了小两口。']] : []),
      ...(flags['boundary-made-up'] ? [['乡里', '秋收后邻家送来一篮粟，你收下了，两家重新点头。']]
        : flags['boundary-returned'] ? [['乡里', '秋收后邻家送来一篮粟，你装满篮子又添了蛋送回去。']]
          : flags['boundary-cold'] ? [['乡里', '秋收后那篮粟搁到天黑，两家人没有再说一句话。']] : []),
      ...(flags['temple-relief-taken'] ? [['旧事', '旱年寺门口施粥，你排了半条巷子领过一碗。']]
        : flags['temple-relief-helped'] ? [['乡里', '旱年寺门口施粥，你去添柴摆碗，换回一碗稠的。']]
          : flags['temple-relief-skipped'] ? [['旧事', '旱年寺门口施粥，你从锅前走过去，没有停。']] : []),
      ...(flags['argued-heshi'] ? [['官司', '县司和市那回，你拉同保去县衙争过实价。']]
        : flags['suffered-heshi'] ? [['官司', '县司和市那回，你交货只换回一纸待支欠帖。']]
          : flags['bribed-heshi'] ? [['官司', '县司和市那回，你塞钱求减半，心里一直不安。']] : []),
      ...(flags['bao-covered-fled'] ? [['乡里', '五保里那户逃荒，你和邻家替他垫过一季税，也替他看过荒田。']]
        : flags['bao-reported-fled'] ? [['乡里', '五保里那户逃荒，你引诏书去县司报逃，请核虚额。']]
          : flags['bao-refused-fled'] ? [['乡里', '五保里那户逃荒，你只交自家那一份，硬顶过里正的摊派。']] : []),
      ...(flags['two-tax-commuted-pain'] ? [['税事', '两税折钱那几年，新粟贱卖，才凑够一串税钱。']] : []),
      ...(flags['water-rights-filed'] ? [['旧事', '渠权那回，你联名去县里递过状，请按旧簿断水。']]
        : flags['water-blocked'] ? [['旧事', '渠口那回，你夜里带人堵了上游私开的口子。']]
          : flags['water-yielded'] ? [['旧事', '渠口那回，你让了一步，先顾自家一季。']] : []),
      ...(flags['ox-cared-to-end'] ? [['家事', '老牛拉不动了，你没有卖它，养到它自己倒下。']]
        : flags['ox-sold-old'] ? [['家事', '老牛拉不动了，你卖给屠户，换回一头小牛。']]
          : flags['ox-shared-calf'] ? [['家事', '老牛留下养老，两家合养了一头小牛。']] : []),
      ...(flags['granary-repaired'] ? [['家事', '仓房塌了一角，你请人补好，受潮的粮摊在檐下晒过。']]
        : flags['grain-split-household'] ? [['家事', '仓里的粮分了一份出去，各过各的日子。']]
          : flags['grain-sold-high'] ? [['税事', '趁粮价没落，你把新粟卖了一半换现钱。']] : []),
      ...(flags['study-story-child-county'] ? [['家事', '你凑齐束脩，把孩子或村塾学童送进了县学。']]
        : flags['study-story-child-village'] ? [['家事', '孩子或学童留在村塾半读，半日仍下地。']]
          : flags['study-story-child-field-late'] ? [['家事', '书收进箱底，孩子最后还是先顾了田。']] : []),
      ...(flags['potter-crack-repaired'] ? [['旧事', '窑壁裂了那一回，你停火补窑，宁可误一单。']]
        : flags['potter-crack-ignored'] ? [['旧事', '窑壁裂了那一回，你带裂赶单，先把客商的货交了。']]
          : flags['potter-corvee'] ? [['旧事', '窑壁裂了那一回，你应下官差砖瓦，换了一份稳钱。']] : []),
      ...(flags['potter-sold-low-grade'] ? [['旧事', '一窑碗盏被压成下贾，你按客商的价出手，先保住了窑工工钱。']]
        : flags['potter-sorted-grade'] ? [['旧事', '你把上贾成色的器挑出来另找主顾，多换了一截价钱。']]
          : flags['potter-coarse-ware'] ? [['旧事', '成色争不过，你改烧粗器走量，窑火没停，手艺却生了。']] : []),
      ...(flags['water-dry-guard'] ? [['旧事', '旱年渠断，你在渠口守了几天，只浇上半块田。']]
        : flags['water-dry-well'] ? [['旧事', '旱年渠断，你在院里挖了一口井，邻家也来打水。']]
          : flags['water-dry-left'] ? [['旧事', '旱年渠断，你锁门去县里找活，回来时苗黄了一半。']] : []),
      ...(flags['ox-calf-sold'] ? [['家事', '草料只够一头，你把小牛卖了，换草料过冬。']]
        : flags['ox-fodder-borrowed'] ? [['家事', '草料不够，你向周家借了两捆，秋后还工。']]
          : flags['ox-fodder-cut'] ? [['家事', '草料不够，你带着人上坡多割了一季草。']] : []),
      ...(flags['grain-property-divided'] ? [['家事', '孩子要分爨，你按律只分产不分户，户册仍写在一处。']]
        : flags['grain-household-together'] ? [['家事', '孩子要分家，你没有点头，一家人仍在一口锅里吃饭。']]
          : flags['grain-field-leased'] ? [['家事', '你把田租给族里人种，按季收粮养老。']] : []),
      ...(flags['study-story-exam-funded'] ? [['家事', '孩子或学童下场，你凑了盘缠，又在保状上按了手印。']]
        : flags['study-story-exam-delayed'] ? [['家事', '下场的事往后推了一年，先顾了秋收。']]
          : flags['study-story-exam-stopped'] ? [['家事', '你收了旧书，说先把日子过稳，下场的事就搁下了。']] : []),
      ...(flags['elder-settled-house'] ? [['家事', '趁眼还没花，把家底、旧账和身后规矩立了字据。']] : []),
      ...(flags['elder-seventy'] ? [['高寿', '活过七十，家里或邻里备过一碗热面薄酒。']] : []),
      ...(flags['elder-eighty'] ? [['高寿', '成了村里最老的人，后辈来问旧界与旧事。']] : []),
      ...(flags['final-words-spoken'] ? [['临终', '把家里人叫到榻前，把最后几句话交代清楚。']] : []),
      ...(flags['last-look-home'] ? [['临终', '让人扶到门前，最后看了一眼自家的田垄与村路。']] : []),
      ...(flags['served-war-winter'] ? [['旧事', '曾随车进京应募，在营中度过一冬。']] : []),
      ...(flags['left-home'] ? [['旧事', '你曾离开关中，在外乡另寻过活路。']] : []),
      ...(flags['drought-moved'] ? [['旧事', '旱年你锁了门，去有水的亲戚家投过一阵。']] : []),
      ...(flags['flood-moved'] ? [['旧事', '大水那年你往高处投亲，水退后才回来。']] : []),
      ...(flags['left-home'] && flags['returned-home'] ? [['旧事', '在外乡过了一段，后来还是回了旧屋。']] : []),
      ...(flags['story-fall-756'] ? [['旧事', '亲历潼关失守与长安陷落。']] : []),
      ...(flags['story-recovery-757'] ? [['旧事', '官军收复长安，朝廷给复战亡之家、蠲减租庸。']] : []),
      ...(flags['story-tibetan-763'] ? [['旧事', '吐蕃入长安，代宗幸陕州，郭子仪复京师。']] : []),
      ...(flags['huangchao-followed-emperor'] ? [['旧事', '广明元年冬，潼关溃，你随驾南奔兴元。']]
        : flags['huangchao-burned-gaoshen'] ? [['旧事', '广明元年冬，你焚藏告身，换粗褐匿于农庄。']]
          : flags['huangchao-fort-village'] ? [['旧事', '广明元年冬，你深埋庄契，散粮结寨自保。']]
            : flags['huangchao-fled-mountain'] ? [['旧事', '广明元年冬，你舍了城中铺面，避入终南山坞。']]
              : flags['huangchao-shut-door'] ? [['旧事', '广明元年冬，你闭门藏粮，不沾乱军街市。']]
                : flags['huangchao-gleaned'] ? [['旧事', '广明元年冬，你趁坊市大乱拾取遗弃器物。']]
                  : flags['huangchao-buried-ware'] ? [['旧事', '广明元年冬，你把成器埋进窑膛，封窑闭户。']] : []),
      ...(flags['huichang-inspected'] ? [['旧事', '会昌五年，你奉檄检括寺产，秉公造册。']]
        : flags['huichang-saved-sutra'] ? [['旧事', '会昌五年拆寺，你暗中护下古经碑刻。']]
          : flags['huichang-bought-estate'] ? [['旧事', '会昌五年，你筹钱买下没官寺庄。']]
            : flags['huichang-coin-shop'] ? [['旧事', '会昌五年，你趁新钱入市盘活铺面。']]
              : flags['huichang-temple-rent'] ? [['旧事', '会昌五年拆寺，你租种没官寺田。']]
                : flags['huichang-brick-haul'] ? [['旧事', '会昌五年拆寺，你替官坊运废寺砖瓦铜料。']]
                  : flags['huichang-bronze-melt'] ? [['旧事', '会昌五年，你在官坊熔钟磬铸钱。']] : []),
      ...(flags['yuanhe-conscripted'] ? [['旧事', '元和十一年讨淮西，你应和雇推车运军粮。']]
        : flags['yuanhe-commuted'] ? [['旧事', '元和十一年，你凑折色钱免了远役。']]
          : flags['yuanhe-kiln-jars'] ? [['旧事', '元和十一年，你替官坊烧装粮陶瓮抵役。']]
            : flags['yuanhe-army-supply'] ? [['旧事', '元和十一年，你认购军前供办，换回度支凭帖。']]
              : flags['yuanhe-retrenched'] ? [['旧事', '元和十一年，你缩减江淮货路，稳守关中庄铺。']]
                : flags['yuanhe-office-desk'] ? [['旧事', '元和十一年，你在署中佐理供军羽书。']]
                  : flags['yuanhe-remonstrated'] ? [['旧事', '元和十一年，你上言请宽京畿百姓加配。']] : []),
      ...(flags['boom-stored-seed'] ? [['旧事', '开元十三年丰稔，你趁谷贱满仓存种，添了耕具。']]
        : flags['boom-saw-festival'] ? [['旧事', '开元十三年，你带家人入市看赐酺百戏。']]
          : flags['boom-kiln-fuel'] ? [['旧事', '开元十三年丰稔，你趁贱价囤柴补窑。']]
            : flags['boom-caravan'] ? [['旧事', '开元十三年，你组商队往东都贩绢帛。']]
              : flags['boom-bought-land'] ? [['旧事', '开元十三年，你广置关中膏腴水田。']]
                : flags['boom-tribute-ode'] ? [['旧事', '开元十三年封禅，你献过一篇颂赋。']]
                  : flags['boom-bought-books'] ? [['旧事', '开元十三年，你趁书贾云集购校善本。']] : []),
      ...(flags['famine-followed-grain'] ? [['旧事', '永淳大饥，你随逐粮人流往东都，见过道旁倒毙的乡人。']]
        : flags['famine-dug-roots'] ? [['旧事', '永淳大饥，你掘草根守住田窑，把一家人拖过春荒。']]
          : flags['famine-kiln-sealed'] ? [['旧事', '永淳大饥，你封窑随流民东行，回来时窑棚已塌。']]
            : flags['famine-porridge'] ? [['旧事', '永淳大饥，你开仓设粥护住庄子，门外排过很长的队。']]
              : flags['famine-luoyang-grain'] ? [['旧事', '永淳大饥，你押车往洛阳籴粮，两京道上见过新坟。']]
                : flags['famine-follow-court'] ? [['旧事', '永淳大饥，你随百司扈从东都行在。']]
                  : flags['famine-guard-kin'] ? [['旧事', '永淳大饥，你留守旧宅，接济宗族。']] : []),
      ...(flags['war-merit'] ? [['旧事', flags['soldier-transferred'] ? '收复京师时登城有功，留在军镇长戍。' : '收复京师时登城有功，后凭功放还。']] : []),
      ...(flags['soldier-letter-delivered'] ? [['旧事', '替阵亡同伍送过遗物家书。']] : []),
      ...(flags['official-retired'] ? [['旧事', '年老交印，致仕归乡。']] : []),
      ...(flags['wrongful-exonerated'] ? [['旧事', '旧卷重翻，冤情昭雪。']] : []),
      ...(narrativeProfile?.ending?.extraFacts?.(state) ?? []),
      ...((state.household.resources.debt ?? 0) > 0 ? [['未清税债', `${state.household.resources.debt} 份`]] : []),
      ['未了欠约', openObligations.length ? openObligations.join('、') : '无'],
      ['亲历大事', publicEvents.length ? publicEvents.join('、') : '无'],
      ['手记', `${choices} 次抉择`],
    ],
  }
}
