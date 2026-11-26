// 起止年采用通行历史年表的纪年归属，以年为单位，不作历日换算。
// 帝王一栏为改元者。同一帝王未改元而沿用的情况，见备注。
const era = (id, label, name, from, to, note) => ({ id, label, name, from, to, note })
const group = (id, title, home, entries, regime) => ({
  id, title,
  entries: entries.map(item => ({ ...item, home: item.home ?? home, regime })),
})

export const eraGroups = {
  tang: [
    group('early', '初唐', '关中', [
      era('wude', '武德', '唐高祖', 618, 626, '626 年唐太宗即位后仍沿用。'),
      era('zhenguan', '贞观', '唐太宗', 627, 649, '649 年唐高宗即位后仍沿用。'),
      era('yonghui', '永徽', '唐高宗', 650, 656),
      era('xianqing', '显庆', '唐高宗', 656, 661, '唐人避中宗名讳，亦写作明庆、光庆。'),
      era('longshuo', '龙朔', '唐高宗', 661, 663),
      era('linde', '麟德', '唐高宗', 664, 666),
      era('qianfeng', '乾封', '唐高宗', 666, 668),
      era('zongzhang', '总章', '唐高宗', 668, 670),
      era('xianheng', '咸亨', '唐高宗', 670, 674),
      era('shangyuan-gaozong', '上元', '唐高宗', 674, 676),
      era('yifeng', '仪凤', '唐高宗', 676, 679, '通乾曾拟作年号，尚未正式使用即撤销。'),
      era('tiaolu', '调露', '唐高宗', 679, 680),
      era('yonglong', '永隆', '唐高宗', 680, 681, '唐人避玄宗名讳，亦写作永崇。'),
      era('kaiyao', '开耀', '唐高宗', 681, 682),
      era('yongchun', '永淳', '唐高宗', 682, 683),
      era('hongdao', '弘道', '唐高宗', 683, 683, '高宗去世后，中宗即位并沿用至改元。'),
      era('sisheng', '嗣圣', '唐中宗', 684, 684),
    ]),
    group('regency', '武后临朝 · 唐', '洛阳', [
      era('wenming', '文明', '唐睿宗', 684, 684, '武太后临朝称制。'),
      era('guangzhai', '光宅', '武太后临朝', 684, 684),
      era('chuigong', '垂拱', '武太后临朝', 685, 688),
      era('yongchang', '永昌', '武太后临朝', 689, 689),
      era('zaichu', '载初', '武太后临朝', 689, 690, '改以建子月为岁首，载初元年横跨两公元年。'),
    ]),
    group('wu-zhou', '武周', '洛阳', [
      era('tianshou', '天授', '武则天', 690, 692, '武则天称帝，国号周。'),
      era('ruyi', '如意', '武则天', 692, 692),
      era('changshou', '长寿', '武则天', 692, 694),
      era('yanzai', '延载', '武则天', 694, 694),
      era('zhengsheng', '证圣', '武则天', 694, 695, '按改历后的岁首启用，对应通行年表的 695 年。'),
      era('tiance-wansui', '天册万岁', '武则天', 695, 696),
      era('wansui-dengfeng', '万岁登封', '武则天', 696, 696),
      era('wansui-tongtian', '万岁通天', '武则天', 696, 697),
      era('shengong', '神功', '武则天', 697, 697),
      era('shengli', '圣历', '武则天', 697, 700, '按改历后的岁首启用，对应通行年表的 698 年。'),
      era('jiushi', '久视', '武则天', 700, 701),
      era('dazu', '大足', '武则天', 701, 701),
      era('changan', '长安', '武则天', 701, 704),
      era('shenlong-zhou', '神龙', '武则天', 705, 705, '武周末年启用。中宗复位后沿用，随后恢复国号唐。'),
    ], '武周'),
    group('high', '复唐至开元天宝', '关中', [
      era('shenlong', '神龙', '唐中宗', 705, 707, '沿用武周启用的同一年号。'),
      era('jinglong', '景龙', '唐中宗', 707, 710),
      era('tanglong', '唐隆', '唐殇帝', 710, 710, '亦记作唐元、唐兴或唐安。睿宗复位后短暂沿用。'),
      era('jingyun', '景云', '唐睿宗', 710, 712),
      era('taiji', '太极', '唐睿宗', 712, 712),
      era('yanhe', '延和', '唐睿宗', 712, 712, '唐玄宗即位时短暂沿用。'),
      era('xiantian', '先天', '唐玄宗', 712, 713),
      era('kaiyuan', '开元', '唐玄宗', 713, 741),
      era('tianbao', '天宝', '唐玄宗', 742, 756, '天宝三年起改称「载」。'),
    ]),
    group('middle', '安史之乱与中唐', '关中', [
      era('zhide', '至德', '唐肃宗', 756, 758, '纪年称「载」。'),
      era('qianyuan', '乾元', '唐肃宗', 758, 760),
      era('shangyuan-suzong', '上元', '唐肃宗', 760, 761),
      era('suzong-no-era', '不立年号', '唐肃宗', 761, 762, '去掉年号而仅称元年，这段可选纪年本身没有年号。'),
      era('baoying', '宝应', '唐肃宗', 762, 762, '肃宗启用后不久，代宗即位并沿用。'),
      era('baoying-daizong', '宝应', '唐代宗', 762, 763, '沿用肃宗启用的同一年号。'),
      era('guangde', '广德', '唐代宗', 763, 764),
      era('yongtai', '永泰', '唐代宗', 765, 766),
      era('dali', '大历', '唐代宗', 766, 779),
      era('jianzhong', '建中', '唐德宗', 780, 783),
      era('xingyuan', '兴元', '唐德宗', 784, 784),
      era('zhenyuan', '贞元', '唐德宗', 785, 805, '805 年唐顺宗即位后仍沿用。'),
      era('yongzhen', '永贞', '唐顺宗', 805, 805, '当年唐宪宗即位后仍沿用。'),
      era('yuanhe', '元和', '唐宪宗', 806, 820, '820 年穆宗即位后，曾颁永新，旋即撤回，仍用元和。'),
      era('changqing', '长庆', '唐穆宗', 821, 824, '824 年敬宗即位后仍沿用。'),
      era('baoli', '宝历', '唐敬宗', 825, 827, '唐文宗即位后沿用至 827 年改元。'),
      era('taihe', '太和', '唐文宗', 827, 835, '亦作大和。'),
      era('kaicheng', '开成', '唐文宗', 836, 840, '840 年唐武宗即位后仍沿用。'),
      era('huichang', '会昌', '唐武宗', 841, 846, '846 年唐宣宗即位后仍沿用。'),
    ]),
    group('late', '晚唐', '关中', [
      era('dazhong', '大中', '唐宣宗', 847, 860, '859 年唐懿宗即位后沿用至 860 年改元。'),
      era('xiantong', '咸通', '唐懿宗', 860, 874, '873 年唐僖宗即位后沿用至 874 年改元。'),
      era('qianfu', '乾符', '唐僖宗', 874, 879),
      era('guangming', '广明', '唐僖宗', 880, 881),
      era('zhonghe', '中和', '唐僖宗', 881, 885),
      era('guangqi', '光启', '唐僖宗', 885, 888),
      era('wende', '文德', '唐僖宗', 888, 888, '当年唐昭宗即位后仍沿用。'),
      era('longji', '龙纪', '唐昭宗', 889, 889),
      era('dashun', '大顺', '唐昭宗', 890, 892),
      era('jingfu', '景福', '唐昭宗', 892, 893),
      era('qianning', '乾宁', '唐昭宗', 894, 898),
      era('guanghua', '光化', '唐昭宗', 898, 901),
      era('tianfu', '天复', '唐昭宗', 901, 904),
      era('tianyou', '天祐', '唐昭宗', 904, 904, '904 年唐哀帝即位后沿用。'),
      era('tianyou-aidi', '天祐', '唐哀帝', 904, 907, '以唐廷使用年限为准。'),
    ]),
  ],
  ming: [
    group('early', '明初', '江南', [
      era('hongwu', '洪武', '明太祖', 1368, 1398),
      era('jianwen', '建文', '明惠宗', 1399, 1402, '建文四年与恢复洪武纪年同在 1402 年。'),
      era('hongwu-restored', '洪武续纪', '明成祖', 1402, 1402, '成祖即位后恢复洪武纪年，称当年为洪武三十五年。'),
      era('yongle', '永乐', '明成祖', 1403, 1424),
      era('hongxi', '洪熙', '明仁宗', 1425, 1425),
      era('xuande', '宣德', '明宣宗', 1426, 1435),
    ]),
    group('middle', '明中期', '北方', [
      era('zhengtong', '正统', '明英宗', 1436, 1449),
      era('jingtai', '景泰', '明代宗', 1450, 1457),
      era('tianshun', '天顺', '明英宗复辟', 1457, 1464),
      era('chenghua', '成化', '明宪宗', 1465, 1487),
      era('hongzhi', '弘治', '明孝宗', 1488, 1505),
      era('zhengde', '正德', '明武宗', 1506, 1521),
    ]),
    group('late', '嘉靖至崇祯', '江南', [
      era('jiajing', '嘉靖', '明世宗', 1522, 1566),
      { ...era('longqing', '隆庆', '明穆宗', 1567, 1572), home: '东南' },
      era('wanli', '万历', '明神宗', 1573, 1620),
      era('taichang', '泰昌', '明光宗', 1620, 1620, '明熹宗即位后，将万历四十八年农历八月及以后追定为泰昌元年。'),
      era('tianqi', '天启', '明熹宗', 1621, 1627),
      { ...era('chongzhen', '崇祯', '明思宗', 1628, 1644), home: '北方' },
    ]),
    group('southern', '南明', '江南', [
      era('hongguang', '弘光', '朱由崧', 1645, 1645),
      { ...era('longwu', '隆武', '朱聿键', 1645, 1646), home: '东南' },
      { ...era('shaowu', '绍武', '朱聿鐭', 1646, 1646, '此入口对应 1646 年广州政权。关于当年已用绍武、还是拟次年启用，史籍记载不同。'), home: '岭南' },
      { ...era('yongli', '永历', '朱由榔', 1647, 1662, '朱由榔于 1646 年即位，次年为永历元年。明郑此后仍沿用永历纪年。'), home: '西南' },
    ], '南明'),
  ],
}

