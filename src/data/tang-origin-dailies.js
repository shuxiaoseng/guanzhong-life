import { choice, scene } from './events/choices.js'

const byOrigin = (id, ages, text, when = {}) => ({
  theme: `origin-${id.toLowerCase()}`, ages, weight: 7, when: { families: [id], ...when }, text,
})
const byTrade = (theme, roles, text, when = {}) => ({
  theme, ages: [16, 86], weight: 5, when: { roles, wartime: 'no-local', ...when }, text,
})

export const tangOriginDailyScenes = [
  byOrigin('T10', [3, 20], [
    '你踮脚看了桩上的水线。昨日还露着的那一道，今早藏进了水里。',
    '渡客误把两只相像的竹筐换了。等两人认出筐底的补痕，船已靠岸。',
    '你把空绳圈摆在干处，回头发现有人照你的样子也绕好了一圈。',
  ], { atBirthPlace: true, wartime: 'no-local' }),
  byOrigin('T63', [3, 20], [
    '铺里晒着几片留下的绢样。你换了一个站处，才看出最深的那片其实没染匀。',
    '一张旧货签掉在秤边。你认出那是上次退回来的一包绢。',
    '收铺时还有一小片样绢没叠。你把它夹进纸里，想起自己头一回辨错的颜色。',
  ], { atBirthPlace: true, wartime: 'no-local' }),
  byOrigin('T23', [3, 20], [
    '案边落着两种木屑。你摊开手比过，一种薄得能让日光透过。',
    '家里翻出一截试过的榫头。残角一碰便知道哪边削多了。',
    '旧凳换过一条腿。有人来歇脚，你见他坐稳了才想起这是家里先前修过的。',
  ], { atBirthPlace: true }),
  byOrigin('T41', [3, 20], [
    '两封旧信压在同一块石头底下。你翻过来才看出，一封的纸背还有地址。',
    '案边干笔还剩一点墨。你在废纸背写下一个总容易写错的称呼。',
    '有人借了书来还。夹在里头的纸条被带回来，少见的那几个字你还认得。',
  ]),
  byOrigin('T52', [3, 20], [
    '拆开一卷旧毡时掉出半张口信。你把上头依稀能辨的两个地名念了一遍。',
    '有人从外面捎回一小块毡，角上打的结和家里平日用的手法一样。',
    '外头起了风，你把门边等着晾干的东西收回来，门上却还留着找口信的人按过的手印。',
  ]),
  byOrigin('T40', [3, 20], [
    '衣箱掀开时漏下一截红线。你认出那是开场最先用到的那件行头上拆下来的。',
    '院里有人照着旧拍子敲桌。你在帘后听着，默数到该递东西的时候。',
    '两个帮忙的人把衣箱抬反了。看到靠地的一角多了一笔记号，才把它转回来。',
  ], { wartime: 'no-local' }),
  byOrigin('T75', [3, 20], [
    '廊下两户各领一包衣服，签上的墨却洇开了。你记住了两个常被叫混的名字。',
    '你从家里早年收留的纸页中翻出一行批注，想起第一次听人念它时的停顿。',
    '午后风把窗纸吹响了一下。有人绕远路来取旧包袱，还记得它扎着哪一色的绳。',
  ]),
  byTrade('ferry-work', ['船工'], [
    '有熟客知道把货搁在哪里，一上船就避开了那块最湿的船板。',
    '靠岸后你把绳重新卷了一遍，指缝里还夹着刚才从桩上带下来的草叶。',
  ]),
  byTrade('performance-work', ['艺人', '乐工'], [
    '你听见场里敲了两下。后面帮忙的人已知道下一件东西该递到哪只手里。',
    '散场后还有一人没走。他把没听清的半句问明白，才从最外头那条凳上起来。',
  ]),
  byTrade('woodwork', ['匠人'], [
    '一截碎料被另搁在案角，量过刚好够试一回刀，顺手的人谁也没拿它引火。',
    '有人带着旧件来配样，把最磨损的地方朝上搁好，免得你看错了原样。',
  ], { lessonSkills: ['wood', 'drawing'] }),
]

