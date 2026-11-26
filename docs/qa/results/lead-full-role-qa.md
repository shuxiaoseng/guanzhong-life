# lead 全角色逐项 QA（不依赖 Codex/Grok）

- 角色：36
- 角色事件（静态）：124 个角色-事件
- 日常池：36/36 正常
- 迁线角色：13 个；考课/退休探针 13/13 通过
- 全局长跑冒烟：16 局

## 问题

- 无阻断问题

## 角色逐项

| 角色 | 事件数 | 日常池 | 迁线 | 问题 |
| --- | --- | --- | --- | --- |
| 主簿 | 3 | ok | 是 | — |
| 举人 | 3 | ok | — | — |
| 乐工 | 3 | ok | — | — |
| 乡里雇工 | 3 | ok | — | — |
| 书坊伙计 | 3 | ok | — | — |
| 代书 | 4 | ok | — | — |
| 低阶文官 | 3 | ok | 是 | — |
| 侍御史 | 2 | ok | 是 | — |
| 入伙者 | 3 | ok | — | — |
| 军士 | 2 | ok | — | — |
| 军需书手 | 3 | ok | — | — |
| 农人 | 7 | ok | — | — |
| 判官 | 2 | ok | 是 | — |
| 匠人 | 7 | ok | — | — |
| 医者 | 3 | ok | — | — |
| 县丞 | 2 | ok | 是 | — |
| 县令 | 5 | ok | 是 | — |
| 县尉 | 2 | ok | 是 | — |
| 塾师 | 3 | ok | — | — |
| 学正 | 4 | ok | 是 | — |
| 幕府书手 | 1 | ok | 是 | — |
| 店主 | 10 | ok | — | — |
| 掌书记 | 2 | ok | 是 | — |
| 教授 | 4 | ok | 是 | — |
| 教谕 | 2 | ok | 是 | — |
| 明经及第者 | 3 | ok | — | — |
| 樵夫 | 3 | ok | — | — |
| 知县 | 3 | ok | 是 | — |
| 船工 | 4 | ok | — | — |
| 艺人 | 4 | ok | — | — |
| 行商 | 7 | ok | — | — |
| 读书人 | 4 | ok | — | — |
| 贡举及第者 | 3 | ok | — | — |
| 账房 | 0 | ok | — | — |
| 通译 | 3 | ok | — | — |
| 雇工 | 4 | ok | — | — |

## 迁线探针

| 角色 | 考课 | 迁转 | 下一级 | 退休 |
| --- | --- | --- | --- | --- |
| 教谕 | ✓ | ✓ | 学正|知县 | ✓ |
| 学正 | ✓ | — | — | ✓ |
| 教授 | ✓ | — | — | ✓ |
| 低阶文官 | ✓ | ✓ | 县尉 | ✓ |
| 主簿 | ✓ | — | — | ✓ |
| 县丞 | ✓ | — | — | ✓ |
| 知县 | ✓ | — | — | ✓ |
| 县尉 | ✓ | — | — | ✓ |
| 县令 | ✓ | — | — | ✓ |
| 幕府书手 | ✓ | ✓ | 掌书记 | ✓ |
| 掌书记 | ✓ | — | — | ✓ |
| 判官 | ✓ | — | — | ✓ |
| 侍御史 | ✓ | — | — | ✓ |

## 全局长跑

- ming seed 1: age 80, role 雇工, retired true
- ming seed 2: age 67, role 主簿, retired true
- ming seed 3: age 44, role 军士, retired false
- ming seed 4: age 63, role 行商, retired false
- ming seed 5: age 71, role 雇工, retired true
- ming seed 6: age 35, role 雇工, retired false
- ming seed 7: age 82, role 雇工, retired true
- ming seed 8: age 71, role 雇工, retired true
- tang seed 1: age 80, role 乡里雇工, retired true
- tang seed 2: age 67, role 船工, retired true
- tang seed 3: age 66, role 县尉, retired true
- tang seed 4: age 67, role 行商, retired true
- tang seed 5: age 72, role 雇工, retired true
- tang seed 6: age 35, role 乐工, retired false
- tang seed 7: age 82, role 县尉, retired true
- tang seed 8: age 19, role 雇工, retired false

> 这是数据/Reducer 层测试；浏览器 UI、点击手感、存档/刷新仍需人工或 Codex/Grok 浏览器验证。
## 备注

- `账房` 的 roleEvents 为 0 是预期的：它走 `adult-ledger-client → shortage → debt`，不属于 roleEvents；已有 `education-policy.test.js` / `origins.test.js` 覆盖。
- `军士` 的 roleEvents 只有 2 条，但另有军队线、习武线和 60 岁 `military-retire`。
- 事件数来自 `role-map.json` 的静态挂接；样本可用数会受年龄、家庭、地域条件限制，不能把“样本少”当成事件缺失。
- `neighbor-flood` 概率 0 是预期的：它是 flood episode 的入口，不是普通 roleEvent。
- 本报告只覆盖数据/Reducer 层；浏览器 UI、点击手感、存档刷新未验证。
