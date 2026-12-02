# 关中一生

唐代普通人一生模拟。当前是从零重做的早期原型：旧玩法已归档，现行内容以唐代史料、律法笔记和农户试玩线为基础。

## 快速开始

```sh
npm run dev     # 本地服务，默认 http://127.0.0.1:5173/
npm test        # 运行回归测试
npm run playtest -- --lives=30  # 30 局可玩性基线
```

没有数据库。存档是浏览器本地 JSON，内容是可版本管理的 JS 文件。

## 生存结算

新人生默认开启年度结算：口粮、税、欠债、衰老、年景病与死亡；不同角色有不同基本收成。测试夹具默认关闭该模式，游戏 UI 默认开启。

## 当前入口

旧卷人生已移除；现在只有一套引擎。

| 目录/入口 | 用途 |
| --- | --- |
| `game/app.js` | 唯一 UI，入口 `#engine` |
| `game/model.js` + `game/events.js` + `game/engine.js` | 状态/事件底座 |
| `game/content/` | 角色、事件、公共事件、故事线内容 |
| `game/labels.js` | 统一中文显示标签（UI/结局/日志） |
| `game/law.js` | 唐律身份能力表 |
| `game/content/story/` | 四条农户故事线 + 历史中断 |

新职业、新事件加到 `game/content/`，不要另起一套 UI。

## 新底座结构

```text
game/
  model.js          单角色/单家户状态，JSON 可序列化
  events.js         条件、效果、事件 schema
  engine.js         候选过滤、抽签、结算、排期
  law.js            唐律能力：allowed/prohibited/pending
  content/
    index.js        唯一内容总入口
    effect.js       effect() 简写
    roles/
      farmer.js
      potter.js
      soldier.js    军士转职身份
      index.js      roleProfiles 注册
    events/
      common.js     共通日常
      paths.js      人生岔路入口
      market.js     集市试点：去集市/雨天/县门/学堂
      study.js      读书线：蒙学/入塾/举业/应试
      crime.js      冤狱/逃亡/绿林（薄版）
      wrongful.js   冤案线厚版五幕
      stigma.js     案底后的日常
      story/
        shared.js       出生与六岁四线分岔
        water.js        水线：渠口→分水→借牛→秋收→交水口
        ox.js           牛线：牛棚→借牛→还工→买牛→牛死→晚年
        grain.js        粮线：认种→仓门→卖粮→租税→荒年→交仓
        study.js        学线：窗外→入塾→选经→应考→放榜→孩子
        interrupts.js   755/756/757/763/780/783/784/790/792 的故事中断（农户与陶工）
      roles/
        farmer.js       农户季节/农事事件
        farm-household.js 农户水/牛/孩子/役事
        farm-ordinary.js  农户好事与偶然
        farm-external.js  农户外部接触
        farm-study.js     农户与读书线的接桥
        potter.js
        soldier.js       军镇操演、军粮、同伍、旧伤、解甲
        index.js         roleEvents 注册
      index.js      events 总注册
    world/
      README.md     公共事件层说明
```

## 状态模型

见 `game/model.js` 和 [状态模型与事件模板](docs/状态模型与事件模板.md)。

人物：

- `age`、`birthYear`、`stage`（幼年/孩童/少年/青年/中年/老年）
- `health`、`energy`、`alive`、`death`（伤病或寿终后进入只读终局）
- `custody`、`custodyPlace`（自由/在狱/逃亡/亡命）、`wanted`（通缉等级）、`record`（案底）
- `stats.learning`、`stats.craft`、`stats.ties`、`stats.force`、`stats.intellect`
- `reputation`
- `traits`、`skills`
- `role`、`roleTags`

家户：

- `household.legalStatus`
- `household.registration`：`householdId`、`status`、`basis`
- `resources`：钱、粮、种、债

关系与约束：

- `people`：known、trust、needs、facts；人缘只显示 8 人以内的小名单
- `objects`：田、窑、犁、工具、库存
- `obligations`：债务、订单、税、约定
- `scheduled`：排期的后续事件
- `pending`、`journal`、`eventState`

