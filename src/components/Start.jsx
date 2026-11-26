import { ArrowLeft, ArrowRight } from 'lucide-react'
import { campaigns } from '../data/campaigns.js'
import { familiesFor, originGroups } from '../data/calendar.js'
import { eraGroups, eraNamesAt, getPeriod, isSharedYear, periodIdFor } from '../data/eras.js'
import { familyForRun, routeKey } from '../game.js'

export function Start({ game, dynasty, period, category, onDynasty, onPeriod, onBack, onCategory, onEnter, onResume, onFigures }) {
  const campaign = campaigns.find(item => item.id === dynasty)
  const era = getPeriod(dynasty, period)
  const run = era && game.runs[routeKey(dynasty, category, period)]
  const families = era ? familiesFor(dynasty, period, category) : []
  const savedLives = Object.entries(game.runs).flatMap(([key, record]) => {
    const [dynasty, segment, origin] = key.split(':')
    const period = origin ? segment : undefined
    const category = origin ?? segment
    const item = campaigns.find(campaign => campaign.id === dynasty)
    const family = familyForRun(dynasty, category, period, record)
    const era = getPeriod(dynasty, period)
    return family ? [{ key, dynasty, category, period, name: family.name, date: era ? `${era.era} · ${era.year} 年` : item.dynasty + ' · 旧存档' }] : []
  })

  return (
    <main className="start-layout">
      <section className="paper memorial start-sheet">
        <header className="start-heading">
          <div>
            <p className="start-kicker">{era ? `${era.regime ?? campaign.dynasty} · ${era.name} · ${era.era}` : '投生簿'}</p>
            <h1>{era ? '生在哪一类人家？' : campaign ? '生在哪个年号？' : '到哪一朝过一生？'}</h1>
          </div>
          <span className="seal seal-paper" aria-hidden="true">生</span>
        </header>
        {era ? (
          <>
            <p className="start-intro">{era.note ?? '先定出生年份，再选出身范围。'}</p>
            {era.from === era.to ? <p className="era-fixed-year">出生年份 · {era.year} 年</p> : (
              <label className="origin-select">出生年份
                <select value={era.year} onChange={event => onPeriod(periodIdFor({ id: era.eraId, from: era.from }, Number(event.target.value)))}>
                  {Array.from({ length: era.to - era.from + 1 }, (_, i) => era.from + i).map(year => (
                    <option value={year} key={year}>{year} 年</option>
                  ))}
                </select>
              </label>
            )}
            {isSharedYear(dynasty, era.year) ? (
              <p className="era-note">此年改元：{eraNamesAt(dynasty, era.year)}。出生日期会决定实际年号；改元月内以史籍所载改元日为准。</p>
            ) : null}
            <label className="origin-select">出身范围
              <select value={category} onChange={event => onCategory(event.target.value)}>
                {Object.entries(originGroups).map(([id, title]) => <option key={id} value={id}>{title}</option>)}
              </select>
            </label>
            <details className="family-list">
              <summary>查看可抽到的 {families.length} 种家庭</summary>
              <ul>
                {families.map(family => (
                  <li key={family.id}><strong>{family.name}</strong><small>
                    {family.home ?? family.place} · {family.originDetails?.narrative?.opening ?? `父亲 ${family.father} · 母亲 ${family.mother}`}
                  </small></li>
                ))}
              </ul>
            </details>
            {!families.length ? <p className="era-fixed-year">这个范围暂无可投生家庭。可以换个范围或选全随机。</p> : null}
            <div className="start-actions">
              <button type="button" className="outline" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />返回年号</button>
              <button type="button" className="primary" disabled={!run && !families.length} onClick={() => onEnter(Boolean(run))}>
                {run ? '继续这一世' : '随机投生'}<ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          </>
        ) : campaign ? (
          <>
            <p className="start-intro">按历史顺序选择年号。同一年可能有多个年号，进入后还能选该年号内的具体年份。</p>
            {eraGroups[dynasty].map((group, index) => (
              <details className="era-group" key={group.id} open={index === 0 ? true : undefined}>
                <summary>{group.title}<span>{group.entries.length} 项</span></summary>
                <div className="period-grid">
                  {group.entries.map(item => (
                    <button className="period-card" type="button" onClick={() => onPeriod(item.id)} key={item.id}>
                      <strong>{item.label}</strong>
                      <span>{item.name} · {item.from === item.to ? item.from : `${item.from}–${item.to}`} 年</span>
                    </button>
                  ))}
                </div>
              </details>
            ))}
            <div className="start-actions">
              <button type="button" className="outline" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />返回朝代</button>
              <a className="source-link" href="https://agri-history.ihns.ac.cn/history/historic%20table.htm" target="_blank" rel="noreferrer">年号表参考</a>
            </div>
          </>
        ) : (
          <>
            <div className="start-dynasties">
              {campaigns.map(item => (
                <button className="dynasty-card" type="button" onClick={() => onDynasty(item.id)} key={item.id}>
                  <span className="dynasty-art"><img src={`${import.meta.env.BASE_URL}${item.art.slice(1)}`} style={{ objectPosition: item.artPosition }} alt="" /></span>
                  <span className="dynasty-caption">
                    <strong>{item.dynasty}</strong>
                    <span>{item.description}</span>
                  </span>
                  <ArrowRight size={21} aria-hidden="true" />
                </button>
              ))}
            </div>
            {savedLives.length ? (
              <details className="family-list saved-lives">
                <summary>续玩存档</summary>
                {savedLives.map(life => (
                  <button type="button" className="outline" key={life.key} onClick={() => onResume(life)}>{life.date} · {life.name}</button>
                ))}
              </details>
            ) : null}
            <section className="figure-entry">
              <div>
                <p className="start-kicker">史传人生</p>
                <h2>六个人物，六条单独事件线</h2>
                <p>李世民、秦琼、魏征、朱元璋、海瑞、戚继光。每条先走四个史载节点，选择写下本局的手记，身后揭晓评价。</p>
              </div>
              <button type="button" className="primary" onClick={onFigures}>进入史传<ArrowRight size={18} aria-hidden="true" /></button>
            </section>
          </>
        )}
      </section>
    </main>
  )
}
