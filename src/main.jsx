import { createRoot } from 'react-dom/client'
import { useEffect, useReducer, useRef, useState } from 'react'
import { ChevronDown, CircleHelp } from 'lucide-react'
import { Banner, Birth, Calendar, Decision, Ending, Household, Records, Timeline, TurnReport } from './components/Life.jsx'
import { Dialog } from './components/Dialogs.jsx'
import { Start } from './components/Start.jsx'
import { FigureList, FigurePlay } from './components/Figures.jsx'
import { familiesFor } from './data/calendar.js'
import { gameReducer, getLife, lifeKey, loadGame, saveGame } from './game.js'
import { advanceFigure, chooseFigureOption, currentRun, exitFigure, loadFigureGame, restartFigure, saveFigureGame, startFigure } from './figure-run.js'
import { dayInterval } from './life-date.js'
import './style.css'

const navigation = [['life', '人生'], ['journal', '手记'], ['history', '风物志']]
const root = document.getElementById('root')
const saveNamespace = root.dataset.saveNamespace
const sampleStorage = saveNamespace ? {
  getItem: key => window.localStorage.getItem(`${saveNamespace}:${key}`),
  setItem: (key, value) => window.localStorage.setItem(`${saveNamespace}:${key}`, value),
} : undefined

function App() {
  const [game, dispatch] = useReducer(gameReducer, null, () => loadGame(sampleStorage))
  const [figureGame, setFigureGame] = useState(() => loadFigureGame(sampleStorage))
  const [view, setView] = useState(() => game.active ? 'life' : 'start')
  const [entry, setEntry] = useState(null)
  const [selection, setSelection] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [dynasty, setDynasty] = useState(null)
  const [period, setPeriod] = useState(null)
  const [origin, setOrigin] = useState('any')
  const [speed, setSpeed] = useState(0)
  const [jumpFrom, setJumpFrom] = useState(null)
  const center = useRef(null)
  const life = getLife(game)
  const state = life?.state
  const route = game.active ? lifeKey(game.active) : null
  const day = state?.day
  const skippedDays = jumpFrom === null ? 0 : day - jumpFrom
  const canPlay = view === 'life' && !dialog && state?.born && !state.event && !state.finished
  const selected = selection?.event === state?.event?.id ? selection?.option : null
  const figureRun = currentRun(figureGame)
  const isFigureView = view === 'figures' || view === 'figure'

  useEffect(() => saveGame(game, sampleStorage), [game])
  useEffect(() => saveFigureGame(figureGame, sampleStorage), [figureGame])
  useEffect(() => {
    if (!speed) return
    if (!canPlay) {
      setSpeed(0)
      return
    }
    const timer = setTimeout(() => dispatch({ type: 'advance', route, day }), dayInterval(speed))
    return () => clearTimeout(timer)
  }, [speed, canPlay, route, day])

  function focusTitle(canScroll = true) {
    requestAnimationFrame(() => {
      const title = center.current?.querySelector('h1')
      if (!title) return
      title.tabIndex = -1
      title.focus({ preventScroll: true })
      if (canScroll) {
        const { top, bottom } = title.getBoundingClientRect()
        if (top < 0 || bottom > window.innerHeight) title.scrollIntoView({ block: 'center' })
      }
    })
  }

  function openView(nextView, eventId = null, canScroll = true) {
    setJumpFrom(null)
    setView(nextView)
    setEntry(eventId)
    focusTitle(canScroll)
  }

  function openStart() {
    setDynasty(null)
    setPeriod(null)
    setOrigin('any')
    openView('start')
  }

  function enter(dynastyId, category, periodId, resume, replace = false) {
    if (!resume && periodId && !familiesFor(dynastyId, periodId, category).length) return
    dispatch({ type: resume ? 'resume' : 'birth', dynasty: dynastyId, category, period: periodId,
      replace, seed: resume ? undefined : Math.floor(Math.random() * 2 ** 32) })
    setDialog(null)
    setSelection(null)
    window.scrollTo(0, 0)
    openView('life', null, false)
  }

  function act(type, matter) {
    setSpeed(0)
    setJumpFrom(type === 'skip' || type === 'review-and-skip' ? day : null)
    dispatch({ type, route, event: state.event?.id, option: selected, day, matter })
    setSelection(null)
    focusTitle()
  }

  return (
    <>
      <header className="topbar">
        <button className="brand" type="button" aria-label="重生之我在古代当皇帝，打开投生簿" onClick={openStart}>
          <span className="seal brand-seal" aria-hidden="true">生</span><span>重生之我在古代当皇帝</span>
        </button>
        {view !== 'start' && !isFigureView && state?.born ? (
          <nav className="navigation" aria-label="主导航">
            {navigation.map(([id, label]) => (
              <button type="button" key={id} aria-current={view === id ? 'page' : undefined} onClick={() => openView(id)}>{label}</button>
            ))}
          </nav>
        ) : null}
        <div className="top-actions">
          <button type="button" className="icon-button" aria-label="玩法说明" onClick={() => setDialog('help')}><CircleHelp size={20} /></button>
          {view === 'figures' ? (
        <FigureList game={figureGame} onBack={openStart}
          onOpen={id => {
            const saved = figureGame.runs[id]
            setFigureGame(saved && !saved.finished ? { ...figureGame, active: id } : startFigure(figureGame, id))
            setView('figure')
            window.scrollTo(0, 0)
          }} />
      ) : view === 'figure' && figureRun ? (
        <FigurePlay game={figureGame}
          onChoose={id => setFigureGame(chooseFigureOption(figureGame, id))}
          onNext={() => setFigureGame(advanceFigure(figureGame))}
          onRestart={() => setFigureGame(restartFigure(figureGame, figureGame.active))}
          onExit={() => { setFigureGame(exitFigure(figureGame)); setView('figures'); window.scrollTo(0, 0) }} />
      ) : view === 'start' ? (
            life ? <button type="button" className="outline dynasty-switch" onClick={() => openView('life', null, false)}>返回人生</button> : null
          ) : (
            <button type="button" className="outline dynasty-switch" onClick={openStart}>投生簿<ChevronDown size={19} aria-hidden="true" /></button>
          )}
        </div>
      </header>
      {view === 'figures' ? (
        <FigureList game={figureGame} onBack={openStart}
          onOpen={id => {
            const saved = figureGame.runs[id]
            setFigureGame(saved && !saved.finished ? { ...figureGame, active: id } : startFigure(figureGame, id))
            setView('figure')
            window.scrollTo(0, 0)
          }} />
      ) : view === 'figure' && figureRun ? (
        <FigurePlay game={figureGame}
          onChoose={id => setFigureGame(chooseFigureOption(figureGame, id))}
          onNext={() => setFigureGame(advanceFigure(figureGame))}
          onRestart={() => setFigureGame(restartFigure(figureGame, figureGame.active))}
          onExit={() => { setFigureGame(exitFigure(figureGame)); setView('figures'); window.scrollTo(0, 0) }} />
      ) : view === 'start' ? (
        <div ref={center}>
          <Start game={game} dynasty={dynasty} period={period} category={origin}
            onDynasty={id => { setDynasty(id); focusTitle() }}
            onPeriod={id => {
              const active = game.active
              const openingEra = !id.includes('@')
              const sameEra = openingEra && active && active.dynasty === dynasty && active.period?.split('@')[0] === id
              setPeriod(sameEra ? active.period : id)
              if (!period) { setOrigin(sameEra ? active.category : 'any'); focusTitle() }
            }}
            onBack={() => { if (period) setPeriod(null); else setDynasty(null); focusTitle() }}
            onCategory={setOrigin} onEnter={resume => enter(dynasty, origin, period, resume)}
            onResume={item => enter(item.dynasty, item.category, item.period, true)}
            onFigures={() => { setView('figures'); window.scrollTo(0, 0) }} />
        </div>
      ) : life ? (
        <main className="layout" aria-label={life.campaign.chapter}>
          <Household {...life} />
          <Banner {...life} />
          <div className="court-content" ref={center}>
            {!state.born ? (
              <Birth {...life} onGrow={() => act('grow')} />
            ) : view !== 'life' ? (
              <Records view={view} life={life} entryId={entry} onEntry={setEntry} onReturn={() => openView('life')} />
            ) : state.finished ? (
              <Ending {...life} onJournal={() => openView('journal')} onRestart={() => setDialog('restart')} />
            ) : state.pending ? (
              <TurnReport state={state} onNext={() => act('review')} onSkip={() => act('review-and-skip')} />
            ) : !state.event ? (
              <Calendar {...life} speed={speed} onSpeed={setSpeed} onAdvance={() => act('advance')} onSkip={() => act('skip')}
                onRepay={matter => act('repay-matter', matter)} />
            ) : (
              <Decision state={state} selected={selected} skippedDays={skippedDays}
                onSelect={option => setSelection({ event: state.event.id, option })}
                onChoose={() => act('choose')} />
            )}
          </div>
          {state.born ? <Timeline state={state} onView={id => openView('journal', id)} onHelp={() => setDialog('help')} /> : null}
        </main>
      ) : null}
      <Dialog kind={dialog} onClose={() => setDialog(null)} onStart={() => { setDialog(null); openStart() }}
        onRestart={() => enter(game.active.dynasty, game.active.category, game.active.period, false, true)} />
    </>
  )
}

createRoot(root).render(<App />)
