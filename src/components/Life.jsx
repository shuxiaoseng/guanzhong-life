import { useEffect, useRef } from 'react'
import { ArrowRight, Bookmark, Check, ExternalLink } from 'lucide-react'
import { activePursuits, growthAfter, growthSummary } from '../character-growth.js'
import { categories } from '../data/campaigns.js'
import { calendarTitle, historySoFar, originGroups } from '../data/calendar.js'
import { bannerAt } from '../data/period-art.js'
import { warsSoFar } from '../data/war-periods.js'
import { educationLabels } from '../education-policy.js'
import { changedMetrics, conclude, dateLabel, deathChance, formatAdjustment, formatStat, getPressures, metricKeys, metrics, resolveEvent, successChance } from '../game.js'
import { apprenticeships } from '../data/origin-apprenticeships.js'
import { civilDateLabel, playbackSpeeds, skipLabel } from '../life-date.js'
import { eraAt, eraBoundary } from '../era-at.js'
import { originCareLabel, originPeople } from '../origins.js'
import { adultHousingLabel } from '../data/events/adult-housing.js'
import { adultCareerLabels } from '../data/events/adult-careers.js'
import { careerRoleLabel } from '../data/events/career-progression.js'
import { conductStandingLabel, dispositionLabels } from '../disposition.js'
import { deferredConductDebts } from '../data/events/conduct.js'
import { isLightDailyResult } from '../daily-life.js'

const tags = ['甲', '乙', '丙', '丁', '戊']

export function Banner({ campaign, family, period, state }) {
  const { title, art, position } = bannerAt(campaign, state, period)
  return (
    <div className="banner">
      <img src={`${import.meta.env.BASE_URL}${art.slice(1)}`} style={{ objectPosition: position }} alt="" />
      <div className="banner-caption">
        <strong>{title}</strong>
        <span>{state.year ? dateLabel(state) : state.born ? dateLabel(state.event) : `出生 · ${family.place}`}</span>
      </div>
    </div>
  )
}

