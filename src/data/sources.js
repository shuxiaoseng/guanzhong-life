// 正史与古籍出处。
// 链接优先用国内可达的全文站：汉典古籍（旧唐书/新唐书/资治通鉴）、
// cnkgraph（明史）、中国哲学书电子化计划（唐六典/明会要）。
// 卷次以中华书局点校本通行分卷为准；书内页按各站影印/录入卷次对应。

const jtsBase = 'https://gj.zdic.net/shibu/197/'
const tjBase = 'https://gj.zdic.net/shibu/78/'
const xtsBase = 'https://gj.zdic.net/shibu/192/'
const mingBase = 'https://hhl.cnkgraph.com/Book/%e5%8f%b2%e9%83%a8/%e6%ad%a3%e5%8f%b2%e9%a1%9e/%e6%98%8e%e5%8f%b2/2403/KR7b0027_'
const mingUrl = volume => mingBase + String(volume).padStart(4, '0')

export const books = {
  jiuTangShu: { title: '《旧唐书》', url: jtsBase },
  xinTangShu: { title: '《新唐书》', url: xtsBase },
  tongjian: { title: '《资治通鉴》', url: tjBase },
  tangLiudian: { title: '《唐六典》', url: 'https://ctext.org/tang-liu-dian/zh' },
  mingShi: { title: '《明史》', url: 'https://www.shidianguji.com/book/CADAL01027941' },
  mingHuiyao: { title: '《明会要》', url: 'https://ctext.org/ming-hui-yao/zh' },
}

const jts = (path, title) => ({ title, url: jtsBase + path + '.html' })
const tj = (path, title) => ({ title, url: tjBase + path + '.html' })
const ms = (volume, title) => ({ title, url: mingUrl(volume) })

