import { calendarDay } from '../life-date.js'
import { sources } from './sources.js'

const tang = sources.jts37
const tongjian = sources.tj192
const tangRelief = sources.jts8
const mingWater = sources.ms28
const mingLand = sources.ms30
const jiajing = sources.ms18

function disaster(id, kind, start, end, regions, title, history, source, details = {}) {
  return {
    id, kind, year: start[0], from: calendarDay(...start), through: calendarDay(...end),
    regions, title, history, source, severe: true, ...details,
  }
}

// Years and places follow the linked records. Except where the note gives a
// civil date, dates below are gameplay windows within the recorded season.
export const historicalDisasters = {
  tang: [
    disaster('tang-drought-628', 'drought', [628, 3, 15], [628, 4, 25], ['关中'], '贞观关内大旱',
      '贞观二年春，关内旱情已重，朝廷下诏，后当地降雨。', tongjian, { crisis: 'tang-628' }),
    disaster('tang-famine-628', 'famine', [628, 4, 26], [628, 6, 15], ['关中'], '贞观关内饥荒',
      '贞观二年关内发生饥荒，朝廷出资，赎还因缺衣少食而被卖的孩子。', tongjian,
      { crisis: 'tang-628', afterDrought: true }),
    disaster('tang-quake-646', 'earthquake', [646, 10, 15], [646, 10, 16], ['河西'], '灵州地震',
      '贞观二十年九月，灵州发生地震，当地听到雷鸣般的响声。', tang, { severe: false }),
    disaster('tang-flood-654', 'flood', [654, 7, 10], [654, 7, 17], ['北方'], '滹沱河洪水',
      '永徽五年恒州连日大雨，滹沱河漫溢，造成数千户受灾。', tang),
    disaster('tang-flood-669', 'flood', [669, 10, 15], [669, 10, 24], ['东南'], '括州海潮冲毁民居',
      '总章二年，括州遇暴风雨和海水倒灌，永嘉、安固受灾。', tang),
    disaster('tang-flood-682', 'flood', [682, 7, 25], [682, 8, 5], ['洛阳', '关中'], '永淳洛水暴涨',
      '永淳元年，洛水暴涨，冲毁洛阳民居和桥梁，长安一带也出现严重积水。', tang),
    disaster('tang-famine-682', 'famine', [682, 9, 1], [682, 11, 10], ['关中'], '永淳关中粮荒',
      '永淳元年西京粮价高涨，蒲州、同州一带有家庭外出求粮，饥疫并行。', tang),
    disaster('tang-flood-705', 'flood', [705, 8, 25], [705, 9, 5], ['洛阳'], '神龙洛水洪灾',
      '神龙元年七月洛水暴涨，洛阳两千余户的房屋受损。', tang),
    disaster('tang-famine-714', 'famine', [714, 2, 15], [714, 4, 15], ['关中'], '开元关中缺粮',
      '开元二年，朝廷下令核查三辅等地的饥民，并以义仓谷粮赈济。', tangRelief, { severe: false }),
    disaster('tang-flood-727', 'flood', [727, 8, 1], [727, 8, 12], ['北方'], '开元河北水灾',
      '开元十五年冀州、幽州、莫州大水，受灾者获发仓粮赈济。', tangRelief),
    disaster('tang-quake-734', 'earthquake', [734, 3, 25], [734, 3, 28], ['河西'], '开元秦州地震',
      '开元二十二年二月，秦州地震，官署和居民房屋多有倒塌。', tang),
    disaster('tang-quake-756', 'earthquake', [756, 12, 1], [756, 12, 4], ['河西'], '至德河西地震',
      '至德元年十一月河西地震，张掖、酒泉一带房屋受损较重。', tang),
    disaster('tang-quake-787', 'earthquake', [787, 12, 18], [787, 12, 21], ['关中', '洛阳'], '贞元两京地震',
      '贞元三年冬，长安地震，居民离屋避震，洛阳、蒲州和陕州也有震感。', tang, { severe: false }),
    disaster('tang-quake-814', 'earthquake', [814, 4, 15], [814, 4, 18], ['西南'], '元和巂州地震',
      '元和九年三月，巂州一昼夜内反复震动，造成居民伤亡。', tang),
    disaster('tang-quake-836', 'earthquake', [836, 3, 15], [836, 3, 17], ['关中'], '开成长安地震',
      '开成元年二月，京师半夜发生地震，屋瓦纷纷落下。', tang, { severe: false }),
    disaster('tang-quake-849', 'earthquake', [849, 11, 15], [849, 11, 18], ['关中', '河西'], '大中关中及边镇地震',
      '大中三年十月，长安和灵武、盐州、夏州等地发生地震，部分军镇房屋倒塌。', tang),
  ],
  ming: [
    disaster('ming-famine-1372', 'famine', [1372, 4, 1], [1372, 6, 15], ['北方'], '洪武山东饥荒',
      '洪武五年，济南、东昌、莱州大饥，灾民采集草实和树皮充饥。', mingLand),
    disaster('ming-quake-1378', 'earthquake', [1378, 5, 15], [1378, 5, 18], ['北方'], '洪武宁夏地震',
      '洪武十一年四月，宁夏地震，城垣损坏。', mingLand),
    disaster('ming-famine-1404', 'famine', [1404, 4, 1], [1404, 6, 15], ['江南'], '永乐苏松嘉湖饥荒',
      '永乐二年，苏州、松江、嘉兴、湖州四府发生饥荒。', mingLand),
    disaster('ming-flood-1437', 'flood', [1437, 5, 15], [1437, 5, 26], ['江南', '内陆'], '正统黄淮泛滥',
      '正统二年黄河、淮河泛滥，凤阳、淮安、扬州及河南开封等地民居和禾苗被淹。', mingWater),
    disaster('ming-flood-1439', 'flood', [1439, 6, 15], [1439, 6, 26], ['北方'], '正统京畿大水',
      '正统四年五月，京师及顺天、真定、保定等府受水灾，京师有大量官舍、民居损毁。', mingWater),
    disaster('ming-famine-1452', 'famine', [1452, 4, 1], [1452, 6, 15], ['江南'], '景泰淮徐饥荒',
      '景泰三年，淮安、徐州一带发生大饥，多人饿死。', mingLand),
    disaster('ming-drought-1456', 'drought', [1456, 7, 1], [1456, 8, 25], ['江南'], '景泰淮扬旱灾',
      '景泰七年六月，淮安、扬州、凤阳同时受到干旱和蝗灾影响。', mingWater),
    disaster('ming-drought-1473', 'drought', [1473, 9, 1], [1473, 10, 31], ['北方'], '成化山东旱灾',
      '成化九年八月，山东旱灾与蝗灾并发。', mingWater, { severe: false }),
    disaster('ming-flood-1494', 'flood', [1494, 8, 15], [1494, 8, 26], ['江南'], '弘治苏常镇水灾',
      '弘治七年七月，苏州、常州、镇江一带潮水漫溢，沿江灾情尤重。', mingWater),
    disaster('ming-flood-1522', 'flood', [1522, 8, 15], [1522, 8, 26], ['江南'], '嘉靖南京江水漫溢',
      '嘉靖元年七月，南京暴风雨引发江水漫溢，庐州、凤阳、淮安、扬州也有洪水。', mingWater),
    disaster('ming-quake-1556', 'earthquake', [1556, 1, 23], [1556, 1, 26], ['关中', '北方', '内陆'], '嘉靖华州大地震',
      '嘉靖三十四年农历十二月，华州一带发生大地震，山西、陕西、河南均受灾。主震日期通常记为 1556 年 1 月 23 日。', jiajing,
      { householdPercent: 70 }),
    disaster('ming-flood-1568', 'flood', [1568, 8, 15], [1568, 8, 26], ['东南'], '隆庆台州风潮',
      '隆庆二年七月，台州遇暴风，海潮与山水涌入城中，大量民居受淹。', mingWater),
    disaster('ming-flood-1582', 'flood', [1582, 8, 15], [1582, 8, 26], ['江南'], '万历苏松潮灾',
      '万历十年七月，苏州、松江六州县潮水泛溢，田地受灾，民众溺亡。', mingWater),
    disaster('ming-famine-1587', 'famine', [1587, 8, 1], [1587, 10, 15], ['关中'], '万历关中饥荒',
      '万历十五年，富平、蒲城和同官等地缺粮，灾民只得寻草木等充饥。', mingLand),
    disaster('ming-flood-1603', 'flood', [1603, 9, 15], [1603, 9, 26], ['东南'], '万历泉州海潮',
      '万历三十一年八月，泉州一带海水陡涨，造成大量伤亡。', mingWater),
    disaster('ming-famine-1616', 'famine', [1616, 4, 1], [1616, 6, 15], ['北方', '内陆', '江南'], '万历山东与淮徐饥荒',
      '万历四十四年山东饥荒严重，河南、淮安和徐州也缺粮。', mingLand),
    disaster('ming-famine-1628', 'famine', [1628, 4, 1], [1628, 6, 15], ['关中'], '崇祯初年陕西饥荒',
      '崇祯元年陕西发生饥荒，延安和巩昌一带社会动荡。', mingLand),
    disaster('ming-drought-1640', 'drought', [1640, 6, 1], [1640, 9, 15], ['北方', '关中', '内陆', '江南'], '崇祯大旱',
      '崇祯十三年，两京、山东、河南、山西、陕西出现严重旱灾与蝗灾。', mingWater,
      { crisis: 'ming-chongzhen' }),
    disaster('ming-famine-1640', 'famine', [1640, 10, 1], [1641, 6, 15], ['北方', '关中', '内陆', '江南'], '崇祯大饥',
      '崇祯十三年，京畿、山东、河南、陕西、山西及江浙多处发生饥荒；次年，山东和南北直隶仍有饥情。', mingLand,
      { crisis: 'ming-chongzhen', afterDrought: true }),
  ],
}