export function Household({ family, category, state }) {
  const pursuits = activePursuits(state)
  const education = [...educationLabels(state.education), ...adultCareerLabels(family, state)]
  const housing = state.completed ? adultHousingLabel(state) : ''
  const disposition = dispositionLabels(state)
  return (
    <aside className="side-panel realm" aria-labelledby="realm-title">
      <h2 className="panel-title" id="realm-title">一身家计</h2>
      <div className="realm-intro">
        <h3>{family.name}</h3>
        <div className="ornament-line" aria-hidden="true"><span>◇</span></div>
        <p className="identity-label">{[family.origin?.rank ?? originGroups[family.group] ?? categories[category]?.label, family.tier, careerRoleLabel(state)].filter(Boolean).join(' · ')}</p>
      </div>
      {state.born && state.origin ? (
        <details className="kin-panel">
          <summary>家中亲人</summary>
          <dl className="parents">
            {originPeople(family, state.origin).map(([label, detail]) => (
              <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
            ))}
          </dl>
        </details>
      ) : null}
      {education.length ? <p className="education-status">{education.join(' · ')}</p> : null}
      {housing ? <p className="education-status">{housing}</p> : null}
      {disposition.length ? <p className="education-status">特质 · {disposition.join(' · ')}</p> : null}
      {state.partner || state.child ? (
        <p className="education-status">
          {[state.partner ? '有伴侣' : null, state.child ? '有子女' : null].filter(Boolean).join(' · ')}
        </p>
      ) : null}
      {conductStandingLabel(state) ? <p className="education-status">{conductStandingLabel(state)}</p> : null}
      {state.born && state.war ? (
        <div className="war-period">
          <strong>{state.war.title}</strong>
          <span>{state.war.time} · {state.war.local ? '本地战事' : '外地战事'}</span>
        </div>
      ) : null}
      {state.born && state.environments?.length ? (
        <div className="war-period disaster-period">
          <strong>当地灾情</strong>
          <span>{state.environments.map(item => `${item.title}${item.severe ? '（重）' : ''}`).join('、')}</span>
        </div>
      ) : null}
      {state.familyLosses?.length ? <p className="family-loss">已故亲人 · {state.familyLosses.join('、')}</p> : null}
      <div className="meters">
        {metricKeys.filter(key => Number.isFinite(state.stats[key])).map(key => (
          <div className={`meter-row ${state.stats[key] <= 24 ? 'at-risk' : ''}`} key={key}>
            <span id={`metric-${key}`}>{metrics[key].label}</span>
            <div className="meter-track" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={state.stats[key]} aria-labelledby={`metric-${key}`}>
              <span style={{ width: `${state.stats[key]}%` }} />
            </div>
            <strong>{formatStat(state.stats[key])}</strong>
          </div>
        ))}
      </div>
      {pursuits.length ? (
        <div className="pursuits">
          <h3>兴趣与技艺</h3>
          <ul>
            {pursuits.map(({ label, interest, skill }) => (
              <li key={label}><strong>{label}</strong> · 兴趣 {interest} · 技艺 {skill}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </aside>
  )
}

export function Timeline({ state, onView, onHelp }) {
  const listRef = useRef(null)
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [state.events.length])
  return (
    <aside className="side-panel timeline" aria-labelledby="timeline-title">
      <h2 className="panel-title" id="timeline-title">人生年表</h2>
      <ol className="timeline-list" ref={listRef}>
        {state.events.map(event => {
          const played = state.journal.find(entry => entry.event.id === event.id)
          const active = state.born && !state.finished && state.event?.id === event.id
          return (
            <li key={event.id} className={`timeline-node ${active ? 'current' : ''} ${played ? 'recorded' : ''}`}>
              <button
                type="button"
                className="timeline-item"
                onClick={() => onView(event.id)}
                aria-current={active ? 'step' : undefined}
              >
                <span className="timeline-dot" aria-hidden="true">{played ? <Check size={10} /> : null}</span>
                <strong>{event.title}</strong>
                <span>{event.year ? `${civilDateLabel(event)} · ` : ''}{event.age} 岁</span>
                <small>{played?.option.title ?? event.place}</small>
              </button>
            </li>
          )
        })}
      </ol>
      {!state.events.length ? <p className="timeline-empty">此生刚刚开始。</p> : null}
      <button type="button" className="outline help-button" onClick={onHelp}>玩法说明</button>
    </aside>
  )
}

function Effects({ change }) {
  const keys = changedMetrics(change)
  if (!keys.length) return null
  return (
    <span className="effects">
      {keys.map(key => (
        <span key={key}>
          {metrics[key].label}{' '}
          <b className={change[key] > 0 ? 'positive' : 'negative'}>
            {formatAdjustment(change[key])}
          </b>
        </span>
      ))}
    </span>
  )
}

function OutcomeChanges({ entry }) {
  if (!changedMetrics(entry.change).length && !entry.growth?.length && !entry.option.episodeStart) return null
  return (
    <div className="result-metrics">
      <Effects change={entry.change} />
      {entry.growth?.length ? <small className="growth-summary">{growthSummary(entry.growth)}</small> : null}
      {entry.option.episodeStart ? <small className="later-effects">后续剧情还有结算</small> : null}
    </div>
  )
}

export function HistoryNote({ event }) {
  return (
    <>
      <p>{event.history}</p>
      {event.source ? (
        <a className="source-link" href={event.source.url} target="_blank" rel="noreferrer">
          {event.source.title}<ExternalLink aria-hidden="true" size={14} />
        </a>
      ) : null}
      {event.story ? (
        <a className="source-link story-link" href={event.story.url} target="_blank" rel="noreferrer">
          <span className="story-tag">相关故事</span>{event.story.title}<ExternalLink aria-hidden="true" size={14} />
        </a>
      ) : null}
    </>
  )
}

function Pressures({ pressures }) {
  if (!pressures.length) return null
  return (
    <div className="pressures">
      <h3>往事回响</h3>
      {pressures.map(pressure => (
        <div className="pressure" key={`${pressure.event}-${pressure.option}`}>
          <p>{pressure.text}</p>
          <Effects change={pressure.effects} />
        </div>
      ))}
    </div>
  )
}

function SceneHeading({ title, seal }) {
  return (
    <header className="memorial-heading">
      <h1>{title}</h1>
      <span className="seal seal-paper" aria-hidden="true">{seal}</span>
    </header>
  )
}

export function Decision({ state, selected, skippedDays, onSelect, onChoose }) {
  const { event, stats, journal } = state
  return (
    <section className="paper memorial">
      <SceneHeading title={event.title} seal="遇" />
      {skippedDays > 0 ? <p className="history-tag" role="status">{skipLabel(skippedDays)}</p> : null}
      <p className="dilemma">{event.dilemma}</p>
      {event.history && event.year ? <p className="history-tag">史实年份 · {event.year} 年{event.month ? ' · 当日遭遇为推演' : ''}</p> : null}
      {event.war ? <p className="history-tag">{event.war.title} · {event.war.time}</p> : null}
      {event.environment ? <p className="history-tag">推演灾情 · {event.environment.title}{event.environment.severe ? '（重）' : ''}</p> : null}
      {event.episodeProgress ? <p className="history-tag">{event.episodeProgress.title} · 第 {event.episodeProgress.elapsed} 天</p> : null}
      <Pressures pressures={getPressures(event, journal)} />
      <fieldset className="decisions">
        <legend>你怎么做？</legend>
        <div className="decision-list">
          {event.options.map((option, index) => {
            const growth = growthSummary(growthAfter(state, option).change)
            const chance = successChance(option, state)
            return (
              <label className={`decision ${option.id === selected ? 'chosen' : ''}`} key={option.id}>
                <input type="radio" name="choice" value={option.id} checked={option.id === selected} onChange={() => onSelect(option.id)} />
                <span className="option-index" aria-hidden="true">{tags[index] ?? index + 1}</span>
                <span className="option-text"><strong>{option.title}</strong>{option.detail ? <small>{option.detail}</small> : null}
                  {option.risk ? <small className="risk-text">本次死亡概率 {deathChance(option, { ...state, age: event.age })}%（游戏设定）</small> : null}
                  {option.familyRiskPercent != null ? <small>亲人遇难概率 {option.familyRiskPercent}%</small> : null}
                  {chance !== null ? <small className="risk-text">成功率 {Math.round(chance)}%</small> : null}
                  {option.originLesson ? <small className="lesson-tag">可学 · {apprenticeships[option.originLesson.skill]?.label ?? option.originLesson.skill}</small> : null}
                  {growth ? <small className="growth-summary">{growth}</small> : null}
                  {option.episodeStart ? <small className="later-effects">后续剧情还有结算</small> : null}
                </span>
                {!option.risk && chance === null && !option.exam && !option.fatal
                  ? <Effects change={resolveEvent(stats, event, option, journal, state.rules?.statGrowth).change} /> : null}
              </label>
            )
          })}
        </div>
      </fieldset>
      <div className="memorial-actions">
        <span>{state.year ? dateLabel(event) : `第 ${journal.length + 1} / ${state.events.length} 幕`}</span>
        <button className="primary" type="button" disabled={!selected} onClick={onChoose}>作出选择</button>
      </div>
    </section>
  )
}

export function TurnReport({ state, onNext, onSkip }) {
  const { pending, journal } = state
  const inline = isLightDailyResult(pending)
  const last = state.year ? Boolean(state.death) : journal.length === state.events.length
  // 轻日常结果已经写入当日手记；留一小段阅读时间后自动继续，减少一次点击。
  useEffect(() => {
    if (!inline || last) return undefined
    const timer = setTimeout(onNext, 2400)
    return () => clearTimeout(timer)
  }, [inline, last, onNext])
  return (
    <section className="paper memorial">
      <SceneHeading title={pending.event.title} seal={inline ? '遇' : '记'} />
      {inline ? <p className="dilemma">{pending.event.dilemma}</p> : null}
      <section className="report-section" role={inline ? 'status' : undefined}>
        <h2>{inline ? '已记入手记' : '这一回的结果'}</h2>
        <h3>{pending.option.title}</h3>
        <p>{pending.option.outcome}</p>
        {pending.dispositionChanges?.map(change => <p key={change}>{change}</p>)}
        <Pressures pressures={pending.pressures} />
        <OutcomeChanges entry={pending} />
      </section>
      {pending.event.history ? (
        <section className="report-section">
          <h2>时代背景</h2>
          <HistoryNote event={pending.event} />
        </section>
      ) : null}
      <div className="memorial-actions">
        <span>{state.year ? dateLabel(pending.event) : `第 ${journal.length} / ${state.events.length} 幕`}</span>
        <button className={inline ? 'outline' : 'primary'} type="button" onClick={onNext}>{last ? '查看结局' : '继续人生'}<ArrowRight size={18} aria-hidden="true" /></button>
        {inline ? <button className="primary" type="button" onClick={onSkip}>快进到抉择</button> : null}
      </div>
    </section>
  )
}

export function Ending({ family, state, onJournal, onRestart }) {
  const ending = conclude(state)
  return (
    <section className="paper memorial">
      <SceneHeading title={ending.title} seal="评" />
      <p className="dilemma">{family.name} · {dateLabel(state.year ? state : state.event)}</p>
      <p className="ending-description">{ending.description}</p>
      {ending.moments?.length > 0 && (
        <section className="report-section life-recap">
          <h2>回顾这一生</h2>
          {ending.moments.map(({ label, title, age, detail }) => (
            <div key={label}>
              <h3>{Number.isInteger(age) ? `${age} 岁 · ${title}` : label}</h3>
              <p>{detail}</p>
            </div>
          ))}
        </section>
      )}
      <div className="memorial-actions ending-actions">
        <button type="button" className="outline" onClick={onJournal}><Bookmark size={17} aria-hidden="true" />查看人生手记</button>
        <button type="button" className="primary" onClick={onRestart}>再投一世</button>
      </div>
    </section>
  )
}

function DeferredDebts({ state, onRepay }) {
  const debts = deferredConductDebts(state)
  if (!debts.length) return null
  return (
    <details className="report-section deferred-debts">
      <summary>待清旧账 · {debts.length} 笔</summary>
      <ul>
        {debts.map(debt => (
          <li key={debt.id}>
            <p>{debt.victim} · {debt.item} · {debt.place} · 家计 {debt.amount}</p>
            {onRepay && debt.canPay
              ? <button type="button" className="outline" onClick={() => onRepay(debt.id)}>{debt.local ? '当面补足' : '托人捎回'}</button>
              : state.stats.means < debt.amount ? <small>家计不足</small> : null}
          </li>
        ))}
      </ul>
    </details>
  )
}

export function Records({ view, life, entryId, onEntry, onReturn }) {
  const { campaign, state } = life
  const isHistory = view === 'history'
  const wars = isHistory ? warsSoFar(campaign.id, state) : []
  const entries = isHistory && state.year
    ? historySoFar(campaign.id, state)
    : state.events
  const event = entries.find(item => item.id === entryId) ?? entries[entries.length - 1]
  const record = state.journal.find(entry => entry.event.id === event?.id)
  return (
    <section className="paper memorial records">
      <SceneHeading title={isHistory ? '风物志' : '人生手记'} seal={isHistory ? '史' : '录'} />
      {!isHistory ? <DeferredDebts state={state} /> : null}
      {wars.length ? (
        <section className="report-section war-records">
          <h2>战争时间</h2>
          {wars.map(war => (
            <div key={war.id}>
              <h3>{war.title}</h3>
              <p>{war.time} · {state.absoluteDay <= war.through ? '仍在持续' : '已结束'}</p>
              {war.sources.map(({ title, url }) => <a className="source-link" href={url} key={url} target="_blank" rel="noreferrer">{title}<ExternalLink aria-hidden="true" size={14} /></a>)}
            </div>
          ))}
        </section>
      ) : null}
      <div className="record-picker" aria-label="事件">
        {entries.map(item => (
          <button type="button" key={item.id} className={item.id === event?.id ? 'active' : ''} aria-pressed={item.id === event?.id} onClick={() => onEntry(item.id)}>
            <strong>{item.title}</strong>
            <small>{[item.year ? civilDateLabel(item) : null, item.age != null ? `${item.age} 岁` : null].filter(Boolean).join(' · ')}</small>
          </button>
        ))}
      </div>
      {event ? <section className="report-section">
        <span className="record-date">{event.age != null ? dateLabel(event) : `${event.year} 年`}</span>
        <h2>{event.title}</h2>
        {isHistory ? <HistoryNote event={event} /> : record ? (
          <>
            <h3>{record.option.title}</h3>
            <p>{record.option.outcome}</p>
            <Pressures pressures={record.pressures} />
            <OutcomeChanges entry={record} />
          </>
        ) : (
          <p>这段日子还未写入手记。</p>
        )}
      </section> : <p className="dilemma">这里还没有记下的事情。</p>}
      <div className="memorial-actions"><button className="outline" type="button" onClick={onReturn}>返回人生</button></div>
    </section>
  )
}

export function Birth({ campaign, category, family, period, state, onGrow }) {
  const origin = family.origin
  const care = originCareLabel(origin)
  const rank = origin?.rank ?? originGroups[family.group] ?? categories[category]?.label
  const era = period ? eraAt(campaign.id, state.absoluteDay) : null
  const eraMismatch = Boolean(era && period && era.label !== period.label)
  const eraLabel = period
    ? (era?.name ?? (eraBoundary(campaign.id, state.absoluteDay) === 'before'
      ? '开国前' : calendarTitle(campaign.id, campaign.dynasty, state.year)))
    : null
  return (
    <section className="paper memorial birth">
      <SceneHeading title="你出生了" seal="生" />
      <p className="birth-kicker">{period ? `${civilDateLabel(state)} · ${eraLabel}` : campaign.dynasty} · {origin?.home ?? family.place}</p>
      <section className="report-section birth-card">
        <div className="birth-tags">{rank ? <span>{rank}</span> : null}<span>家境{family.tier}</span></div>
        <h2>{family.name}</h2>
        {origin?.title ? <p className="origin-variant">{origin.title}</p> : null}
        {period ? (
          <dl className="parents">
            {originPeople(family).map(([label, detail]) => <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>)}
          </dl>
        ) : <p>{family.intro}</p>}
        {care ? <p className="origin-variant">眼下由{care}照料你。</p> : null}
        {eraMismatch ? <p className="era-note">所选出生的年号从改元起算；此日仍属{era.name}。</p> : null}
        {period && !era ? <p className="era-note">此日不在本朝年号内，已入易代之际；年号按改元月份与农历年推演。</p> : null}
        {state.hardship?.labels?.length ? (
          <p className="era-note">幼年逢{state.hardship.labels.join('、')}，体弱多病。</p>
        ) : null}
        {origin?.opening ? <p className="calendar-intro">{origin.opening}</p> : null}
      </section>
      <div className="memorial-actions">
        <span>{period ? null : '翻过襁褓里的几年'}</span>
        <button type="button" className="primary" onClick={onGrow}>{period ? '开始这一生' : '来到八岁'}<ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </section>
  )
}

export function Calendar({ campaign, family, period, state, speed, onSpeed, onAdvance, onSkip, onRepay }) {
  const era = eraAt(campaign.id, state.absoluteDay)
  const eraLabel = era?.name ?? (state.year
    ? (eraBoundary(campaign.id, state.absoluteDay) === 'before' ? '开国前' : calendarTitle(campaign.id, campaign.dynasty, state.year))
    : '')
  return (
    <section className="paper memorial">
      <SceneHeading title={civilDateLabel(state)} seal="岁" />
      <p className="dilemma">{state.age} 岁 · {state.place} · {careerRoleLabel(state) ?? family.name}</p>
      {eraLabel ? <p className="calendar-era">{eraLabel}</p> : null}
      {state.progress ? <p className="history-tag">{state.progress.title} · 第 {state.progress.elapsed} 天</p> : null}
      {state.daily ? <p className="calendar-intro">{state.daily}</p> : null}
      {state.progressList.slice(1).map(({ key, title, elapsed, text }) => (
        <div key={key}>
          <p className="history-tag">{title} · 第 {elapsed} 天</p>
          {text ? <p className="calendar-intro">{text}</p> : null}
        </div>
      ))}
      <div className="calendar-actions">
        <button type="button" className="outline" onClick={onAdvance}>过一天</button>
        {playbackSpeeds.map(value => (
          <button type="button" key={value} className={speed === value ? 'primary' : 'outline'}
            aria-pressed={speed === value} onClick={() => onSpeed(speed === value ? 0 : value)}>
            {speed === value ? `暂停 ${value}×` : `${value}×`}
          </button>
        ))}
        <button type="button" className="outline" onClick={onSkip}>快进到抉择</button>
      </div>
      <DeferredDebts state={state} onRepay={onRepay} />
      {state.recent.length ? (
        <details className="recent-days">
          <summary>近几日</summary>
          <ol>{[...state.recent].reverse().map(entry => (
            <li key={entry.day}><time>{entry.month} 月 {entry.dayOfMonth} 日</time>{entry.text}</li>
          ))}</ol>
        </details>
      ) : null}
    </section>
  )
}