**归户和法律身份分开。** “随父”是游戏默认，标为 `father-household-game-default`；史料不足用 `pending`，不能默认成确定身份。

## 事件模板

事件是模板，不是固定剧情：

```js
{
  id,
  stages: ['young', 'middle'],
  seasons: ['summer'],
  roles: ['farmer'],
  weight: 8,
  priority: 30,
  cooldownDays: 10,
  maxPerLife: 3,
  location: 'market',        // 可选：只在某个地点出现
  fallback: true,            // 可选：本地候选为空时兜底
  chancePerLife: 0.4,        // 可选：按 seed 决定这一局是否遇到
  requires: { ... },           // year/yearMax/month/yearsSinceEvent 等
  title,
  text,        // 字符串，或按角色标签的变体
  options: [{
    id, title, requires, days, outcome, effects
  }]
}
```

条件支持：

`all`、`any`、`not`、`stage`、`roleTags`、`roles`、`place`、`season`、`legalStatus`、`registrationStatus`、`flag`、`notFlag`、`trait`、`notTrait`、`record`、`notRecord`、`custody`、`notCustody`、`hasRecord`、`location`、`studyStage`、`studyTrack`、`minStudyTeacher`、`minStudyBooks`、`minWanted`、`maxWanted`、`minReputation`、`maxReputation`、`ageMin/Max`、`minHealth/maxHealth`、`year`、`yearMax`、`month`、`yearsSinceEvent`、`chancePerLife`、`minResource`、`maxResource`、`minStat`、`maxStat`、`minSkill/maxSkill`、`object`、`relation`、`obligation`、`law`。

效果支持：

`resource`、`stat`、`skill`、`health`、`reputation`、`study`、`location`、`custody`、`wanted`、`record`、`flag`、`legalStatus`、`registration`、`role`、`object`、`person`、`obligation`、`schedule`、`trait`、`place`。

## 唐律能力

`game/law.js` 只回答“能不能做”，不模拟刑罚：

- `allowed`：有依据可做；
- `prohibited`：有禁止依据；
- `pending`：依据不足，**待核不等于允许**。

已覆盖应举、婚配、过所、市券四类接口。事件库已有议亲、添子、夜读、应举/放榜、过所、市券的示例内容；完整的唐律细则仍按条文逐步补。

示例：

```js
requires: {
  roleTags: ['potter'],
  law: { action: 'market', result: 'allowed' }
}
```

## 内容怎么加

### 新职业

1. 在 `game/content/roles/<id>.js` 写 `id/label/tags/dailyEvents/objects`；
2. 在 `game/content/roles/index.js` 注册；
3. 在 `game/content/events/roles/<id>.js` 只写 2–4 个真正独有的工序事件；
4. 在 `game/content/events/roles/index.js` 注册；
5. 共通市场、天气、邻里、税吏自动复用。

### 新共通事件

加到 `game/content/events/common.js`，或者按题材拆成独立文件后由 `events/index.js` 汇入。

要求：

- 不写职业名，写标签和物件条件；
- 有阶段、季节、权重、冷却、上限；
- 结果落到具体的人、物、约定或 flag；
- 同一事件尽量能服务多个职业。

### 新公共事件

预留 `game/content/world/`，见 `game/content/world/README.md`。

公共事件只描述“发生了什么”（年份、地区、灾害/战乱/政策）；个人事件引用它的 flag，不复制成每个职业各一套主线。当前已接范阳起兵、潼关失守、收复长安与减免租庸、吐蕃入长安、两税法、泾原兵变、蝗灾、关辅大旱、江淮河朔水灾与赈抚。

### 新法律限制

加到 `game/law.js` 的能力表，并同步加测试。不要把律法判断散落在每个事件里。

## 开发约定

- 内容库只读、Git 管理；玩家状态是 JSON 存档；
- 同种子、同日、同候选集合必须得到同一结果；
- 角色/事件/法律身份分离，别把三者混成一个 `role` 字段；
- `pending` 显示“待核”，不能静默允许；
- 新增事件必须通过 `validateEvent`；
- 新增职业必须通过内容注册测试；
- 旧卷人生已经移除，不再维护第二套固定线。

