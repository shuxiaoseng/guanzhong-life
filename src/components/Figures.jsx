import { ArrowLeft, ArrowRight, ExternalLink, RotateCcw } from 'lucide-react'
import { historicalFigures } from '../data/figures/index.js'
import { currentFigure, currentRun, figureEnding, figureRoute, pendingOption } from '../figure-run.js'

const dynastyLabel = { tang: '唐', ming: '明' }
const typeLabel = { emperor: '皇帝', military: '军伍', civil: '文臣' }

function Source({ source, history }) {
  if (!source && !history) return null
  return (
    <div className="figure-source">
      {history ? <p>{history}</p> : null}
      {source ? <a className="source-link" href={source.url} target="_blank" rel="noreferrer">{source.title}<ExternalLink size={14} aria-hidden="true" /></a> : null}
    </div>
  )
}

export function FigureList({ game, onOpen, onBack }) {
  const groups = ['tang', 'ming']
  return (
    <main className="start-layout">
      <section className="paper memorial start-sheet figure-sheet">
        <header className="start-heading">
          <div>
            <p className="start-kicker">史传人生 · 单独事件线</p>
            <h1>选一个人物，走他的一生</h1>
          </div>
          <span className="seal seal-paper" aria-hidden="true">传</span>
        </header>
        <p className="start-intro">从史载经历出发，替六位人物作抉择。关键选择会改变接下来的人生和结局。</p>
        {groups.map(dynasty => {
          const figures = historicalFigures.filter(figure => figure.dynasty === dynasty)
          return (
            <section className="figure-group" key={dynasty}>
              <h2>{dynastyLabel[dynasty]} · {figures.length} 人</h2>
              <div className="figure-grid">
                {figures.map(figure => {
                  const run = game.runs[figure.id]
                  const total = run ? figureRoute(figure, run).nodes.length : figure.nodes.length
                  return (
                    <button className="figure-card" type="button" key={figure.id} onClick={() => onOpen(figure.id)}>
                      <span className="figure-type">{typeLabel[figure.type]}</span>
                      <strong>{figure.name}</strong>
                      <span>{figure.familyHint}</span>
                      <small>{run ? (run.finished ? '已走完 · 查看结局' : `进行到第 ${run.node + 1} / ${total} 节`) : '开始这段人生'}</small>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
        <div className="start-actions">
          <button type="button" className="outline" onClick={onBack}><ArrowLeft size={17} aria-hidden="true" />返回投生簿</button>
        </div>
      </section>
    </main>
  )
}

export function FigurePlay({ game, onChoose, onNext, onRestart, onExit }) {
  const figure = currentFigure(game)
  const run = currentRun(game)
  if (!figure || !run) return null
  const { nodes, branch, fork } = figureRoute(figure, run)
  const identity = branch?.identity ?? typeLabel[figure.type]
  const node = nodes[run.node]
  const previous = run.node > 0 ? nodes[run.node - 1] : null
  const gap = previous && node ? node.year - previous.year : 0
  const pending = pendingOption(game)
  const atBranchStart = Boolean(branch && fork && run.node === fork.node + 1)

  if (run.finished) {
    const ending = figureEnding(figure, run)
    return (
      <main className="start-layout">
        <section className="paper memorial start-sheet figure-sheet">
          <header className="start-heading">
            <div><p className="start-kicker">{dynastyLabel[figure.dynasty]} · {identity}</p><h1>{figure.name}</h1></div>
            <span className="seal seal-paper" aria-hidden="true">终</span>
          </header>
          <p className="history-tag">本局结局 · 游戏推演</p>
          <p className="figure-reveal-title">{ending.title}</p>
          <p className="start-intro">{ending.description}</p>
          {ending.turningPoint ? <p className="history-tag">人生转折 · {ending.turningPoint}</p> : null}
          {ending.consequences?.map(text => <p className="start-intro" key={text}>{text}</p>)}
          <h2 className="figure-section-title">这一局走过的事</h2>
          <ol className="figure-log">
            {run.decisions.map((decision, index) => {
              const item = nodes[decision.node]
              const option = item?.options.find(choice => choice.id === decision.option)
              return <li key={`${decision.node}-${index}`}><strong>{item?.title}</strong><span>{option?.title}</span><small>{option?.outcome}</small></li>
            })}
          </ol>
          <Source source={figure.source} history={`史载称谓 · ${figure.reveal.title}`} />
          <div className="start-actions">
            <button type="button" className="outline" onClick={onRestart}><RotateCcw size={17} aria-hidden="true" />重走</button>
            <button type="button" className="primary" onClick={onExit}>返回史传<ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="start-layout">
      <section className="paper memorial start-sheet figure-sheet">
        <header className="start-heading">
          <div>
            <p className="start-kicker">{dynastyLabel[figure.dynasty]} · {identity} · 第 {run.node + 1} / {nodes.length} 节</p>
            <h1>{figure.name}</h1>
          </div>
          <span className="seal seal-paper" aria-hidden="true">{node?.year ?? ''}</span>
        </header>
        {atBranchStart ? <p className="history-tag branch-transition">{branch.transition}</p> : null}
        {pending ? (
          <>
            <h2 className="figure-section-title">{pending.title}</h2>
            <p className="dilemma">{pending.outcome}</p>
            <p className="history-tag">{gap > 3 ? `距上一节 ${gap} 年 · ` : ''}{node.year} 年 · {node.place} · {node.kind === 'life' ? '生活推演' : '史载节点'} · 本局选择</p>
            <Source source={node.source} history={node.history} />
            <div className="start-actions">
              <button type="button" className="primary" onClick={onNext}>继续<ArrowRight size={18} aria-hidden="true" /></button>
            </div>
          </>
        ) : (
          <>
            <p className="history-tag">{gap > 3 ? `距上一节 ${gap} 年 · ` : ''}{node.year} 年 · {node.age} 岁 · {node.place} · {node.kind === 'life' ? '生活推演' : '史载节点'}</p>
            <h2 className="figure-section-title">{node.title}</h2>
            <p className="dilemma">{node.dilemma}</p>
            <div className="figure-options">
              {node.options.map(option => (
                <button className="figure-option" type="button" key={option.id} onClick={() => onChoose(option.id)}>
                  <strong>{option.title}</strong>
                  <span>{option.outcome}</span>
                </button>
              ))}
            </div>
            <Source source={node.source} history={node.history} />
            <div className="start-actions">
              <button type="button" className="outline" onClick={onExit}><ArrowLeft size={17} aria-hidden="true" />返回史传</button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}