const jobDay = (id, title, dilemma, options, when, ages = [16, 78]) =>
  scene(`daily-origin-${id}`, title, dilemma, options, {
    ages, when: { ...when, wartime: 'no-local', withoutEnvironment: ['famine', 'flood', 'earthquake'] }, cooldown: 380,
  })

export const tangOriginDailyChoices = [
  jobDay('t10-shore', '船缆上多系了一圈', '等着过渡的人把缆系紧了些，下一班船眼看要走。',
    [choice('show', '问船家能否替他重新系好', '你给这位渡客留出一圈松紧合适的绳。他也记得下回该先问一声。', { ties: 1 }),
      choice('wait', '留在原处等船家自己解缆', '船家认出多绕的那一圈，解开以后才载人出发。')],
    { anyOf: [{ families: ['T10'], atBirthPlace: true }, { roles: ['船工'] }] }, [8, 78]),
  jobDay('t63-swatch', '货签背后还夹着一片样绢', '你认得这块纸上的铺号。货主已经离开，收起来能留作比样。',
    [choice('return', '顺路把纸和绢样一并送回去', '货主靠着背面的旧印，找齐了落下的那组货签。'),
      choice('take', '把绢样留下，只放回货签', '你手头多了一片能换小钱的好绢。货主翻到纸背时，发现样片已经不在。', { means: 2 },
        { conduct: { evidence: { profit: 1 } } })], { families: ['T63'], atBirthPlace: true }),
  jobDay('t23-offcut', '边角料留下了一条顺纹', '收工前还剩一块木料，刚够试一回小榫，也能留待补器具。',
    [choice('try', '照原样试一次小榫', '你看清削到哪里才合缝，记住了手腕下刀的角度。', { learning: 1 }),
      choice('keep', '把边料和留下的旧件放在一起', '以后那件东西要修，还找得到同一块木头。')],
    { anyOf: [{ families: ['T23'], atBirthPlace: true }, { roles: ['匠人'], lessonSkills: ['wood', 'drawing'] }] }),
  jobDay('t41-letter', '来替人问信的没记准称呼', '两张纸从一处捎来。递信的人只记得把其中一张给称呼相近的人。',
    [choice('check', '请他再核一遍落款和地名', '他把错认的纸换了回来，这一趟就能把两封信送对。', { learning: 1 }),
      choice('refer', '告诉他在哪家可以问清两户是谁', '他挪出一点工夫去打听。你把两张纸都当面交还给他。')],
    { anyOf: [{ families: ['T41'], atBirthPlace: true }, { roles: ['代书', '低阶文官'] }] }),
  jobDay('t52-felt', '托人捎的旧毡拆了包', '有人认不清包裹上的两个相近地名。针线已经松了，还得看看有没有东西掉出来。',
    [choice('wrap', '重新收好旧毡，帮他问清地名', '旧毡没有落下东西。捎包裹的人把两处去向分别记好了。', { ties: 2 }),
      choice('tell', '把常来送货的人指给他问', '捎话的人记得哪户以前曾收过这种包裹。')],
    { families: ['T52'] }),
  jobDay('t40-bundle', '收场时衣箱里剩下一件行头', '留在外头的那个人找了半天。你认出行头上补过针的地方。',
    [choice('return', '带着它去找当时用过的人', '东西被当面领回。你认出的那一处补针又松了一线。', { ties: 1 }),
      choice('store', '留在靠门的位置，请人转告', '那人回头便看见了。你赶在屋门落闩前回到住处。')],
    { anyOf: [{ families: ['T40'], roles: [null] }, { roles: ['艺人', '乐工'] }] }),
  jobDay('t75-paper', '有人认得一页旧纸的折法', '家里翻出一页纸，来访的人说他从前也见过这样三折起来的清单。',
    [choice('ask', '请他看一看自己认得哪里', '他只认得右角的旧记号，你们把还能辨认的地方留了下来。', { learning: 1 }),
      choice('keep', '把纸收好，先请他坐下喝水', '旧纸还是原样。来人喝完水，另讲了一件早年住处的事。')],
    { families: ['T75'] }),
]