## 当前可玩内容

当前内容量：**2 个起始职业、214 个事件模板**（共通 43、人生岔路 2、读书线 8、冤案线 16〔薄版 12 + 厚版 4〕、案底日常 5、集市试点 5、职业 60、故事线 65、年龄段 10）、**10 个公共事件**；另有塾师、低阶文官、军士三个转职身份。

- 共通：集日、连雨、邻人借粮、路边粮袋、议亲、添子、夜读、应举/放榜、过所、市券、歇工养身；
- 农户：少年学农、选种、春播（粟/豆）、锄草追肥、渠水、秋收、仓门留种/借粮、卖粮带货、借牛还工、秋税、田租、春荒、冬闲、孩子、晚年传田；水/牛/粮/家四条线各有回响；
- 农户外部接触：780 两税登记、783 泾原兵变、784 蝗、790 旱、792 水，按年份/地区/户籍/经历触发，不是每局必遇；
- 农户日常：牛生犊、仓漏、邻家送菜、孩子退烧、里正多算、犁断等好事与偶然；
- 农户与读书：成年夜读、借书、找先生；晨读/下地、秋收/应举、退学回村教书/记账/下地、孩子识字；
- 塾师：束脩、县学考课、学生应举、晚年书箱；
- 故事线家庭：20 岁后议亲、婚后添子，不另开一条线；
- 故事线：农户 739/789 出生，六岁分水/牛/粮/学四线；每线从童年到晚年，每幕用 `next` 连到下一幕，开场显示“此前”回顾；
- 故事中断：755 募兵、756 潼关失守、757 收复后返乡、763 吐蕃入京、780 两税、783 泾原、784 蝗、790 旱、792 水按年份/地区/家户抽选，可 `resume` 原线或 `divert` 到短支线；农户与陶工各有贴合本业的文本和选项；
- 军士：755 应募后可熬一冬返乡，也可留营随军收复长安，凭功还乡或转职留镇长戍；军镇日常含操演巡防、军粮冬衣、同伍遗物家书、阴雨旧伤，52 岁后接《解甲归乡》；
- 陶工战乱视角：封窑藏器、砖瓦应差、柴贵停火、井水减窑、水退抢坯等分支，不把窑户写成农户的换皮；
- 陶工：少年学艺、练泥、制坯（碗盏/缸瓮/砖瓦）、装窑烧火、出窑交货、长期客商、修窑/建窑、燃料、学徒、晚年传火；
- 人生岔路：14 岁后一次选择——去私塾、去县里找门路、留在本行；读书进入私塾事件，去县里可选择送货/看行李/短工；
- 读书线：窗外听书→借书抄书→入塾→选经→文会→州县试准备→州县试→赴省试→省试→落第/入官；选经会限制可考科目，中途可退学/去铺子，李砚关系影响赴京。
- 冤案厚版：集市收摊钱→货栈托付→漆匣碎了→县里问话（货单/证人/封条日期/两者并用）→清白出县门；替邻人说话会让赵三犹豫，但“多问一句”能拿到封条日期这条证据；
- 冤狱/绿林薄版：集市日可替人往县里送货、替客人看行李，或被栽赃/碰坏官物→县里问话→收监→提堂（认罪/受拷/证人/行贿/越狱）→取保或遇赦→出狱→投山寨→下山劫掠→招安/自首/转移；
- 案底日常：背后议论、商人把最差的货推给你、雇工被拒，也有老邻人/老主顾仍肯作保；识字、人缘或李书吏的关系足够时，旧卷可以重翻，冤狱有机会昭雪销案；先前“争过一回/有人作保”会改变后续买卖和找活；
- 集市试点：从家进入集市后，日常/雨天/案底买卖/牛市按优先级分场景，可回家或经县门/学堂出口；
- 时间推进：事件之间自动接续，“继续过日子”只处理没有后续事件的空档；
- 日常去重：最近 8 次出现过的事件先让位，最近 4 次的同 family 事件降权；市场/赶集/雨有文本变体；
- 公共事件：755 范阳起兵、756 潼关失守、757 收复长安与减免租庸、763 吐蕃入长安、780 两税法、783 泾原兵变、784 蝗灾、790 关辅大旱、792 江淮河朔大水与赈抚；会按地区/职业产生不同后果；
- 唐律：婚配、应举、过所、市券按 `allowed/prohibited/pending` 过滤；私奴婢有放良、待附户、补登记流程。
- 科举：进士、明经、明法、书、算五科可选（秀才贞观后已绝，不设应举）；州县试与省试两段；及第后有等待、入官、丁忧停仕；
- 官场：入官后按年考课（上/中/下考，功过折分、考后清零），累计考第后可以迁转；另有俸禄、丁忧与起复；中晚年接荒年催科与报灾、旧识递条子请托、年老乞骸骨致仕（交印后显示“已致仕”）；
- 终局：康健归零或活到八十五岁极寿结束一生，晚年按康健高低自然进入衰弱、临终与寿终，按出身、主线经历、战乱/灾荒/官司/科举等转折、家庭与邻里晚景、最终留下的东西拼成 90–160 字小传，再列享年、营生、考课/品阶、家业、未了欠约、亲历大事；陶工卖窑、塾师书箱、官员致仕、军士解甲与冤案昭雪各有专属判词；在狱、逃亡、亡命会另记境况、通缉和案底。