export const sources = {
  // 旧唐书
  jts1: jts('8574', '《旧唐书》卷一·高祖本纪'),
  jts2: jts('8575', '《旧唐书》卷二·太宗本纪'),
  jts6: jts('8579', '《旧唐书》卷六·则天皇后本纪'),
  jts7: jts('8580', '《旧唐书》卷七·中宗本纪'),
  jts8: jts('8581', '《旧唐书》卷八·玄宗本纪上'),
  jts9: jts('8582', '《旧唐书》卷九·玄宗本纪下'),
  jts14: jts('8587', '《旧唐书》卷十四·顺宗本纪、宪宗本纪上'),
  jts15: jts('8588', '《旧唐书》卷十五·宪宗本纪下'),
  jts17x: jts('8591', '《旧唐书》卷十七下·文宗本纪下'),
  jts37: jts('8614', '《旧唐书》卷三十七·五行志'),
  jts89: jts('8666', '《旧唐书》卷八十九·狄仁杰传'),
  jts120: jts('8697', '《旧唐书》卷一百二十·郭子仪传'),
  jts166: jts('8743', '《旧唐书》卷一百六十六·白居易传'),
  jts168: jts('8745', '《旧唐书》卷一百六十八·钱徽传'),
  jts190x: jts('8773', '《旧唐书》卷一百九十下·文苑下·李白'),
  jts191: jts('8774', '《旧唐书》卷一百九十一·方伎·玄奘'),
  jts196s: jts('8780', '《旧唐书》卷一百九十六上·吐蕃上'),
  jts200x: jts('8787', '《旧唐书》卷二百下·黄巢传'),

  // 资治通鉴
  tj191: tj('2625', '《资治通鉴》卷一九一'),
  tj192: tj('2626', '《资治通鉴》卷一九二'),
  tj204: tj('2638', '《资治通鉴》卷二〇四'),
  tj208: tj('2642', '《资治通鉴》卷二〇八'),
  tj210: tj('2644', '《资治通鉴》卷二一〇'),
  tj211: tj('2645', '《资治通鉴》卷二一一'),
  tj214: tj('2648', '《资治通鉴》卷二一四'),
  tj215: tj('2649', '《资治通鉴》卷二一五'),
  tj217: tj('2651', '《资治通鉴》卷二一七'),
  tj218: tj('2652', '《资治通鉴》卷二一八'),
  tj219: tj('2653', '《资治通鉴》卷二一九'),
  tj226: tj('2660', '《资治通鉴》卷二二六'),
  tj222: tj('2656', '《资治通鉴》卷二二二'),
  tj223: tj('2657', '《资治通鉴》卷二二三'),
  tj228: tj('2662', '《资治通鉴》卷二二八'),
  tj231: tj('2665', '《资治通鉴》卷二三一'),
  tj236: tj('2670', '《资治通鉴》卷二三六'),
  tj237: tj('2671', '《资治通鉴》卷二三七'),
  tj240: tj('2674', '《资治通鉴》卷二四〇'),
  tj241: tj('2675', '《资治通鉴》卷二四一'),
  tj245: tj('2679', '《资治通鉴》卷二四五'),
  tj252: tj('2686', '《资治通鉴》卷二五二'),
  tj253: tj('2687', '《资治通鉴》卷二五三'),
  tj254: tj('2688', '《资治通鉴》卷二五四'),

  // 明史（cnkgraph，卷次与点校本一致）
  ms1: ms(1, '《明史》卷一·太祖本纪一'),
  ms4: ms(4, '《明史》卷四·恭闵帝本纪'),
  ms5: ms(5, '《明史》卷五·成祖本纪一'),
  ms11: ms(11, '《明史》卷十一·景帝本纪'),
  ms12: ms(12, '《明史》卷十二·英宗后纪'),
  ms18: ms(18, '《明史》卷十八·世宗本纪二'),
  ms24: ms(24, '《明史》卷二十四·庄烈帝本纪二'),
  ms28: ms(28, '《明史》卷二十八·五行志一'),
  ms30: ms(30, '《明史》卷三十·五行志三'),
  ms69: ms(69, '《明史》卷六十九·选举志一'),
  ms70: ms(70, '《明史》卷七十·选举志二'),
  ms72: ms(72, '《明史》卷七十二·职官志一'),
  ms75: ms(75, '《明史》卷七十五·职官志四'),
  ms78: ms(78, '《明史》卷七十八·食货志二'),
  ms7: ms(7, '《明史》卷七·成祖本纪二'),
  ms10: ms(10, '《明史》卷十·英宗前纪'),
  ms90: ms(90, '《明史》卷九十·兵志二·卫所班军'),
  ms170: ms(170, '《明史》卷一百七十·于谦传'),
  ms211: ms(211, '《明史》卷二百十一·戚继光传'),
  ms213: ms(213, '《明史》卷二百十三·张居正传'),
  ms226: ms(226, '《明史》卷二百二十六·海瑞传'),
  ms251: ms(251, '《明史》卷二百五十一·徐光启传'),
  ms259: ms(259, '《明史》卷二百五十九·杨镐传、袁崇焕传'),
  ms299: ms(299, '《明史》卷二百九十九·方伎·李时珍'),
  ms304: ms(304, '《明史》卷三百四·宦官传'),
  ms326: ms(326, '《明史》卷三百二十六·外国传·意大里亚'),

  // 其他古籍（书级链接；卷次见标题）
  xts44: { title: '《新唐书》卷四十四·选举志上', url: xtsBase },
  xts45: { title: '《新唐书》卷四十五·选举志下', url: xtsBase },
  tld3: { title: '《唐六典》卷三·尚书户部', url: books.tangLiudian.url },
  tld20: { title: '《唐六典》卷二十·太府寺', url: books.tangLiudian.url },
  tld13: { title: '《唐六典》卷十三·御史台', url: books.tangLiudian.url },
  tld30: { title: '《唐六典》卷三十·三府督护州县官吏', url: books.tangLiudian.url },
  mhy25: { title: '《明会要》卷二十五·例监', url: books.mingHuiyao.url },
  mhd21: { title: '《明会典》卷二十一', url: 'https://ctext.org/ming-hui-dian/zh' },
  dxyk7: { title: '《东西洋考》卷七·饷税考', url: 'https://ctext.org/dong-xi-yang-kao/zh' },
  qsg4: { title: '《清史稿》卷四·世祖本纪一', url: 'https://ctext.org/qing-shi-gao/zh' },
  xxk: { title: '《徐霞客游记·游天台山日记》', url: 'https://ctext.org/xu-xia-ke-you-ji/zh' },
}
