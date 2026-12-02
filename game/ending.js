import { roleProfile } from './content/index.js'
import {
  seasonLabels, conditionLabels, objectLabels, registrationLabels, custodyLabels,
  recordLabels, skillLabels, lineLabels, officeStatusLabels, obligationKindLabels,
} from './labels.js'

const flagsOf = state => state.world.flags ?? {}
const recordsOf = state => state.character.record ?? []
const textLength = text => Array.from(text).length
const sentence = text => /[。！？]$/.test(text) ? text : `${text}。`

function legacyFor(state) {
  const flags = flagsOf(state)
  const skills = state.character.skills ?? {}
  const records = recordsOf(state)
  const role = state.character.role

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
    if ((state.character.office?.evaluations ?? 0) > 0) {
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
    if (flags['cart-child-legacy']) return '孩子接过你的熟路，县里和田边都有一扇为家人开着的门。'
    if (flags['grain-forgiven']) return '当年借出的那半袋粮，最后换回春耕时的一班工。'
    if (flags['seed-reserved']) return '梁下那袋种粮，让后来的春播没有断。'
    if (flags['kept-night-water']) return '那夜的水先浇了自家，后来再走渠口，下游的人只是点了点头。'
    if (flags['drought-left-village']) return '旱年你锁了门，去有水的地方找活；再回来时，田还在，人已经换了活法。'
    if (flags['calf-kept']) return '牛棚里那头犊后来长成了家里的半个劳力。'
    if (flags['child-schooled']) return '孩子认得字，后来能自己读契、写信，不必再请人看纸上写了什么。'
    if (flags['village-teacher']) return '你在祠堂教过几个孩子认字，农忙时仍旧下地。'
    if (flags['water-line-handed']) return '你把水口和渠边那块石头，一起交给了孩子。'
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
  const place = state.world.place ?? birthPlace
  const moved = place !== birthPlace
  if (state.character.role === 'soldier') {
    return moved
      ? `你本是${birthPlace}的子弟，后来随军落脚${place}，以军士立身`
      : `你生在${birthPlace}，后来入行营为军士`
  }
  if (state.character.role === 'official') {
    return moved
      ? `你本是${birthPlace}的农家子，后来落脚${place}，入了官`
      : `你本是${birthPlace}的农家子，后来入了官`
  }
  if (state.character.role === 'teacher') {
    return moved
      ? `你本是${birthPlace}的读书人，后来落脚${place}，以教书为业`
      : `你本是${birthPlace}的读书人，后来以教书为业`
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

function turningFor(state) {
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

const childCountText = count => ({ 1: '一个', 2: '两个', 3: '三个' }[count] ?? `${count}个`)

function familyFor(state, compact = false) {
  const partner = state.household.partnerId
    ? state.people[state.household.partnerId]?.name ?? '伴侣'
    : null
  const children = state.household.children?.length ?? 0
  const genericPartner = partner === '配偶'
  const childText = `${childCountText(children)}孩子`
  if (compact) {
    if (partner && children) return genericPartner ? `家里有老伴和${childText}送终。` : `家里有${partner}和${childText}送终。`
    if (partner) return genericPartner ? '老伴一直陪你到晚年。' : `${partner}一直陪你到晚年。`
    if (children) return `${childText}后来各自立了户。`
    return '没有成家，也没有子女送终。'
  }
  if (partner && children) return genericPartner ? `成家后，夫妻俩把${childText}拉扯大。` : `成家后，${partner}和你把${childText}拉扯大。`
  if (partner) return genericPartner ? '成家后，夫妻俩一直过到晚年。' : `成家后，${partner}一直陪你过到晚年。`
  if (children) return `你独自把${childText}带大。`
  return '成家的事始终没有落定，日子大多一个人过。'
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
  return text
}

function buildLifeText({ core, turning, family, compactFamily, oldAge, legacy }) {
  let text = [core, turning, family, oldAge, legacy].filter(Boolean).join('')
  if (!/[。！？]$/.test(text)) text += '。'
  if (textLength(text) < 90) text += '身后事按乡里的规矩办完，熟人送到村口。'
  if (textLength(text) > 160) text = [core, turning, family, legacy].filter(Boolean).join('')
  if (textLength(text) > 160) text = [core, turning, compactFamily, legacy].filter(Boolean).join('')
  if (textLength(text) > 160) text = [core, turning, legacy].filter(Boolean).join('')
  if (textLength(text) < 90) text += '身后事按乡里的规矩办完，熟人送到村口。'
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
  const tradeFacts = state.character.role === 'farmer'
    ? [['收成', `${counts['farmer-harvest'] ?? 0} 季`], ['田土', conditionLabels[state.objects.field?.condition] ?? '旧田']]
    : state.character.role === 'potter'
      ? [
        ['烧窑', `${counts['potter-firing'] ?? 0} 窑`],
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
      : state.character.role === 'teacher'
        ? [
          ['教席', flags['teacher-county'] ? '县学' : flags['teacher-village'] ? '村学' : '私塾'],
          ['书箱', flags['teacher-bookbox-given'] ? '留给村学' : flags['teacher-bookbox-sold'] ? '已卖' : flags['teacher-bookbox-kept'] ? '留在身边' : '几卷旧书'],
          ['学童', flags['teacher-student-recommended'] ? '替学生写过荐书' : `${counts['teacher-tuition'] ?? 0} 季束脩`],
        ]
        : state.character.role === 'official'
          ? [
            ['历任考课', `${office.evaluations ?? 0} 次`],
            ['品阶', `${office.title ?? '未入官'}${office.rank ? ` · ${office.rank}` : ''}`],
            ['官声', flags['official-farm-upright'] ? '劝农循吏' : flags['official-law-clear'] ? '理讼明察' : flags['official-tax-harsh'] ? '催科严急' : flags['official-duoqing'] ? '夺情留任' : '循例任事'],
          ]
          : []

  const text = buildLifeText({
    core: `你活到 ${age} 岁。${originFor(state)}，${mainLineFor(state)}。`,
    turning: turningFor(state),
    family: familyFor(state),
    compactFamily: familyFor(state, true),
    oldAge: oldAgeFor(state),
    legacy: sentence(legacy),
  })

  return {
    title: death.reason === 'age' ? '寿终' : custody === 'prison' ? '狱中病故' : custody === 'bandit' ? '亡命途中' : '伤病没有再起来',
    text,
    facts: [
      ['享年', `${age} 岁`],
      ['卒年', `公元 ${death.year ?? state.clock.year} 年 · ${seasonLabels[death.season] ?? '冬'}`],
      ['卒地', death.place ?? state.world.place],
      ['营生', profile?.label ?? state.character.role],
      ...tradeFacts,
      ['身份', `${state.household.legalStatus} · ${registrationLabels[state.household.registration.status] ?? state.household.registration.status}`],
      ...officeFacts,
      ...statusFacts,
      ['名声', state.character.reputation],
      ['伴侣', partner],
      ['子女', children ? `${children} 个` : '无'],
      ['家业', belongings.length ? belongings.join('、') : '无'],
      ...(skillFacts.length ? [['本事', skillFacts.join('、')]] : []),
      ...(state.story?.line ? [['主线', lineLabels[state.story.line] ?? state.story.line]] : []),
      ['传下', legacy],
      ...(flags['child-supper-memory'] ? [['家事', '那一晚分吃烘粟，孩子把最好的一粒留给你。']] : []),
      ...(flags['child-first-row'] ? [['家事', '孩子第一回独自播的那一垄，垄头插着你留下的树枝。']] : []),
      ...(flags['child-schooled'] ? [['家事', '孩子认得字，能替家里读契、写信。']] : []),
      ...(flags['child-married'] ? [['家事',
        flags['child-got-house'] ? '孩子成了家，东屋和几亩田分给了小辈。'
          : flags['child-married-simple'] ? '孩子的婚事从简办妥，两桌近亲见证。'
            : '备下礼钱与庚帖，替孩子把婚事办妥。',
      ]] : []),
      ...(flags['grandchild'] ? [['家事', '院里添了孙辈，檐下晒日头时有人递谷种。']] : []),
      ...(flags['old-friend-gone'] ? [['旧事', '当年换过工的老邻故人走了，你去送了一程。']] : []),
      ...(flags['elder-settled-house'] ? [['家事', '趁眼还没花，把家底、旧账和身后规矩立了字据。']] : []),
      ...(flags['elder-seventy'] ? [['高寿', '活过七十，家里或邻里备过一碗热面薄酒。']] : []),
      ...(flags['elder-eighty'] ? [['高寿', '成了村里最老的人，后辈来问旧界与旧事。']] : []),
      ...(flags['final-words-spoken'] ? [['临终', '把家里人叫到榻前，把最后几句话交代清楚。']] : []),
      ...(flags['last-look-home'] ? [['临终', '让人扶到门前，最后看了一眼自家的田垄与村路。']] : []),
      ...(flags['served-war-winter'] ? [['旧事', '曾随车进京应募，在营中度过一冬。']] : []),
      ...(flags['story-fall-756'] ? [['旧事', '亲历潼关失守与长安陷落。']] : []),
      ...(flags['story-recovery-757'] ? [['旧事', '官军收复长安，朝廷给复战亡之家、蠲减租庸。']] : []),
      ...(flags['story-tibetan-763'] ? [['旧事', '吐蕃入长安，代宗幸陕州，郭子仪复京师。']] : []),
      ...(flags['war-merit'] ? [['旧事', flags['soldier-transferred'] ? '收复京师时登城有功，留在军镇长戍。' : '收复京师时登城有功，后凭功放还。']] : []),
      ...(flags['soldier-letter-delivered'] ? [['旧事', '替阵亡同伍送过遗物家书。']] : []),
      ...(flags['official-retired'] ? [['旧事', '年老交印，致仕归乡。']] : []),
      ...(flags['wrongful-exonerated'] ? [['旧事', '旧卷重翻，冤情昭雪。']] : []),
      ['未了欠约', openObligations.length ? openObligations.join('、') : '无'],
      ['亲历大事', publicEvents.length ? publicEvents.join('、') : '无'],
      ['手记', `${choices} 次抉择`],
    ],
  }
}
