// 官身/身份层级：决定谁有资格给玩家脸色看，也决定哪些日常事件不该再出现。
// 0 平民；1 吏员、教谕等；2 佐贰官/幕职；3 正印官（知县/县令）；4 上司。
const ranks = {
  知县: 3, 县令: 3,
  主簿: 2, 县丞: 2, 县尉: 2, 判官: 2, 掌书记: 2, 幕府书手: 2, 侍御史: 3,
  教谕: 1, 学正: 1, 教授: 1, 低阶文官: 1,
  账房: 1, 代书: 1, 书坊伙计: 1, 塾师: 1, 医者: 1, 通译: 1,
}

export const authorityOf = role => ranks[role] ?? 0
export const isOfficialRole = role => authorityOf(role) >= 2