## 当前限制

- 新引擎已有基础试玩页 `#engine`，内容仍在扩充；
- 冤案线薄版 12 事件 + 厚版五幕 4 事件已接，但地方/官职差异和山寨内部仍较粗；
- 读书线已接主干，考试数值与落第后的教书/幕职生活还需要试玩调；
- 案底已限制应举（盗案、逃亡、冤狱案底不得应举），冤狱可经“旧卷重翻”昭雪销案；婚配与入官仍未按案底细分；
- 冤案厚版第一幕从独立的“收摊时的动静”选择留下进入，绕开即错过；薄版仍可随机出现；
- 官场中晚年已接荒年催科、请托与致仕，但品阶、俸禄和考课等第仍是简化模型；
- 丧制已限定一生最多两次父母丧，旧债可在秋后清还，但服丧起复与债务利息仍未细算；
- 公共事件已有范阳起兵、潼关失守、收复长安与减免租庸、吐蕃入长安、两税法、泾原兵变、蝗灾、关辅大旱、江淮河朔水灾与赈抚等示例；
- 婚配、应举、过所已有示例剧情，但还不是完整制度模拟；
- “花钱念书”仍只有应举报名和盘缠，没有私塾/买书事件；
- 尚无可视化内容编辑器；
- 没有数据库，暂时也不需要。

## 相关文档

- [状态模型与事件模板](docs/状态模型与事件模板.md)
- [职业线：农户与陶工](docs/职业线-农户与陶工.md)
- [人生岔路与案底](docs/人生岔路与案底.md)
- [冤案线五幕场景表](docs/冤案线五幕场景表.md)
- [读书线场景表](docs/读书线场景表.md)
- [农户人生方案](docs/农户人生方案.md)
- [四线走查记录](docs/四线走查记录.md)
- [故事线路线图](docs/故事线路线图.md)
- [可玩性改造计划](docs/可玩性改造计划.md)
- [农户一生场景草案](docs/农户一生场景草案.md)
- [唐代出身职业与婚配组合](docs/唐代史料与律法/唐代出身职业与婚配组合.md)
- [唐代户籍制度与出生附籍](docs/唐代史料与律法/唐代户籍制度与出生附籍.md)

## 历史内容规范

所有涉及唐代人物、事件、职业、制度、婚配、律法或公共事件的任务，**先加载项目 skill**：

`.dsh/skills/tang-history-source/SKILL.md`

要求：

- 先核项目内的两《唐书》《资治通鉴》《唐六典》《唐会要》《唐律疏议》等原文；
- 区分 `史实 / 推断 / 虚构`；
- 新增内容尽量带 `basis`、`source`、`historyNote`；
- 找不到原文就标“待核”，不把游戏默认或推测写成史实；
- 公共事件只把年份、地区、事件骨架标史实，职业差异和数值标推演。
