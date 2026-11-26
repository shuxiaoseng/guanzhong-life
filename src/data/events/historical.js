import { choice, risk, scene } from './choices.js'
import { expandedHistoricalScene } from '../history/responses.js'
import { calendarDay, firstDayOfAge } from '../../life-date.js'
import { historicalWarDates } from '../war-periods.js'

export const nearbyTo = (record, place) => !record.regions || record.regions.includes(place)

export function historicalScene(record, period, age, status) {
  if (record.theme) return expandedHistoricalScene(record, age, status)
  const nearby = nearbyTo(record, status.place)
  const outcomes = status.rules.historicalOutcomes?.[record.id]
  const options = []
  const birthDay = calendarDay(period.year) + firstDayOfAge(period, 0)
  const beforeBirth = age === 0 && record.beforeBirthFor === period.eraId
    && (!period.birthday || birthDay > (historicalWarDates[record.id]?.from ?? calendarDay(record.year)))
  let detail = beforeBirth ? '这件事已经发生。你出生这一年，家里的人仍在为它的后果奔走。'
    : nearby ? record.local : record.away
  if (age < 12) {
    detail += ' 此时家里的大人要替你做主。'
    options.push(
      choice('stay-home', '家人决定先守住日用', '他们清点粮钱，把原定的支出往后推。', { means: 3 }),
      choice('seek-kin', '家人联络旧邻和亲戚', '家里互通了几条消息，谁能帮上忙，先记下来。', { ties: 8 }),
    )
  } else if (nearby && record.danger && status.military) {
    detail += ' 你已在军中。熟悉的人有人回来，有人的名字只在簿上。'
    options.push(
      choice('serve', '留在队伍里', '你活着等到了消息，回来后先去找家人。', { means: 7, health: -8 }, {
        risk: risk(status.rules, 'historicalDuty', '战场阵亡', '你在乱中负伤，许久以后才回到家人身边。', outcomes?.duty),
      }),
      choice('care', '请求照顾伤病同伍', '你留下帮忙，战后有同伍和你一起寻找亲人。', { ties: 11, health: -6 }, {
        risk: risk(status.rules, 'historicalAssist', '战事中身亡', '你也受了伤，后来靠同行的人照应才返回。', outcomes?.assist),
      }),
    )
  } else {
    options.push(
      choice('hold', '先顾眼前这一家', '你盘了一遍余粮和欠款，先把眼下用得上的东西留在手里。', { means: 5 }),
      choice('aid', '和熟人互通消息、分担开销', '亲友和邻人记住了这次帮忙。以后有人走失，也能多问上一家。', { means: -7, ties: 13 }),
    )
    if (nearby && record.danger) {
      const place = status.place === '江南' ? '内陆' : '江南'
      if (place !== status.place) options.push(choice('move', '去外地投奔旧识', '家人把能带的东西收拾起来。新住处还得找活，却有旧识愿意接应。', { means: -13, ties: 5 }, { place }))
    }
    if (record.recruit && status.place === '关中' && age >= 17 && !status.military) {
      options.push(choice('enlist', '应募入军', '你走上了军旅生涯。家里的日用和看铺只能先托给亲眷。', { means: 14, health: -4 }, { military: true, role: '军士' }))
    }
    if (nearby && record.danger && !status.military && age >= 16) {
      const crisisOutcomes = status.rules.historicalOutcomes?.[record.id]
      options.push(choice('stay-local', '留在本地照看家业，等消息',
        '你留下来看住屋子和存粮。外头的消息一天一个样，只能隔几日去问。',
        { means: 8, ties: 3, health: -3 }, {
          risk: risk(status.rules, 'historicalDuty', '战乱中身亡',
            '你在乱中受了伤，后来靠邻人接应才脱身。', crisisOutcomes?.duty),
        }))
    }
  }
  return scene(record.id, record.title, detail, options, {
    history: record.history, source: record.source, story: record.story,
    ...(record.danger || record.recruit || record.id === 'famine-628' ? { majorCrisis: true } : {}),
  })
}