const defaults = { kaiyuan: 736, jiajing: 1534 }

export const eraIndex = Object.fromEntries(Object.entries(eraGroups).map(([dynasty, groups]) =>
  [dynasty, new Map(groups.flatMap(item => item.entries).map(entry => [entry.id, entry]))],
))

export const preferredYear = era => defaults[era.id] ?? era.from

// Keep the original keys for the previously playable starts and for default years.
export const periodIdFor = (era, year) => year === preferredYear(era) ? era.id : `${era.id}@${year}`

const titleById = {
  'hongwu-restored': '洪武三十五年', shaowu: '绍武政权', 'suzong-no-era': '不立年号',
  zaichu: '载初', zhengsheng: '证圣', shengli: '圣历',
}
const eraStarts = { shenlong: 705, 'baoying-daizong': 762, 'tianyou-aidi': 904 }
const numerals = '零一二三四五六七八九'

function ordinal(value) {
  if (value === 1) return '元'
  if (value < 10) return numerals[value]
  const tens = Math.floor(value / 10)
  return (tens > 1 ? numerals[tens] : '') + '十' + (value % 10 ? numerals[value % 10] : '')
}

export function getPeriod(dynasty, id) {
  if (typeof id !== 'string') return undefined
  const match = /^([a-z-]+)(?:@(\d{3,4}))?$/.exec(id)
  const era = match && eraIndex[dynasty]?.get(match[1])
  if (!era) return undefined
  const year = match[2] ? Number(match[2]) : preferredYear(era)
  if (year < era.from || year > era.to || id !== periodIdFor(era, year)) return undefined

  const n = year - (eraStarts[era.id] ?? era.from) + 1
  const unit = era.id === 'zhide' || (era.id === 'tianbao' && year >= 744) ? '载' : '年'
  const label = titleById[era.id] ?? `${era.label}${ordinal(n)}${unit}`
  return { ...era, id, eraId: era.id, year, era: label }
}

export function isSharedYear(dynasty, year) {
  let seen = 0
  for (const group of eraGroups[dynasty] ?? []) {
    for (const era of group.entries) {
      if (year >= era.from && year <= era.to) {
        seen += 1
        if (seen > 1) return true
      }
    }
  }
  return false
}

export function eraName(eraId, label, ordinalValue, year) {
  const unit = eraId === 'zhide' || (eraId === 'tianbao' && year >= 744) ? '载' : '年'
  return titleById[eraId] ?? `${label}${ordinal(ordinalValue)}${unit}`
}

export function eraNamesAt(dynasty, year) {
  return [...new Set((eraGroups[dynasty] ?? []).flatMap(group =>
    group.entries.filter(era => year >= era.from && year <= era.to).map(era => {
      const n = year - (eraStarts[era.id] ?? era.from) + 1
      const unit = era.id === 'zhide' || (era.id === 'tianbao' && year >= 744) ? '载' : '年'
      return titleById[era.id] ?? `${era.label}${ordinal(n)}${unit}`
    }),
  ))].join('／')
}
